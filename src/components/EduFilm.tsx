"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import { chapters } from "@/content/edusense-chapters";
import StrideIcon from "./StrideIcon";
import s from "./EduFilm.module.css";

const src = "/media/edusense/school-v4.mp4";

function time(seconds: number) {
  const whole = Math.floor(seconds);
  return String(Math.floor(whole / 60)).padStart(2, "0") + ":" + String(whole % 60).padStart(2, "0");
}

export default function EduFilm({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const zh = locale === "zh";
  const title = zh ? "一堂課，三個視角" : "One lesson, three perspectives";
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [opened, setOpened] = useState(false);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  const [subtitles, setSubtitles] = useState(zh ? "" : "en");
  const id = useId();

  // Keep this selector in sync with the browser's own captions menu.
  useEffect(() => {
    const tracks = video.current?.textTracks;
    if (!opened || !tracks) return;
    const update = () => {
      const visible = Array.from(tracks).find(track => track.mode === "showing");
      setSubtitles(visible?.language ?? "");
    };
    tracks.addEventListener("change", update);
    return () => tracks.removeEventListener("change", update);
  }, [opened]);

  function selectSubtitles(language: string) {
    if (!video.current) return;
    for (const track of Array.from(video.current.textTracks)) {
      track.mode = track.language === language ? "showing" : "disabled";
    }
    setSubtitles(language);
  }

  function play() {
    setFailed(false);
    setSubtitles(zh ? "" : "en");
    setActive(0);
    setOpened(true);
    dialog.current?.showModal();
  }

  function jump(seconds: number) {
    if (!video.current) return;
    sync(seconds);
    video.current.currentTime = seconds;
    // Keep the native Play control available when autoplay is blocked.
    void video.current.play().catch(() => {});
  }

  function sync(t: number) {
    let current = 0;
    for (let index = 1; index < chapters.length && chapters[index].time <= t + .01; index++) {
      current = index;
    }
    if (current === active) return;
    setActive(current);
    const rail = dialog.current?.querySelector<HTMLElement>("ol");
    const button = rail?.children[current] as HTMLElement | undefined;
    if (rail && button && !rail.contains(document.activeElement)) {
      if (button.offsetTop < rail.scrollTop ||
          button.offsetTop + button.offsetHeight > rail.scrollTop + rail.clientHeight) {
        rail.scrollTop = button.offsetTop - rail.clientHeight / 2;
      }
    }
  }

  return (
    <>
      <button type="button" className={s.watch} onClick={play} aria-haspopup="dialog"
        aria-label={zh ? "觀看 EduSense 校園示範，1 分 20 秒" : "Watch the 80-second EduSense film"}>
        <StrideIcon name="play" />
        {!compact && <span>{zh ? "觀看校園示範" : "Watch the film"}</span>}
        01:20
      </button>
      <dialog className={s.dialog} ref={dialog} aria-labelledby={id}
        onClose={() => setOpened(false)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className={s.sheet}>
          <div className={s.heading}>
            <div><span>EduSense AI</span><h2 id={id}>{title}</h2></div>
            <button type="button" aria-label={zh ? "關閉" : "Close"} onClick={() => dialog.current?.close()}>
              <StrideIcon name="close" />
            </button>
          </div>
          {opened && (
            <div className={s.stage}>
              <div>
                <video ref={video} controls playsInline autoPlay aria-label={title} src={src}
                  onTimeUpdate={event => sync(event.currentTarget.currentTime)}
                  onSeeked={event => sync(event.currentTarget.currentTime)}
                  onError={() => setFailed(true)}>
                  <track kind="subtitles" srcLang="zh-Hant" label="繁體中文" src="/media/edusense/zh-Hant.vtt" />
                  <track kind="subtitles" srcLang="en" label="English" src="/media/edusense/en.vtt" default={!zh} />
                </video>
                {failed && <a href={src} download>{zh ? "無法播放？下載影片" : "Can’t play the film? Download the MP4."}</a>}
              </div>
              <ol aria-label={zh ? "影片章節" : "Video chapters"}>
                {chapters.map((chapter,index) => (
                  <li key={chapter.time}>
                    <button type="button" onClick={() => jump(chapter.time)}
                      aria-current={active === index ? "step" : undefined}>
                      <span>{time(chapter.time)}</span>{chapter[locale]}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className={s.foot}>
            <label className={s.subtitles}>
              {zh ? "華語配音 · 字幕" : "Mandarin audio · Subtitles"}
              <select value={subtitles} onChange={event => selectSubtitles(event.target.value)}>
                <option value="">{zh ? "關閉" : "Off"}</option>
                <option value="zh-Hant" lang="zh-Hant">繁體中文</option>
                <option value="en" lang="en">English</option>
              </select>
            </label>
            <Link href={`/${locale}/contact?p=edusense-ai`} onClick={() => dialog.current?.close()}>
              {zh ? "預約校園示範" : "Book a school demo"} <StrideIcon name="diagonal" />
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
