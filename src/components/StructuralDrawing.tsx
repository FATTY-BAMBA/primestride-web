"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import type { Locale } from "@/i18n";
import data from "@/content/beamReview.json";
import { services } from "@/content/construction";
import SpanDiagram from "./SpanDiagram";
import BeamModel from "./BeamModel";
import BeamRevision, {beamAt, type Revision} from "./BeamRevision";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import v from "./StructuralDrawing.module.css";

const files = "/construction/beams/";
const n = (value:number,digits=0) => value.toLocaleString("en-US",{minimumFractionDigits:digits,maximumFractionDigits:digits});
const cues = [
  ["Why does 300 mm become 150 mm?","柱加寬 300 mm，梁為何只短了 150 mm？"],
  ["How much steel is in this span?","這一跨有多少鋼筋？"],
  ["Why is the weight blank?","為什麼重量欄留白？"]
];

function BeamPicker({locale,index,pick}:{locale:Locale;index:number;pick:(i:number)=>void}){
  return <div className={v.picker} role="group" aria-label={locale==="zh"?"選取梁位":"Select a beam"}>
    {data.cases.map((b,i)=><button type="button" key={b.uid} onClick={()=>pick(i)} aria-pressed={i===index} aria-label={b.id}>{b.id}<span>{locale==="zh"?["淨跨差異","主筋接續","雙箍缺尺寸"][i]:["Span","Continuity","Hoops"][i]}</span></button>)}
  </div>
}

function beamSummary(index:number,locale:Locale) {
  const zh=locale==="zh";
  return {
    question:cues[index][zh?1:0],
    text:[
      zh?"新版平面圖將 C4 柱沿 X 向由 700 加寬至 1,000 mm。柱心不變，兩側的 2G15 與 2G16 梁淨跨各縮短 150 mm。":"Column C4 widens from 700 to 1,000 mm on the new plan. Its centre stays put. The clear spans of 2G15 and 2G16 each shrink by 150 mm.",
      zh?"3B10 的平面圖與詳圖淨跨相符。點選側筋或箍筋，查看 3D 位置及對應的鋼筋數量。":"The plan and detail agree on the span for 3B10. Select the side bars or stirrups in the schedule to see where they sit.",
      zh?"雙箍共 55 處，每處 2 支。110 支箍筋的寬度及重疊範圍尚待確認，模型和重量先排除雙箍。":"There are two hoops at each of 55 positions. We can count 110 pieces. Their widths and overlap are unknown, so the 3D view and weight exclude them."
    ][index],
  };
}

