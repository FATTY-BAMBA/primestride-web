"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Locale } from "@/i18n";
import { services } from "@/content/construction";
import grid from "@/content/twinPeaks.json";
import { drawSection, makeScene, type Layer } from "./lidarScene";
import { sectionCsv, sectionDxf } from "./lidarExports";
import StrideIcon from "./StrideIcon";
import p from "./Portfolio.module.css";
import s from "./ChangeDetection.module.css";
import v from "./LidarViewer.module.css";

const cloudUrl = "/construction/lidar/cloud.bin";
const sampleUrl = "/construction/lidar/Twin-Peaks-Terrain.zip";
const initial = {yaw:.37, tilt:.57};
const bound = (n:number,min:number,max:number) => Math.min(max,Math.max(min,n));
const format = (n:number) => n.toFixed(2);
const first = 4178587;
const chartX = (i:number) => 48+i*504/119;
const chartY = (z:number) => 18+(280-z)*1.5;

function save(text:string,name:string,mime:string) {
  const url = URL.createObjectURL(new Blob([text], {type:mime}));
  const link = document.createElement("a");
  link.href=url;link.download=name;document.body.append(link);
  link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),30000);
}

export default function LidarViewer({locale}:{locale:Locale}){
  const zh=locale==="zh";
  const service=services.find(t=>t.id==="lidar")![locale];
  const [row,setRow]=useState(48);
  const [focus,setFocus]=useState<number|null>(null);
  const [layer,setLayer]=useState<Layer>("points");
  const [camera,setCamera]=useState(initial);
  const [failed,setFailed]=useState(false);
  const [points,setPoints]=useState<Uint16Array|null>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const drag=useRef<{x:number;y:number;yaw:number;tilt:number}|null>(null);
  const scene=useRef<ReturnType<typeof makeScene>>();
  const profile=grid[row];
  const valid=profile.filter((z):z is number=>z!==null);
  const low=Math.min(...valid),high=Math.max(...valid), missing=120-valid.length;
  const north=first+2*row;
  const name="Twin-Peaks-N"+north;
  const views=[["points",zh?"全部點雲":"All points"],["ground",zh?"地面點":"Ground"],["terrain",zh?"地形":"Terrain"]] as const;
  const title=zh?"舊金山・雙峰":"Twin Peaks, San Francisco";
  useEffect(()=>{
    const controller=new AbortController();
    fetch(cloudUrl,{signal:controller.signal}).then(r=>{
      if(!r.ok) throw Error("Point data unavailable");
      return r.arrayBuffer();
    }).then(b=>{
      if(b.byteLength!==145000*8)throw Error("Unexpected sample length");
      if(!controller.signal.aborted)setPoints(new Uint16Array(b));
    }).catch(()=>{if(!controller.signal.aborted){setFailed(true);setLayer("terrain");}});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{
    const view=canvas.current;
    if(!view)return;
    const background=document.createElement("canvas");
    background.width=view.width; background.height=view.height;
    scene.current=makeScene(background,points,points?layer:"terrain",camera.yaw,camera.tilt);
  },[points,camera,layer]);
  useEffect(()=>{
    if(canvas.current && scene.current)drawSection(canvas.current,scene.current,row,focus);
  },[row,focus,points,camera,layer]);

  function move(e:PointerEvent<HTMLCanvasElement>){
    if(!drag.current || !e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId))return;
    const {x,y,yaw,tilt}=drag.current;
    const dx=(e.clientX-x)/e.currentTarget.clientWidth,dy=(e.clientY-y)/e.currentTarget.clientHeight;
    setCamera({yaw:yaw-dx*4.9,tilt:bound(tilt+dy*2,.15,1.55)});
  }
  function pick(i:number) {
    setFocus(null);setRow(bound(i,0,119));
  }
  function track(e:PointerEvent<SVGSVGElement>){
    const box=e.currentTarget.getBoundingClientRect();
    setFocus(bound(Math.round(((e.clientX-box.left)/box.width*588-48)*119/504),0,119));
  }
  let line="";
  profile.forEach((z,i)=>{if(z!==null)line+=(i&&profile[i-1]!==null?"L":"M")+chartX(i).toFixed(2)+" "+chartY(z).toFixed(2);});
  const current=focus===null?null:profile[focus];
  return <div className={s.page}><div className={p.width}>
    <nav className={s.crumbs} aria-label={zh?"頁面導覽":"Breadcrumb"}>
      <Link href={"/"+locale+"/services"}><StrideIcon name="previous"/>{zh?"工程服務":"Services"}</Link>
      <span aria-hidden="true">/</span><span aria-current="page">{service.name}</span>
    </nav>
    <section className={s.hero+" "+v.hero} aria-labelledby="lidar-title" id="demo">
      <div className={s.intro}>
        <h1 id="lidar-title">{zh?"這段山坡的高差有多大":"How much does the elevation change"}<span>{zh?"？":"?"}</span></h1>
        <p>{zh?"從舊金山雙峰附近的光達點雲篩出地面點。移動斷面線，查看高程變化，並下載可編輯的 CAD 斷面圖。":
          "Isolate the ground points in a San Francisco hillside scan. Move the section line to see how the terrain changes, then take the profile into CAD."}</p>
        <div className={v.result} role="status">
          <strong>{format(high-low)} <span>m</span></strong>
          <span>{zh?"此斷面已知地面點的高差":"Elevation range along this section"}</span>
        </div>
        <div className={s.actions}>
          <button type="button" className={p.primary} onClick={()=>save(sectionDxf(row,profile),name+".dxf","application/dxf")}>
            {zh?"下載 DXF":"Download DXF"}<StrideIcon name="down"/>
          </button>
          <button type="button" className={s.watch} onClick={()=>save(sectionCsv(row,profile),name+".csv","text/csv;charset=utf-8")}>
            <StrideIcon name="down"/>{zh?"匯出 CSV":"Export CSV"}
          </button>
        </div>
        <small className={v.hint}>{zh?"含具坐標的 3D 地面線與等比例 2D 斷面圖。":"Includes a georeferenced 3D line and a 1:1 profile."}</small>
      </div>
      <figure className={s.figure+" "+v.viewer}>
        <div className={v.viewport}>
          <canvas ref={canvas} width={1250} height={760} tabIndex={0}
            aria-label={zh?"雙峰光達模型。使用方向鍵旋轉，按 Home 重設。":"Twin Peaks LiDAR. Use arrow keys to rotate and Home to reset."}
            onKeyDown={e=>{
              if(e.key==="Home"){e.preventDefault();setCamera(initial);return;}
              if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
              e.preventDefault();setCamera(c=>({yaw:c.yaw+(e.key==="ArrowLeft"?.15:e.key==="ArrowRight"?-.15:0),
                tilt:bound(c.tilt+(e.key==="ArrowUp"?.1:e.key==="ArrowDown"?-.1:0),.15,1.55)}));
            }}
            onPointerDown={e=>{
              if(!e.isPrimary||e.button!==0)return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current={x:e.clientX,y:e.clientY,...camera};
            }}
            onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}}/>
          <span className={v.location}>{title}</span>
          <button className={v.reset} type="button" onClick={()=>setCamera(initial)} aria-label={zh?"重設視角":"Reset view"}>
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></svg>
          </button>
          <div className={v.legend}><span>198 m</span><i/><span>278 m</span></div>
          <span className={v.orbit}>{zh?"拖曳旋轉":"Drag to rotate"}</span>
        </div>
        <figcaption>
          <div className={s.modes} role="group" aria-label={zh?"顯示圖層":"Scan layers"}>
            {views.map(([k,label])=><button key={k} type="button" aria-pressed={k===layer}
              disabled={k!=="terrain"&&!points} onClick={()=>setLayer(k)}>{label}</button>)}
          </div>
          <span>{!points&&!failed?(zh?"正在載入點雲…":"Loading point sample…"):layer==="points"?
            (zh?"灰色為未分類點":"Grey points are unclassified"):layer==="ground"?(zh?"USGS 第 2 類":"USGS class 2"):(zh?"2 m 網格":"2 m terrain grid")}</span>
        </figcaption>
        {failed&&<p role="alert">{zh?"點雲載入失敗，仍可操作地形與斷面。":"Point sample unavailable. Terrain and profiles remain available."}</p>}
        <div className={v.slider}>
          <div><label htmlFor="section-line">{zh?"斷面位置":"Section position"}</label><output htmlFor="section-line">{zh?"北坐標 ":"N "}{north} m</output></div>
          <div><button type="button" onClick={()=>pick(row-1)} aria-label={zh?"往南 2 公尺":"Move 2 m south"} disabled={row===0}><StrideIcon name="previous"/></button>
          <input id="section-line" type="range" min="0" max="119" step="1" value={row} aria-valuetext={(zh?"北坐標 ":"Northing ")+north+" m"} onChange={e=>pick(+e.target.value)}/>
          <button type="button" onClick={()=>pick(row+1)} aria-label={zh?"往北 2 公尺":"Move 2 m north"} disabled={row===119}><StrideIcon name="next"/></button></div>
        </div>
      </figure>
    </section>

    <section className={s.findings+" "+v.profile} aria-labelledby="profile-title">
      <div className={s.results}>
        <h2 id="profile-title">{zh?"查看地面斷面":"Follow the ground line"}<span> A–B</span></h2>
        <p>{zh?"由西向東，每隔 2 公尺取一個網格的地面高程中位數。沒有地面點的地方保留缺口，讓工程師判斷哪裡需要補測。":
          "Each point on the profile shows the median ground elevation in a 2 m square. If a square has no ground points, the line breaks so you can see where to check coverage."}</p>
        <div className={v.presets} role="group" aria-label={zh?"斷面範例":"Example sections"}>
          {([[12,"South","南側"],[48,"Centre","中段"],[69,"Coverage gap","缺口範例"]] as const).map(([r,en,tw])=>
            <button type="button" key={r} aria-pressed={r===row} onClick={()=>pick(r)}>{zh?tw:en}</button>)}
        </div>
      </div>
      <div className={s.measure+" "+v.chart}>
        <div className={v.top}><h3>{zh?"地面高程":"Ground elevation"}</h3><span>N {north} m</span></div>
        <svg viewBox="0 0 588 183" role="img" aria-label={(zh?"斷面高程，公尺 ":"Elevation profile in metres ")+format(low)+" – "+format(high)}
          onPointerMove={track} onPointerDown={track} onPointerLeave={()=>setFocus(null)}>
          {[280,240,200].map(z=><g key={z}>
            <text x="37" y={chartY(z)+5} textAnchor="end">{z}</text>
            <path d={"M48 "+chartY(z)+"h504"} stroke="#cccbe1"/>
          </g>)}
          {[0,60,120,180,238].map(d=><text key={d} x={chartX(d/2)} y="172" textAnchor="middle">{d}{d===238?" m":""}</text>)}
          {profile.map((z,i)=>z===null?<rect key={i} x={chartX(i)-2.15} y="16" width="4.4" height="127" fill="#ffbc80"/>:null)}
          <path d={line} stroke="#4630fa" strokeWidth="3.5" strokeLinejoin="round" fill="none"/>
          {profile.map((z,i)=>z!==null&&profile[i-1]==null&&profile[i+1]==null?<circle key={i} cx={chartX(i)} cy={chartY(z)} r="2.4" fill="#4630fa"/>:null)}
          {focus!==null&&<g>
            <path d={"M"+chartX(focus)+" 12v132"} stroke="#142338" strokeDasharray="4 4"/>
            {current!==null&&<circle cx={chartX(focus)} cy={chartY(current)} r="6" fill="#3522fa" stroke="#fff" strokeWidth="2"/>}
          </g>}
        </svg>
        <div className={v.stats} aria-live="polite">
          <span>{focus===null?format(low)+" – "+format(high)+" m":focus*2+" m · "+(current===null?(zh?"無地面點":"No ground sample"):format(current)+" m")}</span>
          <span>{missing>0&&<i/>}{zh?"有地面點的網格 "+valid.length+" / 120":valid.length+" of 120 cells sampled"}</span>
        </div>
        <small>{zh?"橫軸為距起點的水平距離，縱軸為高程，單位均為公尺。":"Horizontal distance from the first cell centre. Heights in metres, NAVD88."}</small>
      </div>
    </section>
    <section className={v.download} aria-label={zh?"地形資料":"Terrain files"}>
      <div><h3>{zh?"下載完整範例":"Explore the data in your own software"}</h3>
      <p>{zh?"240 × 240 公尺範圍內共 811,698 個點，其中 377,582 個為地面點。":"This 240 × 240 m sample contains 811,698 points, including 377,582 ground returns."}</p></div>
      <a href={sampleUrl} download="Twin-Peaks-Terrain.zip"><StrideIcon name="down"/>LAZ + GeoTIFF <span>4.6 MB</span></a>
    </section>
    <div className={s.more+" "+v.faq}>
      <details><summary>{zh?"從點雲到斷面圖，怎麼做？":"How did we turn the scan into sections?"}<StrideIcon name="chevron"/></summary>
        <dl>
        <div><dt>{zh?"原始資料":"Source"}</dt><dd>{zh?"美國地質調查所 2023 年舊金山光達資料，保留原有的地面點與未分類點標籤。":"We used a reduced-density extract of the 2023 USGS 3DEP San Francisco survey. USGS supplied the point classifications."} <a href="https://www.fisheries.noaa.gov/inport/item/73386/full-list">{zh?"測製資料說明":"Survey metadata"}</a></dd></div>
        <div><dt>{zh?"資料處理":"Processing"}</dt><dd>{zh?"採用 EPT 第 0 至 8 層的第 1、2 類有效點，排除停用點。3D 點雲僅顯示其中 145,000 個點。斷面及網格使用範例內所有第 2 類地面點。":"The point view displays 145,000 returns from EPT levels 0–8. We excluded withheld points and kept classes 1 and 2. All retained class 2 returns contribute to the grid and its 120 sections."}</dd></div>
        <div><dt>{zh?"坐標與高程":"Coordinates"}</dt><dd>{zh?"平面採 WGS 84 / UTM 第 10 北分帶（EPSG:32610），高程為 NAVD88（GEOID18），單位為公尺。":"WGS 84 / UTM zone 10N (EPSG:32610) in metres. Heights retain NAVD88 (GEOID18), also in metres."}</dd></div>
        <div><dt>{zh?"限制":"Limits"}</dt><dd>{zh?"資料已抽稀，空格僅表示此範例沒有地面點。工程使用前，請由測量人員依控制點確認精度。":"An empty cell indicates a gap in this sample. The full survey may contain additional returns. A surveyor should check accuracy against project control before design use."}</dd></div>
        </dl>
      </details>
      <details><summary>{zh?"需要提供哪些資料？可以拿到什麼？":"What do you send and what do you get back?"}<StrideIcon name="chevron"/></summary>
        <dl>{([[zh?"你提供":"You provide",service.input],[zh?"我們交付":"We deliver",service.output],[zh?"品質檢查":"Quality checks",service.review]]).map(([label,copy])=><div key={label}><dt>{label}</dt><dd>{copy}</dd></div>)}</dl>
      </details>
    </div>
    <section className={s.contact}>
      <div><h2>{zh?"有道路或邊坡點雲嗎？":"Have a road or slope scan?"}</h2>
      <p>{zh?"帶一小段點雲、坐標與高程基準及需要的斷面位置，我們可以一起確認圖層與交付格式。":"Bring a sample scan, its coordinate and height references, and your proposed section lines. We’ll check coverage and agree on the CAD layers with you."}</p></div>
      <Link className={p.primary} href={"/"+locale+"/contact?p=construction"}>{zh?"預約示範":"Book a demo"}<StrideIcon name="next"/></Link>
    </section>
    <div className={v.credit}>USGS 3DEP · San Francisco, 2023 · CA_SanFrancisco_1_B23 · {zh?"範例處理":"Processed by"} PrimeStride AI</div>
  </div></div>;
}
