"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Locale } from "@/i18n";
import type { Film } from "@/content/construction";
import StrideIcon from "./StrideIcon";
import s from "./ConstructionGallery.module.css";

export const duration = { zhoumei: "00:15", guangfu: "01:26" } as const;

export function filmTitles(locale: Locale) {
  const zh = locale === "zh";
  return {
    zhoumei: zh ? "洲美里・空拍影像轉 CAD" : "Zhoumei · Aerial imagery to CAD",
    guangfu: zh ? "花蓮光復・颱風前後的變化" : "Guangfu · After Typhoon Ragasa",
  };
}

export function Modal({ titleId, onClose, video, children }: {
  titleId: string; onClose: () => void; video?: Film; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={dialog} className={video ? s.movie : s.detail} data-film={video} aria-labelledby={titleId}
      onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}

export default function ConstructionFilm({ film, locale, onClose }: {
  film: Film; locale: Locale; onClose: () => void;
}) {
  const zh = locale === "zh";
  const names = filmTitles(locale);
  return (
    <Modal titleId="construction-film" video={film} onClose={onClose}>
      <div className={s.cinema}>
        <div className={s.top}>
          <span id="construction-film">{names[film]}</span>
          <button className={s.close} type="button" aria-label={zh ? "關閉影片" : "Close video"} onClick={onClose}>
            <StrideIcon name="close" />
          </button>
        </div>
        <video controls autoPlay playsInline preload="metadata" poster={`/construction/${film}.jpg`}
          src={`/construction/${film}.mp4`} aria-labelledby="construction-film">
          <track kind="subtitles" src={`/construction/${film}.vtt`} srcLang="en" label="English" default={film === "zhoumei" && !zh} />
          <track kind="subtitles" src={`/construction/${film}.zh.vtt`} srcLang="zh-Hant" label="繁體中文" default={film === "zhoumei" && zh} />
        </video>
        <p>{film === "zhoumei" ? (zh ? "影片估算四座球場的綠色鋪面面積，不含紅色外圍。" :
          "The estimate covers the green playing surfaces and excludes the red surrounds.") :
          (zh ? "英文旁白，繁體中文字幕。片中標示的是植被綠度下降的範圍，實際災損仍需現勘確認。":
            "The map shows a drop in greenness. Confirming damage requires a site inspection.")}</p>
      </div>
    </Modal>
  );
}
