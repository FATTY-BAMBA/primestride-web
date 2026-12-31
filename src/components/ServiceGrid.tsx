import {photos,by} from "@/content/annotation";
import Link from "next/link";
import Image from "next/image";
import StrideIcon from "./StrideIcon";
import type {Locale} from "@/i18n";
import s from "./ServiceGrid.module.css";

import type {InquiryId} from "@/content/serviceInquiries";

const origins={structural:[2,2],lidar:[770,2],site:[2,343],aerial:[770,343],bridge:[2,684],tunnel:[770,684]};
function Viewport({id,zh}:{id:Exclude<InquiryId,"annotation">;zh:boolean}){
 const t=(en:string,tw:string)=>zh?tw:en;
 const [x,y]=origins[id];
 const scene=(w=500,h=205,dx=0,dy=0)=><svg x={dx} y={dy} width={w} height={h} viewBox={`${x} ${y} 763 335`} preserveAspectRatio="none" overflow="hidden"><image href="/construction/overview/scenes.webp" width="1536" height="1024"/></svg>;
 const glass=(x:number,y:number,w:number,h:number)=><rect x={x} y={y} width={w} height={h} rx={5} fill="#101d33" fillOpacity=".83" stroke="#eff7ff55"/>;
 const tag=(x:number,y:number,w:number,label:string,amber=false)=><g>
 {amber?<rect x={x} y={y} width={w} height="21" rx="3" fill="#ffcb73"/>:glass(x,y,w,21)}
 <text x={x+w/2} y={y+15} textAnchor="middle" fill={amber?"#261d14":"white"}>{label}</text></g>;
 const line=(x:number,y:number,x2:number,y2:number)=><g stroke="#fff" strokeWidth="1"><line x1={x} y1={y} x2={x2} y2={y2}/><circle cx={x} cy={y} r="1.7"/></g>;
 const overlay=()=>{
 switch(id){
 case "structural":return <>
 <text x="16" y="26" fontSize="19">2G15</text><text x="16" y="44" fill="#bdcada">550 × 850 mm</text>
 <text x="126" y="68" transform="rotate(-11 126 68)">7,100 mm → <tspan fill="#ff998e">6,950 mm</tspan></text>
 {line(362,92,396,111)}<text x="397" y="116">{t("Stirrups","箍筋")}</text>
 {glass(361,133,127,61)}<text x="475" y="151" textAnchor="end" fill="#d6e0ee">{t("Steel estimate","鋼筋估重")}</text>
 <text x="475" y="173" fontSize="20" textAnchor="end">537.89 kg</text><text x="475" y="189" fill="#ffac9b" textAnchor="end">−11.32 kg</text>
 {glass(213,149,139,45)}<text x="225" y="167">{t("Revision check","圖說版次比對")}</text><text x="225" y="185" fill="#c6d7eb">R01 → R02</text></>;
 case "lidar":return <>
 <path d="M250 0V205" stroke="#a7bad142"/>
 <text x="10" y="19">{t("Scan vs BIM","點雲與 BIM 比對")}</text><text x="260" y="19">{t("Terrain elevation","地形高程")}</text>
 {line(195,98,213,159)}<text x="236" y="177" textAnchor="end">{t("BIM model","BIM 模型")}</text>
 {line(389,48,432,22)}<text x="438" y="24">{t("High","高處")}</text>
 {line(363,140,314,177)}<text x="262" y="192">{t("Valley","谷地")}</text>
 {line(428,115,456,162)}<text x="491" y="176" textAnchor="end">{t("Contours","等高線")}</text></>;
 case "site":return <>
 <path d="M251 0V205" stroke="#fff" strokeWidth="1.2"/>
 {tag(9,9,92,t("Visit 01","第一次拍攝"))}{tag(261,9,92,t("Visit 02","第二次拍攝"))}
 {glass(350,151,141,45)}
 <text x="420" y="168" textAnchor="middle">{t("Site changes","工地變遷")}</text>
 {["#ff8977","#9df493","#7db6fc"].map((c,i)=><rect key={i} x={364+i*39} y="177" width="34" height="7" rx="1" fill={c}/>)}</>;
 case "aerial":return <>
 <g fill="#9affef" stroke="#11383e">{[[193,17],[251,47],[262,28],[293,41],[265,92],[247,85],[217,139],[144,100]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.7"/>)}</g>
 {tag(363,173,126,"DXF · TWD97")}</>;
 case "bridge":return <>
 <g stroke="#ffca70" strokeWidth="1.6" fill="#ffc5660f"><rect x="225" y="42" width="60" height="47"/><rect x="248" y="141" width="36" height="59"/></g>
 {tag(191,18,127,t("AI · Crack flag","AI 疑似裂縫"),true)}
 {line(332,78,373,55)}{tag(363,34,123,t("P03 · Pier cap","P03 · 帽梁"))}
 {tag(238,117,103,t("Pier shaft","橋墩柱身"),true)}
 {glass(351,112,137,84)}<text x="363" y="130">{t("Condition","檢測狀態")}</text>
 <path d="M362 136H478" stroke="#b3c3d370"/>
 {[t("Crack flag","疑似裂縫"),t("Photo linked","照片連結"),t("Review due","待複核")].map((a,i)=><g key={a}><text x="363" y={151+i*18}>{a}</text><circle cx="473" cy={147+i*18} r="3.5" fill={i===1?"#76efc3":"#ffcb73"}/></g>)}</>;
 case "tunnel":return <>
 <path d="M298 41L313 62L320 90L314 119L300 164H367L351 129L354 107L374 82L393 86L420 71L427 41Z" fill="#42d4ef55"/>
 <path d="M320 41L335 78L326 116L319 164H350L341 121L351 85L377 71L399 69L407 41Z" fill="#15539a66"/>
 <g fill="none" stroke="#ffb343" strokeWidth="1.85" strokeLinejoin="round"><path d="M54 89L64 91L70 87L76 88L85 93L91 96L101 100L112 111L120 115L130 118L142 119L153 124L155 133L155 140L161 149L161 163M71 88L77 80L85 76L94 69M115 112L131 108L143 108M154 123L168 113L179 111L196 104L207 105"/></g>
 <path d="M250 31V170" stroke="white"/>{tag(210,6,80,"0+420 m")}
 {line(354,70,391,20)}<text x="397" y="23">{t("Seepage","滲水範圍")}</text>
 {line(146,121,96,185)}<text x="10" y="190">{t("Crack trace","裂縫描繪")}</text>
 {glass(365,117,128,82)}<text x="429" y="134" textAnchor="middle">{t("Prior inspection","歷次巡檢")}</text>{scene(116,53,371,140)}
 </>;
 }
 };
 return <svg className={s.viewport} viewBox="0 0 500 205" fill="white" aria-hidden="true">
 {id==="tunnel"?scene(500,123,0,41):scene()}{overlay()}</svg>
}
const cards = [
 ["structural","Structural drawing analysis","結構圖說分析","Check quantities after a revision","圖說改版，鋼筋用量差多少？","Compare plans with beam details and flag quote items that need a second look.","比對平面圖與梁詳圖，列出鋼筋數量差異與報價待核項目。"],
 ["lidar","LiDAR & survey comparison","光達點雲與測量比對","Compare scans with BIM or past surveys","現場與模型，哪裡有出入？","Check a building scan against its IFC model or map elevation changes between surveys.","比對建物點雲與 IFC 模型，或從兩期測量資料找出地形高程變化。"],
 ["site","Site & infrastructure change","工地與基礎設施變遷","Track what changed between visits","兩次拍攝之間，現場變了什麼？","Compare drone or satellite images and map areas for a closer look on site.","比對不同時期的空拍或衛星影像，標出值得優先現勘的區域。"],
 ["aerial","Aerial imagery to CAD","空拍影像轉 CAD","Turn aerial imagery into CAD drawings","從空拍影像繪製 CAD 圖面","Trace boundaries on an orthophoto and match each DXF outline to its measured area.","從正射影像描繪邊界，依編號核對 DXF 圖面與面積清冊。"],
 ["bridge","Bridge inspection support","橋梁檢測紀錄","Review findings by component","這道痕跡真的是裂縫嗎？","Link each observation to the original photo and record what the field team confirmed.","依構件連結原始照片與疑似異狀，記錄現場查證結果。"],
 ["tunnel","Tunnel lining inspection","隧道襯砌檢測","Track cracks and seepage over time","追蹤裂縫與滲水範圍","Match lining photos by location and compare findings across inspections.","依里程對照歷次襯砌影像，追蹤異狀位置與範圍。"],
 ["annotation","Engineering data annotation","工程 AI 資料標註","Prepare labelled training data","建立工程影像訓練資料","Review equipment outlines and export COCO or YOLO labels.","複核機具輪廓，匯出 COCO 或 YOLO 格式。"]
] as const;
export default function ServiceGrid({locale,pages}:{locale:Locale;pages:Record<string,string>}){
 const zh=locale==="zh";
 return <><div className={s.grid}>
 {cards.map(([id,en,tw,title,heading,copy,body])=>{
 return <Link prefetch={false} key={id} className={s.card} href={pages[id]} data-demo={id}>
 <div className={s.media} aria-hidden="true">
 {id==="annotation"?<Image alt="" fill unoptimized src="/construction/overview/equipment.webp"/>:<Viewport id={id} zh={zh}/>}
 </div>
 <div className={s.body}><b>{zh?tw:en}</b><h3>{zh?heading:title}</h3><p>{zh?body:copy}</p>
 <span>{zh?"查看服務":"View service"} <StrideIcon name="next"/></span></div>
 </Link>})}
 </div>
 <p className={s.credits}>{zh?"上方六張圖為 AI 生成的應用示意圖。點選服務即可查看個案與資料來源。":"The six illustrations above are AI-generated examples. Open a service for case studies and sources."}</p>
 <details className={s.credits}>
 <summary>{zh?"工程標註圖資來源":"Annotation image credits"}</summary>
 <p><a href={photos[0].source}>Oregon Department of Transportation</a> · <a href={by.url}>{by.name}</a> · {zh?"加上示範輪廓":"Example outlines added"}</p>
 </details></>
}
