"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Locale } from "@/i18n";
import { services } from "@/content/construction";
import ConstructionFilm, { duration } from "./ConstructionFilm";
import StrideIcon from "./StrideIcon";
import s from "./ChangeDetection.module.css";
import p from "./Portfolio.module.css";

const applications = {
  en: [
    ["Construction", "Which work areas changed since the last site walk?"],
    ["Civil engineering", "Which slopes show new signs of disturbance?"],
    ["Agriculture", "Where did vegetation lose the most greenness?"],
    ["Disaster recovery", "Which areas should crews inspect first after a storm?"],
    ["Renewable energy", "Which candidate sites still meet our slope and land cover criteria?"],
    ["Infrastructure", "Where has land use changed along the route?"],
  ],
  zh: [
    ["營建工程", "跟上次巡查相比，哪些工區有變化？"],
    ["土木工程", "哪些邊坡出現新的擾動跡象？"],
    ["農業", "哪些地區的植被綠度下降最明顯？"],
    ["災後復原", "颱風過後，哪些地方值得優先勘查？"],
    ["再生能源", "哪些候選場址仍符合坡度及地表覆蓋條件？"],
    ["基礎設施", "沿線哪些地方的土地使用情形變了？"],
  ],
};

function Compare({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [split, setSplit] = useState(44);
  const [mask, setMask] = useState(false);
  return (
    <figure className={s.figure}>
      <div className={s.compare} style={{ "--split": split + "%" } as CSSProperties}>
        <Image fill priority unoptimized src="/construction/guangfu-before.webp"
          alt={zh ? "9 月 21 日，光復鄉馬太鞍溪兩岸的農田。" : "Fields beside the Matai’an River in Guangfu on September 21."} />
        <div className={s.after}>
          <Image fill priority unoptimized src="/construction/guangfu-after.webp"
            alt={zh ? "10 月 1 日，溪畔原本綠色的田地出現大片灰白色區域。" : "On October 1, a wide grey area extends across the previously green fields."} />
        </div>
        {mask ? (
          <div className={s.mask}>
            <Image fill unoptimized loading="eager" src="/construction/guangfu-ndvi.webp"
              alt={zh ? "橘色標示植生指數下降至少 0.30 的區域。" : "Orange marks areas where NDVI fell by at least 0.30."} />
            <span className={s.legend}><i />{zh ? "NDVI 下降 ≥ 0.30" : "NDVI drop ≥ 0.30"}</span>
          </div>
        ) : (
          <>
            <span className={s.left} hidden={split < 30}>{zh ? "9 月 21 日" : "21 Sep"}</span>
            <span className={s.right} hidden={split > 70}>{zh ? "10 月 1 日" : "1 Oct"}</span>
            <div className={s.handle} aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M11 10 5 16l6 6m10-12 6 6-6 6"/></svg>
            </div>
            <input type="range" min="0" max="100" value={split} onChange={e => setSplit(Number(e.currentTarget.value))}
              aria-label={zh ? "拖曳比對颱風前後的影像" : "Slide to compare before and after the typhoon"}
              aria-valuetext={zh ? `颱風前 ${split}%，颱風後 ${100 - split}%` : `${split}% before, ${100 - split}% after`} />
          </>
        )}
      </div>
      <figcaption>
        <div role="group" className={s.modes} aria-label={zh ? "選擇圖層" : "Map layer"}>
          <button type="button" aria-pressed={!mask} onClick={() => setMask(false)}>{zh ? "前後對照" : "Compare dates"}</button>
          <button type="button" aria-pressed={mask} onClick={() => setMask(true)}>{zh ? "綠度下降範圍" : "Greenness loss"}</button>
        </div>
        <span>{zh ? "花蓮光復 · 2025 · 地形放大 1.65 倍" : "Guangfu, Taiwan · 2025 · 1.65× relief"}</span>
      </figcaption>
    </figure>
  );
}

// Study extents on the same 690 × 690 Sentinel-2 grid, in 10 m cells.
const scopes = [
  { en: "C4", zh: "C4", x: 409, y: 281, sizeX: 128, sizeY: 128, pct: "93.4", ha: "86.68",
    label: { en: "C4 had the largest area of decline among 19 eligible tiles.", zh: "在 19 個符合條件的區域中，C4 的綠度下降面積最大。" } },
  { en: "Top 3 tiles", zh: "前三區", x: 409, y: 153, sizeX: 128, sizeY: 384, pct: "78.4", ha: "173.49",
    label: { en: "C4, D4 and B4 had the three largest areas of decline. We combined their pixels.", zh: "合併計算綠度下降面積最大的三區（C4、D4 和 B4）。" } },
  { en: "Full area", zh: "全區", x: 0, y: 0, sizeX: 690, sizeY: 690, pct: "59.0", ha: "372.6",
    label: { en: "Across the full 6.9 × 6.9 km area, 41% of the decline lay outside the outlines.", zh: "在 6.9 × 6.9 公里的研究區內，另有 41% 的綠度下降面積落在圈外。" } },
] as const;

function Findings({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [index, select] = useState(0);
  const { x, y, sizeX, sizeY, pct, ha, label } = scopes[index];
  return (
    <section className={s.findings} aria-labelledby="findings">
      <div className={s.results}>
        <h2 id="findings">{zh ? "三種方法都指向 C4" : "Three methods pointed to C4"}<span>{zh ? "。" : "."}</span></h2>
        <p>{zh ? "我們請視覺語言模型（VLM）找出農田變化最明顯的地方。三次圈選的熱點都在馬太鞍溪南岸的 C4 區。" :
          "We asked a vision-language model (VLM) where the fields changed most. All three picks fell in C4, a square just south of the river."}</p>
        <p>{zh ? "用植生指數（NDVI）量測，C4 的綠度下降面積最大。事後讓衛星影像模型 Clay 單獨比對兩期影像，沒有提供圈選結果，C4 的變化分數也排第一。" :
          "The vegetation index (NDVI) showed the largest area of greenness decline in C4. In a separate check, the satellite AI model Clay ranked C4 first for change without seeing the VLM’s picks."}</p>
        <a className={s.rank} href={`/construction/guangfu/map.html#${locale}-rank`} target="_blank" rel="noopener">
          {zh ? "在 3D 地圖查看變化排名" : "View the rankings in 3D"}<StrideIcon name="diagonal" />
        </a>
      </div>
      <div className={s.measure}>
        <h3 id="coverage">{zh ? "綠度下降的區域，有多少在 AI 圈內？" : "How much of the decline did the VLM outline?"}</h3>
        <div className={s.scopes} role="group" aria-label={zh ? "比較範圍" : "Area to compare"}>
          {scopes.map((item, j) =>
            <button key={item.en} type="button" aria-pressed={index === j} onClick={() => select(j)}>{item[locale]}</button>)}
        </div>
        <div className={s.readout}>
          <div className={s.locator} aria-hidden="true">
            <Image width={690} height={690} unoptimized alt="" src="/construction/guangfu/fields-october.jpg" />
            <svg viewBox="0 0 690 690">
              <path fillRule="evenodd" fill="#06171a" opacity=".57"
                d={`M0 0H690V690H0Z M${x} ${y}h${sizeX}v${sizeY}h-${sizeX}Z`} />
              {index !== 2 && <rect x={x} y={y} width={sizeX} height={sizeY} fill="none" stroke="white" strokeWidth="7"/>}
              {index === 1 && <path d="M409 281h128M409 409h128" stroke="white" strokeWidth="5" strokeDasharray="12 8"/>}
              <g fontSize="51" fontWeight="700" fill="white" stroke="#102729" strokeWidth="9" paintOrder="stroke" textAnchor="end">
                {index !== 2 && <text x="386" y="363">C4</text>}
                {index === 1 && <><text x="386" y="235">B4</text><text x="386" y="491">D4</text></>}
              </g>
            </svg>
          </div>
          <div role="status" aria-live="polite" aria-atomic="true" className={s.numbers}>
            <strong>{pct}%</strong>
            <div className={s.track} aria-hidden="true"><div style={{ width: pct + "%" }} /></div>
            <span>{zh ? <>落在圈內<br/>綠度下降共 {ha} 公頃</> : <>of the {ha} ha with a decline fell inside the outlines.</>}</span>
            <span className="sr-only">{label[locale]}</span>
          </div>
        </div>
        <p aria-hidden="true">{label[locale]}</p>
        <small>{zh ? "三次圈選的平均值。以 NDVI 下降至少 0.30 為準。" : "Mean of three outline runs. NDVI fell by at least 0.30."}</small>
      </div>
    </section>
  );
}

export default function ChangeDetection({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [playing, setPlaying] = useState(false);
  const service = services.find(item => item.id === "site")![locale];
  const mapUrl = `/construction/guangfu/map.html#${locale}`;
  return (
    <div className={s.page}>
      <div className={p.width}>
        <nav className={s.crumbs} aria-label={zh ? "頁面導覽" : "Breadcrumb"}>
          <Link href={`/${locale}/services`}><StrideIcon name="previous" />{zh ? "工程服務" : "Services"}</Link>
          <span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
        </nav>
        <section className={s.hero} aria-labelledby="change-title">
          <div className={s.intro}>
            <h1 id="change-title">{zh ? "颱風過後，先去哪裡現勘" : "After the typhoon, where do you look first"}<span>{zh ? "？" : "?"}</span></h1>
            <p>{zh ? "拖曳分隔線，比對樺加沙颱風前後相隔十天的花蓮光復衛星影像。切換至「綠度下降範圍」，看看馬太鞍溪兩岸哪些田區值得優先現勘。" :
              "Compare satellite images of Guangfu taken ten days apart, before and after Typhoon Ragasa. Switch to “Greenness loss” to choose which fields to check on site."}</p>
            <div className={s.actions}>
              <a className={p.primary} href={mapUrl} target="_blank" rel="noopener" aria-label={zh ? "開啟 3D 互動地圖（另開分頁）" : "Explore in 3D (opens in a new tab)"}>
                {zh ? "探索 3D 地圖" : "Explore in 3D"}<StrideIcon name="diagonal" />
              </a>
              <button className={s.watch} type="button" aria-haspopup="dialog" onClick={() => setPlaying(true)}>
                <StrideIcon name="play" />{zh ? "觀看影片" : "Watch video"}<span>{duration.guangfu}</span>
              </button>
            </div>
          </div>
          <Compare locale={locale} />
        </section>
        <Findings locale={locale} />
        <aside id="tile-check" className={s.match+" "+s.tileCheck}>
          <h3>{zh ? "現勘 C4 後，下一站去哪裡？" : "After C4, where should crews look next?"}</h3>
          <p>{zh ? <>若按綠度下降面積排序，C4 有 <strong>86.68 公頃</strong>，其次是 D4 的 <strong>48.45 公頃</strong>。若請 Clay 比對另外 18 區的變化型態，最像 C4 的是河對岸的 <strong>B4</strong>。全區綠度下降的 372.6 公頃中，B4 占了 38.36 公頃（10.3%）。實際災損仍須現勘確認。</> :
            <>By area of greenness decline, <strong>D4</strong> came second with 48.45 ha behind C4’s 86.68 ha. When Clay compared 18 other tiles for similar patterns, <strong>B4</strong> across the river was the closest match. It accounted for 38.36 ha (10.3%) of the 372.6 ha total. Crews need to check actual damage on site.</>}</p>
        </aside>
        <div className={s.files}>
          <a href="/construction/guangfu/Guangfu-Clay-Rankings.csv" download><StrideIcon name="down" />{zh ? "比對 19 區排名" : "Compare all 19 tiles"} <span>CSV</span></a>
          <a href="/construction/guangfu/Guangfu-Review.pdf" download="Guangfu-Review.pdf"><StrideIcon name="down" />{zh ? "下載案例報告" : "Download case study"} <span>PDF</span></a>
          <a href="/construction/guangfu/PrimeStride-Guangfu-Sample.zip" download="PrimeStride-Guangfu-Sample.zip"><StrideIcon name="down" />{zh ? "下載 GIS 範例" : "Download GIS sample"} <span>ZIP</span></a>
        </div>
        <div className={s.more}>
          <details>
            <summary>{zh ? "怎麼判讀這張地圖？" : "How did we measure change?"}<StrideIcon name="chevron" /></summary>
            <dl>
              <div><dt>{zh ? "衛星影像" : "Imagery"}</dt><dd>{zh ? "2025 年 9 月 21 日與 10 月 1 日的 Sentinel-2C 影像，涵蓋 6.9 × 6.9 公里。兩期影像都套疊在同一份 30 公尺高程模型上，地形高度放大 1.65 倍，無法據此判定高程變化。" : "We compared Sentinel-2C images from 21 September and 1 October 2025 across 6.9 × 6.9 km. Both views use the same 30 m elevation model with 1.65× vertical exaggeration. They cannot show changes in elevation."}</dd></div>
              <div><dt>{zh ? "綠度下降" : "Greenness"}</dt><dd>{zh ? "我們用近紅外光和紅光計算 NDVI。每個有效像元為 10 × 10 公尺，兩期相比下降至少 0.30 就計入。共 37,260 個像元，其中 3,836 個位於 B4。" : "NDVI compares near-infrared and red light. We counted valid 10 × 10 m pixels where NDVI fell by at least 0.30. Of 37,260 qualifying pixels, 3,836 were in B4."}</dd></div>
              <div><dt>{zh ? "影片中的顏色" : "Inside and outside"}</dt><dd>{zh ? "在影片的圈選比對畫面中，藍綠色和橘色都表示 NDVI 下降至少 0.30。藍綠色在模型圈內，橘色在圈外。頁首地圖以橘色標出所有達門檻的區域。" : "In the video’s outline comparison, teal and orange mark the same NDVI drop. Teal falls inside the VLM outlines and orange falls outside. The map at the top of this page shows all qualifying cells in orange."}</dd></div>
              <div><dt>{zh ? "圈選涵蓋率" : "Overlap"}</dt><dd>{zh ? "另一次測試中，我們請 VLM 圈出所有看得見的植被減少區域。每次以圈內達標的網格數除以該範圍內全部達標網格數，再取三次平均。涵蓋率表示這兩張影像的比對結果，實際災損仍需現勘確認。" : "In a separate test we asked the VLM to outline all visible patches of vegetation decline. For each extent we divided qualifying cells inside the outlines by all qualifying cells, then averaged three runs. These percentages describe overlap for this image pair. Damage requires separate evidence."}
                <a className={s.dataLink} href="/construction/guangfu/Guangfu-Spatial-Overlap.csv" download>{zh ? "下載各次圈選統計（CSV）" : "Download counts for each run (CSV)"}</a>
              </dd></div>
              <div><dt>{zh ? "變化排名與相似度" : "Two Clay rankings"}</dt><dd>{zh ? "我們以四個波段執行 Clay v1.5，保留影像可用率至少 90% 且四個波段皆有資料的 19 區，每區邊長 1.28 公里。「變化排名」比較每區前後兩期的影像特徵差異。「尋找相似區域」則比較各區的變化模式與參考區有多相似。" : "We ran Clay v1.5 locally with four bands. We kept 19 tiles with all four bands and at least 90% usable imagery. Each tile is 1.28 km across. Rank changes compares each tile with itself over time. Find similar areas compares its change pattern with a reference tile you choose."}
              </dd></div>
            </dl>
            <p className={s.credit} lang="en">Contains modified Copernicus Sentinel data 2025. Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.</p>
          </details>
          <details>
            <summary>{zh ? "哪些專案可以用到影像比對？" : "Where else can you use change detection?"}<StrideIcon name="chevron" /></summary>
            <dl>{applications[locale].map(([industry, question]) => <div key={industry}><dt>{industry}</dt><dd>{question}</dd></div>)}</dl>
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
        {zh && (
          <section className={s.contact} aria-labelledby="xindian-review">
            <div>
              <h2 id="xindian-review">新店這十年，哪裡變了？</h2>
              <p>在台灣時光機比對 156 格航照，查看 AI 排名、格心坐標與三期影像，下載查核報告和 CSV。</p>
              <div className={s.files}><a href="/guess">先猜猜新店的老照片 <StrideIcon name="next" /></a></div>
            </div>
            <a className={p.primary} href="/zh/time-machine/pro">開啟專業模式<StrideIcon name="next" /></a>
          </section>
        )}
        <section className={s.contact}>
          <div>
            <h2>{zh ? "您想追蹤哪個地點的變化？" : "Have two images of the same site?"}</h2>
            <p>{service.about}</p>
          </div>
          <Link className={p.primary} href={`/${locale}/contact?p=construction&service=site`}>{zh ? "討論影像比對" : "Discuss a site comparison"}<StrideIcon name="next" /></Link>
        </section>
        {playing && <ConstructionFilm locale={locale} film="guangfu" onClose={() => setPlaying(false)} />}
      </div>
    </div>
  );
}
