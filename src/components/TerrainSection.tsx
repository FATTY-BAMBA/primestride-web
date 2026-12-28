import m from "./LidarMonitoring.module.css";
export type Section = {
  row: number; col: number; layer: number; north: number;
  before: number[]; after: number[];
};
const number = (n: number) => n.toLocaleString("en-US");
const metres = (n: number) => (n < 0 ? "−" : n > 0 ? "+" : "") + Math.abs(n).toFixed(1) + " m";

export default function Profile({ data, zh, select }: { data: Section; zh: boolean; select: (col: number) => void }) {
  const { before, after, col } = data;
  const floor = Math.floor(Math.min(...before, ...after) / 200) * 200;
  const ceiling = Math.ceil(Math.max(...before, ...after) / 200) * 200;
  const x = (i: number) => 50 + 4.4 * i;
  const y = (height: number) => 16 + (ceiling-height) * 150 / (ceiling-floor);
  const path = (values: number[]) => values.map((z,i) => x(i).toFixed(1) + "," + y(z).toFixed(2)).join(" ");
  const delta = after[col] - before[col];
  // The section CSV numbers the first sample at station A as node 1.
  const node = col + 1;
  return <div className={m.reading}>
    <div className={m.chartTitle}>
      <h3>{zh ? "斷面 A–B" : "Section A–B"}</h3>
      <span>N {number(data.north)} m</span>
    </div>
    <div className={m.keys}><span>2015</span><span>2023</span><small>{zh ? "高程（公尺）" : "Elevation (m)"}</small></div>
    <div className={m.chart}>
      <svg role="img" aria-label={zh ? "兩期地形剖面，橫軸為自 A 點起算的水平距離" : "Both elevation profiles by distance east from A"} viewBox="0 0 597 202">
        {[floor, (ceiling + floor) / 2, ceiling].map(z => <g key={z}>
          <path d={"M50 "+y(z)+"h528"} stroke="#d7d6e6"/>
          <text x="41" y={y(z)+5} textAnchor="end">{z}</text>
        </g>)}
        {[0,30,60,90,120].map(i => <text key={i} x={x(i)} y="194" textAnchor="middle">
          {i===0 ? "A" : i===120 ? "B" : (i*.02).toFixed(1)+" km"}
        </text>)}
        {before.slice(1).map((z,i) => <polygon key={i} fill={z+before[i] > after[i]+after[i+1] ? "#fbb492" : "#65cfbb"}
          points={[[x(i),y(before[i])],[x(i+1),y(z)],[x(i+1),y(after[i+1])],[x(i),y(after[i])]].join(" ")} />)}
        <polyline points={path(before)} fill="none" stroke="#656579" strokeDasharray="6 5" strokeWidth="2.2"/>
        <polyline points={path(after)} fill="none" stroke="#3e21ed" strokeWidth="2.6" strokeLinejoin="round"/>
        <line x1={x(col)} x2={x(col)} y1="8" y2="172" stroke="#131424" strokeDasharray="2 3"/>
        {[before,after].map((v,i) => <circle key={i} cx={x(col)} cy={y(v[col])} r="5" fill={i?"#3e21ed":"#656579"} stroke="white" strokeWidth="2"/>)}
      </svg>
      <input type="range" min="0" max="120" step="1" value={col}
        onChange={e=>select(+e.target.value)}
        aria-label={zh?"沿斷面選取位置":"Sample along the section"}
        aria-valuetext={number(col*20)+" m · "+metres(delta)} />
    </div>
    <dl className={m.values}>
      {[[zh?"距 A 點":"From A",number(20*col)+" m"],["2015",before[col].toFixed(1)+" m"],
        ["2023",after[col].toFixed(1)+" m"],[zh?"高程差":"Change",metres(delta)]].map(([label,v])=>
        <div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}
    </dl>
    <div className={m.node} role="status" aria-live="polite">
      <strong>{zh ? "CSV 節點 " : "CSV node "}{node}</strong>
      <span>{zh ? "距 A 點 " : ""}{number(col*20)} m{zh ? "" : " from A"} · {Math.abs(delta) >= 10
        ? (zh ? "高程差達 10 m，請核對鄰近測點" : "≥ 10 m apart. Check nearby samples.")
        : (zh ? "高程差未達 10 m" : "Below the 10 m threshold.")}</span>
    </div>
  </div>;
}

