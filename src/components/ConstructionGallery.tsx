"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import type { Locale } from "@/i18n";
import { services, type ConstructionService, type Film } from "@/content/construction";
import CourtViewer from "./CourtViewer";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ConstructionGallery.module.css";

function Modal({ titleId, onClose, video = false, children }: {
  titleId: string; onClose: () => void; video?: boolean; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={dialog} className={video ? s.movie : s.detail} aria-labelledby={titleId}
      onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}

export default function ConstructionGallery({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [selected, setSelected] = useState<ConstructionService | null>(null);
  const [film, setFilm] = useState<Film | null>(null);
  const current = selected?.[locale];
  const contact = `/${locale}/contact?p=construction`;
  const names = {
    zhoumei: zh ? "洲美里・空拍影像轉 CAD" : "Zhoumei · Aerial imagery to CAD",
    guangfu: zh ? "光復鄉・衛星影像變遷" : "Guangfu · Mapping vegetation change",
  };

  function playButton(key: Film) {
    return (
      <button type="button" className={s.play} aria-haspopup="dialog"
        aria-label={`${zh ? "播放影片" : "Play video"} — ${names[key]}`} onClick={() => setFilm(key)}>
        <StrideIcon name="play" />{key === "zhoumei" ? "00:15" : "00:20"}
      </button>
    );
  }

  function explore() {
    setSelected(null);
    requestAnimationFrame(() => {
      const viewer = document.getElementById("zhoumei");
      viewer?.focus({ preventScroll: true });
      viewer?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <section className={p.gallery} aria-labelledby="services-title">
      <div className={p.bar}>
        <h1 id="services-title" className={s.heading}>{zh ? "工程影像與圖資服務" : "Construction data services"}<span>{zh ? "。" : "."}</span></h1>
        <a href="#zhoumei" className={s.jump}>{zh ? "查看 CAD 範例" : "View CAD example"}</a>
      </div>
      <div className={p.cards}>
        {services.map((service, index) => {
          const text = service[locale];
          return (
            <article key={service.id} className={s.card}>
              <div className={p.frame}>
                <Image src={`/construction/${service.id}.webp`} alt="" unoptimized fill priority={index === 0} />
              </div>
              <div className={p.cardTitle}>
                <span>{text.name}</span>
                <h3>
                  <button type="button" aria-haspopup="dialog" onClick={() => setSelected(service)}>
                    <span>{text.title}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                      <path d="M2 12h20M12 2v20"/>
                    </svg>
                  </button>
                </h3>
                <p>{text.meta}</p>
              </div>
              {service.video && playButton(service.video)}
            </article>
          );
        })}
      </div>
      <CourtViewer locale={locale} onPlay={() => setFilm("zhoumei")} />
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
              {selected.id !== "aerial" && <div className={s.example}>{current.example}</div>}
              <div className={s.actions}>
                {selected.id === "aerial" && <button type="button" className={p.primary} onClick={explore}>{current.example}</button>}
                <Link className={selected.id === "aerial" ? s.secondary : p.primary}
                  href={contact} onClick={() => setSelected(null)}>{zh ? "預約示範" : "Book a demo"}</Link>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {film && (
        <Modal titleId="construction-film" video onClose={() => setFilm(null)}>
          <div className={s.cinema}>
            <div className={s.top}>
              <span id="construction-film">{names[film]}</span>
              <button className={s.close} type="button" aria-label={zh ? "關閉影片" : "Close video"} onClick={() => setFilm(null)}>
                <StrideIcon name="close" />
              </button>
            </div>
            <video controls autoPlay playsInline preload="metadata" poster={`/construction/${film}.jpg`}
              src={`/construction/${film}.mp4`} aria-labelledby="construction-film">
              <track kind="subtitles" src={`/construction/${film}.vtt`} srcLang="en" label="English" default={!zh} />
              <track kind="subtitles" src={`/construction/${film}.zh.vtt`} srcLang="zh-Hant" label="繁體中文" default={zh} />
            </video>
            <p>{film === "zhoumei" ? (zh ? "影片估算四座球場的綠色鋪面面積，不含紅色外圍。" :
              "The estimate covers the green playing surfaces and excludes the red surrounds.") :
              (zh ? "比較颱風前後花蓮光復鄉的植被影像，示範如何發現變化。":
                "This example compares vegetation in Guangfu, Taiwan, before and after a typhoon.")}</p>
          </div>
        </Modal>
      )}
    </section>
  );
}
