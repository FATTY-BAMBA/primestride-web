"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n";
import { services, type ConstructionService, type Film } from "@/content/construction";
import ConstructionFilm, { Modal, duration, filmTitles } from "./ConstructionFilm";
import { courts } from "@/content/zhoumei";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ConstructionGallery.module.css";

export default function ConstructionGallery({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [selected, setSelected] = useState<ConstructionService | null>(null);
  const [film, setFilm] = useState<Film | null>(null);
  const current = selected?.[locale];
  const contact = `/${locale}/contact?p=construction`;
  const names = filmTitles(locale);
  const cadPage = `/${locale}/services/aerial-imagery-to-cad`;
  const changePage = `/${locale}/services/change-detection`;
  const inspectionPage = `/${locale}/services/infrastructure-inspection`;
  const detailPages: Record<string, string> = { aerial: cadPage, site: changePage, bridge: inspectionPage, lidar: `/${locale}/services/lidar-processing`, tunnel: `/${locale}/services/tunnel-inspection`, annotation: `/${locale}/services/ai-data-annotation` };

  function playButton(key: Film) {
    return (
      <button type="button" className={s.play} aria-haspopup="dialog"
        aria-label={`${zh ? "播放影片" : "Play video"} — ${names[key]}`} onClick={() => setFilm(key)}>
        <StrideIcon name="play" />{duration[key]}
      </button>
    );
  }

  return (
    <section className={p.gallery} aria-labelledby="services-title">
      <div className={p.bar}>
        <h1 id="services-title" className={s.heading}>{zh ? "工程影像與圖資服務" : "Construction data services"}<span>{zh ? "。" : "."}</span></h1>
        <div className={s.examples}>
          <Link href={changePage} className={s.jump}><span className={s.longLabel}>{zh ? "光復 3D 互動地圖" : "Guangfu in 3D"}</span><span className={s.shortLabel}>{zh ? "光復 3D" : "Guangfu 3D"}</span><StrideIcon name="next" /></Link>
          <Link href={inspectionPage} className={s.jump}><span className={s.longLabel}>{zh ? "橋梁照片複核" : "Bridge photo review"}</span><span className={s.shortLabel}>{zh ? "橋梁複核" : "Bridge review"}</span><StrideIcon name="next" /></Link>
          <Link href={cadPage} className={s.jump}><span className={s.longLabel}>{zh ? "洲美 CAD 互動範例" : "Zhoumei CAD demo"}</span><span className={s.shortLabel}>{zh ? "洲美 CAD" : "Zhoumei CAD"}</span><StrideIcon name="next" /></Link>
        </div>
      </div>
      <div className={p.cards}>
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
                ) : <Image src={service.id === "lidar" ? "/construction/lidar/hualien.webp" : `/construction/${service.id}.webp`} alt="" unoptimized fill priority={index === 0} />}
              </div>
              <div className={p.cardTitle}>
                <span>{text.name}</span>
                <h3>
                  {detailPages[service.id] ? (
                    <Link href={detailPages[service.id]}><span>{text.title}</span><StrideIcon name="next" /></Link>
                  ) : (
                    <button type="button" aria-haspopup="dialog" onClick={() => setSelected(service)}>
                      <span>{text.title}</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <path d="M2 12h20M12 2v20"/>
                      </svg>
                    </button>
                  )}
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
          <h2>{zh ? "你需要哪種交付格式？" : "What do you need to deliver?"}</h2>
          <p>{zh ? "帶一份去識別化的樣本，和團隊慣用的圖檔或報表。用 15 分鐘一起確認試作範圍、交付格式與驗收方式。" :
            "Bring a redacted sample and a drawing or report your team already uses. In 15 minutes, we’ll agree on an area to test, a file format and how to check the result."}</p>
        </div>
        <Link className={p.primary} href={contact}>{zh ? "預約示範" : "Book a demo"}</Link>
      </div>

      {current && selected && (
        <Modal titleId="service-title" onClose={() => setSelected(null)}>
          <div className={s.layout}>
            <div className={s.photo}>
              <Image src={`/construction/${selected.id}.webp`} alt="" unoptimized fill />
              {selected.video && playButton(selected.video)}
            </div>
            <div className={s.info}>
              <div className={s.top}>
                <span>{current.name}</span>
                <button className={s.close} type="button" aria-label={zh ? "關閉" : "Close"} onClick={() => setSelected(null)}>
                  <StrideIcon name="close" />
                </button>
              </div>
              <h2 id="service-title">{current.title}<span>{zh ? "。" : "."}</span></h2>
              <p>{current.about}</p>
              <dl>
                <div><dt>{zh ? "你提供" : "You provide"}</dt><dd>{current.input}</dd></div>
                <div><dt>{zh ? "我們交付" : "We deliver"}</dt><dd>{current.output}</dd></div>
                <div><dt>{zh ? "品質檢查" : "Quality checks"}</dt><dd>{current.review}</dd></div>
              </dl>
              <div className={s.example}>{current.example}</div>
              <div className={s.actions}>
                <Link className={p.primary}
                  href={contact} onClick={() => setSelected(null)}>{zh ? "預約示範" : "Book a demo"}</Link>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {film && <ConstructionFilm film={film} locale={locale} onClose={() => setFilm(null)} />}
    </section>
  );
}
