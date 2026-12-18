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
            <h1 id="change-title">{zh ? "颱風過後，光復哪裡變了" : "What changed in Guangfu"}<span>{zh ? "？" : "?"}</span></h1>
            <p>{zh ? "樺加沙颱風前後，相隔十天的兩張衛星影像，拍下了馬太鞍溪兩岸的變化。拖曳分隔線，看看原本綠色的田地變成了什麼樣子。" :
              "Two satellite images, ten days apart. Drag the divider to see the fields along the Matai’an River before and after Typhoon Ragasa."}</p>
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
        <section className={s.findings} aria-labelledby="findings">
          <div>
            <h2 id="findings">{zh ? "河對岸也有類似的變化" : "A match across the river"}<span>{zh ? "。" : "."}</span></h2>
            <p>{zh ? "我們用 AI 找出一片變化明顯的農田，再用衛星影像模型 Clay 比對另外 18 個區域。變化最相似的是河對岸的 B4 區。" :
              "A vision-language model flagged a stretch of farmland. We then asked Clay, a satellite imagery model, to find similar changes in 18 other areas. The closest match was B4, across the river."}</p>
            <p>{zh ? "我們用植生指數（NDVI）計算綠度下降的面積，協助團隊安排現勘順序。實際災損與原因仍需到場確認。" :
              "We used a vegetation index called NDVI to measure where greenness fell. Crews can use the map to plan inspections and verify any damage on site."}</p>
          </div>
          <figure className={s.measure}>
            <figcaption>{zh ? "植生指數下降至少 0.30 的面積" : "Area where NDVI fell by at least 0.30"}</figcaption>
            <div className={s.stats}>
              <div><strong>38.36 <small>{zh ? "公頃" : "ha"}</small></strong><span>{zh ? "B4 區域" : "In B4"}</span></div>
              <div><strong>372.6 <small>{zh ? "公頃" : "ha"}</small></strong><span>{zh ? "全區合計" : "Across the study area"}</span></div>
            </div>
            <div className={s.track} aria-hidden="true"><div /></div>
            <div className={s.share}>{zh ? <>B4 占全區綠度下降面積的 <strong>10.3%</strong>。</> :
              <>B4 accounts for <strong>10.3%</strong> of the total.</>}</div>
          </figure>
        </section>
        <div className={s.files}>
          <a href="/construction/guangfu/Guangfu-Review.pdf" download="Guangfu-Review.pdf"><StrideIcon name="down" />{zh ? "下載案例報告" : "Download case study"} <span>PDF</span></a>
          <a href="/construction/guangfu/PrimeStride-Guangfu-Sample.zip" download="PrimeStride-Guangfu-Sample.zip"><StrideIcon name="down" />{zh ? "下載 GIS 範例" : "Download GIS sample"} <span>ZIP</span></a>
        </div>
        <div className={s.more}>
          <details>
            <summary>{zh ? "怎麼判讀這張地圖？" : "How did we measure change?"}<StrideIcon name="chevron" /></summary>
            <dl>
              <div><dt>{zh ? "衛星影像" : "Imagery"}</dt><dd>{zh ? "2025 年 9 月 21 日與 10 月 1 日的 Sentinel-2C 影像，涵蓋 6.9 × 6.9 公里。兩期影像都套疊在同一份 30 公尺高程模型上，地形高度放大 1.65 倍，無法據此判定高程變化。" : "We compared Sentinel-2C images from 21 September and 1 October 2025 across 6.9 × 6.9 km. Both views use the same 30 m elevation model with 1.65× vertical exaggeration. They cannot show changes in elevation."}</dd></div>
              <div><dt>{zh ? "綠度下降" : "Greenness"}</dt><dd>{zh ? "我們用近紅外光和紅光計算 NDVI。每個有效像元為 10 × 10 公尺，兩期相比下降至少 0.30 就計入。共 37,260 個像元，其中 3,836 個位於 B4。" : "NDVI compares near-infrared and red light. We counted valid 10 × 10 m pixels where NDVI fell by at least 0.30. Of 37,260 qualifying pixels, 3,836 were in B4."}</dd></div>
              <div><dt>{zh ? "影片中的顏色" : "Video colours"}</dt><dd>{zh ? "影片中的藍綠色和橘色都達到相同的 NDVI 下降門檻。藍綠色在視覺語言模型圈出的範圍內，橘色在範圍外。三次測試平均有 59% 的綠度下降面積落在圈選範圍內，這是重疊比例。上方地圖則以橘色標示所有達門檻的像元。" : "In the video, teal and orange both meet the NDVI threshold. Teal falls inside the vision-language model’s outlines and orange falls outside. Across three runs, the outlines covered 59% of the qualifying area on average. The single orange layer above shows all qualifying pixels."}</dd></div>
              <div><dt>{zh ? "相似區域" : "Similar areas"}</dt><dd>{zh ? "我們用四個波段的 Clay v1.5 比對邊長 1.28 公里的區塊。以包含熱點的 C4 為基準，比對影像可用率至少 90% 的另外 18 個區塊。排序依據是影像變化的相似程度，無法推斷災損程度。" : "We ran Clay v1.5 locally with four spectral bands. We compared C4, the 1.28 km square containing the hotspot, with 18 other tiles with at least 90% usable imagery. The ranking describes similarity in image changes. It does not measure damage severity."}</dd></div>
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
        <section className={s.contact}>
          <div>
            <h2>{zh ? "想比對自己的影像嗎？" : "Have two images of the same site?"}</h2>
            <p>{service.about}</p>
          </div>
          <Link className={p.primary} href={`/${locale}/contact?p=construction`}>{zh ? "預約示範" : "Book a demo"}<StrideIcon name="next" /></Link>
        </section>
        {playing && <ConstructionFilm locale={locale} film="guangfu" onClose={() => setPlaying(false)} />}
      </div>
    </div>
  );
}
