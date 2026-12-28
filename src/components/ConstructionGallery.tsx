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
  // Grouped by what the client already holds. Training data is a note below the groups.
  const groups = [
    { id: "inspection", ids: ["bridge", "tunnel"],
      send: zh ? "檢測照片與掃描資料" : "Inspection photos and scans",
      get: zh ? "檢測清冊、標註照片與異狀圖，交檢測人員確認" : "Inspection registers, annotated photos and defect maps for your inspector to confirm" },
    { id: "survey", ids: ["aerial", "lidar", "site"],
      send: zh ? "空拍、衛星影像與光達點雲" : "Drone, satellite and LiDAR surveys",
      get: zh ? "CAD 圖檔、數量表，以及兩期比對的差異圖與待查清單" : "CAD drawings, quantity tables, and change maps with a list of places to check" },
  ];
  const checks = zh ? [
    ["交付的是檔案，不是另一套系統", "依您的圖層、單位與表單交付 DXF、CSV 與 PDF，用團隊現有的軟體就能開啟。"],
    ["AI 先標示，工程師做判定", "我們標出疑似異狀、被遮蔽的邊界與互相矛盾的紀錄；尺寸、評等與簽證，仍由您的檢測人員或技師決定。"],
    ["無法確認的地方，會寫清楚", "交付前依資料類型檢查比例、套合與涵蓋範圍，並列出仍需現場確認的項目。"],
    ["資料怎麼處理，先講清楚", "可先提供已遮蔽的資料範例。資料由我們自行部署的模型處理，不會傳送到外部 AI 服務。傳送完整資料前，我們會以書面約定處理地點、可存取的人員與刪除時間；如有需要，可先簽署保密協議。"],
  ] : [
    ["Files in your format, not another system", "You receive DXF, CSV and PDF files built on your layer names, units and forms, ready to open in the software your team already uses."],
    ["AI marks it, your engineer decides", "We flag suspected defects, hidden edges and conflicting records. Measurements, ratings and sign-off stay with your inspector or engineer."],
    ["We list what we could not confirm", "We check scale, alignment and coverage where they apply, and each delivery lists the items that still need confirming on site."],
    ["Your data, on terms you set", "Start with a redacted sample. We process your files with models we run ourselves, and nothing is sent to an outside AI service. Before you send full data, we agree in writing where files are processed, who can open them and when they are deleted. NDA on request."],
  ];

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
            {zh ? <>測量與檢測的內業，<br />交給我們</> : "Clear your drafting and inspection backlog"}<span>{zh ? "。" : "."}</span>
          </h1>
        </div>
        <div>
          <p className={s.summary}>
            {zh ? "把外業帶回來的照片、影像或點雲交給我們。我們依您指定的格式製作 CAD 圖檔、數量表與檢測清冊，並標出需要確認的位置，交由您的工程師複核。"
              : "Send the photos, imagery or scans your crews already collect. We return CAD drawings, quantity tables and inspection registers in your format, with anything uncertain flagged for your engineer to confirm."}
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
          <Link href={inspectionPage} className={s.jump}><span className={s.longLabel}>{zh ? "橋梁照片複核" : "Bridge photo review"}</span><span className={s.shortLabel}>{zh ? "橋梁複核" : "Bridge review"}</span><StrideIcon name="next" /></Link>
          <Link href={cadPage} className={s.jump}><span className={s.longLabel}>{zh ? "洲美 CAD 互動範例" : "Zhoumei CAD demo"}</span><span className={s.shortLabel}>{zh ? "洲美 CAD" : "Zhoumei CAD"}</span><StrideIcon name="next" /></Link>
          <Link href={changePage} className={s.jump}><span className={s.longLabel}>{zh ? "光復 3D 互動地圖" : "Guangfu in 3D"}</span><span className={s.shortLabel}>{zh ? "光復 3D" : "Guangfu 3D"}</span><StrideIcon name="next" /></Link>
        </div>
      </div>
      {groups.map((group, index) => (
        <section key={group.id} className={s.group} data-cards={group.ids.length} aria-labelledby={`group-${group.id}`}>
          <div className={s.groupHead}>
            <h2 id={`group-${group.id}`}><small>{zh ? "您提供" : "You send"}</small>{" "}{group.send}</h2>
            <p><small>{zh ? "我們交付" : "You get"}</small>{" "}{group.get}</p>
          </div>
          <div className={`${p.cards} ${s.grid}`}>
            {group.ids.map(id => {
              const service = services.find(item => item.id === id)!;
              const text = service[locale];
              return (
                <article key={id} className={s.card} id={id === "aerial" ? "zhoumei" : undefined}>
                  <div className={p.frame}>
                    {id === "aerial" ? (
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
                    ) : <Image src={id === "lidar" ? "/construction/lidar/hualien.webp" : `/construction/${id}.webp`} alt="" unoptimized fill priority={index === 0} />}
                  </div>
                  <div className={p.cardTitle}>
                    <span>{text.name}</span>
                    <h3>
                      <Link href={detailPages[id]}><span>{text.title}</span><StrideIcon name="next" /></Link>
                    </h3>
                    <p>{text.meta}</p>
                  </div>
                  {service.video && playButton(service.video)}
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <p className={s.also}>
        <span>{zh ? "正在訓練自己的辨識模型？我們也提供複核過的 COCO、YOLO 標註資料，並附標註規則與品質摘要。"
          : "Training your own detection model? We also prepare reviewed COCO or YOLO labels, with the labeling rules and a quality summary."}</span>
        <Link href={detailPages.annotation}>{zh ? "查看標註範例" : "See the annotation example"}<StrideIcon name="next" /></Link>
      </p>
      <div className={s.checks}>
        <h2>{zh ? "每一件案子，這樣把關" : "How every job is handled"}</h2>
        <ol>
          {checks.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}
        </ol>
        <p className={s.lead}>
          {zh ? "首越源自工程研究。創辦人 Abdoulie Fatty 博士（國立臺灣科技大學）曾研究如何從空拍影像辨識建物，以及從工程文件擷取資料。"
            : "PrimeStride AI has its roots in engineering research. Founder Dr. Abdoulie Fatty (PhD, National Taiwan University of Science and Technology) worked on identifying buildings in aerial images and on extracting data from engineering documents."}
          {" "}<Link href={`/${locale}/about`}>{zh ? "認識團隊" : "Meet the team"}</Link>
        </p>
      </div>
      <div className={s.start}>
        <div>
          <h2>{zh ? <><span className={s.phrase}>先從一座橋、</span><span className={s.phrase}>一段隧道</span><span className={s.phrase}>或一處工地開始</span></>
            : "Start with one bridge, one tunnel section or one site"}</h2>
          <p>{zh ? "準備一份已遮蔽敏感資訊的資料範例，以及團隊慣用的圖檔或報表。我們會用 15 分鐘和您確認試作範圍、交付格式及驗收方式，再針對這份試作提供報價與交付日期，確認後才開始作業。" :
            "Bring a redacted sample and a drawing or report your team already uses. In 15 minutes, we’ll agree on what to test, the delivery format and how your team will check the result. You then receive a quote and a delivery date for that sample before any work starts."}</p>
        </div>
        <Link className={p.primary} href={contact}>
          {zh ? "預約 15 分鐘專案討論" : "Request a 15-minute project call"} <StrideIcon name="next" />
        </Link>
      </div>

      {film && <ConstructionFilm film={film} locale={locale} onClose={() => setFilm(null)} />}
    </section>
  );
}
