"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n";
import { courts } from "@/content/zhoumei";
import { services } from "@/content/construction";
import ConstructionFilm, { duration } from "./ConstructionFilm";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import v from "./CourtViewer.module.css";

const folder = "/construction/zhoumei";
const photo = folder + "/courts.png";
const all = (1 << courts.length) - 1;
const number = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
type View = "photo" | "outlines" | "cad";

export default function CourtViewer({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const service = services.find(item => item.id === "aerial")![locale];
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState<View>("outlines");
  const [selected, setSelected] = useState(all);
  const [edge, setEdge] = useState<"east" | "south">("east");
  const included = (idx: number) => Boolean(selected & (1 << idx));
  const chosen = courts.filter((_, index) => included(index));
  const area = chosen.reduce((sum, court) => sum + court.area, 0);
  const modes = [
    ["photo", zh ? "原圖" : "Photo"],
    ["outlines", zh ? "疊圖" : "Outlines"],
    ["cad", "CAD"],
  ] as const;
  function toggle(index: number) {
    setSelected(current => current ^ (1 << index));
    if (view === "photo") setView("outlines");
  }
  const action = zh ? "下載 CAD 圖檔" : "Download CAD";
  const review = folder + "/review.html#" + locale;
  return (
    <div className={s.page}>
      <div className={p.width}>
        <nav className={s.crumbs} aria-label={zh ? "頁面導覽" : "Breadcrumb"}>
          <Link href={`/${locale}/services`}><StrideIcon name="previous" />{zh ? "工程服務" : "Services"}</Link>
          <span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
        </nav>
        <section className={s.hero + " " + v.hero} id="demo" aria-labelledby="court-title">
          <div className={s.intro}>
            <h1 id="court-title">{zh ? "球場重鋪，報價面積怎麼算" : "What area goes in your quote"}<span>{zh ? "？" : "?"}</span></h1>
            <p>{zh ? "這次只重鋪綠色場地，紅色外圍不計。點選臺北洲美的網球場，試算總面積，再對照空拍影像和 CAD 圖上的邊界。" :
              "You’re resurfacing only the green part of each court. Select the courts in Zhoumei, Taipei, to total the area. Check the CAD outlines against the aerial photo."}</p>
            <div className={v.readout} role="status" aria-live="polite" aria-atomic="true">
              <strong>{number.format(area)} <span>m²</span></strong>
              <span>{zh ? `已選 ${chosen.length} / 4 座球場` : `${chosen.length} of 4 courts selected`}</span>
            </div>
            <div className={s.actions}>
              {selected ? (
                <a className={p.primary} href={`${folder}/exports/zhoumei-${selected}.zip`}
                  download={`Zhoumei-${chosen.map(item=>item.id).join("_")}.zip`} data-export={selected}>
                  {action}<StrideIcon name="down" />
                </a>
              ) : <button className={p.primary} disabled>{action}<StrideIcon name="down" /></button>}
              <button className={s.watch} type="button" aria-haspopup="dialog" onClick={() => setPlaying(true)}>
                <StrideIcon name="play" />{zh ? "觀看影片" : "Watch video"}<span>{duration.zhoumei}</span>
              </button>
            </div>
            <small className={v.hint}>{selected ? (zh ? "所選球場的 DXF、PRJ、數量表及頂點坐標表。" : "DXF, PRJ and CSV tables for the selected courts.") :
              (zh ? "請先選取至少一座球場。" : "Select at least one court to download.")}</small>
          </div>
          <figure className={s.figure + " " + v.drawing}>
            <div className={v.viewport}>
              <svg className={v.map} viewBox="20 30 984 770" role="group"
                aria-label={zh ? "洲美球場，可點選各座球場" : "Interactive court selection in Zhoumei"} data-view={view}>
                {view === "cad" ? (
                  <>
                    <defs><pattern id="draft-grid" patternUnits="userSpaceOnUse" width="32" height="32">
                      <path d="M0 32V0H32" stroke="#46506b" strokeWidth="1.3" fill="none" />
                    </pattern></defs>
                    <rect width="1024" height="832" fill="#101628" />
                    <rect width="1024" height="832" fill="url(#draft-grid)" />
                  </>
                ) : <image href={photo} width="1024" height="832" />}
                {view === "outlines" && <rect width="1024" height="832" fill="#0b1225" opacity=".19" />}
                {view !== "photo" && courts.map(({ id, centre, outline, area }, i) => (
                  <g key={id} className={v.court} tabIndex={0} role="button" aria-pressed={included(i)}
                    aria-label={`${id}, ${number.format(area)} ${zh ? "平方公尺" : "square metres"}`}
                    onClick={() => toggle(i)} onKeyDown={e => {
                      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) toggle(i); }
                    }}>
                    <polygon points={outline} />
                    {view === "cad" && outline.split(" ").map(pt => {
                      const [x, y] = pt.split(",").map(Number);
                      return <rect key={pt} x={x-4} y={y-4} width="8" height="8" fill="currentColor" />;
                    })}
                    <g transform={`translate(${centre[0]} ${centre[1]})`}>
                      <rect x="-60" y="-43" width="120" height="86" rx="9" fill="#0b1225" opacity=".93" />
                      <text textAnchor="middle" y="-5" fill="currentColor" fontSize="28" fontWeight="700">{id}</text>
                      <text textAnchor="middle" y="25" fill="white" fontSize="21">{number.format(area)} m²</text>
                    </g>
                  </g>
                ))}
              </svg>
              <div className={s.modes + " " + v.views} role="group" aria-label={zh ? "檢視模式" : "Drawing view"}>
                {modes.map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>{label}</button>
                ))}
              </div>
            </div>
            <div className={v.choices} role="group" aria-label={zh ? "選取球場" : "Choose courts"}>
              {courts.map(({id}, i) => (
                <button key={id} type="button" aria-pressed={included(i)} onClick={() => toggle(i)}>
                  <span aria-hidden="true">{included(i) && <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="m3 8 3.3 3.3L13 4.5" /></svg>}</span>{id}
                </button>
              ))}
              <button type="button" onClick={() => setSelected(selected === all ? 0 : all)}>
                {selected === all ? (zh ? "清除" : "Clear") : (zh ? "全選" : "Select all")}
              </button>
            </div>
            <figcaption>{zh ? "臺北市北投區洲美里 · 2021 年 4 月 22 日" : "Zhoumei, Taipei · 22 Apr 2021"} · BigGIS</figcaption>
          </figure>
        </section>
        <section id="court-review" className={s.findings+" "+v.review} aria-labelledby="review-title">
          <div className={s.results}>
            <h2 id="review-title">{zh ? "C-02 的邊界在哪裡" : "Where does C-02 end"}<span>{zh ? "？" : "?"}</span></h2>
            <p>{zh ? "東側和南側都看得到重複的白線。因為要估算鋪面面積，我們沿著紅綠色交界描繪，在東側內縮處多加了兩個頂點。請用 DXF 圖元代碼 39 核對數量表中的 C-02。" :
              "The east and south edges have double white lines. For resurfacing, we traced the green–red boundary and added two vertices at the step on the east side. Match DXF handle 39 to the C-02 row in the quantity table."}</p>
            <div className={v.record}>
              <span><strong>C-02</strong> · {number.format(courts[1].area)} m² · {courts[1].outline.split(" ").length} {zh ? "個頂點" : "vertices"}</span>
              <a href={folder + "/exports/zhoumei-2.zip"} download="Zhoumei-C-02.zip">
                <StrideIcon name="down" />{zh ? "下載 C-02 圖面與數量表" : "C-02 DXF + CSV"}
              </a>
            </div>
            <p>{zh ? "這份圖依 2021 年影像繪製，尚未經現地測量驗證。設計或計價前，請先核對現況、施作範圍與測量控制點。" :
              "We haven’t verified the 2021 image against a field survey. Before design or pricing, check the work limits and coordinates on site."}</p>
            <a className={s.rank} href={review + "-" + edge} target="_blank" rel="noopener">
              {zh ? "放大檢視 AI 遮罩與 CAD 邊界" : "Inspect the AI mask and CAD edges"}<StrideIcon name="diagonal" />
            </a>
          </div>
          <figure className={s.figure + " " + v.detail}>
            <svg viewBox={edge === "east" ? "405 392 166 112" : "325 520 186 125.5"}
              role="img" aria-label={zh ? "C-02 紅綠色鋪面交界近照" : "C-02 detail showing the fitted boundary between green and red surfacing"}>
              <image href={photo} width="1024" height="832" />
              <polygon points={courts[1].outline} fill="none" stroke="#14121f" strokeWidth="4" vectorEffect="non-scaling-stroke" />
              <polygon points={courts[1].outline} fill="none" stroke="#ffdd74" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              {courts[1].outline.split(" ").map(pt=>{
                const [x,y] = pt.split(",").map(Number);
                return <circle key={pt} cx={x} cy={y} r="1.65" fill="#ffdd74" stroke="#14121f" strokeWidth=".45" />;
              })}
            </svg>
            <figcaption>
              <div className={s.modes} role="group" aria-label={zh ? "查看球場邊界" : "Court edge"}>
                <button type="button" aria-pressed={edge==="east"} onClick={()=>setEdge("east")}>{zh ? "東側" : "East edge"}</button>
                <button type="button" aria-pressed={edge==="south"} onClick={()=>setEdge("south")}>{zh ? "南側" : "South edge"}</button>
              </div>
              <span>{zh ? "黃線為 CAD 邊界" : "Yellow line · CAD boundary"}</span>
            </figcaption>
          </figure>
        </section>
        <div className={s.match}>
          <h3>{zh ? "下載四座球場的完整範例" : "CAD and GIS files for all four courts"}</h3>
          <p>{zh ? "將 DXF 中的球場編號與數量表逐一比對，或在 GIS 軟體中套疊分割遮罩與圖面邊界。範例內含離線檢視器和影片。圖面採 TWD97 二度分帶（中央經線 121 度），單位為公尺。" :
            "Match each DXF outline to its row in the quantity table, or compare the AI masks and fitted edges in GIS. The sample includes the offline viewer and video. The drawing uses TWD97 / TM2 zone 121 (EPSG 3826), in metres."}</p>
        </div>
        <div className={s.files}>
          <a href="/construction/PrimeStride-Zhoumei-CAD-Sample.zip" download><StrideIcon name="down" />{zh ? "下載圖檔、影片與互動範例" : "Download files and demo"} <span>ZIP · 10 MB</span></a>
          <a href={folder + "/Zhoumei-Experiment-01-Review.pdf"} download><StrideIcon name="down" />{zh ? "下載中英雙語報告" : "Download bilingual report"} <span>PDF</span></a>
          <a href={review} target="_blank" rel="noopener"><StrideIcon name="diagonal" />{zh ? "開啟互動檢視器" : "Open layer viewer"}</a>
        </div>
        <div className={s.more}>
          <details>
            <summary>{zh ? "如何從空拍影像算出面積？" : "How did we calculate the area?"}<StrideIcon name="chevron" /></summary>
            <dl>
              <div><dt>{zh ? "定位" : "Locate"}</dt><dd>{zh ? "先選定洲美球場的正射影像範圍，視覺語言模型再找出四座完整的網球場，為每座球場標出三個內部點和四個外部點。" :
                "We selected an orthophoto covering the courts. A vision-language model located four complete courts and marked three points inside and four outside each one."}</dd></div>
              <div><dt>{zh ? "分割" : "Segment"}</dt><dd>{zh ? "SlimSAM 依提示點產生鋪面遮罩，四座合計 1,021.59 平方公尺。場內標線計入，紅色外圍不計。" :
                "SlimSAM used the points to mark the green surfaces. The four masks covered 1,021.59 m², including painted lines and excluding the red surrounds."}</dd></div>
              <div><dt>{zh ? "繪製圖面" : "Fit the edges"}</dt><dd>{zh ? "沿紅綠色交界擬合直線後，四條封閉聚合線共 18 個頂點，平面投影面積為 1,027.66 平方公尺。兩個面積數字來自同一組球場的不同處理階段。" :
                "We fitted straight segments to the colour boundary and calculated the projected area of four closed polylines with 18 vertices. The final 1,027.66 m² covers the same courts as the masks. We sum the unrounded areas."}</dd></div>
            </dl>
            <p className={s.credit}>{zh ? "正射影像來源" : "UAV orthophoto"} · 農業部農村發展及水土保持署 · BigGIS · 2021-04-22</p>
          </details>
          <details>
            <summary>{zh ? "其他工地也能這樣做嗎？" : "Which other surfaces can we map?"}<StrideIcon name="chevron" /></summary>
            <dl>
              <div><dt>{zh ? "鋪面工程" : "Paving"}</dt><dd>{zh ? "可先試作停車場、步道或廠區鋪面，確認不同材質的交界是否清楚。" : "For car parks, paths and industrial yards, we can test whether the image clearly separates the materials you want to measure."}</dd></div>
              <div><dt>{zh ? "建物與屋頂" : "Buildings"}</dt><dd>{zh ? "可描繪影像中可見的屋頂輪廓。若需牆腳位置或地籍界線，需另備測量資料。" : "We can trace visible roof edges. Wall positions at ground level and legal boundaries require separate evidence."}</dd></div>
              <div><dt>{zh ? "遮蔽與高差" : "Limits"}</dt><dd>{zh ? "樹蔭、遮蔽物或高差都可能影響判讀。若要量測斜面實際面積，需搭配高程資料。" : "Trees, shadows and height differences can obscure edges. Measuring the surface area of a slope requires elevation data."}</dd></div>
            </dl>
          </details>
          <details>
            <summary>{zh ? "需要準備什麼？會收到哪些成果？" : "What do you send and what do you get back?"}<StrideIcon name="chevron" /></summary>
            <dl>
              <div><dt>{zh ? "你提供" : "You provide"}</dt><dd>{service.input}</dd></div>
              <div><dt>{zh ? "我們交付" : "We deliver"}</dt><dd>{service.output}</dd></div>
              <div><dt>{zh ? "品質檢查" : "Quality checks"}</dt><dd>{service.review}</dd></div>
            </dl>
          </details>
        </div>
        <section className={s.contact}>
          <div>
            <h2>{zh ? "您的空拍圖上，哪些範圍需要計算面積？" : "What do you need to measure on your site?"}</h2>
            <p>{zh ? "帶一張正射影像和一份常用圖檔，我們一起確認要描繪的範圍、坐標系統和驗收方式。" :
              "Bring an orthophoto and a sample drawing. We’ll agree on which features to trace, the coordinate system and how your team will check the result."}</p>
          </div>
          <Link className={p.primary} href={`/${locale}/contact?p=construction&service=aerial`}>{zh ? "討論試繪範圍" : "Discuss a sample drawing"}<StrideIcon name="next" /></Link>
        </section>
        {playing && <ConstructionFilm locale={locale} film="zhoumei" onClose={() => setPlaying(false)} />}
      </div>
    </div>
  );
}
