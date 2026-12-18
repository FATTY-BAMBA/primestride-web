"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n";
import { catalog } from "@/content/catalog";
import EduFilm from "./EduFilm";
import StrideIcon from "./StrideIcon";
import s from "./Portfolio.module.css";

export default function WorkGallery({ locale, directory = false }: { locale: Locale; directory?: boolean }) {
  const zh = locale === "zh";
  const [expanded, setExpanded] = useState(directory);
  const products = catalog(locale);

  return (
    <section className={s.gallery} aria-labelledby="applications-title">
      <div className={s.bar}>
        {directory ? (
          <>
            <h1 id="applications-title">{zh ? "全部產品" : "Our products"}<span>.</span></h1>
            <Link href={`/${locale}/services`}>{zh ? "工程影像與圖資服務" : "Construction data services"} <StrideIcon name="diagonal" /></Link>
          </>
        ) : (
          <>
            <h2 id="applications-title">{zh ? "看看 AI 怎麼幫上忙" : "See what AI can do for your team"}</h2>
            <button type="button" aria-expanded={expanded} aria-controls="work-cards" onClick={() => setExpanded(!expanded)}>
              {expanded ? (zh ? "收合" : "Show less") : (zh ? "全部應用" : "All applications")}
              <StrideIcon name="chevron" />
            </button>
          </>
        )}
      </div>
      <div id="work-cards" className={s.cards}>
        {products.map(({ slug, name, href, area, image, position, story }, index) => (
          <article key={slug} hidden={!expanded && index >= 3}>
            <div className={s.frame}>
              <Image src={image} alt="" fill unoptimized style={{ objectPosition: position }} />
            </div>
            <div className={s.cardTitle}>
              <span>{name}</span>
              <h3>
                <Link href={href}>
                  <span>{story}</span><StrideIcon name="diagonal" />
                </Link>
              </h3>
              {directory && <p>{area}</p>}
            </div>
            {slug === "edusense-ai" && <div className={s.play}><EduFilm locale={locale} compact /></div>}
          </article>
        ))}
      </div>
      {directory && (
        <Link className={s.bundle} href={`/${locale}/stridebrain`}>
          <Image src="/images/work/factory.webp" alt="" fill unoptimized />
          <div>
            <span>{zh ? "中小企業營運平台" : "Operations for small businesses"}</span>
            <h2>{zh ? "AI 營運大腦" : "StrideBrain"} <StrideIcon name="diagonal" /></h2>
            <p>{zh ? "用同一套公司資料，從客戶詢價、報價一路追蹤到派工與交件。" :
              "Follow an order from the first customer question to a quote, a job ticket and delivery."}</p>
          </div>
        </Link>
      )}
    </section>
  );
}
