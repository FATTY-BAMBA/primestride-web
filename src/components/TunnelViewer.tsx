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
  // Wonbak measurements transcribed from Lee et al. (2025), tables 13, 12 and 15.
  // Each series is its own location. The CTCD masks below belong to a separate example.
  const cases = [
    { title: t("Seepage","滲水"), id:"T13-1", first:179,
      area:[25.41,6.36,38.82], length:null, width:null,
      note:t("The damp patch shrank in March. By May it covered 13.41 m² more than in November. Compare all three visits before choosing the next area to inspect.","三月的滲水範圍縮小，五月卻比前一年十一月多了 13.41 平方公尺。請對照三期紀錄，再決定優先複查的位置。") },
    { title:t("Surface loss","襯砌破損"), id:"T12-3", first:174,
      area:[5.77,null,8.99], length:null, width:null,
      note:t("Ice hid the damaged surface in March. We left that area blank in the register and compared November with May.","三月的冰層遮住破損處，無法量測。清冊將該期面積留空，改用前一年十一月與五月的資料比對。") },
    { title:t("Crack","裂縫"), id:"T15-1", first:197,
      area:null, length:371, width:2,
      note:t("All three records show the same length and width. Keep this location in the register so the next inspection can check it again.","三期紀錄的裂縫長度與寬度相同。保留這筆定位紀錄，方便下次檢測時比對。") },
  ];
  const item = cases[issue], trace = traces[sample];
  const visits = ["2024-11","2025-03","2025-05"];
  const doi = "https://doi.org/10.3390/rs17183173";
  const register = [
    zh ? ["隧道","來源表次及項次","類別","年月","圖檔","面積_m2","長度_mm","寬度_mm","狀態","來源","原作者","授權","整理"]
      : ["tunnel","table_and_item","observation","year_month","image","area_m2","length_mm","width_mm","status","source","credit","license","processing"],
    ...visits.map((date,i)=>[
      "Wonbak",item.id,item.title,date,"i"+(item.first+i)+".png",
      item.area?.[i]??"",item.length??"",item.width??"",
      item.area?.[i]===null?t("Obscured by ice","冰層遮蔽"):t("Reported","原研究量測"),
      doi, "© 2025 Chulhee Lee, Donggyou Kim, Dongku Kim & Joonoh Kang", "https://creativecommons.org/licenses/by/4.0/",
      t("PrimeStride AI sample register. Crack dimensions converted to mm.","首越人工智慧整理之範例清冊，裂縫尺寸換算為毫米。"),
    ])
  ].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const book = "/"+locale+"/contact?p=construction&service=tunnel";
  return (
    <div className={s.page}><div className={p.width}>
      <nav className={s.crumbs} aria-label={t("Breadcrumb","所在位置")}>
        <Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{t("Services","工程服務")}</Link>
        <span aria-hidden="true">/</span><span>{t("Tunnel inspection","隧道檢測")}</span>
      </nav>
      <section className={s.hero}>
        <div className={s.intro}>
          <h1>{t("Did the seepage spread","這次滲水範圍變大了嗎")}<span>{t("?","？")}</span></h1>
          <p>{t("In March, the damp patch on the Wonbak Tunnel lining had shrunk. Did that trend hold in May? Compare three visits at the same location and check the measured areas.","三月檢測時，Wonbak 隧道的滲水範圍縮小了。到了五月呢？比對同一里程、同一處襯砌的三期照片與量測面積。")}</p>
          <div className={s.actions}>
            <a className={p.primary} href="#visits">{t("Compare three visits","比對三期影像")}<StrideIcon name="down"/></a>
            <a className={p.text} href="#traces">{t("See AI tracing","查看 AI 標註")}<StrideIcon name="down"/></a>
          </div>
        </div>
        <figure className={s.figure}>
          <div className={v.portal}>
            <img alt={t("Wonbak Tunnel exit, ","Wonbak 隧道出口，")+dates[visit]} src={src("g004.png")} style={{left:["-4.44%","-117.13%","-227.86%"][visit]}}/>
          </div>
          <figcaption>
            <div className={s.modes+" "+v.dates} role="group" aria-label={t("Exit by visit","各期出口照片")}>
              {dates.map((d,i)=><button type="button" key={i} aria-pressed={visit===i} onClick={()=>pickVisit(i)}>{zh?["2024.11","2025.03","2025.05"][i]:d}</button>)}
            </div>
            <span>{t("Wonbak Tunnel exit","Wonbak 隧道出口")}</span>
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
            <figcaption>{d}
              <span className={v.measurement}>
                {item.area ? (item.area[i]===null ? t("Ice cover","冰層遮蔽") : item.area[i]+" m²") :
                  t("Length "+item.length+" mm · Width "+item.width+" mm","長 "+item.length+" mm · 寬 "+item.width+" mm")}
              </span>
            </figcaption>
          </figure>)}
        </div>
        <p className={v.observation} aria-live="polite">{item.note}</p>
        <p className={v.sub}>{t("Photos, markings and measurements from the Wonbak Tunnel study by Lee and colleagues.","照片、標記與量測數值均出自 Lee 等人的 Wonbak 隧道研究。")}{" "}
          <a className={v.source} href={doi} target="_blank" rel="noopener">{item.id} ↗</a>
        </p>
        <div className={s.files}>
          <a download={"Wonbak-"+item.id+"-"+locale+".csv"}
            href={"data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+register+"\r\n")}>
            <StrideIcon name="down"/>{zh?"下載三期"+item.title+"清冊":"Download "+item.title.toLowerCase()+" history"} <span>CSV</span>
          </a>
        </div>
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
        <div><h2>{t("Which section needs another look?","您想追蹤哪一段隧道的變化？")}</h2>
          <p>{t("Bring your lining scans, location references and previous inspection notes. We can prepare a DXF overlay, a CSV defect register and a PDF comparison report for your engineers to review.","提供襯砌展開圖、里程基準與歷次檢測紀錄，我們可整理成 DXF 套繪圖、CSV 異狀清冊及 PDF 比對報告，供工程師複核。")}</p></div>
        <Link href={book} className={p.primary}>{t("Discuss one section","討論試作區段")}<StrideIcon name="diagonal"/></Link>
      </section>
      <div className={s.more}><details className={v.credits}>
        <summary>{t("Image credits","影像來源與授權")}<StrideIcon name="chevron"/></summary>
        <dl>
          <div><dt>{t("Wonbak Tunnel","Wonbak 隧道")}</dt><dd>© 2025 Chulhee Lee, Donggyou Kim, Dongku Kim &amp; Joonoh Kang. <a href="https://doi.org/10.3390/rs17183173">Time-Series 3D Modeling of Tunnel Damage Through Fusion of Image and Point Cloud Data</a>. {t("Figure 4 and Tables 12, 13 and 15. Exit views cropped for display. Original study markings retained.","圖 4 與表 12、13、15。洞口照片經裁切展示，襯砌影像保留原研究標記。")}</dd></div>
          <div><dt>{t("Crack photos","裂縫影像")}</dt><dd>Shiwei Luo, Xiongyao Xie, Biao Zhou, Kun Zeng &amp; Jun Guo. <a href="https://huggingface.co/datasets/shiweiluo99/tunnel-crack-segmentation-dataset">Complex Tunnel Crack Dataset (CTCD)</a>. {t("Photos enlarged for display with optional PrimeStride AI traces.","照片經放大展示，可切換首越人工智慧模型產生的標註圖層。")}</dd></div>
          <div><dt>{t("Licence","授權條款")}</dt><dd>{t("Both image sources use ","兩組影像皆採用 ")}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>{t("."," 授權。")}</dd></div>
        </dl>
      </details></div>
    </div></div>
  );
}

