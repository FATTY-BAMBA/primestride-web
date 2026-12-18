"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Locale } from "@/i18n";
import EduFilm from "./EduFilm";
import StrideIcon from "./StrideIcon";
import s from "./Portfolio.module.css";

const examples = [
  {
    image: "factory", href: "stridebrain",
    en: ["StrideBrain", "Operations", "A client needs a price.", "Where’s our last quote?", "Follow a sample order"],
    zh: ["AI 營運大腦", "企業營運", "客戶急著詢價，", "上次的報價在哪裡？", "試試訂單流程"],
  },
  {
    image: "atlas", href: "products/atlas-eip",
    en: ["Atlas EIP", "HR management", "Can I take Friday off?", "How much leave is left?", "Try a leave request"],
    zh: ["Atlas EIP", "人資管理", "週五想請假，", "特休還剩幾天？", "試試請假流程"],
  },
  {
    image: "school", href: "products/edusense-ai",
    en: ["EduSense AI", "Education", "No hands went up.", "Did everyone follow?", "Explore EduSense"],
    zh: ["EduSense AI", "教育培訓", "沒有人舉手，", "大家都聽懂了嗎？", "認識 EduSense"],
  },
  {
    image: "aerial", href: "services/aerial-imagery-to-cad#demo",
    en: ["Construction data services", "Aerial imagery", "Four courts to resurface.", "How many square metres?", "Explore the CAD example"],
    zh: ["工程影像與圖資服務", "空拍影像", "四座球場要重新鋪面，", "面積怎麼算？", "查看 CAD 範例"],
  },
];

export default function Solutions({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number }>();
  const move = (step: number) => setIndex(i => (i + step + examples.length) % examples.length);
  const item = examples[index];
  const [name, area, line1, line2, action] = item[locale];
  const film = item.image === "school";

  return (
    <section id="solutions" className={s.solutions} aria-label={zh ? "解決方案" : "Solutions"}
      aria-roledescription={zh ? "輪播" : "carousel"}
      onKeyDown={event => {
        if (event.currentTarget.querySelector("dialog[open]")) return;
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
      onTouchStart={event => {
        if (event.currentTarget.querySelector("dialog[open]")) return;
        const { clientX: x, clientY: y } = event.touches[0];
        touch.current = { x, y };
      }}
      onTouchEnd={event => {
        if (!touch.current) return;
        const dx = touch.current.x - event.changedTouches[0].clientX;
        const dy = touch.current.y - event.changedTouches[0].clientY;
        touch.current = undefined;
        if (Math.abs(dx) > Math.max(55, Math.abs(dy))) move(dx > 0 ? 1 : -1);
      }}>
      {examples.map((slide, i) => (
        <Image key={slide.image} className={s.backdrop} data-current={i === index}
          src={slide.image === "aerial" ? "/construction/aerial.webp" : `/images/work/${slide.image}.webp`} alt="" fill unoptimized />
      ))}
      <div className={s.width}>
        <div className={s.scene}>
          <div aria-live="polite" aria-atomic="true">
            <p>{name}<span aria-hidden="true">/</span>{area}</p>
            <h2 key={index}>{line1}<br /><em>{line2}</em></h2>
          </div>
          <div className={s.ctas}>
            {film && <EduFilm locale={locale} />}
            <Link className={film ? s.text : s.white} href={`/${locale}/${item.href}${film || item.href.includes("#") ? "" : "#demo"}`}>
              {action} <StrideIcon name="next" />
            </Link>
          </div>
        </div>
        <div className={s.controls}>
          <div aria-hidden="true">
            0{index + 1}
            <span><i style={{ width: (index + 1) / examples.length * 100 + "%" }} /></span>
            0{examples.length}
          </div>
          <button type="button" aria-label={zh ? "上一個情境" : "Previous example"} onClick={() => move(-1)}>
            <StrideIcon name="previous" />
          </button>
          <button type="button" aria-label={zh ? "下一個情境" : "Next example"} onClick={() => move(1)}>
            <StrideIcon name="next" />
          </button>
        </div>
      </div>
    </section>
  );
}
