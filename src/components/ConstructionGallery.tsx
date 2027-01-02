"use client";

import { brand } from "@/content/brand";
import ServiceExamples from "./ServiceExamples";
import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n";
import { services, type Film } from "@/content/construction";
import { serviceInquiries } from "@/content/serviceInquiries";
import ConstructionFilm, { duration, filmTitles } from "./ConstructionFilm";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ConstructionGallery.module.css";

export default function ConstructionGallery({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [tab,setTab] = useState(0);
  const [film, setFilm] = useState<Film | null>(null);
  const contact = `/${locale}/contact?p=construction`;
  const names = filmTitles(locale);
  const detailPages = Object.fromEntries(serviceInquiries.map(({id,slug})=>[id,`/${locale}/services/${slug}`]));

  const records = zh ? [
    ["structural","新舊平面圖、梁詳圖，可附報價明細","鋼筋數量增減表、3D 配筋示意與報價待核項目"],
    ["aerial","含座標的正射影像與製圖規範","DXF 圖層與逐項面積表，另列遮蔽處"],
    ["bridge","橋檢照片、構件編號與檢測表單","依構件編排的照片、疑似劣化標註與檢測清冊"],
    ["tunnel","各期襯砌影像與里程紀錄","異狀套繪圖、歷次量測值與待複查位置"],
    ["lidar","建物點雲與 IFC 模型，或兩期地形資料","模型差異清單、DXF 斷面，或兩期高程差異圖"],
    ["site","不同日期的工地、空拍或衛星影像","變遷範圍圖及建議現勘位置"],
    ["annotation","影像、點雲與類別定義","COCO 或 YOLO 標註檔、標註原則與品質摘要"]
  ] : [
    ["structural","Plan revisions, beam details and an optional bill of quantities","Steel quantity changes, 3D views and bill items to recheck"],
    ["aerial","Georeferenced imagery and layer standards","DXF outlines linked to measured areas, with hidden edges flagged"],
    ["bridge","Photos, component IDs and inspection forms","Marked photos and a register of possible defects by component"],
    ["tunnel","Lining images and chainage for each visit","Defect overlays, measurements by date and locations to revisit"],
    ["lidar","A building scan and IFC file, or two terrain surveys","Scan discrepancies and DXF sections, or a terrain change map"],
    ["site","Dated site, drone or satellite images","A change map and a shortlist of locations to check on site"],
    ["annotation","Images or scans and class definitions","COCO or YOLO files, labeling rules and a quality summary"]
  ];
  const checks = zh ? [
    ["從數量表查回圖說", "以 2G15 為例，平面圖第 1 頁與梁詳表第 5 頁採用不同柱寬。複核表並列兩個版次，方便估價人員確認該用哪個淨跨。"],
    ["算不出來的重量，先留白", "4G09 的雙箍共 110 支。圖說缺少箍筋寬度與重疊尺寸，因此只列支數，另將缺漏尺寸列為待確認事項。"],
    ["原始紀錄與判讀結果並列", "檢測清冊保留構件編號與原始照片，並標出疑似異狀。由您的檢測人員核對現場狀況，確認尺寸與評等。"],
    ["先約定資料處理方式", "我們以自行部署的模型處理您的檔案，不會傳送到外部 AI 服務。收件前先以書面確認處理地點、存取權限與刪除時間，也可簽署保密協議。"],
  ] : [
    ["Trace a quantity to its drawing", "For beam 2G15, the plan on page 1 and the detail on page 5 use different column widths. The review sheet shows both so your estimator can check the span."],
    ["See why a weight is blank", "You can count 110 hoops on beam 4G09. The drawings leave out their widths and overlap, so the schedule lists the count and flags the dimensions needed to estimate weight."],
    ["Check a finding against the photo", "Each bridge record links the observation to its component and original photo. Your inspector can check the location on site and confirm the measurements and rating."],
    ["Agree on data handling first", "We run the models ourselves. We keep your files out of external AI services and agree in writing on processing location, access and deletion. We can sign an NDA first."],
  ];

  function playButton(key: Film) {
    return (
      <button type="button" className={s.play} aria-haspopup="dialog"
        aria-label={`${zh ? "播放影片" : "Play video"} — ${names[key]}`} onClick={() => setFilm(key)}>
        <StrideIcon name="play" />{duration[key]}
      </button>
    );
  }

  return (
    <section className={`${p.gallery} ${s.services}`} aria-labelledby="services-title">
      <div className={s.intro}>
        <div>
          <p className={s.kicker}>{zh ? "工程資料分析與複核" : "Engineering data services"}</p>
          <h1 id="services-title" className={s.heading}>
            {zh ? <>從圖說到現場，<br />看清每一處變化<span>。</span></> :
              <>See what changed<br />on paper and on site<span>.</span></>}
          </h1>
          <p className={s.promise}>{brand[locale].promise}</p>
        </div>
        <div>
          <p className={s.summary}>
            {zh ? "圖說改版，報價要重算哪些項目？現場掃描與 BIM 有哪些出入？我們用您現有的資料整理差異清單，讓每一筆都能回查原始檔。"
              : "Which quote items need updating? Where does a scan differ from BIM? We check your drawings, photos and scans and link each finding to the source your team needs to review."}
          </p>
          <div className={s.ctas}>
            <a className={p.primary} href="#examples" onClick={()=>setTab(0)}>
              {zh ? "查看七項服務" : "Explore all seven services"} <StrideIcon name="down" />
            </a>
            <Link className={p.text} href={contact}>
              {zh ? "討論您的專案" : "Discuss a project"} <StrideIcon name="next" />
            </Link>
          </div>
        </div>
      </div>
      <ServiceExamples tab={tab} setTab={setTab} locale={locale} pages={detailPages}/>
      <section className={s.directory} aria-labelledby="outputs">
        <h2 id="outputs">{zh ? "您提供的資料與交付成果" : "What you send and what you get"}</h2>
        <div className={s.columns} aria-hidden="true">
          <span>{zh?"服務項目":"Service"}</span><span>{zh?"您提供":"You send"}</span><span>{zh?"我們交付":"You get"}</span>
        </div>
        {records.map(([id,input,output])=>{
          const service=services.find(v=>v.id===id)!;
          return <article key={id} id={id==="aerial"?"zhoumei":id} className={s.record}>
            <h3><Link href={detailPages[id]}>{service[locale].name}<StrideIcon name="next"/></Link></h3>
            <p><strong>{zh?"您提供":"You send"}</strong>{input}</p>
            <p><strong>{zh?"我們交付":"You get"}</strong>{output}</p>
            {service.video && playButton(service.video)}
          </article>
        })}
      </section>
      <div className={s.checks}>
        <h2>{zh ? "這個數字是怎麼算出來的？" : "Where did that number come from?"}</h2>
        <ol>
          {checks.map(([title, body],i) => <li key={title}>
            <h3>{title}</h3><p>{body}</p>
            {i===0 && <a className={s.proof} href="/construction/beams/2F-X15.pdf" download>{zh?"下載 2G15 複核表":"2G15 review sheet"} · PDF <StrideIcon name="down"/></a>}
            {i===1 && <Link className={s.proof} href={detailPages.structural+"#hoops"}>{zh?"查看 4G09 鋼筋表":"Check the 4G09 schedule"} <StrideIcon name="next"/></Link>}
            {i===2 && <Link className={s.proof} href={detailPages.bridge+"#joint"}>{zh?"核對 TW08 原圖":"Review photo TW08"} <StrideIcon name="next"/></Link>}
          </li>)}
        </ol>
        <p className={s.lead}>
          {zh ? "首越源自工程研究。創辦人 Abdoulie Fatty 博士（國立臺灣科技大學）曾研究如何從空拍影像辨識建物，以及從工程文件擷取資料。"
            : "PrimeStride AI has its roots in engineering research. Founder Dr. Abdoulie Fatty (PhD, National Taiwan University of Science and Technology) worked on identifying buildings in aerial images and on extracting data from engineering documents."}
          {" "}<Link href={`/${locale}/about`}>{zh ? "認識團隊" : "Meet the team"}</Link>
        </p>
      </div>
      <div className={s.start}>
        <div>
          <h2>{zh ? "您的專案，最想先釐清哪個問題？" : "What would you like to check first?"}</h2>
          <p>{zh ? "先挑一層樓、一座橋或一處工地。用 15 分鐘討論一份已遮蔽敏感資訊的範例，確認試作範圍、交付格式與驗收方式。開始前，您會先收到報價和交付日期。" :
            "Start with one floor, one bridge or one site. In a 15-minute call, we’ll review a redacted sample, agree on a format and decide how to check the results. You’ll get a quote and delivery date before work starts."}</p>
        </div>
        <Link className={p.primary} href={contact}>
          {zh ? "預約 15 分鐘專案討論" : "Request a 15-minute call"} <StrideIcon name="next" />
        </Link>
      </div>

      {film && <ConstructionFilm film={film} locale={locale} onClose={() => setFilm(null)} />}
    </section>
  );
}

