"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { inspectionPhotos as photos, decisions, type Review } from "@/content/inspection";
import type { Locale } from "@/i18n";
import StrideIcon from "./StrideIcon";
import s from "./BridgeIndex.module.css";

type Part = "girder" | "bearing";
type Block = {
  x:number; y:number; z:number; length:number; width:number; height:number;
  colour:string[]; part?:Part;
};
const concrete = ["#c6cedb","#a1aebf","#e7edf5"];
const steel = ["#596783","#33435e","#889cba"];
const selected = ["#6749ec","#4932bb","#ac9cfe"];
const road = ["#6c7891","#54617a","#8691a8"];
const light = ["#eaf0fa","#eaf0fa","#fff"];

// Abstract parts grouped by elevation. No coordinates or defects are inferred from the photos.
function structure(separate:boolean) {
  const scene:Block[]=[];
  const add=(x:number,y:number,z:number,length:number,width:number,height:number,colour=concrete,part?:Part)=>
    scene.push({x,y,z,length,width,height,colour,part});
  const beams = [ -58, 0, 58 ];
  for(const x of [-157,157]) {
    add(x,0,0,64,182,11);
    for(const y of [-50,50]) add(x,y,11,31,33,57);
    add(x,0,68,49,165,19);
    for(const y of beams) {
      add(x,y,87,33,33,4,steel,"bearing");
      add(x,y,91,25,25,11,steel,"bearing");
      add(x,y,102,33,33,4,steel,"bearing");
    }
  }
  const base = separate ? 134 : 106;
  for(const y of beams) {
    add(0,y,base,390,38,6,concrete,"girder");
    add(0,y,base+6,390,13,30,concrete,"girder");
    add(0,y,base+36,390,46,6,concrete,"girder");
  }
  const deck=base+42+(separate ? 22 : 0);
  add(0,0,deck,390,175,9);
  add(0,0,deck+9,390,175,2,road);
  for(const y of [-83,83]) add(0,y,deck+11,390,9,11);
  for(let x=-168;x<=168;x+=42) add(x,0,deck+11,23,2.5,.1,light);
  for(const y of [-67,67]) add(0,y,deck+11,390,2.5,.1,light);
  return scene;
}