export default function StructuralDrawing({locale}:{locale:Locale}){
  const zh=locale==="zh", t=(en:string,tw:string)=>zh?tw:en;
  const text=services.find(x=>x.id==="structural")![locale];
  const [ix,pick]=useState(0);
  const [revision,setRevision]=useState<Revision>("R02");
  const [row,highlight]=useState(-1);
  const model=useRef<HTMLDivElement>(null);
  const schedule=useRef<HTMLDivElement>(null);
  const film=useRef<HTMLVideoElement>(null);
  const jump=(target:HTMLDivElement|null)=>{
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"center"});
  };
  const check=useRef<HTMLElement>(null);
  function select(i:number, rev:Revision="R02", mark=-1) {
    pick(i);highlight(mark);setRevision(rev);
  }
  function choose(i:number, rev:Revision="R02"){
    select(i,rev);
    const fragment=i===2?"#hoops":i===1?"#3b10":rev==="R01"?"#r01":"";
    const base=window.location.pathname+window.location.search;
    window.history.replaceState(window.history.state,"",base+fragment);
  }
  useEffect(()=>{
    function openStory(){
      if(window.location.hash==="#hoops"){
        select(2,"R02",data.cases[2].rows.findIndex(r=>r.netMm===null));
        requestAnimationFrame(()=>check.current?.scrollIntoView({block:"start",behavior:"instant"}));
      }else if(window.location.hash==="#r01")select(0,"R01");
      else if(window.location.hash==="#3b10")select(1);
    }
    openStory();
    window.addEventListener("hashchange",openStory);
    return ()=>window.removeEventListener("hashchange",openStory);
  },[]);
  const beam=beamAt(ix,revision),x=beam.spans;
  const example=beamSummary(ix,locale);
  const unit=beam.rows[row];
  const families:Record<string,string>={top:t("Top","上層筋"),bottom:t("Bottom","下層筋"),side:t("Side","側筋"),ties:t("Stirrups","箍筋")};
  const positions:Record<string,string>={left:t("left","左端"),right:t("right","右端"),middle:t("middle","中央"),mid:t("middle","中央"),through:t("full span","全跨"),faces:t("both faces","雙面"),both:t("both faces","雙面")};
  const address=files+"explorer.html#"+locale+"/"+beam.uid+(revision==="R01"?"/R01":"");
  const stories=[
    [t("Which span is in your quote","報價用的是哪個淨跨"),
      t("The plan and the beam detail disagree. Switch revisions to see how widening column C4 changes the steel estimate for beam 2G15.",
        "平面圖與梁詳圖上的淨跨不一致。切換版次，看看 C4 柱加寬後，2G15 梁的鋼筋數量如何改變。")],
    [t("Where do the bars end","主筋算到哪裡"),
      t("Both drawings agree on the span for 3B10. The estimate stops at the support faces. How far do the bars continue?",
        "3B10 的兩份圖說淨跨相同。初估只計至支承面，報價前仍需確認主筋如何穿過支承、接續或錨定。")],
    [t("110 hoops. How much steel","110 支箍筋，重量怎麼算"),
      t("The detail gives the count for 4G09 but leaves two dimensions open. Look at row H01 to see what your estimator can include today.",
        "4G09 的雙箍可以數出支數，卻缺少兩項尺寸。查看 H01 這一列，確認目前能計入哪些數量。")]
  ];
  const [heading,summary]=stories[ix];
  return <div className={p.width+" "+s.page}>
    <nav className={s.crumbs} aria-label={t("Breadcrumb","目前位置")}><Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{t("Services","工程服務")}</Link><span aria-hidden>/</span>{text.name}</nav>
    <div className={v.hero} id="r01">
      <div>
        <p className={v.kicker}>{t("RC-01 · Illustrative factory","RC-01 · 虛構廠房範例")}</p>
        <h1>{heading}<span>{t("?","？")}</span></h1>
        <p className={v.intro}>{summary}</p>
        {ix===0 && <BeamRevision locale={locale} value={revision} onChange={r=>choose(0,r)}/>}
        <div className={v.links}>
          <a className={p.primary} href={address} target="_blank" rel="noopener noreferrer">{t("Explore the 3D factory","探索 3D 廠房")}<StrideIcon name="diagonal"/></a>
          <a className={p.text} href={files+"Beam-review.zip"} download><StrideIcon name="down"/>{t("R02 files","R02 範例檔")}</a>
        </div>
      </div>
      <div ref={model} className={v.model} tabIndex={-1}>
        <BeamModel locale={locale} index={ix} revision={revision} selected={row} onReset={()=>highlight(-1)}/>
        <div className={v.caption}>
          <BeamPicker locale={locale} index={ix} pick={i=>choose(i)}/>
          <button type="button" className={v.back} onClick={()=>jump(schedule.current)}>
            {unit ? unit.mark : beam.uid} · {t("Bar schedule","鋼筋表")} ↓
          </button>
        </div>
      </div>
    </div>
    <section ref={check} className={v.check} id="check">
      <span id="hoops" className={v.anchor} aria-hidden="true"/>
      <div>
        <p className={v.kicker}>{beam.id}　/　{beam.grid}</p>
        <h2>{example.question}</h2>
        <p>{example.text}</p>
        {ix===0 && <>
          <SpanDiagram locale={locale} revision={revision}/>
          <button className={v.switch} type="button" onClick={()=>choose(0,revision==="R01"?"R02":"R01")}>
            {t("Switch to","切換至")} {revision==="R01"?"R02":"R01"} <StrideIcon name="next"/>
          </button>
        </>}
        <div className={v.equations}>
          <p><span>{t("Centre spacing − support deductions","支承中心距減去兩端支承半寬合計")}</span><span>mm</span></p>
          <p><span>{t("Plan R02","平面圖 R02")} · p. {beam.planPage}</span><span>{n(x.planCentre)} − {n(x.planDeduct)} = <b>{n(x.planClear)}</b></span></p>
          <p><span>{t("Detail R01","詳圖 R01")} · p. {beam.detailPage}</span><span>{n(x.detailCentre)} − {n(x.detailDeduct)} = <b>{n(x.detailClear)}</b></span></p>
        </div>
        <p className={v.caution}>{ix===0?t("The estimates differ by 11.32 kg for 2G15 and 22.64 kg for both beams together. Confirm which revision governs before pricing.","2G15 的初估淨重相差 11.32 公斤，連同 2G16 合計相差 22.64 公斤。報價前請先向工程師確認適用版次。"):ix===1?t("Check how bars continue through the supports. The estimate stops at the support faces.","接續方式尚待確認，目前估算僅計至支承面。"):t("The total includes only the bars with known lengths.","總重只計入可確認長度的鋼筋。")}</p>
        <a className={v.sheet} href={files+beam.uid+".pdf"} download><StrideIcon name="down"/>{t("R02 sheet","R02 單梁表")} · {beam.uid} · PDF</a>
      </div>
      <div ref={schedule} className={v.table} tabIndex={-1}>
        <div className={v.title}><h3>{t("Bar schedule","鋼筋數量初估表")} · {beam.id} · {revision}</h3><span>{t("For review","待複核")}</span></div>
        <p>{t("Choose a row to locate its bars in 3D or check for missing dimensions.","點選表格中的項目，查看配筋位置或待確認的尺寸。")}</p>
        <table><thead><tr>{[t("Group","編號"),t("Position","部位"),t("Bar","號數"),t("Qty","支數"),t("Net mm each","單段淨長 mm"),t("Net kg","淨重 kg")].map(a=><th scope="col" key={a}>{a}</th>)}</tr></thead>
          <tbody>{beam.rows.map((r,i)=><tr key={r.mark} aria-selected={row===i} onClick={()=>highlight(i===row?-1:i)}>
            <td><button type="button" aria-pressed={row===i} aria-label={r.mark}><i data-type={r.family}/>{r.mark.split("-").pop()}</button></td>
            <td>{families[r.family]} {positions[r.part]||""}</td><td>#{r.bar}</td><td>{r.qty}</td><td>{r.netMm==null?"—":n(r.netMm,Number.isInteger(r.netMm)?0:1)}</td><td>{r.netKg==null?"—":n(r.netKg,2)}</td>
          </tr>)}</tbody>
          <tfoot><tr><td colSpan={4}>{ix===2?t("Known groups only","已知部分"):t("Estimated net weight","初估淨重")}</td><td colSpan={2}>{n(beam.kg,2)} kg</td></tr></tfoot>
        </table>
        {unit&&<div className={v.chosen}><span>{unit.mark} · {unit.grade} · {unit.netMm==null?t("Dimensions pending","尺寸待確認"):n(unit.netMm,Number.isInteger(unit.netMm)?0:1)+" mm × "+unit.qty}</span>{unit.netMm!=null&&<button type="button" onClick={()=>jump(model.current)}>{t("View in 3D","在 3D 模型查看")} ↑</button>}<button type="button" onClick={()=>highlight(-1)}>{t("Clear","取消標示")}</button></div>}
      </div>
    </section>
    <section className={v.film} id="4g09-video" aria-labelledby="film-title">
      <div>
        <p className={v.kicker}>{t("RC-01 / 4G09 · Worked example","RC-01 / 4G09 · 模擬案例")}</p>
        <h2 id="film-title">{zh?<>同樣 110 支箍筋，<br/>為什麼會差 11 公尺？</>:<>110 stirrups.<br/>Why the 11-metre difference?</>}</h2>
        <p className={v.intro}>{t("The drawing gives the count but leaves the overlap open. Changing the assumed overlap from 100 to 200 mm adds about 10.9 kg across this beam. See why we leave the weight pending before quoting.","圖說標了雙箍的支數，卻沒標重疊尺寸。假設重疊長度從 100 mm 增至 200 mm，這支梁的箍筋就差了約 10.9 公斤。看看為什麼報價前，這筆重量要先列為待確認。")}</p>
        <button type="button" className={p.primary} onClick={()=>{
          film.current?.pause();
          choose(2);
          highlight(data.cases[2].rows.findIndex(r=>r.mark.endsWith("-H01")));
          requestAnimationFrame(()=>jump(schedule.current));
        }}>{t("Review 4G09 · Row H01","查看 4G09 的 H01 箍筋明細")} <StrideIcon name="next"/></button>
      </div>
      <figure>
        <video ref={film} controls playsInline preload="none" poster={files+(zh?"4g09.jpg":"4g09-en.jpg")} src={files+"4g09-"+locale+".mp4"} aria-label={t("4G09 stirrup overlap example","4G09 雙箍重疊試算")}>
          {!zh && <track kind="captions" srcLang="en" label="English" src={files+"4g09-en.vtt"}/>}
        </video>
        <figcaption>{t("English · 0:31","國語解說 · 繁體中文 · 0:33")}</figcaption>
      </figure>
    </section>
    <section className={v.downloads}>
      <div><h2>{t("Compare the drawings with the takeoff","圖說與數量表，一起核對")}</h2>
        <p>{t("Trace 232 beams across four levels. The workbook and CSV tables use the R02 plan, even when you preview R01. The review sheets show where the drawings differ.","從四層平面圖核對 232 處梁位。Excel 與 CSV 固定依 R02 平面圖初估，切換預覽版次不會改變下載內容。各版圖說的差異可在單梁複核表查閱。")}</p></div>
      <div className={v.links}><a className={p.primary} href={files+"Beam-review.zip"} download><StrideIcon name="down"/>{t("Full example · ZIP","完整範例 · ZIP")}</a>
      <a className={p.text} href={files+"Factory-plans.pdf"} download>{t("Drawings · PDF","圖說 · PDF")}</a>
      <a className={p.text} href={files+"Beam-review.xlsx"} download><StrideIcon name="down"/>{t("Workbook · XLSX","鋼筋表 · XLSX")}</a></div>
    </section>
    <div className={s.more}>
      <details><summary>{t("What to send and what you receive","需要哪些圖說？會收到哪些檔案？")}<StrideIcon name="chevron"/></summary>
        <dl>{[[t("You send","您提供"),text.input],[t("You get","我們交付"),text.output],[t("Review","工程複核"),text.review]].map(([a,b])=><div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></details>
      <details><summary>{t("Drawing source, counts and limits","圖說來源、計算範圍與限制")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Example","案例")}</dt><dd>{t("Precision Works is a fictional four-storey reinforced concrete factory created by PrimeStride AI. The plans, schedules and 3D views share one model. This exercise illustrates the workflow and does not test extraction accuracy.","精密製造廠是首越人工智慧自行建立的虛構四層鋼筋混凝土廠房。圖說、鋼筋表及 3D 示意共用同一模型，用來說明複核流程，無法據此評估辨識準確率。")}</dd></div>
          <div><dt>{t("Drawings","圖說")}</dt><dd>{t("Pages 1–4 show the R02 plans. Pages 5–12 list the R01 beam details. Each level has 58 spans, including the roof level. Quantities use R02 pending review.","第 1 至 4 頁為 R02 平面圖，第 5 至 12 頁為 R01 梁詳表。2F、3F、4F 與 RF 各有 58 跨。暫採 R02 估算，待工程師複核。")}</dd></div>
          <div><dt>{t("Open items","待確認事項")}</dt><dd>{t("Review the width of C4 for 2G15 and 2G16, the steel continuity for 3B10 and the paired hoops for 4G09.","核對 2G15 與 2G16 共用的 C4 柱寬、3B10 的接續方式及 4G09 的雙箍尺寸。")}</dd></div>
          <div><dt>{t("Assumptions","計算假設")}</dt><dd>{t("The sample assumes 40 mm cover. Single stirrup lengths follow the rounded centreline with a 32 mm radius. Each end starts 50 mm from the support face.","範例假設保護層厚度為 40 mm，單箍沿中心線計長，轉角半徑 32 mm。兩端第一道箍筋距支承面 50 mm。")}</dd></div>
        </dl>
      </details>
    </div>
    <p className={v.limit}>{t("Review only. The 3D cage is schematic. Net quantities exclude anchorage, laps, hook allowances and waste. Engineer approval is required before ordering, cutting or construction.","僅供複核。3D 模型為配筋示意。淨量未計錨定、搭接、彎鉤及損耗。採購、下料與施工前，須由工程師確認。")}</p>
    <div className={s.contact}><div><h2>{t("Which floor are you pricing?","您正在估算哪一層？")}</h2>
      <p>{t("Bring a redacted plan and its beam details. We’ll agree on the measurement basis and the checks your estimator needs.","請準備已遮蔽敏感資訊的平面圖和梁配筋詳圖，我們會與您確認計算基準及估算人員的複核方式。")}</p></div>
      <Link className={p.primary} href={"/"+locale+"/contact?p=construction&service=structural"}>{t("Discuss a sample floor","討論單層試作")}<StrideIcon name="next"/></Link>
    </div>
  </div>
}
