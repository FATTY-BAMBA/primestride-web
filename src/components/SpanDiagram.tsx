import type { Locale } from "@/i18n";
import data from "@/content/beamReview.json";
import type { Revision } from "./BeamRevision";
import s from "./StructuralDrawing.module.css";

// Extracted values for the two adjacent 2F beams. The column axis stays fixed.
const fmt=(n:number)=>n.toLocaleString("en-US");
export default function SpanDiagram({locale,revision}:{locale:Locale;revision:Revision}){
  const zh=locale==="zh", old=revision==="R01";
  const pair=data.pair;
  const left=pair[0], right=pair[1];
  const centres=[left.start[0],left.end[0],right.end[0]];
  const scale=508/(centres[2]-centres[0]);
  const x=centres.map(a=>26+(a-centres[0])*scale);
  const source=old?"detailWidths":"planWidths";
  const width=[...left.spans[source],right.spans[source][1]];
  const w=width.map(a=>a*scale);
  const concrete=left.section[0]*10*scale;
  const difference=pair.reduce((sum,b)=>sum+b.detailKg-b.kg,0);
  return <figure className={s.drawing}>
    <div><strong>{revision} · {zh?"二樓平面":"2F plan view"}</strong>
      <span>{zh?"兩支梁合計相差":"Difference for both beams"} <b>{difference.toFixed(2)} kg</b></span></div>
    <svg viewBox="0 0 560 164" role="img"
      aria-label={zh?`C4 柱寬 ${width[1]} mm，兩側梁淨跨各 ${fmt(left.spans[old?"detailClear":"planClear"])} mm`:
        `C4 is ${width[1]} mm wide. Each clear span is ${fmt(left.spans[old?"detailClear":"planClear"])} mm.`}>
      {pair.map((b,i)=>{
        const a=x[i]+w[i]/2, end=x[i+1]-w[i+1]/2,mid=(a+end)/2;
        return <g key={b.id}>
          <rect x={a} width={end-a} y={80-concrete/2} height={concrete} fill="#cbc6ff" stroke="#594adb"/>
          <path d={`M${a} 97v34 M${end} 97v34 M${a} 125H${end} M${a-5} 130l10 -10 M${end-5} 130l10 -10`} stroke="#858598" fill="none" strokeWidth="1.4"/>
          <text x={mid} y={58}>{b.id}</text>
          <text x={mid} y={152} fill="#3316d3">{fmt(b.spans[old?"detailClear":"planClear"])} mm</text>
        </g>
      })}
      {x.map((pos,i)=><g key={pos}>
        <rect x={pos-w[i]/2} y={80-w[0]/2} width={w[i]} height={w[0]} stroke={i===1?"#954005":"#515c7b"} fill={i===1?"#ffbc64":"#8491ab"}/>
        <path d={`M${pos} ${i===1?36:49} V111`} stroke="#414356" strokeDasharray="4 3"/>
        <text x={pos} y={i===1?24:41}>{i===1?"C4 · "+fmt(width[i])+" mm":"C"+(i+3)}</text>
      </g>)}
    </svg>
  </figure>
}
