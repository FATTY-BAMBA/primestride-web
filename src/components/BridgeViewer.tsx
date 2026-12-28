"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { services } from "@/content/construction";
import { inspectionPhotos as photos, decisions as options, sources, type Mark, type Review } from "@/content/inspection";
import type { Locale } from "@/i18n";
import BridgeIndex from "./BridgeIndex";
import StrideIcon from "./StrideIcon";
import { loadLayers, paint, exportRegister, exportImage, type Mode, type Layers } from "./inspectionDrawing";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import v from "./BridgeViewer.module.css";

function asset(name: string) { return "/construction/inspection/" + name; }
const {tw: manual, ogdl: licence, or: source, cc} = sources;
type Brush = "add" | "erase";

export default function BridgeViewer({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const service = services.find(item => item.id === "bridge")![locale];
  const [idx, setIndex] = useState(0);
  const [view, setView] = useState<Mode>("edited");
  const [edit, setEdit] = useState(false);
  const [brush, setBrush] = useState<Brush>("add");
  const [diameter, setDiameter] = useState(8);
  const [reviews, setReviews] = useState<Review[]>(() => photos.map(() => ({ status: 0, note: "", strokes: [], detail: false })));
  // Preserve edits for both versions of TW08. Only the selected version goes into the register.
  const alternate = useRef<Pick<Review, "strokes" | "status">>({ status: 0, strokes: [] });
  const [loaded, setLoaded] = useState<{key: string; layers: Layers | null}>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<Mark | null>(null);
  const stage = useRef<HTMLElement>(null);
  const hero = useRef<HTMLElement>(null);
  const item = photos[idx], row = reviews[idx];
  const { component, flag: label, hint: cue, alt } = item[locale];
  const key = item.id + (row.detail ? "-detail" : "");
  const layers = loaded?.key === key ? loaded.layers : undefined;
  const enabled = !!layers;
  const failed = layers === null;
  const changed = row.strokes.length > 0;
  const modes: [Mode, string][] = [["photo", zh ? "原圖" : "Photo"]];
  if (item.box) modes.push(["prompt", row.detail ? (zh ? "修正定位" : "New prompt") : (zh ? "AI 定位" : "AI location")]);
  if (changed && item.box) modes.push(["outline", zh ? "原始輪廓" : "Original"]);
  modes.push(["edited", changed ? (zh ? "修正後" : "Edited") : item.box ? (zh ? "輪廓" : "Outline") : (zh ? "標註" : "Markup")]);
  const progress = reviews.filter(r => r.status !== 0).length;

  function update(part: Partial<Review>) {
    setReviews(prev => prev.map((r, i) => i === idx ? {...r, ...part} : r));
  }
  useEffect(() => {
    let active = true;
    loadLayers(item, row.detail).then(
      layers => { if (active) setLoaded({key, layers}); },
      () => { if (active) setLoaded({key, layers: null}); }
    );
    return () => { active = false; drawing.current = null; };
  }, [key, item, row.detail]);

  useEffect(() => {
    if (layers && canvas.current) paint(canvas.current, item, layers, view, row.strokes, row.detail);
  }, [item, layers, view, row.strokes, row.detail]);

  function select(i: number) {
    setIndex(i); setView("edited"); setBrush("add");
  }
  useEffect(() => {
    function openExample() {
      if (window.location.hash === "#joint") select(photos.findIndex(photo => photo.id === "TW08"));
    }
    openExample();
    window.addEventListener("hashchange", openExample);
    return () => window.removeEventListener("hashchange", openExample);
  }, []);

  function compare(detail: boolean) {
    setView("edited");
    if (row.detail === detail) return;
    update({ detail, ...alternate.current });
    alternate.current = { status: row.status, strokes: row.strokes };
  }
  function toggleEditor(next: boolean) {
    setEdit(next); setView("edited");
    requestAnimationFrame(() => (next && window.innerWidth <= 940 ? stage : hero).current?.scrollIntoView({block:"start"}));
  }
  function xy(e: PointerEvent<HTMLCanvasElement>): [number, number] {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    return [(e.clientX-b.left)*el.width/b.width, (e.clientY-b.top)*el.height/b.height];
  }
  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (!layers || !edit || view !== "edited" || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = { erase: brush === "erase", size: diameter * layers.photo.naturalWidth/606, points: [xy(e)] };
    paint(e.currentTarget, item, layers, view, [...row.strokes, drawing.current]);
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !e.isPrimary || !layers) return;
    drawing.current.points.push(xy(e));
    paint(e.currentTarget, item, layers, view, [...row.strokes, drawing.current]);
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !e.isPrimary) return;
    const stroke = drawing.current;
    drawing.current = null;
    update({ strokes: [...row.strokes, stroke], status: 0 });
  }
  function register() { exportRegister(locale, reviews); }
  function picture() { if (layers) exportImage(locale, item, layers, row); }
  return <div className={s.page}>
    <div className={p.width}>
      <nav className={s.crumbs} aria-label={zh?"頁面導覽":"Breadcrumb"}>
        <Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{zh?"工程服務":"Services"}</Link>
        <span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
      </nav>
      <section id="demo" ref={hero} className={s.hero+" "+v.hero} aria-labelledby="inspection-title">
        <div className={s.intro}>
          <h1 id="inspection-title">{zh?"哪些異狀該登錄":"What belongs in the bridge report"}<span>{zh?"？":"?"}</span></h1>
          <p>{zh?"先把 AI 標註和原始照片對照。切換到第三張照片 TW08，看看 AI 標出的疑似裂縫，現場查證後該怎麼記入清冊。":
            "Check the AI outline against the original photo. On the third photo, TW08, compare a suspected crack with what inspectors found on site. What would you record?"}</p>
          <div className={s.actions}>
            <button type="button" className={p.primary} onClick={()=>toggleEditor(!edit)} aria-expanded={edit} aria-controls="inspection-editor">
              {edit?(zh?"結束編輯":"Close editor"):(zh?"開始複核":"Review photos")}<StrideIcon name={edit?"previous":"next"}/>
            </button>
            <button type="button" className={s.watch} onClick={register}><StrideIcon name="down"/>{zh?"下載清冊":"Export CSV"}</button>
          </div>
          <small className={v.hint}>{zh?"四組範例均已事先處理，實際狀況由檢測人員現場確認。":"These four examples use saved AI results. Inspectors confirm findings on site."}</small>
        </div>
        <figure id="joint" className={s.figure+" "+v.figure} ref={stage}>
          <div className={v.frame} style={{ aspectRatio: item.id === "OR01" ? "1120/747" : "606/404" }}>
            {/* A real photo is visible while the canvas and its precomputed mask load. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={item.id} src={asset(item.id+".jpg")} alt={alt} />
            <canvas ref={canvas} key={key} hidden={!enabled}
              aria-label={modes.find(([k]) => k === view)?.[1] + " · " + alt}
              className={edit && view==="edited" ? v.draw : ""}
              onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
            {!edit && <span className={v.tag}>{item.id} <b>·</b> {component}</span>}
            {!edit && view!=="photo" && enabled && <div className={v.callout}>
              {(item.box || (changed && view==="edited")) && <i/>}
              {changed && view==="edited" ? (zh?"手動修正":"Edited outline") :
                item.id==="TW08" ? (zh?"現場確認為冷縫":"Cold joint confirmed on site") : label}
            </div>}
          </div>
          <figcaption>
            <div className={s.modes} role="group" aria-label={zh?"影像顯示方式":"Photo layers"}>
              {modes.map(([key,title])=><button type="button" aria-pressed={view===key} key={key} onClick={()=>setView(key)}>{title}</button>)}
            </div>
            <div className={v.steps}>
              <button type="button" aria-label={zh?"上一張":"Previous photo"} onClick={()=>select((idx+photos.length-1)%photos.length)}><StrideIcon name="previous"/></button>
              <span aria-live="polite">{idx+1} / {photos.length}</span>
              <button type="button" aria-label={zh?"下一張":"Next photo"} onClick={()=>select((idx+1)%photos.length)}><StrideIcon name="next"/></button>
            </div>
          </figcaption>
          {item.id==="TW08" && <div className={v.compare}>
            <div className={s.scopes} role="group" aria-label={zh?"比較兩次標註":"Compare outlines"}>
              <button type="button" aria-pressed={!row.detail} onClick={()=>compare(false)}>{zh?"原始定位":"Original prompt"}</button>
              <button type="button" aria-pressed={row.detail} onClick={()=>compare(true)}>{zh?"局部重新定位":"Tighter crop"}</button>
            </div>
            <p aria-live="polite">{zh?
              "AI 初判為疑似裂縫，高速公路局手冊記載現場查證為冷縫。切換至「局部重新定位」，比較人工重設提示點與外框後的結果。":
              "The AI flagged a possible crack. The Freeway Bureau manual records a cold joint after a field check. Try the tighter crop to see how a hand-picked point and box change the outline."}</p>
          </div>}
          <a className={v.record} href="#register">
            {zh ? "查看 " + item.id + " 複核紀錄" : "Review " + item.id + " in the register"}
            <span>{options[locale][row.status]}</span><StrideIcon name="down"/>
          </a>
          {failed && <p role="alert">{zh?"影像載入失敗，請重新整理頁面。":"Couldn’t load this image. Reload the page to retry."}</p>}
          <div id="inspection-editor" hidden={!edit} className={v.tools}>
            <div>
              {(["add","erase"] as const).map((key,i)=><button type="button" key={key} aria-pressed={view==="edited" && brush===key}
                onClick={()=>{setView("edited");setBrush(key);}}>{(zh?["補畫","擦除"]:["Draw","Erase"])[i]}</button>)}
              <button type="button" disabled={!changed} onClick={()=>{setView("edited");update({strokes:row.strokes.slice(0,-1),status:0});}}>{zh?"復原":"Undo"}</button>
              <button type="button" disabled={!changed} onClick={()=>{setView("edited");update({strokes:[],status:0});}}>{zh?"還原初始標註":"Reset outline"}</button>
            </div>
            <label>{zh?"筆刷":"Brush"}<input type="range" min="2" max="50" value={diameter} onChange={e=>setDiameter(+e.target.value)}/></label>
            <small>{view==="edited"?(zh?"在照片上拖曳即可編輯。修改後請重新選擇複核結果。":"Drag on the photo to edit. Record a new decision after each change."):(zh?"選擇補畫或擦除即可編輯。":"Choose Draw or Erase to edit the outline.")}</small>
          </div>
        </figure>
      </section>

      <section id="register" className={s.findings+" "+v.review} aria-labelledby="review-title">
        <div className={s.results}>
          <h2 id="review-title">{zh?"依構件複核":"Review by component"}<span>{zh?"。":"."}</span></h2>
          <p>{zh?"點選「接縫」，比對 AI 初判與現場查證結果。匯出的照片與清冊都會保留相同編號。":"Select Joint to compare the AI flag with the field finding. Match the photo ID on the marked image to the same ID in the CSV."}</p>
          <div className={v.film} role="group" aria-label={zh?"選擇照片":"Choose photo"}>
            {photos.map((f,i)=><button type="button" key={f.id} aria-pressed={idx===i} onClick={()=>{
              select(i); if (window.innerWidth<=940 || (stage.current?.getBoundingClientRect().top??0)<0) stage.current?.scrollIntoView({block:"start"});
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" src={asset(f.id+".jpg")} width={120} height={80}/>
              <span>{f[locale].short}</span>
              {reviews[i].status>0 && <b aria-label={zh?"已複核":"Reviewed"}>✓</b>}
            </button>)}
          </div>
          <div className={v.progress} role="status">{zh?"已複核 "+progress+" / 4 張":progress+" of 4 reviewed"}</div>
          <div className={s.track}><div style={{width:(progress*25)+"%"}}/></div>
        </div>
        <div className={s.measure+" "+v.entry}>
          <h3 aria-live="polite">{item.id} · {item.id==="TW08" ? (zh ? "現場確認為冷縫" : "Cold joint confirmed on site") : label}</h3>
          <p>{row.detail ? (zh ? "局部取景後，黃色標註更貼近線條。請確認選用的版本，再匯出紀錄。" : "The tighter outline follows the line more closely. Choose the version to include in the register before exporting.") : cue}</p>
          <div className={v.fields}>
            <label>{zh?"複核結果":"Decision"}
              <select value={row.status} onChange={e=>update({status:+e.target.value})}>
                {options[locale].map((o,i)=><option key={o} value={i}>{o}</option>)}
              </select>
            </label>
            <label>{zh?"備註":"Note"}
              <input type="text" maxLength={300} value={row.note} placeholder={zh?"記錄需追蹤事項":"Add a follow-up note"} onChange={e=>update({note:e.target.value})}/>
            </label>
          </div>
          <div className={v.exports}>
            <button type="button" onClick={picture} disabled={!enabled}><StrideIcon name="down"/>{zh?"標註照片 PNG":"Photo PNG"}</button>
            <button type="button" onClick={register}><StrideIcon name="down"/>{zh?"檢測清冊 CSV":"Register CSV"}</button>
          </div>
          <small>{zh?"離開頁面或切換語言前請先下載。僅匯出目前選用的標註。":"Export before leaving or switching languages. Only the selected outline is included."}</small>
        </div>
      </section>

      <div className={s.more}>
        <BridgeIndex locale={locale} current={idx} reviews={reviews} open={(i,photo)=>{
          select(i);
          if(photo) { setView("photo"); setEdit(false); }
          requestAnimationFrame(()=>(photo ? stage.current : document.getElementById("register"))?.scrollIntoView({block:"start"}));
        }}/>
        <details><summary>{zh?"AI 如何標註？哪些地方需要人工確認？":"How does AI help, and what needs human review?"}<StrideIcon name="chevron"/></summary>
          <dl>
            <div><dt>{zh?"AI 定位":"Location"}</dt><dd>{zh?"視覺語言模型找出疑似異狀，標出參考點與外框。示範採用預先算好的結果，每張最多展示一處。":"A vision-language model suggests a point and a box around a possible defect. The demo shows up to one observation per photo. The overview has no AI suggestion."}</dd></div>
            <div><dt>{zh?"輪廓":"Outline"}</dt><dd>{zh?"SAM 2.1 Tiny 依照點和框產生黃色標註。框選範圍可能過大，例如 TW08。":"SAM 2.1 Tiny uses the point and box to trace the area in yellow. The outline can be too wide, as in TW08."}</dd></div>
            <div><dt>{zh?"現場確認":"On site"}</dt><dd>{zh?"AI 可能漏掉異狀。檢測人員仍須檢查整張照片，並依現場情況確認尺寸、劣化程度與後續處置。":"AI can overlook defects. An inspector checks the whole photo and confirms dimensions, condition and next steps on site. This demo provides no safety rating."}</dd></div>
          </dl>
        </details>
        <details><summary>{zh?"需要準備什麼？會收到哪些成果？":"What do you send and what do you get back?"}<StrideIcon name="chevron"/></summary>
          <dl><div><dt>{zh?"你提供":"You provide"}</dt><dd>{service.input}</dd></div>
          <div><dt>{zh?"我們交付":"We deliver"}</dt><dd>{service.output}</dd></div>
          <div><dt>{zh?"品質檢查":"Quality checks"}</dt><dd>{service.review}</dd></div></dl>
        </details>
        <details><summary>{zh?"示範照片來源與授權":"Photo credits and licences"}<StrideIcon name="chevron"/></summary>
          <dl className={v.credits}>
            <div><dt>TW01 · TW03 · TW08</dt><dd>
              <a href={manual}>{zh?"交通部高速公路局（2025 年釋出），《高速公路橋梁目視檢測手冊》":"Freeway Bureau, MOTC, Taiwan (2025). Highway Bridge Visual Inspection Manual"}</a>
              {zh?"（民國 113 年 10 月版），附錄三，照片 3.2-3、3.2-6、3.2-2。此開放資料依":", October 2024 edition, Appendix 3, photos 3.2-3, 3.2-6 and 3.2-2. Released under the "}
              <a href={licence}>{zh?"政府資料開放授權條款第 1 版":"Open Government Data License v1.0"}</a>
              {zh?"進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。":". Use is subject to its conditions and obligations."}</dd></div>
            <div><dt>OR01</dt><dd>OregonDOT, <a href={source}>St. Johns Bridge at dusk</a> (2022). <a href={cc}>CC BY 2.0</a>.</dd></div>
            <div><dt>{zh?"影像處理":"Adaptations"}</dt><dd>{zh?"首越人工智慧擷取、裁切照片、調整尺寸並疊加標註。示範內容未經原作者或機關背書。":"PrimeStride AI extracted, cropped and resized photos and added review overlays. The source agencies do not endorse this demonstration."}</dd></div>
          </dl>
        </details>
      </div>
      <section className={s.contact}>
        <div>
          <h2>{zh?"想先複核哪一組橋檢照片？":"Which bridge photos should we review first?"}</h2>
          <p>{zh?"帶幾張去識別化的照片與一份常用檢測表，一起確認構件編號、標註方式與交付格式。":"Bring a few redacted photos and a sample inspection form. We’ll match the component IDs, annotations and register to your team’s workflow."}</p>
        </div>
        <Link className={p.primary} href={"/"+locale+"/contact?p=construction&service=bridge"}>{zh?"討論照片複核" : "Discuss a photo review"}<StrideIcon name="next"/></Link>
      </section>
    </div>
  </div>;
}
