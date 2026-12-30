"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import StrideIcon from "./StrideIcon";
import d from "./ChangeDetection.module.css";
import s from "./CrasReview.module.css";
import p from "./Portfolio.module.css";

export default function CrasReview({zh}:{zh:boolean}){
  const t=(en:string,tw:string)=>zh?tw:en;
  const [open,setOpen]=useState(false);
  const lang=zh?"zh":"en";
  const base="/construction/cras/";
  const viewer=base+"index.html?lang="+lang;
  return <>
    <nav className={s.nav} aria-label={t("LiDAR examples","光達案例")}>
      <a href="#building">{t("Building scan vs BIM","建物點雲與 BIM")}</a>
      <a href="#demo">{t("Hualien terrain","花蓮地形變遷")} ↓</a>
    </nav>
    <section className={d.hero+" "+s.wrap} id="building">
      <div className={d.intro}>

        <h1>{t("Where does the scan differ from BIM","現場掃描與 BIM 哪裡有出入")}<span>{t("?","？")}</span></h1>
        <p>{t("Explore a 3D scan of the CRAS lab in Porto. Select F12 to compare the scan with the building model.","探索葡萄牙波多 CRAS 實驗室的室內點雲。選取 F12，比對現場掃描與建物模型的差異。")}</p>
        <div className={p.ctas}>
          <button className={p.primary} onClick={()=>{setOpen(!open);if(!open)requestAnimationFrame(()=>document.getElementById("cras-view")?.scrollIntoView({block:"start"}));}} aria-expanded={open}>{open?t("Close viewer","關閉檢視器"):t("Explore in 3D","操作 3D 點雲")} <StrideIcon name="next"/></button>
          <a className={p.text} href={viewer} target="_blank" rel="noopener">{t("Open in new tab","另開檢視器")} <StrideIcon name="diagonal"/></a>
        </div>
      </div>
      <figure>
        <Image width={878} height={470} priority unoptimized src={base+"crop4.jpg"} alt={t("Indoor scan coloured by distance from the IFC shell","以距離著色的室內掃描點雲")}/>
        <figcaption><span>● ≤ 20 mm</span><span>● 20–40 mm</span><span>● &gt; 40 mm</span></figcaption>
      </figure>
    </section>
    {open&&<div id="cras-view" style={{scrollMarginTop:86}} className={s.view}>
      <iframe src={viewer} title={t("Interactive CRAS building comparison","CRAS 建物點雲互動比對")}/>
      <button onClick={()=>setOpen(false)}>{t("Close 3D view","收合 3D 檢視器")} ↑</button>
    </div>}
    <div className={s.report}>
      <div><strong>{t("Which line would you check first?","哪一段值得優先複核？")}</strong>
        <p>{t("Median distance to the nearest model surface, sampled at 19 positions along each line at Z = 1.34 m.","在 Z = 1.34 m 高度，沿每段線取 19 點，計算至最近模型表面的距離中位數。")}</p></div>
      <table><thead><tr><th>{t("Line","線段")}</th><th>{t("Length","長度")}</th><th>{t("Median","中位數")}</th></tr></thead><tbody>
        <tr><td>F12</td><td>4.80 m</td><td>154.1 mm</td></tr><tr><td>F02</td><td>11.40 m</td><td>8.7 mm</td></tr>
      </tbody></table>
      <div><a href={base+"CRAS-06.dxf"} download>{t("Plan & sections","平面及剖面")} · DXF ↓</a><br/><a href={base+"review.csv"} download>{t("112 candidate lines","112 段候選線")} · CSV ↓</a>
      <br/><Link href={"/"+lang+"/contact?p=construction&service=lidar"}>{t("Discuss a scan","討論建物掃描資料")} →</Link></div>
    </div>
    <p className={s.note}>{t("Experimental comparison on one scan sample. Distances depend on alignment and surface selection. Confirm survey control before drawing conclusions about construction quality.","單一案例的實驗性比對。距離會受套合方式及表面選取影響。請先核對測量控制點，勿據此判定施工缺失。")} <a href="https://doi.org/10.5281/zenodo.7948116">Abreu et al.</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {t("Sampled and aligned by PrimeStride AI.","首越抽樣、套合與製圖。")}</p>
  </>;
}
