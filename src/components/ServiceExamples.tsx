"use client";
import ServiceGrid from "./ServiceGrid";

import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Locale } from "@/i18n";
import { services } from "@/content/construction";
import { courts } from "@/content/zhoumei";
import { inspectionPhotos } from "@/content/inspection";
import { labels, photos, by } from "@/content/annotation";

import beams from "@/content/beamReview.json";
import BeamModel from "./BeamModel";
import BeamRevision, { type Revision } from "./BeamRevision";

import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ServiceExamples.module.css";

const tabs = [
  ["all","All services (7)","全部服務（7）"],
  ["structural","Structural drawings","結構圖說"],
  ["lidar","LiDAR","光達比對"],
  ["site","Site changes","工地變遷"],
  ["aerial","Aerial CAD","空拍製圖"],
  ["bridge","Bridges","橋梁檢測"],
  ["tunnel","Tunnels","隧道檢測"],
  ["annotation","AI annotation","AI 標註"]
] as const;

type Entry = Exclude<typeof tabs[number][0],"all">;
type Props = {tab:number;setTab:(n:number)=>void;locale:Locale;pages:Record<string,string>};
type Case = {
  media:ReactNode; question:string; note:string; action:string;
  comparison?:ReactNode; metrics?:string[][]; source?:ReactNode; link?:string; download?:string; label?:string;
};

export default function ServiceExamples({locale,pages,tab,setTab}: Props){
  const zh=locale==="zh";

  const active=tabs[tab][0];
  return <section id="examples" tabIndex={-1} className={s.examples} aria-label={zh?"實際交付範例":"Interactive work samples"}>
    <div className={s.tabs} role="tablist" aria-label={zh?"選擇服務":"Select a service"}>
      {tabs.map(([id,en,tw],i)=><button key={id} id={"tab-"+id} type="button" role="tab"
        aria-controls="work-sample" aria-selected={tab===i} tabIndex={tab===i?0:-1}
        onClick={()=>setTab(i)}
        onKeyDown={e=>{
          const next=({ArrowLeft:i-1,ArrowRight:i+1,End:tabs.length-1,Home:0} as Record<string,number>)[e.key];
          if(next===undefined)return;
          e.preventDefault();
          const at=(next+tabs.length)%tabs.length;
          setTab(at);
          document.getElementById("tab-"+tabs[at][0])?.focus();
        }}>{zh?tw:en}</button>)}
    </div>
    <div id="work-sample" role="tabpanel" aria-labelledby={"tab-"+active}>
      {active==="all"?<ServiceGrid locale={locale} pages={pages}/>:<Example key={active} id={active} href={pages[active]} locale={locale}/>}
    </div>
  </section>;
}

