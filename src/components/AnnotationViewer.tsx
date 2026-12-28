"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { services } from "@/content/construction";
import { bounds, labels, highlights, licenseFor, photoRoot, photos, type Status } from "@/content/annotation";
import type { Locale } from "@/i18n";
import { annotationDownload, cocoRow, yoloRow } from "./annotationExport";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import a from "./AnnotationViewer.module.css";

type View = "image" | "boxes" | "masks";
type Stage = "draft" | "fixed" | "photo";
type Decision = {status: Status; fixed: boolean};

function EquipmentImage({ index, locale, mode, draft=false, zoom=false, hero=false }:{
  index:number; locale:Locale; mode:View; draft?:boolean; zoom?:boolean; hero?:boolean;
}) {
  const {width:w,height:h,file}=photos[index];
  const regions=labels(index,draft);
  const detail = ["252 249 410 270","630 490 1160 784","322 329 956 660"][index];
  const viewBox=zoom?detail:[0,0,w,h].join(" ");
  const zh=locale==="zh";
  const alt = photos[index][locale].alt;
  return <div className={a.scene} data-hero={hero}>
    <svg viewBox={viewBox} role="img" aria-label={alt} preserveAspectRatio="xMidYMid meet">
      <image href={photoRoot+file} width={w} height={h}/>
      {mode!=="image" && <>
        <rect width={w} height={h} fill="#0a1122" opacity={hero ? .16 : .12}/>
        {regions.map((region,j)=>{
          const color=region.label==="dump_truck"?"#ffca62":"#5dffe0";
          const [x,y,width,height]=bounds(region);
          return <g key={j} fill={color} fillOpacity={mode==="masks" ? .27 : .07} stroke={color}
            strokeWidth={hero?2.4:2.1} strokeLinejoin="round" className={a.outline}>
            {mode==="boxes" ?
              <rect x={x} y={y} width={width} height={height} vectorEffect="non-scaling-stroke"/> :
              region.polygons.map((pts,k)=><polygon key={k} points={pts.join(" ")} vectorEffect="non-scaling-stroke"/>)}
          </g>;
        })}
        {!hero && draft && index<2 && <polygon points={highlights[index].join(" ")}
          fill="#ff4d41" fillOpacity=".6" stroke="#fff" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke"/>}
        {!hero && index===2 && regions.map((r,j)=>{
          const [x,y,width,height]=bounds(r);
          const cx=x+width/2, cy=y+height*.57;
          return <g key={j}><rect x={x} y={y} width={width} height={height} fill="none" stroke={draft?"#ff8774":"#bafff4"}
            strokeDasharray="6 5" vectorEffect="non-scaling-stroke" strokeWidth="2"/>
            <circle cx={cx} cy={cy} r={zoom?29:52} fill="#101623"/>
            <text fill="white" x={cx} y={cy} dominantBaseline="central" textAnchor="middle" fontSize={zoom?34:62} fontWeight={700}>{j+1}</text>
          </g>;
        })}
      </>}
    </svg>
    {hero && mode!=="image" && <>
      <span className={a.excavator}><i/>{zh?"挖土機":"Excavator"}</span>
      <span className={a.truck}><i/>{zh?"傾卸卡車":"Dump truck"}</span>
    </>}
  </div>;
}

function DownloadIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5"/>
  </svg>;
}

