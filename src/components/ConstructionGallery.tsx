"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n";
import { services, type Film } from "@/content/construction";
import ConstructionFilm, { duration, filmTitles } from "./ConstructionFilm";
import { courts } from "@/content/zhoumei";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ConstructionGallery.module.css";

export default function ConstructionGallery({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [film, setFilm] = useState<Film | null>(null);
  const contact = `/${locale}/contact?p=construction`;
  const names = filmTitles(locale);
  const cadPage = `/${locale}/services/aerial-imagery-to-cad`;
  const changePage = `/${locale}/services/change-detection`;
  const inspectionPage = `/${locale}/services/infrastructure-inspection`;
  const detailPages: Record<string, string> = {
    aerial: cadPage,
    site: changePage,
    bridge: inspectionPage,
    lidar: `/${locale}/services/lidar-processing`,
    tunnel: `/${locale}/services/tunnel-inspection`,
    annotation: `/${locale}/services/ai-data-annotation`,
  };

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
          <p className={s.kicker}>{zh ? "工程影像與圖資服務" : "Construction data services"}</p>
          <h1 id="services-title" className={s.heading}>
            {zh ? "從現場資料到工程圖檔與檢測紀錄" : "Turn field data into drawings and records"}<span>{zh ? "。" : "."}</span>
          </h1>
        </div>
        <div>
          <p className={s.summary}>
            {zh ? "測量或檢測案件集中交件時，我們可支援內業製圖與報表整理。您提供影像或點雲，我們依指定格式製作 CAD 圖檔、數量表與檢測清冊，交由您的團隊複核。"
              : "We help survey and inspection teams clear drafting and reporting backlogs. You supply imagery or scans. We return CAD drawings, quantities and records in your format for review."}
          </p>
          <div className={s.ctas}>
            <Link className={p.primary} href={contact}>
              {zh ? "預約討論試作範圍" : "Discuss a sample project"} <StrideIcon name="next" />
            </Link>
            <a className={p.text} href="/construction/zhoumei/exports/zhoumei-15.zip" download="Zhoumei-DXF-CSV.zip"
              aria-label={zh ? "下載洲美 DXF 圖檔與 CSV 面積表（ZIP）" : "Download sample DXF and CSV for Zhoumei (ZIP)"}>
              <StrideIcon name="down" />{zh ? "下載 DXF 範例" : "Download sample DXF"}
            </a>
          </div>
        </div>
      </div>
      <div className={s.demoBar}>
        <h2>{zh ? "互動範例" : "Interactive examples"}</h2>
        <div className={s.examples}>
          <Link href={changePage} className={s.jump}><span className={s.longLabel}>{zh ? "光復 3D 互動地圖" : "Guangfu in 3D"}</span><span className={s.shortLabel}>{zh ? "光復 3D" : "Guangfu 3D"}</span><StrideIcon name="next" /></Link>
          <Link href={inspectionPage} className={s.jump}><span className={s.longLabel}>{zh ? "橋梁照片複核" : "Bridge photo review"}</span><span className={s.shortLabel}>{zh ? "橋梁複核" : "Bridge review"}</span><StrideIcon name="next" /></Link>
          <Link href={cadPage} className={s.jump}><span className={s.longLabel}>{zh ? "洲美 CAD 互動範例" : "Zhoumei CAD demo"}</span><span className={s.shortLabel}>{zh ? "洲美 CAD" : "Zhoumei CAD"}</span><StrideIcon name="next" /></Link>
        </div>
      </div>
      <div className={`${p.cards} ${s.grid}`}>
        {services.map((service, index) => {
          const text = service[locale];
          return (
            <article key={service.id} className={s.card} id={service.id === "aerial" ? "zhoumei" : undefined}>
              <div className={p.frame}>
                {service.id === "aerial" ? (
                  <svg viewBox="0 0 1024 832" preserveAspectRatio="xMidYMid slice" className={s.sample} aria-hidden="true">
                    <image href="/construction/zhoumei/courts.png" width="1024" height="832" />
                    <rect width="1024" height="832" fill="#071833" opacity=".14" />
                    {courts.map(({id, outline}) => (
                      <g key={id} color={id === "C-02" ? "#ffdb86" : "#91ffcf"}>
                        <polygon points={outline} fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="4.2" />
                        {outline.split(" ").map(coord => {
                          const [x,y] = coord.split(",").map(Number);
                          return <rect key={coord} x={x-6} y={y-6} width="12" height="12" fill="currentColor" stroke="#11192e" strokeWidth="2" />;
                        })}
                      </g>
                    ))}
                  </svg>
                ) : <Image src={service.id === "lidar" ? "/construction/lidar/hualien.webp" : `/construction/${service.id}.webp`} alt="" unoptimized fill priority={index < 3} />}
              </div>
              <div className={p.cardTitle}>
                <span>{text.name}</span>
                <h3>
                  <Link href={detailPages[service.id]}><span>{text.title}</span><StrideIcon name="next" /></Link>
                </h3>
                <p>{text.meta}</p>
              </div>
              {service.video && playButton(service.video)}
            </article>
          );
        })}
      </div>
      <div className={s.start}>
        <div>
          <h2>{zh ? "這次專案要交付什麼成果？" : "What do you need to deliver?"}</h2>
          <p>{zh ? "準備一份已遮蔽敏感資訊的資料範例，以及團隊慣用的圖檔或報表。我們會用 15 分鐘和您確認試作範圍、交付格式及驗收方式。" :
            "Bring a redacted sample and a drawing or report your team already uses. In 15 minutes, we’ll agree on what to test, how to deliver it and how your team will check the result."}</p>
        </div>
        <Link className={p.primary} href={contact}>
          {zh ? "預約 15 分鐘專案討論" : "Request a 15-minute project call"} <StrideIcon name="next" />
        </Link>
      </div>

      {film && <ConstructionFilm film={film} locale={locale} onClose={() => setFilm(null)} />}
    </section>
  );
}
