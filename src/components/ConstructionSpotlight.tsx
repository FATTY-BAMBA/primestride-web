"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Locale } from "@/i18n";
import { courts } from "@/content/zhoumei";
import p from "./Portfolio.module.css";
import s from "./ConstructionSpotlight.module.css";

export default function ConstructionSpotlight({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const href = `/${locale}/services`;
  const [split, setSplit] = useState(48);

  return (
    <section id="construction" className={s.spotlight} aria-labelledby="construction-title">
      <div className={s.copy}>
        <p className={s.kicker}>{zh ? "工程影像與圖資服務" : "Construction data services"}</p>
        <h2 id="construction-title">
          {zh ? "從一張空拍圖，到可編輯的 CAD 圖檔" : "From an aerial photo to an editable CAD drawing"}<span>{zh ? "。" : "."}</span>
        </h2>
        <p className={s.description}>
          {zh ? "拖曳分隔線，比對洲美四座球場的原始影像與鋪面輪廓。還有橋隧檢測、光達點雲處理、施工進度追蹤與 AI 資料標註服務。" :
            "Slide across the four courts in Zhoumei to see which surfaces we traced. We also process LiDAR scans, map inspection findings, track site changes and label training data."}
        </p>
        <div className={p.ctas}>
          <Link className={p.primary} href={href}>{zh ? "探索工程服務" : "Explore services"}</Link>
          <Link className={s.caseLink} href={href + "#zhoumei"}>{zh ? "查看 CAD 範例" : "View CAD example"}</Link>
        </div>
      </div>
      <figure>
        <div className={s.compare} style={{"--split": split + "%"} as CSSProperties}>
          <svg viewBox="0 0 1080 810" aria-hidden="true">
            <image href="/construction/reference.jpg" y="-490" width="1080" height="1920" />
          </svg>
          <svg className={s.overlay} viewBox="0 0 1080 810" aria-hidden="true">
            <rect width="1080" height="810" fill="#060b1b" opacity=".48"/>
            <g transform="translate(0 -20)">
              {courts.map(({id,outline,centre}) => (
                <g key={id}>
                  <polygon points={outline} fill="#30ffbf" fillOpacity=".28" stroke="#80ffcf" strokeWidth="6" />
                  <g transform={`translate(${centre[0]} ${centre[1]})`}>
                    <rect x="-58" y="-31" width="116" height="62" rx="12" fill="#0d1920" />
                    <text y="11" fontSize="33" fill="#fff" textAnchor="middle" fontWeight="700">{id}</text>
                  </g>
                </g>
              ))}
            </g>
          </svg>
          <span className={s.photo}>{zh ? "空拍原圖" : "Photo"}</span>
          <span className={s.outlines}>{zh ? "鋪面輪廓" : "Outlines"}</span>
          <div className={s.handle} aria-hidden="true">
            <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 10 5 16l6 6m10-12 6 6-6 6"/>
            </svg>
          </div>
          <input type="range" min="0" max="100" value={split}
            aria-label={zh ? "比較空拍原圖與鋪面輪廓" : "Compare aerial photo and traced surfaces"}
            aria-valuetext={zh ? `原圖 ${split}%，輪廓 ${100 - split}%` : `${split}% photo, ${100 - split}% outlines`}
            onChange={event => setSplit(Number(event.currentTarget.value))} />
        </div>
        <figcaption>{zh ? "臺北市洲美里" : "Zhoumei, Taipei"} · 農業部農村發展及水土保持署 · BigGIS</figcaption>
      </figure>
    </section>
  );
}
