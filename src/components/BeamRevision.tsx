"use client";

import type {Locale} from "@/i18n";
import model from "@/content/beamReview.json";
import s from "./BeamRevision.module.css";

export type Revision = "R01" | "R02";

// The drawing ID is stable across revisions. Only the model renderer needs a
// distinct cache key for the earlier cage geometry.
export function beamAt(index:number, revision:Revision) {
  const beam=model.cases[index];
  return revision==="R01" && beam.old ? {...beam,...beam.old} : beam;
}

type Props = { locale:Locale; value:Revision; onChange:(value:Revision)=>void };
export default function BeamRevision({locale,value,onChange}:Props){
  const zh=locale==="zh";
  const beam=model.cases[0];
  const versions=[
    {id:"R01",source:zh?"詳圖":"Detail",page:beam.detailPage,span:beam.spans.detailClear},
    {id:"R02",source:zh?"平面圖":"Plan",page:beam.planPage,span:beam.spans.planClear}
  ] as const;
  const current=beamAt(0,value);
  return <div className={s.revision} data-revision={value}>
    <div className={s.buttons} role="group" aria-label={zh?"切換 2G15 圖說版次":"Compare drawing revisions for 2G15"}>
      {versions.map(r=><button type="button" key={r.id} aria-pressed={value===r.id}
        data-version={r.id} onClick={()=>onChange(r.id)}>
        <span>{r.source} {r.id} · {zh?"第 "+r.page+" 頁":"p. "+r.page}</span>
        <strong>{r.span.toLocaleString("en-US")} mm</strong>
      </button>)}
    </div>
    <div className={s.result} role="status" aria-atomic="true">
      <span>2G15 · {zh?"鋼筋淨重初估":"Estimated steel"}</span>
      <strong>{current.kg.toFixed(2)} kg</strong>
    </div>
  </div>
}