function Example({id,href,locale}:{id:Entry;href:string;locale:Locale}){
  const zh=locale==="zh",t=(en:string,tw:string)=>zh?tw:en;
  const [revision,setRevision]=useState<Revision>("R02");
  const service=services.find(item=>item.id===id)![locale];
  const [i,pick]=useState(({structural:0,aerial:1,bridge:0,tunnel:2,lidar:1,site:52,annotation:0})[id]);
  const buttons=(names:string[]) => <div className={s.pick}>
    {names.map((label,k)=><button type="button" key={label} aria-pressed={i===k} onClick={()=>pick(k)}>{label}</button>)}
  </div>;
  const license=<a href="https://data.gov.tw/license">OGDL 1.0</a>;
  function sample():Case{
    switch(id){
      case "structural":{
        const beam=beams.cases[0];
        const combined=beams.pair.reduce((kg,b)=>kg+b.detailKg-b.kg,0).toFixed(2);
        return {
          media:<BeamModel locale={locale} index={0} revision={revision}/>,
          question:t("The drawing changed. Did your quote?","圖說改了，報價有跟著調整嗎？"),
          note:t(`Widening column C4 shortens both beams by 150 mm each. Check the governing revision and unit rate before updating the quote.`,
            `C4 柱加寬，兩側梁淨跨各縮短 150 mm。更新報價前，請先確認適用版次與單價。`),
          comparison:<><BeamRevision value={revision} locale={locale} onChange={setRevision}/>
            <div className={s.delta}><span>{t("2G15 + 2G16 · Net steel change","2G15＋2G16 · 鋼筋淨重增減")} (R02 − R01)</span><strong>−{combined} kg</strong></div></>,
          action:t("Check the estimate","核對鋼筋數量"),link:revision==="R01"?"#r01":"",
          download:"/construction/beams/"+beam.uid+".pdf",label:t("Review sheet · PDF","複核表 · PDF"),
          source:t("RC-01 · Fictional factory. The 3D view shows beam 2G15.","RC-01 · 虛構廠房範例。3D 模型顯示 2G15 梁。")
        };
      }
      case "aerial":{
        const court=courts[i];
        return {
          media:<><svg viewBox="65 93 910 680" className={s.courts} role="img" aria-label={t("Four selectable court boundaries in Zhoumei","洲美四座球場及其製圖邊界")}>
            <image href="/construction/zhoumei/courts.png" width="1024" height="832"/>
            <rect width="1024" height="832" fill="#091737" opacity=".23"/>
            {courts.map(({id:key,outline,centre:[x,y]},k)=><g key={key} onClick={()=>pick(k)} color={k===i?"#ffdc75":"#80ffdb"}>
              <polygon points={outline} fill="currentColor" fillOpacity={k===i ? .28 : .08} stroke="currentColor" strokeWidth={k===i?6:3}/>
              {k===i && outline.split(" ").map(pt=>{const [x,y]=pt.split(",").map(Number);return <rect key={pt} x={x-7} y={y-7} width="14" height="14" fill="currentColor" stroke="#142042" strokeWidth="2"/>})}
              <rect x={x-50} y={y-24} width="100" height="48" fill="#101831" rx="9"/>
              <text x={x} y={y+10} fontWeight="bold" fill="currentColor" fontSize="31" textAnchor="middle">{key}</text>
            </g>)}
          </svg>{buttons(courts.map(a=>a.id))}</>,
          question:t("Which surface goes into your quote?","球場重鋪，哪些面積該計價？"),
          note:i===1?t("Your quote covers the green surface only. At C-02, two lines run along the east edge. Check the small step in the outline before you total all four courts.","這次只計綠色鋪面。C-02 東側有兩道標線，先核對輪廓的轉折位置，再加總四座球場的面積。"):t("Pick a court to see its measured boundary. The red surround is excluded. Match the DXF outline to its row in the CSV.",
            "點選球場查看量測邊界，面積不含紅色外圍。下載 DXF 圖檔，即可依圖面編號核對 CSV 面積表。"),
          metrics:[[court.id+" · "+t("Area","面積"),court.area.toFixed(2)+" m²"],[t("Perimeter","周長"),court.perimeter.toFixed(2)+" m"]],
          action:t("Total the courts","試算重鋪面積"),download:"/construction/zhoumei/exports/zhoumei-"+(1<<i)+".zip",label:court.id+" · DXF + CSV",
          source:<>農業部農村發展及水土保持署 · <a href="https://gis.ardswc.gov.tw/api-doc">BigGIS</a> · 2021/04/22 洲美里 · {license}</>
        };
      }
      case "bridge":{
        const photo=inspectionPhotos[[2,0,1][i]];
        const text=photo[locale];
        return {
          media:<><div className={s.picture}><Image fill sizes="(max-width: 820px) 94vw, 50vw" unoptimized src={"/construction/inspection/"+photo.id+".jpg"} alt={text.alt}/><b>{photo.id} · {text.component}</b></div>
            {buttons([2,0,1].map(j=>inspectionPhotos[j][locale].short))}</>,
          question:[t("Would you log this as a crack?","這道痕跡，您會登錄為裂縫嗎？"),t("Where does the spalling end?","剝落的範圍到哪裡？"),t("Which part of the bearing needs review?","支承哪個部位需要複查？")][i],
          note:[
            t("AI flagged a possible crack on the girder. The inspection manual records a cold joint after a site check. Compare photo TW08 with the outline before you decide what to enter.","AI 標出主梁上的疑似裂縫，高速公路局手冊記載現場查證為冷縫。先對照 TW08 原圖與標註，再決定怎麼填寫檢測清冊。"),
            t("Follow the rough patch on the underside of the beam. Check the lower edge in the original photo before recording the extent of spalling.","沿主梁底部查看粗糙區域，對照原圖確認剝落範圍的下緣，再登錄清冊。"),
            t("Look at the base plate of the pot bearing. The inspection record links back to the photo so a reviewer can check the limits of the suspected corrosion.","查看盤式支承底板。複核人員可以從構件清冊連回照片，核對疑似鏽蝕的範圍。")
          ][i],action:t("Open the 3D bridge guide","查看 3D 橋梁構件"),link:"#components",
          source:<><a href="https://data.gov.tw/dataset/174913">交通部高速公路局《高速公路橋梁目視檢測手冊》</a> · 圖 {photo.figure} · {license} · {t("Cropped teaching examples","手冊案例截圖")}</>
        };
      }
      case "tunnel":{
        const dates=zh?["2024/11","2025/03","2025/05"]:["Nov 2024","Mar 2025","May 2025"];
        return {
          media:<><div className={s.picture+" "+s.tunnel}><Image fill unoptimized src={"/construction/tunnel/i"+(179+i)+".png"} alt={t("Seepage on the tunnel lining","隧道襯砌滲水")+" · "+dates[i]}/><b>Wonbak · T13-1</b></div>{buttons(dates)}</>,
          question:t("The wet patch shrank in March. What about May?","三月滲水範圍縮小了，五月呢？"),
          note:t("Compare three visits to the same section of tunnel. In May the damp patch covered 13.41 m² more than in November.",
            "切換三期影像，比對同一處隧道襯砌。五月的滲水面積比前一年十一月多了 13.41 平方公尺。"),
          metrics:[[dates[i],[25.41,6.36,38.82][i].toFixed(2)+" m²"]],action:t("Compare all visits","比對歷次紀錄"),link:"#visits",
          source:<>© 2025 Chulhee Lee, Donggyou Kim, Dongku Kim &amp; Joonoh Kang · <a href="https://doi.org/10.3390/rs17183173">Table 13</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {t("Enlarged","影像放大")}</>
        };
      }
      case "lidar":return {
        media:<><Image unoptimized width={878} height={470} style={{width:"100%",height:"auto",borderRadius:12}} src={"/construction/cras/crop"+(i?4:1)+".jpg"} alt={t("CRAS indoor scan","CRAS 室內點雲")}/>
          {buttons([t("Height","高程"),t("Distance to BIM","與 BIM 的距離")])}</>,
        question:t("Where does the scan differ from BIM?","現場掃描與 BIM 哪裡有出入？"),
        note:i?t("At the Porto lab, red points are over 40 mm from the nearest model surface. Check the alignment and finishes before interpreting the difference.","葡萄牙波多實驗室的紅色點位距最近的模型表面超過 40 mm。判讀前，先核對套合結果與裝修面。"):t("Blue marks lower points and gold marks higher ones. Switch to distance to compare this scan with the IFC model.","藍色代表低處，金色代表高處。切換至距離圖層，比對點雲與 IFC 模型。"),
        action:t("Explore the 3D scan","操作 3D 點雲"),
        source:<>CRAS · <a href="https://doi.org/10.5281/zenodo.7948116">Abreu et al.</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {t("Sampled and aligned by PrimeStride AI","首越抽樣及套合")}</>
      };
      case "site":return {
        media:<><div className={s.picture+" "+s.split}>
          <Image fill unoptimized src="/construction/guangfu-after.webp" alt={t("Guangfu on 1 October","10 月 1 日的光復")}/>
          <Image fill unoptimized src="/construction/guangfu-before.webp" style={{clipPath:"inset(0 "+(100-i)+"% 0 0)"}} alt={t("Guangfu on 21 September","9 月 21 日的光復")}/>
          <span style={{left:i+"%"}}/><b>{t("21 Sep","9 月 21 日")}</b><b>{t("1 Oct","10 月 1 日")}</b>
        </div><input className={s.slider} type="range" value={i} aria-label={t("Compare the two dates","比對兩期影像")} min="0" max="100" onChange={e=>pick(+e.target.value)}/></>,
        question:t("After the typhoon, which fields would you check first?","颱風過後，哪些田區要先去看？"),
        note:t("Compare Guangfu ten days apart. Tile C4 had the largest area of greenness decline among 19 eligible tiles. A field visit can confirm any crop losses.",
          "拖曳比對樺加沙颱風前後的光復鄉。19 個符合條件的區塊中，C4 的綠度下降面積最大，可優先現勘確認農損。"),
        metrics:[[t("Whole study area · NDVI drop ≥ 0.30","全區 NDVI 下降至少 0.30"),"372.6 ha"]],action:t("Explore Guangfu","查看光復案例"),download:"/construction/guangfu/PrimeStride-Guangfu-Sample.zip",label:t("Sample files","下載範例檔"),
        source:<>Contains modified Copernicus Sentinel data 2025. Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018.</>
      };
      case "annotation":return {
        media:<><svg className={s.labels} viewBox="0 0 1266 788" role="img" aria-label={photos[0][locale].alt}>
          <image href="/construction/annotation/loading.webp" width="1266" height="788"/>
          {labels(0,i===0)[1].polygons.map((a,k)=><polygon key={k} points={a.map(pt=>pt.join(",")).join(" ")} strokeWidth="5" fillOpacity=".32" stroke={k?"#ffcd53":"#3affde"} fill={k?"#ffad2a":"#21f4b8"}/>)}
          </svg>{buttons([t("Draft label","初始標註"),t("Exclude falling soil","排除掉落土石")])}</>,
        question:t("Would both reviewers draw the same outline?","兩位標註人員會畫出相同的輪廓嗎？"),
        note:i===0?t("This draft includes soil falling from the bucket. Switch to the corrected mask to see what your model would learn from each version.","這份初稿把鏟斗落下的土石也圈進去了。切換至修正版，看看兩種標註會讓模型學到什麼。"):photos[0][locale].result,action:t("Review the labels","複核標註"),link:"#review",
        source:<><a href={photos[0].source}>Oregon Department of Transportation</a> · <a href={by.url}>{by.name}</a> · {t("Example outlines added","加上示範輪廓")}</>
      };
    }
  }
  const item=sample();
  return <div className={s.panel}>
    <div className={s.headline}>
      <div className={s.kicker}>{service.name}</div>
      <h2>{item.question}</h2>
    </div>
    <figure>{item.media}<figcaption>{item.source}</figcaption></figure>
    <div className={s.copy}>
      <p>{item.note}</p>
      {item.comparison}
      {item.metrics&&<dl aria-live="polite">{item.metrics.map(([name,val])=><div key={name}><dt>{name}</dt><dd>{val}</dd></div>)}</dl>}
      <div className={s.actions}>
        <Link href={href+(item.link||"")} className={p.primary}>{item.action}<StrideIcon name="next"/></Link>
        {item.download&&<a className={p.text} download={item.download.split("/").pop()} href={item.download}><StrideIcon name="down"/>{item.label}</a>}
        {id==="lidar"&&<Link className={p.text} href={href+"#demo"}>{t("Compare terrain","比對兩期地形")} ↗</Link>}
        {id==="bridge"&&i===0&&<Link href={href+"#joint"} className={p.text}>{t("Check photo TW08","查看 TW08")}<StrideIcon name="next"/></Link>}
      </div>
    </div>
  </div>
}

