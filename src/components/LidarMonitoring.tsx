"use client";
import CrasReview from "./CrasReview";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";
import { services } from "@/content/construction";
import Profile, { type Section } from "./TerrainSection";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import m from "./LidarMonitoring.module.css";

// The single-survey example downloads its point sample only when requested.
const TwinPeaks = dynamic(() => import("./LidarViewer"));
const explorer = "/construction/lidar/hualien.html";
type Terrain = {
  read(): Section;
  select(row: number, col: number, layer: number): void;
  file(kind: "csv" | "dxf"): string;
};
type Frame = Window & { hualien?: Terrain };
const number = (n: number) => n.toLocaleString("en-US");

export default function LidarMonitoring({ locale }: {locale: Locale}) {
  const zh = locale === "zh";
  const t = (en: string, tw: string) => zh ? tw : en;
  const service = services.find(item => item.id==="lidar")![locale];
  const frame = useRef<HTMLIFrameElement>(null);
  const [data, setData] = useState<Section | null>(null);
  const [single, setSingle] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const base = explorer+"?lang="+locale;
  const destination = data ? base+"&row="+data.row+"&col="+data.col+"&layer="+data.layer : base;
  const api = () => (frame.current?.contentWindow as Frame | null)?.hualien;
  useEffect(()=>{
    const el=frame.current;
    if(!el) return;
    let attached: Window | null=null;
    const sync=()=>{const current=api(); if(current) setData(current.read());};
    function connect(){
      attached?.removeEventListener("sectionchange",sync);
      attached=el?.contentWindow ?? null;
      attached?.addEventListener("sectionchange",sync);
      setUnavailable(!api());
      sync();
    }
    el.addEventListener("load",connect);
    if(api())connect();
    return ()=>{el.removeEventListener("load",connect);attached?.removeEventListener("sectionchange",sync);};
  },[locale]);
  function select(row: number, col: number, layer=2){
    api()?.select(row,col,layer);
  }
  function save(kind: "dxf" | "csv"){
    const terrain=api();
    if(!terrain)return;
    const mime=kind==="csv" ? "text/csv;charset=utf-8" : "application/dxf";
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([terrain.file(kind)],{type:mime}));
    link.download="Hualien-N"+terrain.read().north+(kind==="csv"?"-heights.csv":"-profile.dxf");
    document.body.append(link);link.click();link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }

  return <div className={s.page}><div className={p.width}>
    <nav className={s.crumbs+" "+m.crumbs} aria-label={t("Breadcrumb","頁面導覽")}>
      <Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{t("Services","工程服務")}</Link>
      <span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
    </nav>
    <CrasReview zh={zh}/>
    <section id="demo" style={{scrollMarginTop:95}} className={s.hero+" "+m.hero} aria-labelledby="lidar-title">
      <div className={s.intro}>
        <h2 id="lidar-title" style={{fontSize:"clamp(2rem,3.6vw,4rem)",lineHeight:1.16}}>{t("Which slope should you recheck","哪一處邊坡該優先複測")}<span>{t("?","？")}</span></h2>
        <p>{t("Compare the 2015 and 2023 LiDAR terrain models along the Lele River in Hualien. Select a point on the slope to see both elevations on one cross-section.",
          "比對花蓮樂樂溪流域 2015 年與 2023 年的光達地形模型。點選坡面，在同一張斷面圖上對照兩期高程，安排現勘順序。")}</p>
        <div className={s.actions+" "+m.actions}>
          <a className={p.primary} href={destination} target="_blank" rel="noopener"
            aria-label={t("Explore Hualien in 3D in a new tab","另開分頁探索花蓮 3D 地形")}>
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/></svg>
            {t("Hualien in 3D","探索花蓮 3D 地形")}
          </a>
          <a className={s.watch} href="#section">{t("Section A–B","查看 A–B 斷面")}</a>
        </div>
      </div>
      <figure className={s.figure+" "+m.figure}>
        <iframe ref={frame} className={m.viewport} src={base+"&view=inline"}
          title={t("Interactive LiDAR terrain of the Lele River basin in Hualien","花蓮樂樂溪流域光達互動地形")} />
        <figcaption>
          <div className={s.modes} role="group" aria-label={t("Terrain layer","地形圖層")}>
            {[0,2,1].map(k=><button key={k} type="button" aria-pressed={(data?.layer??2)===k} disabled={!data}
              onClick={()=>data&&select(data.row,data.col,k)}>{k===2?t("Change","高程差"):k?"2023":"2015"}</button>)}
          </div>
          <span>{unavailable ? t("Use the full 3D viewer above.","請開啟完整 3D 地圖。") :
            t("Drag to rotate · Select a point to move A–B","拖曳旋轉地形，點選坡面移動斷面")}</span>
        </figcaption>
      </figure>
    </section>
    <section id="section" className={s.findings+" "+m.section} aria-labelledby="section-title">
      <div className={s.results}>
        <h2 id="section-title">{t("One valley, two surveys","同一條河谷，兩期地形")}<span>{t(".","。")}</span></h2>
        <p>{t("Drag along the profile to check any of the 121 points against the CSV. In the Lele River valley, orange marks lower elevations and mint marks higher ones in 2023. The map highlights groups of five or more adjoining cells with differences of at least 10 m.",
          "沿斷面圖拖曳，從 121 個取樣點選一處，對照 CSV 中的節點編號。樂樂溪流域圖上，橘色代表 2023 年高程較低，綠色代表較高。地圖只標示高程差達 10 公尺且至少 5 格相連的區域。")}</p>
        <div className={m.position}>
          <label htmlFor="line">{t("Move section A–B","移動斷面 A–B")}</label>
          <output htmlFor="line">N {number(data?.north??2586820)} m</output>
        </div>
        <input id="line" className={m.slide} type="range" min="0" max="100" step="1" disabled={!data}
          value={100-(data?.row??39)} aria-valuetext={"N "+number(data?.north??2586820)+" m"}
          onChange={e=>{if(data) select(100-Number(e.target.value),data.col,data.layer);}}/>
        <div className={m.examples}>
          <button type="button" disabled={!data} aria-pressed={data?.row===39 && data.col===31}
            onClick={()=>select(39,31)}>{t("Lower ground","高程降低處")}</button>
          <button type="button" disabled={!data} aria-pressed={data?.row===39 && data.col===55}
            onClick={()=>select(39,55)}>{t("Higher ground","高程升高處")}</button>
        </div>
      </div>
      <div>
        {data ? <Profile data={data} zh={zh} select={col=>select(data.row,col,data.layer)}/> :
          <div className={m.loading}>{unavailable ? <a href={base}>{t("Open the terrain viewer","開啟地形圖")}</a> : t("Loading the section…","正在載入斷面…")}</div>}
        <div className={m.exports}>
          <button type="button" disabled={!data} onClick={()=>save("dxf")}><StrideIcon name="down"/>{t("CAD section","斷面圖")} <span>DXF</span></button>
          <button type="button" disabled={!data} onClick={()=>save("csv")}><StrideIcon name="down"/>{t("Elevations","高程表")} <span>CSV</span></button>
        </div>
      </div>
    </section>
    <p className={m.note}>{t("This 20 m grid helps identify areas for review. A surveyor needs to check alignment against ground control before you use the differences for engineering decisions.",
      "本例採用 20 公尺網格，適合初步篩選複查位置。用於工程判斷前，須由測量人員以控制點確認兩期資料的套合精度。")}</p>
    <div className={s.more+" "+m.more}>
      <details>
        <summary>{t("How can we use this on an infrastructure project?","哪些工程可以用這項服務？")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Roads and slopes","道路與邊坡")}</dt><dd>{service.example}</dd></div>
          <div><dt>{t("Riverbanks","河岸與堤防")}</dt><dd>{t("Compare channel sections before and after a storm to locate stretches of bank that warrant a closer survey.","比對風雨前後的河道斷面，找出需要加密測量的河岸或堤防周邊。")}</dd></div>
          <div><dt>{t("Earthworks","土方工程")}</dt><dd>{t("Compare a site survey with the previous surface or a design model to estimate cut and fill within the agreed boundary.","依工區範圍比對施工前後的地形，或對照設計面，估算挖填方量。")}</dd></div>
        </dl>
      </details>
      <details><summary>{t("What do we send and what do we receive?","需要提供哪些資料？可以拿到什麼？")}<StrideIcon name="chevron"/></summary>
        <dl>{[ [t("You provide","您提供"),service.input], [t("We deliver","我們交付"),service.output],
          [t("Quality checks","品質檢查"),service.review] ].map(([label,copy])=><div key={label}><dt>{label}</dt><dd>{copy}</dd></div>)}</dl>
      </details>
      <details id="twin-peaks" onToggle={e=>{if(e.currentTarget.open)setSingle(true);}}>
        <summary>{t("Only have one scan? Try the Twin Peaks point cloud","只有一期資料？試用舊金山雙峰點雲範例")}<StrideIcon name="chevron"/></summary>
        {single && <TwinPeaks locale={locale}/>}
      </details>
      <details id="sources">
        <summary>{t("How did we measure change in Hualien?","花蓮案例如何計算高程變化？")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Source years","資料年份")}</dt><dd>{t("We compared 4.8 km² of LiDAR-derived terrain from sheets 96194046 and 96194047. Their headers list 2015 and 2023 as source production years. The exact flight dates are unconfirmed.",
          "比對圖幅 96194046 與 96194047 內共 4.8 平方公里的光達地形。圖幅標頭記載的原始資料生產年份為 2015 與 2023 年，實際飛航日期尚未確認。")}</dd></div>
          <div><dt>{t("Screening rule","篩選方式")}</dt><dd>{t("We averaged the four corner differences of each 20 m square. We kept groups of at least five touching squares with a difference of 10 m or more in the same direction, including diagonal neighbours. In the full viewer you can change this filter.",
          "每個 20 公尺網格取四角高程差的平均值。保留至少五格相連（含對角）、變化方向一致且高程差達 10 公尺的區塊。完整 3D 地圖可調整門檻。")}</dd></div>
          <div><dt>{t("Survey limits","使用限制")}</dt><dd>{t("Both models use TWVD2001 heights. We compared matching grid coordinates across TWD97[2010] and TWD97[2020] without adjusting for the different reference frames. The results alone cannot establish ground movement or its cause.",
          "兩期高程均採 TWVD2001。平面坐標分別採用 TWD97[2010] 與 TWD97[2020]，本例以相同網格坐標直接比對，未進行基準轉換。僅憑高程差無法判定地表位移或成因。")}</dd></div>
          <div><dt>{t("Source credits","資料來源")}</dt><dd className={m.credits}>
            <a href="https://data.gov.tw/dataset/167387">內政部地政司 2024 · 2018年版全臺灣及澎湖地區20公尺網格DTM資料</a>
            <a href="https://data.gov.tw/dataset/169807">內政部地政司 2024 · 2024年版全臺灣20公尺網格數值地形模型DTM資料</a>
            {t("These data are available for use under the terms of the ","此開放資料依政府資料開放授權條款進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。")}
            <a href="https://data.gov.tw/license">{t("Open Government Data License v1.0","政府資料開放授權條款第 1 版")}</a>
            {t(". PrimeStride AI combined the grids and calculated the differences.","。首越人工智慧進行圖幅拼接與高程差計算。")}
          </dd></div>
        </dl>
      </details>
    </div>
    <section className={s.contact}>
      <div><h2>{t("What do you need to monitor?","您想追蹤哪一段地形的變化？")}</h2>
        <p>{t("Tell us which road, riverbank or site you’re reviewing and when it was surveyed. We’ll check what the data can show and suggest sections to compare.",
          "提供道路里程、河岸位置或工區範圍，以及現有的測量日期。我們會先確認資料能判讀哪些變化，再建議適合比對的斷面位置。")}</p></div>
      <Link className={p.primary} href={"/"+locale+"/contact?p=construction&service=lidar"}>{t("Discuss your surveys","討論測量資料")}</Link>
    </section>
  </div></div>;
}

