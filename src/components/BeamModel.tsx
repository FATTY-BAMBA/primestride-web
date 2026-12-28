"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import type { Locale } from "@/i18n";
import { beamAt, type Revision } from "./BeamRevision";
import { rig } from "./beamRig";
import s from "./BeamModel.module.css";

type Props = {
  locale: Locale;
  index: number;
  revision?: Revision;
  selected?: number;
  onReset?: () => void;
};
type Pose = "iso" | "end" | "side" | "free";
type View = { pose: Pose; explode: boolean; choice: number; fraction: number; isolate: boolean; };
const barLabels: Record<string, [string, string]> = {
  top:["Top","上層筋"], bottom:["Bottom","下層筋"], side:["Side","側筋"], ties:["Stirrups","箍筋"],
};

export default function BeamModel({locale,index,revision="R02",selected=-1,onReset}:Props){
  const mount=useRef<HTMLDivElement>(null);
  const controller=useRef<ReturnType<typeof rig>|null>(null);
  const [pose,setPose]=useState<Pose>("iso");
  const [apart,explode]=useState(false);
  const [cut,setCut]=useState(100);
  const [family,focus]=useState("");
  const zh=locale==="zh";
  const t=(en:string,tw:string)=>zh?tw:en;
  const beam=useMemo(()=>beamAt(index,revision),[index,revision]);
  const unknown=beam.rows[selected]?.netMm===null;
  const current=selected<0?family:beam.rows[selected]?.family;
  useEffect(()=>{
    if(!mount.current)return;
    const scene:ReturnType<typeof rig>=rig(mount.current,t("Beam cage. Drag or use the arrow keys to rotate.","梁配筋模型，可拖曳或按方向鍵旋轉。"),
      ()=>setPose((scene.v as View).pose));
    controller.current=scene;
    return ()=>{scene.destroy();controller.current=null};
  },[locale]);
  useEffect(()=>{
    controller.current?.set({...beam,uid:beam.uid+"-"+revision},beam.rows);
    focus("");explode(false);setCut(100);setPose("iso");
  },[beam,locale,revision]);
  useEffect(()=>{
    const scene=controller.current;
    if(!scene)return;
    const v=scene.v as View;
    v.choice=unknown?-1:selected;
    v.explode=apart;
    v.fraction=cut/100;
    // The legend isolates whole families. A schedule selection highlights a single run.
    const hidden=(v as View & {hide:Set<string>}).hide;
    hidden.clear();
    if(family && selected<0)Object.keys(barLabels).filter(k=>k!==family).forEach(k=>hidden.add(k));
    scene.render();
  },[apart,cut,family,selected,unknown,beam,locale]);
  function go(next:Pose){
    controller.current?.reset(next);setPose(next);
  }
  function clear(){
    go("iso");focus("");explode(false);setCut(100);onReset?.();
  }
  return <div className={s.stage} data-beam={beam.uid}>
    <div className={s.head}>
      <div><b>{beam.id}{beam.old && " · "+revision}</b><span>{beam.section.map(n=>n*10).join(" × ")} mm</span></div>
      <div className={s.views}>
        {(["iso","end","side"] as Pose[]).map((p,i)=><button type="button" key={p} aria-pressed={pose===p} onClick={()=>go(p)}>
          {t(["3D","End","Side"][i],["3D","端面","側面"][i])}</button>)}
        <button className={s.reset} type="button" onClick={clear} title={t("Reset model","重設模型")} aria-label={t("Reset model","重設模型")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4v6h6M4.2 10a8 8 0 1 1 1 7"/></svg>
        </button>
      </div>
    </div>
    <div className={s.body}>
      <div className={s.mount} ref={mount}/>
      <div className={s.zoom}>
        <button type="button" onClick={()=>controller.current?.magnify(1.2)} aria-label={t("Zoom in","放大")}>+</button>
        <button type="button" onClick={()=>controller.current?.magnify(1/1.2)} aria-label={t("Zoom out","縮小")}>−</button>
      </div>
      <span className={s.hint}>{beam.ties.mult>1?t("Paired stirrups omitted","未繪出雙箍筋"):selected>=0?beam.rows[selected].mark:t("Drag to rotate","拖曳旋轉")}</span>
    </div>
    <div className={s.bar}>
      {Object.keys(barLabels).filter(f=>beam.rows.some(r=>r.family===f&&r.netMm!=null)).map(f=>
      <button type="button" key={f} data-family={f} aria-pressed={current===f} onClick={()=>{onReset?.();focus(selected<0&&current===f?"":f)}}>
        <i/>{barLabels[f][zh?1:0]}</button>)}
      <button className={s.explode} type="button" aria-pressed={apart} onClick={()=>explode(!apart)}>{apart?t("Assemble","合併"):t("Explode","分解")}</button>
    </div>
    <label className={s.cut}>{t("Cutaway","剖切")}<input type="range" min="4" max="100" step="1" value={cut} onChange={e=>setCut(Number(e.currentTarget.value))}/>
      <span>{Math.round(beam.span*10*cut).toLocaleString("en-US")} mm</span>
    </label>
  </div>
}
