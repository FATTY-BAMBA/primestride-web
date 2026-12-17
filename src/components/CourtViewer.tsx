"use client";

import { useState } from "react";
import { courts } from "@/content/zhoumei";
import StrideIcon from "./StrideIcon";
import s from "./CourtViewer.module.css";

type Mode = "photo" | "overlay" | "cad";
type Props = { locale: "en" | "zh"; onPlay: () => void };

const drawings = courts.map(({ vertices }) => {
  const x = vertices.map(([u]) => 66 + 17 * u);
  const y = vertices.map(([, v]) => 806 - 17 * v);
  return {
    outline: x.map((u, i) => `${u},${y[i]}`).join(" "),
    centre: [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2],
  };
});

const total = (source: "video" | "trace") => courts.reduce((sum, c) => sum + c[source], 0);
const delta = (total("trace") - total("video")).toFixed(1);
const area = (value: number) => value.toLocaleString("en-US", {
  minimumFractionDigits: 1, maximumFractionDigits: 1,
}) + " m²";

export default function CourtViewer({ locale, onPlay }: Props) {
  const [view, setView] = useState<Mode>("overlay");
  const [selected, setSelected] = useState<number | null>(null);
  const zh = locale === "zh";
  const modes = [
    ["photo", zh ? "空拍圖" : "Photo"],
    ["overlay", zh ? "輪廓" : "Outlines"],
    ["cad", "CAD"],
  ] as const;
  const cad = view === "cad";
  const photo = view === "photo";
  const source = cad ? "trace" : "video";

  function choose(i: number) {
    setSelected(current => current === i ? null : i);
    if (photo) setView("overlay");
  }

  return (
    <section id="zhoumei" className={s.panel} tabIndex={-1} aria-labelledby="zhoumei-title">
      <div className={s.intro}>
        <span className={s.kicker}>{zh ? "實作範例・臺北市洲美里" : "Project example · Zhoumei, Taipei"}</span>
        <h2 id="zhoumei-title">{zh ? "四座球場，一份圖檔。" : "Four courts, one drawing."}</h2>
        <p>{zh ? "本次只估算綠色鋪面，排除紅色外圍。選取球場，對照圖面與面積表。" :
          "Only the green playing surfaces count toward this estimate. Select a court to match its outline with the area table."}</p>
      </div>
      <div className={s.drawing}>
        <div className={s.modes} role="group" aria-label={zh ? "圖面模式" : "Drawing view"}>
          {modes.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={view === key}
              onClick={() => { setView(key); if (key === "photo") setSelected(null); }}>
              {label}
            </button>
          ))}
        </div>
        <svg className={s.map} viewBox="0 0 1080 870" role={photo ? "img" : "group"}
          aria-label={zh ? "四座網球場的空拍影像與圖面" : "Aerial image and drawing of four tennis courts"}
          data-view={view}>
          {cad ? (
            <>
              <defs>
                <pattern id="zhoumei-grid" width="36" height="36" patternUnits="userSpaceOnUse">
                  <path d="M36 0H0V36" fill="none" stroke="#50556e" strokeWidth="1.7" />
                </pattern>
              </defs>
              <rect width="1080" height="870" fill="url(#zhoumei-grid)" />
            </>
          ) : <image href="/construction/reference.jpg" y="-470" width="1080" height="1920" />}
          {courts.map((court, i) => {
            const { outline, centre } = cad ? drawings[i] : court;
            const active = selected === i;
            return (
              <g key={court.id} className={s.court} data-dim={selected !== null && !active}
                role={photo ? undefined : "button"} tabIndex={photo ? undefined : 0}
                aria-pressed={photo ? undefined : active} aria-hidden={photo || undefined}
                aria-label={`${court.id} · ${area(court[source])}`}
                onClick={() => choose(i)}
                onKeyDown={e => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (!e.repeat) choose(i);
                  }
                }}>
                <polygon points={outline} />
                <g transform={`translate(${centre[0]} ${centre[1]})`}>
                  <rect x="-57" y="-31" width="114" height="62" rx="10" />
                  <text textAnchor="middle" y="12">{court.id}</text>
                </g>
              </g>
            );
          })}
        </svg>
        <p className={s.note} aria-live="polite">
          {cad
            ? zh ? `重描面積與影片相差 ${delta} 平方公尺。正式量測請使用有坐標的原始圖資。` :
              `The video trace differs by ${delta} m². Use original georeferenced files for measurements.`
            : photo
              ? zh ? "2021 年 4 月 22 日空拍圖。切換至輪廓模式查看邊界。" :
                "Aerial image from 22 April 2021. Switch to Outlines to check each boundary."
              : zh ? "標示範圍為綠色鋪面。CAD 模式可查看範例圖檔中的重描輪廓。" :
                "The outlines mark green surfacing. CAD shows the separate linework in the sample file."}
        </p>
        <small className={s.credit}>{zh ? "影像來源" : "Aerial imagery"} · 農業部農村發展及水土保持署 · BigGIS</small>
      </div>
      <div className={s.details}>
        <div className={s.areas} role="group" aria-label={zh ? "鋪面面積" : "Surface areas"}>
          {courts.map((court, i) => (
            <button key={court.id} type="button" onClick={() => choose(i)} aria-pressed={selected === i}>
              <span>{court.id}</span><strong>{area(court[source])}</strong>
            </button>
          ))}
        </div>
        <div className={s.total} aria-live="polite" aria-atomic="true">
          <span>{cad ? (zh ? "重描面積總計" : "CAD trace total") : (zh ? "影片初估總計" : "Video estimate")}</span>
          <strong>{area(total(source))}</strong>
        </div>
        <div className={s.actions}>
          <a href="/construction/PrimeStride-Zhoumei-CAD-Sample.zip" download>
            {zh ? "下載 CAD 範例" : "Download CAD sample"}
          </a>
          <button type="button" onClick={onPlay} aria-haspopup="dialog">
            <StrideIcon name="play" /> {zh ? "觀看影片" : "Watch example"}
          </button>
        </div>
        <small className={s.note}>
          {zh ? "壓縮檔含 DXF、CSV 與 PDF 核對說明。範例依影片重描，使用局部坐標，僅供測試檔案格式。" :
            "ZIP includes DXF, CSV and a PDF review. The sample uses local coordinates traced from video. For format testing only."}
        </small>
      </div>
    </section>
  );
}