function Model({part, choose, zh}:{part:Part; choose:(value:Part)=>void; zh:boolean}) {
  const [yaw, rotate]=useState(30);
  const [separate, setSeparate]=useState(true);
  const drag=useRef<{x:number; yaw:number; moved:boolean} | null>(null);
  const angle=yaw*Math.PI/180, c=Math.cos(angle), d=Math.sin(angle);
  const depth=(x:number,y:number)=>x*d+y*c;
  const project=(x:number,y:number,z:number)=>
    (x*c-y*d).toFixed(2)+","+((separate?109:84)-.96*z+.28*depth(x,y)).toFixed(2);
  const blocks=structure(separate).sort((a,b)=>a.z-b.z || depth(a.x,a.y)-depth(b.x,b.y));
  function move(e:PointerEvent<SVGSVGElement>) {
    const first=drag.current;
    if(!first || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx=e.clientX-first.x;
    if(!first.moved && Math.abs(dx)<4) return;
    first.moved=true;
    rotate((360+first.yaw+Math.round(dx*240/e.currentTarget.clientWidth)%360)%360);
  }
  return <div className={s.model}>
    <svg viewBox="-242 -173 484 346" className={s.scene} role="img"
      aria-label={zh?"橋梁構件示意圖，紫色為目前選取的構件類別":"Illustrative bridge. The selected component type appears in purple."}
      onPointerDown={e=>{
        if(e.button!==0 || !e.isPrimary) return;
        drag.current={x:e.clientX,yaw,moved:false};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={e=>{
        if(!drag.current?.moved && e.isPrimary) {
          const kind=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-part]")?.getAttribute("data-part");
          if(kind==="bearing" || kind==="girder") choose(kind);
        }
        drag.current=null;
      }}
      onPointerCancel={()=>{drag.current=null;}}>
      {blocks.map(({x,y,z,length,width,height,colour,part:kind},i)=>{
        const dx=length/2*(d<0?-1:1), dy=width/2*(c<0?-1:1), top=z+height;
        const colours=kind===part?selected:colour;
        const a=project(x+dx,y+dy,top),b=project(x+dx,y-dy,top),f=project(x-dx,y+dy,top);
        const base=project(x+dx,y+dy,z);
        return <g key={i} data-part={kind} strokeWidth=".4" strokeLinejoin="round">
          <polygon points={[a,b,project(x+dx,y-dy,z),base].join(" ")} fill={colours[1]} stroke={colours[1]}/>
          <polygon points={[a,f,project(x-dx,y+dy,z),base].join(" ")} fill={colours[0]} stroke={colours[0]}/>
          <polygon points={[a,b,project(x-dx,y-dy,top),f].join(" ")} fill={colours[2]} stroke={colours[2]}/>
        </g>;
      })}
    </svg>
    <div className={s.orbit}>
      <label>{zh?"旋轉":"Rotate"}<input type="range" min={0} max={360} value={yaw}
        onChange={e=>rotate(+e.target.value)} aria-valuetext={yaw+"°"}/></label>
      <label><input type="checkbox" checked={separate} onChange={e=>setSeparate(e.target.checked)}/>{zh?"分解圖":"Exploded view"}</label>
    </div>
  </div>;
}

type Props={locale:Locale; current:number; reviews:Review[]; open:(index:number,photo:boolean)=>void};
export default function BridgeIndex({locale,current,reviews,open}:Props) {
  const zh=locale==="zh";
  const [active,activate]=useState(false);
  const [type,choose]=useState<Part>("girder");
  const index=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    function show(){
      if(window.location.hash==="#components" && index.current) {
        index.current.open=true;
        index.current.scrollIntoView({block:"start"});
      }
    }
    show();
    window.addEventListener("hashchange",show);
    return ()=>window.removeEventListener("hashchange",show);
  },[]);
  useEffect(()=>{
    if(photos[current].id!=="OR01") choose(photos[current].id==="TW03"?"bearing":"girder");
  },[current]);
  return <details id="components" ref={index} className={s.index} onToggle={e=>activate(e.currentTarget.open)}>
    <summary>{zh?"從 3D 構件示意圖查找檢測照片":"Find inspection photos by component in 3D"}<StrideIcon name="chevron"/></summary>
    {active && <div className={s.content}>
      <Model part={type} choose={choose} zh={zh}/>
      <div className={s.info}>
        <p>{zh?"拖曳旋轉示意圖，點選主梁或支承，查看對應的手冊照片。各張照片為獨立教學案例，並非同一座橋的定位紀錄。":
          "Drag to rotate. Select a girder or bearing to see examples from the inspection manual. The photos are separate teaching examples. This diagram illustrates component types only. Actual locations are unknown."}</p>
        <div className={s.types} role="group" aria-label={zh?"構件類別":"Component type"}>
          <button type="button" aria-pressed={type==="girder"} onClick={()=>choose("girder")}>{zh?"主梁":"Main girders"}</button>
          <button type="button" aria-pressed={type==="bearing"} onClick={()=>choose("bearing")}>{zh?"支承":"Bearings"}</button>
        </div>
        <div aria-live="polite">
          {photos.map((photo,i)=>{
            if(photo.id==="OR01" || (photo.id==="TW03")!==(type==="bearing")) return null;
            const title=photo.id==="TW08"?(zh?"現場確認為冷縫":"Cold joint confirmed"):photo[locale].flag;
            return <div className={s.entry} key={photo.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={"/construction/inspection/"+photo.id+".jpg"} alt={photo[locale].alt} width="120" height="80"/>
              <div>
                <strong>{photo.id} · {title}</strong>
                <span>{zh?"本次複核 · ":"Your review · "}{decisions[locale][reviews[i].status]}</span>
                <div className={s.links}>
                  <button type="button" onClick={()=>open(i,true)}>{zh?"查看原圖":"Original photo"}</button>
                  <button type="button" onClick={()=>open(i,false)}>{zh?"查看複核紀錄":"Register entry"}</button>
                </div>
              </div>
            </div>;
          })}
        </div>
      </div>
    </div>}
  </details>;
}