function Download({ zh, review, children }: {zh:boolean; review:Status[]|null; children:React.ReactNode}) {
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  async function run() {
    setFailed(false); setBusy(true);
    try { await annotationDownload(review,zh); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return <>
    <button type="button" className={a.download} onClick={run} disabled={busy || (review!==null && !review.includes("accepted"))}>
      <DownloadIcon/>{busy ? (zh?"準備中…":"Preparing…") : children}
    </button>
    {failed && <p role="alert">{zh?"無法下載照片，請重試。":"Couldn’t load the photos. Please try again."}</p>}
  </>;
}

export default function AnnotationViewer({locale}:{locale:Locale}) {
  const zh=locale==="zh";
  const t=(en:string,tw:string)=>zh?tw:en;
  const service=services.find(row=>row.id==="annotation")![locale];
  const [mode,setMode]=useState<View>("masks");
  const [index,setIndex]=useState(0);
  const [decisions,setDecisions]=useState<Decision[]>(()=>photos.map(()=>({status:"pending",fixed:false})));
  const [stage,setStage]=useState<Stage>("draft");
  const [zoom,setZoom]=useState(false);
  const reviewStage=useRef<HTMLDivElement>(null);
  const download=useRef<HTMLDivElement>(null);
  const selected=photos[index], text=selected[locale], row=decisions[index];
  const viewingFix=stage==="fixed";
  const corrected=labels(index);
  const statuses=decisions.map(d=>d.status);
  const approved=statuses.filter(s=>s==="accepted").length;
  const held=statuses.filter(s=>s==="hold").length;
  const count=decisions.reduce((n,d,j)=>n+(d.status==="accepted" ? labels(j).length:0),0);
  const stateNames={pending:t("Pending","待複核"),accepted:t("Approved","已核准"),hold:t("On hold","待確認")};
  function select(i:number) {
    setIndex(i); setStage(decisions[i].fixed?"fixed":"draft"); setZoom(false);
  }
  function update(fixed:boolean,status:Status="pending"){
    setDecisions(prev=>prev.map((r,i)=>i===index?{fixed,status}:r));
    setStage(fixed?"fixed":"draft");
  }
  function decide(status:"hold"|"accepted"){
    const fixed=status==="accepted" || row.fixed;
    update(fixed,status);
    const next=[1,2].map(n=>(index+n)%3).find(j=>statuses[j]==="pending");
    if(next!==undefined) {
      select(next);
      if(window.innerWidth<=940) reviewStage.current?.scrollIntoView({block:"start"});
    } else {
      setZoom(false);
      download.current?.scrollIntoView({block:"center"});
    }
  }

  return <div className={s.page}><div className={p.width}>
    <nav className={s.crumbs} aria-label={t("Breadcrumb","頁面導覽")}>
      <Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{t("Services","工程服務")}</Link>
      <span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
    </nav>
    <section className={s.hero+" "+a.hero}>
      <div className={s.intro}>
        <h1>{t("Where does the excavator end","挖土機的輪廓該畫到哪裡")}<span>{t("?","？")}</span></h1>
        <p>{t("Should falling soil count as part of the machine? Compare the draft and corrected outlines, review three site photos and export the approved labels in COCO and YOLO formats.",
          "從鏟斗落下的土石也要圈進去嗎？比對修正前後的輪廓，複核三張工地照片，再將核准的標註匯出成 COCO 與 YOLO 檔案。")}</p>
        <div className={s.actions+" "+a.actions}>
          <a href="#review" className={p.primary}>{t("Review 3 photos","試著複核 3 張照片")}</a>
          <Download zh={zh} review={null}>{t("Sample ZIP","下載範例 ZIP")}</Download>
        </div>
      </div>
      <figure className={s.figure}>
        <EquipmentImage index={0} locale={locale} mode={mode} hero/>
        <figcaption>
          <div className={s.modes+" "+a.modes} role="group" aria-label={t("Annotation view","標註顯示方式")}>
            {(["image","boxes","masks"] as const).map((m,i)=>
              <button key={m} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)}>
                {zh?["原圖","邊界框","遮罩"][i]:["Photo","Boxes","Masks"][i]}
              </button>)}
          </div>
          <span aria-live="polite">{zh?{image:"工地原始照片",boxes:"每台機具的位置",masks:"沿機具外緣標註"}[mode]:
            {image:"Original site photo",boxes:"Locate each machine",masks:"Trace each machine"}[mode]}</span>
        </figcaption>
      </figure>
    </section>

    <section id="review" className={a.review} aria-labelledby="review-title">
      <h2 id="review-title">{t("What belongs in the label","哪些部分要標進去")}<span>{t("?","？")}</span></h2>
      <p>{t("Try three prepared drafts. Check each highlighted area against the rule, then approve the correction or hold the photo for a second review.",
        "試著複核三張預先製作的初稿。依照規則檢查標示範圍，修正後核准，或把有疑問的照片留待確認。")}</p>
      <div className={a.workspace} ref={reviewStage}>
        <div className={a.visual}>
          <div className={a.film} role="group" aria-label={t("Select a photo","選擇照片")}>
            {photos.map((item,i)=>
              <button type="button" key={item.file} aria-pressed={index===i} onClick={()=>select(i)}>
                <img src={photoRoot+item.file} alt="" width={80} height={52} loading="lazy"/>
                <span>{item[locale].name}<small data-status={statuses[i]}>{stateNames[statuses[i]]}</small></span>
              </button>)}
          </div>
          <div className={a.reviewImage}>
            <EquipmentImage index={index} locale={locale} draft={stage==="draft"} mode={stage==="photo"?"image":"masks"} zoom={zoom}/>
            <button type="button" className={a.zoom} aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>
              <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8"/>{!zoom&&<path d="M10 6v8"/>}
              </svg>
              {zoom?t("Full photo","完整照片"):t("Zoom in","放大細節")}
            </button>
          </div>
          <div className={a.switches}>
            <div role="group" className={s.modes+" "+a.modes} aria-label={t("Compare labels","比較標註")}>
              {(["photo","draft","fixed"] as const).map((m,j)=><button type="button" key={m} aria-pressed={stage===m}
                onClick={()=>setStage(m)}>{zh?["原圖","初稿","修正預覽"][j]:["Photo","Draft","Correction"][j]}</button>)}
            </div>
            <span>{stage==="photo"?selected.width+" × "+selected.height :
              stage==="draft"?<><i/>{index===2?t("Check the shared box","請檢查共用的邊界框"):t("Check this area","請檢查紅色區域")}</>:
              t("2 separate labels","2 筆獨立標註")}</span>
          </div>
        </div>
        <div className={a.decision}>
          <div aria-live="polite">
            <span className={a.step}>{zh ? "第 "+(index+1)+" 張，共 3 張" : "Photo "+(index+1)+" / 3"}</span>
            <h3>{text.question}</h3>
            <p>{text.rule}</p>
            {viewingFix && <p className={a.result}>{text.result}</p>}
            <details className={a.record} key={index}>
              <summary>{t("Preview corrected labels","預覽修正後的標註資料")}</summary>
              <small>{selected.file} · {t("COCO boxes in pixels, YOLO values normalized. Only approved photos enter the review ZIP.","COCO 邊界框以像素表示，YOLO 坐標已正規化。複核 ZIP 僅收錄核准的照片。")}</small>
              {corrected.map((region,j) => {
                const record=cocoRow(index,region,j);
                return <div key={record.id}>
                  <strong>{region.label} · ID {record.id}</strong>
                  <code>COCO [{record.bbox.join(", ")}]</code>
                  <code>YOLO {yoloRow(index,region)}</code>
                </div>;
              })}
            </details>
          </div>
          <div className={a.tools}>
            {row.status==="pending" && (!row.fixed ?
              <button type="button" className={p.primary} onClick={()=>update(true)}>{text.action}</button> :
              viewingFix ? <button type="button" className={p.primary} onClick={()=>decide("accepted")}>{t("Approve photo","核准這張照片")}</button> :
              <button type="button" className={p.primary} onClick={()=>setStage("fixed")}>{t("View correction","查看修正結果")}</button>)}
            {row.status!=="pending" && <button type="button" className={p.primary} onClick={()=>update(row.fixed)}>{t("Reopen","重新複核")}</button>}
            {row.status==="pending" && <button type="button" className={a.simple} onClick={()=>decide("hold")}>{t("Hold for review","留待確認")}</button>}
            {row.fixed && row.status==="pending" && <button type="button" className={a.simple} onClick={()=>update(false)}>{t("Undo","復原")}</button>}
          </div>
          <div className={a.export} ref={download}>
            <div className={a.stats} role="status">
              {t(approved+" of 3 approved", "已核准 "+approved+" / 3 張")}
              <span>{held>0?t(held+" on hold",held+" 張待確認"):t(count+" labels",count+" 筆標註")}</span>
            </div>
            <div className={s.track}><div style={{width:approved/3*100+"%"}}/></div>
            <Download zh={zh} review={statuses}>{t("Download approved ZIP","下載已核准的資料 ZIP")}</Download>
            <small>{t("The ZIP includes approved photos and labels plus a log of all three decisions. Download before leaving or switching languages.",
              "僅收錄已核准的影像與標註，另附三張照片的複核紀錄。離開頁面或切換語言前請先下載。")}</small>
          </div>
        </div>
      </div>
    </section>

    <section className={a.delivery} aria-labelledby="delivery-title">
      <div>
        <h2 id="delivery-title">{t("What your team receives","交付給你的資料")}<span>{t(".","。")}</span></h2>
        <p>{t("Open the full example to match each image to its labels, the rules behind them and the review log.",
          "下載完整範例，逐張對照原圖、標註結果、判讀規則與複核紀錄。")}</p>
        <Download zh={zh} review={null}>{t("Full sample ZIP · 3 photos","完整範例 ZIP · 3 張照片")}</Download>
      </div>
      <dl className={a.inventory}>
        <div><dt>COCO JSON</dt><dd>{t("A polygon and box for each machine","每台機具的多邊形與邊界框")}</dd></div>
        <div><dt>YOLO TXT</dt><dd>{t("Detection boxes and class IDs","偵測框與類別編號")}</dd></div>
        <div><dt>review.csv</dt><dd>{t("Decisions and corrections by photo","每張照片的複核狀態與修正項目")}</dd></div>
        <div><dt>README.txt</dt><dd>{t("Label rules, class names and image credits","標註規則、類別與影像出處")}</dd></div>
      </dl>
    </section>

    <div className={s.more+" "+a.more}>
      <details>
        <summary>{t("How do we keep labels consistent?","如何維持標註的一致性？")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Agree on examples","先確認範例")}</dt><dd>{t("We label a small batch together before scaling up. For a crack dataset, that includes agreeing how to handle joints, stains and shadows.",
            "先以少量影像試標，確認判讀規則後再擴大標註。例如標註裂縫時，先約定如何處理接縫、汙漬與陰影。")}</dd></div>
          <div><dt>{t("Review the drafts","人工複核")}</dt><dd>{t("A reviewer checks the class, boundaries and missing objects. We separate disputed images until the project team resolves them.",
            "複核人員檢查類別、輪廓及是否漏標。有疑義的影像先分開存放，等專案團隊確認。")}</dd></div>
          <div><dt>{t("Check the handoff","交付檢查")}</dt><dd>{service.review}</dd></div>
          <div><dt>{t("This demo","本頁示範")}</dt><dd>{t("The examples use saved outlines with three deliberate review cases. The page runs no live model. The masks approximate details such as handrails. The photos illustrate file formats and are too few to train or evaluate a model.",
            "示範使用事先繪製的輪廓與三個刻意設計的複核情境，網頁不會即時執行模型。扶手等細節以近似輪廓呈現。本例僅說明交付格式，三張照片不足以訓練或評估模型。")}</dd></div>
        </dl>
      </details>
      <details>
        <summary>{t("Can you label other types of engineering data?","除了工地照片，還能標註哪些工程資料？")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Other projects","其他應用")}</dt><dd>{t("We can trace surfaces in ","我們可以在")}<Link href={"/"+locale+"/services/aerial-imagery-to-cad"}>{t("drone imagery","空拍影像")}</Link>{t(", outline potential defects in ", "上描繪鋪面，標示")}<Link href={"/"+locale+"/services/infrastructure-inspection"}>{t("bridge photos","橋梁照片")}</Link>{t(" or classify points in ", "中的疑似異狀，也可為")}<Link href={"/"+locale+"/services/lidar-processing"}>{t("LiDAR scans","光達點雲")}</Link>{t(".","進行分類。")}</dd></div>
          <div><dt>{t("You provide","你提供")}</dt><dd>{service.input}</dd></div>
          <div><dt>{t("We deliver","我們交付")}</dt><dd>{service.output}</dd></div>
        </dl>
      </details>
      <details>
        <summary>{t("Photo credits and licences","影像來源與授權")}<StrideIcon name="chevron"/></summary>
        <dl>
          {photos.map((photo,i)=><div key={photo.file}><dt>{photo[locale].name}</dt><dd>
            <a href={photo.source}>{photo.title}</a> · {photo.credit} · <a href={licenseFor(i).url}>{licenseFor(i).name}</a>
            {photo.source!==photo.commons && <> · <a href={photo.commons}>Wikimedia Commons</a></>}
          </dd></div>)}
        </dl>
        <p className={s.credit}>{t("PrimeStride AI added the example overlays. The original photos are unchanged. No endorsement is implied.",
          "原始照片未經修改，示範標註由首越人工智慧另行加上。影像來源單位並未為本服務背書。")}</p>
      </details>
    </div>
    <section className={s.contact}>
      <div><h2>{t("Which labels do your reviewers disagree on?","團隊對哪些標註最常有不同看法？")}</h2>
        <p>{t("Bring a few redacted images and one tricky example. We’ll agree on the label rules, output format and how to check your first batch.",
          "準備幾張去識別化的影像，再挑一個難判斷的案例。我們一起確認標註規則、交付格式與首批資料的驗收方式。")}</p>
      </div>
      <Link href={"/"+locale+"/contact?p=construction&service=annotation"} className={p.primary}>{t("Discuss a sample batch","討論首批標註")}</Link>
    </section>
  </div></div>;
}
