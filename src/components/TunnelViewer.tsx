"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n";
import StrideIcon from "./StrideIcon";
import traces from "../content/tunnelTraces.json";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import v from "./TunnelViewer.module.css";

type Props = { locale: Locale; assets?: Record<string,string> };

export default function TunnelViewer({ locale, assets }: Props) {
  const zh = locale === "zh";
  const t = (en: string, tw: string) => zh ? tw : en;
  const src = (name: string) => assets?.[name] ?? "/construction/tunnel/" + name;
  const [visit, pickVisit] = useState(1);
  const [issue, pickIssue] = useState(0);
  const [sample, selectSample] = useState(0);
  const [tracing, setTracing] = useState(true);
  const dates = zh ? ["2024 年 11 月", "2025 年 3 月", "2025 年 5 月"] : ["Nov 2024", "Mar 2025", "May 2025"];
  const cases = [
    { title: t("Seepage","滲水"), first:179,
      note:t("The damp patch shrank in March, then spread beyond its November extent by May.","三月的滲水範圍縮小，到了五月，範圍比前一年十一月更大。") },
    { title:t("Surface loss","襯砌破損"), first:174,
      note:t("Ice hid the damaged surface in March. By May, the exposed area was larger than in November.","三月的冰層遮住了破損處，無法判讀。五月可見的破損範圍比前一年十一月更大。") },
    { title:t("Crack","裂縫"), first:197,
      note:t("The inspection records show the same crack length and width at each visit.","各期檢測紀錄顯示，這條裂縫的長度和寬度都沒有變化。") },
  ];
  const item = cases[issue], trace = traces[sample];
  const book = "/"+locale+"/contact?p=construction";
  return (
    <div className={s.page}><div className={p.width}>
      <nav className={s.crumbs} aria-label={t("Breadcrumb","所在位置")}>
        <Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{t("Services","工程服務")}</Link>
        <span aria-hidden="true">/</span><span>{t("Tunnel inspection","隧道檢測")}</span>
      </nav>
      <section className={s.hero}>
        <div className={s.intro}>
          <h1>{t("What changed since the last inspection","同一處襯砌，這次有什麼不同")}<span>{t("?","？")}</span></h1>
          <p>{t("We match tunnel photos by travel direction, distance and position on the lining so inspectors can follow the same crack or damp patch over time.","我們依行車方向、里程與襯砌部位，比對歷次隧道影像，讓檢測人員追蹤同一條裂縫或同一處滲水的變化。")}</p>
          <div className={s.actions}>
            <a className={p.primary} href="#visits">{t("Compare visits","比對歷次影像")}<StrideIcon name="down"/></a>
            <a className={p.text} href="#traces">{t("See AI tracing","查看 AI 標註")}<StrideIcon name="down"/></a>
          </div>
        </div>
        <figure className={s.figure}>
          <div className={v.portal}>
            <img alt={t("Wonbak Tunnel entrance, ","Wonbak 隧道洞口，")+dates[visit]} src={src("g004.png")} style={{left:["-4.44%","-117.13%","-227.86%"][visit]}}/>
          </div>
          <figcaption>
            <div className={s.modes+" "+v.dates} role="group" aria-label={t("Entrance by visit","各期洞口照片")}>
              {dates.map((d,i)=><button type="button" key={i} aria-pressed={visit===i} onClick={()=>pickVisit(i)}>{zh?["2024.11","2025.03","2025.05"][i]:d}</button>)}
            </div>
            <span>{t("Wonbak Tunnel entrance","Wonbak 隧道洞口")}</span>
          </figcaption>
        </figure>
      </section>
      <section className={v.row} id="visits" aria-labelledby="history-title">
        <div className={v.titlebar}>
          <h2 id="history-title">{t("The same spot over time","同一位置，逐期比對")}</h2>
          <div className={s.modes} role="group" aria-label={t("Lining condition","襯砌狀況")}>
            {cases.map((c,i)=><button key={i} type="button" aria-pressed={issue===i} onClick={()=>pickIssue(i)}>{c.title}</button>)}
          </div>
        </div>
        <div className={v.series}>
          {dates.map((d,i)=><figure key={i}>
            <div className={v.frame} data-type={issue}><img src={src("i"+(item.first+i)+".png")} alt={t("Wonbak Tunnel, ","Wonbak 隧道，")+item.title+" · "+d}/></div>
            <figcaption>{d}</figcaption>
          </figure>)}
        </div>
        <p className={v.observation} aria-live="polite">{item.note}</p>
        <p className={v.sub}>{t("Photos and markings from the Wonbak Tunnel study by Lee and colleagues.","照片與圖上標記均出自 Lee 等人的 Wonbak 隧道研究。")}</p>
      </section>
      <section className={v.row+" "+v.less} id="traces" aria-labelledby="ai-title">
        <div className={v.explain}>
          <h2 id="ai-title">{t("Follow a crack across the lining","沿著襯砌追蹤裂縫")}</h2>
          <p className={v.body}>{t("Switch between the photo and the AI trace. The turquoise marks show where our model suggests a crack may run. An inspector checks the path against the original image.","切換原始照片與 AI 標註，查看模型以青綠色標出的疑似裂縫。檢測人員可對照原圖，逐段確認裂縫走向。")}</p>
          <div className={v.thumbs} role="group" aria-label={t("Choose a lining photo","選擇襯砌照片")}>
            {traces.map((ex,i)=><button type="button" key={ex.id} aria-pressed={i===sample} aria-label={t("Lining photo ","襯砌照片 ")+(i+1)} onClick={()=>selectSample(i)}>
              <img loading="lazy" src={src(ex.id+".bmp")} alt=""/>
            </button>)}
          </div>
          <p className={v.sub}>{t("Separate examples from the CTCD crack dataset. Each photo shows a single visit.","這組照片取自 CTCD 裂縫資料集，每張皆為單次檢測影像，與上方的歷次比對案例分開呈現。")}</p>
        </div>
        <figure className={v.detail}>
          <div className={v.crop}>
            <img src={src(trace.id+".bmp")} alt={t("Close-up of a tunnel lining crack","隧道襯砌裂縫近照")}/>
            {tracing&&<svg viewBox="0 0 256 256" aria-hidden="true" preserveAspectRatio="none"><path d={trace.d} fill="#37ffdc" fillOpacity=".73"/></svg>}
          </div>
          <figcaption className={s.modes} role="group" aria-label={t("Photo layer","顯示圖層")}>
            <button type="button" onClick={()=>setTracing(false)} aria-pressed={!tracing}>{t("Original","原始照片")}</button>
            <button type="button" onClick={()=>setTracing(true)} aria-pressed={tracing}><span className={v.dot}/>{t("AI trace","AI 標註")}</button>
          </figcaption>
        </figure>
      </section>
      <section className={s.contact+" "+v.contact}>
        <div><h2>{t("Compare your tunnel surveys","比對您的隧道檢測資料")}</h2>
          <p>{t("Bring your lining scans, location references and previous inspection notes. We can prepare a DXF overlay, a CSV defect register and a PDF comparison report for your engineers to review.","提供襯砌展開圖、里程基準與歷次檢測紀錄，我們可整理成 DXF 套繪圖、CSV 異狀清冊及 PDF 比對報告，供工程師複核。")}</p></div>
        <Link href={book} className={p.primary}>{t("Book a demo","預約示範")}<StrideIcon name="diagonal"/></Link>
      </section>
      <div className={s.more}><details className={v.credits}>
        <summary>{t("Image credits","影像來源與授權")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Wonbak Tunnel","Wonbak 隧道")}</dt><dd>© 2025 Chulhee Lee, Donggyou Kim, Dongku Kim &amp; Joonoh Kang. <a href="https://doi.org/10.3390/rs17183173">Time-Series 3D Modeling of Tunnel Damage Through Fusion of Image and Point Cloud Data</a>. {t("Figure 4 and Tables 12, 13 and 15. Entrance views cropped for display. Original study markings retained.","圖 4 與表 12、13、15。洞口照片經裁切展示，襯砌影像保留原研究標記。")}</dd></div>
          <div><dt>{t("Crack photos","裂縫影像")}</dt><dd>Shiwei Luo, Xiongyao Xie, Biao Zhou, Kun Zeng &amp; Jun Guo. <a href="https://huggingface.co/datasets/shiweiluo99/tunnel-crack-segmentation-dataset">Complex Tunnel Crack Dataset (CTCD)</a>. {t("Photos enlarged for display with optional PrimeStride AI traces.","照片經放大展示，可切換首越人工智慧模型產生的標註圖層。")}</dd></div>
          <div><dt>{t("Licence","授權條款")}</dt><dd>{t("Both image sources use ","兩組影像皆採用 ")}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{t("."," 授權。")}</dd></div>
        </dl>
      </details></div>
    </div></div>
  );
}

