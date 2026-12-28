import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const source = file => readFileSync(new URL("../" + file, import.meta.url));
const root = "public/construction/beams/";
const asset = file => source(root + file);
const { cases, rates, pair } = JSON.parse(source("src/content/beamReview.json"));
const html = asset("explorer.html").toString();
const db = JSON.parse(html.match(/^const db=(\{.*\});/m)[1]);
const { beams, columns, levels } = db;
const byUid = new Map(beams.map(b => [b.uid, b]));
const groups = new Map(beams.flatMap(b => b.rows.map(r => [r.mark, r])));
const near = (a,b,id) => assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-6, id + " expected " + b + ", got " + a);

test("RC-01 covers all adjacent X and Y bays once per floor and links them to the correct drawing pages", () => {
  assert.deepEqual(levels, ["2F","3F","4F","RF"]);
  assert.deepEqual(db.x,[0,7200,14400,22200,30000,37200,44400]);
  assert.deepEqual(db.y,[0,6000,12600,19200,25200]);
  assert.equal(beams.length,232);
  assert.equal(byUid.size,232);
  assert.equal(new Set(beams.map(b=>b.id)).size,232);
  assert.equal(columns.length,140);
  levels.forEach((level,floor)=>{
    const onFloor = beams.filter(b=>b.level===level);
    const supports = new Map(columns.filter(c=>c.level===level).map(c=>[c.label,c]));
    assert.equal(supports.size,35);
    assert.equal(onFloor.length,58);
    const seen = new Set();
    for(const b of onFloor){
      assert.ok(!seen.has(b.grid), b.grid);
      seen.add(b.grid);
      const pair=b.grid.split("–").map(k=>supports.get(k));
      assert.deepEqual(pair.map(c=>[c.x,c.y]),[b.start,b.end],b.uid);
      const x=b.axis==="X";
      assert.equal(b.axis,x?"X":"Y");
      const dx=db.x.indexOf(b.end[0])-db.x.indexOf(b.start[0]);
      const dy=db.y.indexOf(b.end[1])-db.y.indexOf(b.start[1]);
      assert.deepEqual([dx,dy], x?[1,0]:[0,1], b.uid);
      const length=Math.hypot(b.end[0]-b.start[0],b.end[1]-b.start[1]);
      const s=b.spans;
      assert.deepEqual(s.planWidths,pair.map(c=>x?c.w:c.h));
      assert.deepEqual(s.detailWidths,[700,700]);
      for(const rev of ["plan","detail"]){
        const [left,right]=s[rev+"Widths"];
        assert.equal(s[rev+"Centre"],length);
        assert.equal(s[rev+"Deduct"],(left+right)/2);
        assert.equal(s[rev+"Clear"],length-(left+right)/2);
      }
      near(b.span*1000,s.planClear,b.uid);
      assert.equal(s.delta,s.planClear-s.detailClear);
      assert.equal(b.planPage,1+floor);
      const idx=(x?0:30)+Number(b.uid.slice(-2))-1;
      assert.equal(b.detailPage,5+floor*2+Math.floor(idx/29));
    }
  });
});

function checkSchedule(b,version,length){
  const {rows,ties,kg}=version;
  assert.equal(rows.length,7);
  assert.equal(ties.left+ties.mid+ties.right,ties.stations);
  assert.equal(ties.cover,40);
  const gap=length-100-(ties.left-1)*ties.pitches[0]*10-(ties.right-1)*ties.pitches[2]*10;
  near(ties.gap*1000,gap,b.uid);
  assert.equal(ties.mid,Math.ceil(gap/(ties.pitches[1]*10))-1);
  let total=0;
  for(const r of rows){
    assert.ok(r.mark.startsWith(b.uid+"-"));
    assert.ok(Number.isInteger(r.qty)&&r.qty>0,r.mark);
    assert.ok(r.start>=0&&r.end<=length&&r.start<r.end,r.mark);
    let mm;
    if(r.family==="ties"){
      assert.equal(r.qty,ties.stations*ties.mult);
      assert.deepEqual([r.start,r.end],[50,length-50]);
      if(b.issue==="paired"){
        assert.deepEqual([r.shape,r.qty,r.a,r.b,r.netMm,r.netKg],["P",110,null,null,null,null]);
        continue;
      }
      assert.equal(r.shape,"H");
      const [w,h]=b.section.map(v=>v*10-2*ties.cover-rates[r.bar].mm);
      near(r.a,w,r.mark);near(r.b,h,r.mark);
      assert.equal(r.radius,32);
      // A rounded hoop replaces four straight corners with four quarter circles.
      mm=Math.round((2*(w+h-4*r.radius)+2*Math.PI*r.radius)*10)/10;
    }else{
      assert.equal(r.shape,"S");
      mm=r.end-r.start;
      assert.equal(r.a,mm);
      if(["through","both"].includes(r.part))assert.equal(mm,length);
    }
    near(r.netMm,mm,r.mark);
    const weight=mm/1000*r.qty*rates[r.bar].kg;
    near(r.netKg,weight,r.mark);
    total+=weight;
  }
  near(kg,total,b.uid);
  return total;
}

test("R02 quantities reconcile across 1,624 groups and four levels without inventing the paired hoop mass",()=>{
  assert.deepEqual(rates,db.rates);
  assert.equal(groups.size,1624);
  assert.deepEqual([...groups.values()].filter(r=>r.netKg==null).map(r=>r.mark),["4F-X09-H01"]);
  let total=0;
  for(const b of beams)total+=checkSchedule(b,b,b.spans.planClear);
  near(total,76965.334313,"known kg");
});

test("R01 to R02 revision affects the two beams at C4, with separate continuity and hoop reviews",()=>{
  assert.deepEqual(beams.filter(b=>b.issue).map(b=>[b.uid,b.issue]),[
    ["2F-X15","width"],["2F-X16","width"],["3F-Y10","continuity"],["4F-X09","paired"]
  ]);
  let difference=0;
  for(const b of beams){
    if(b.issue!=="width"){
      assert.deepEqual([b.spans.delta,b.old,b.detailKg],[0,null,null]);
      continue;
    }
    assert.ok(b.grid.split("–").includes("C4"));
    assert.deepEqual([b.spans.planClear,b.spans.detailClear,b.spans.delta],[6950,7100,-150]);
    assert.deepEqual([b.ties.stations,b.old.ties.stations],[54,55]);
    near(checkSchedule(b,b.old,b.spans.detailClear),b.detailKg,b.uid);
    difference+=b.detailKg-b.kg;
  }
  assert.equal(difference.toFixed(2),"22.64");
  assert.deepEqual(cases.map(b=>[b.uid,b.id]),[["2F-X15","2G15"],["3F-Y10","3B10"],["4F-X09","4G09"]]);
  assert.deepEqual(cases,db.cases);
  for(const b of cases)assert.deepEqual(byUid.get(b.uid),b);
});

// Read our small, local-header ZIPs directly. The generator uses stored or deflated entries.
function entries(buf){
  const files=new Map();
  let p=0;
  while(buf.readUInt32LE(p)===0x04034b50){
    assert.equal(buf.readUInt16LE(p+6)&8,0);
    const method=buf.readUInt16LE(p+8);
    assert.ok(method===0||method===8);
    const end=p+30+buf.readUInt16LE(p+26),name=buf.toString("utf8",p+30,end);
    const start=end+buf.readUInt16LE(p+28),size=buf.readUInt32LE(p+22);
    p=start+buf.readUInt32LE(p+18);
    const raw=buf.subarray(start,p),data=method===8?inflateRawSync(raw):raw;
    assert.equal(data.length,size,name);
    assert.ok(!files.has(name),name);
    files.set(name,data);
  }
  assert.equal(buf.readUInt32LE(p),0x02014b50);
  return files;
}
const zip=asset("Beam-review.zip"),archive=entries(zip),workbook=entries(archive.get("Beam-review.xlsx"));
const pdfs=["Factory-plans.pdf",...cases.map(b=>b.uid+".pdf")];
const component=source("src/components/StructuralDrawing.tsx").toString();
const gallery=source("src/components/ServiceExamples.tsx").toString();

test("service links target the bilingual standalone viewer and identical downloadable files",()=>{
  assert.match(component,/\/construction\/beams\//);
  assert.match(component,/"explorer\.html#"\s*\+\s*locale\s*\+\s*"\/"\s*\+\s*beam\.uid/);
  assert.match(component,/href=\{address\}/);
  assert.match(html,/location\.hash\.slice\(1\)\.split\(['"]\/['"]\)/);
  assert.match(html,/loc\[0\]\s*===\s*['"]zh['"]/);
  assert.match(html,/\.uid\s*===\s*loc\[1\]/);
  for(const s of [component,gallery])assert.match(s,/beam\.uid\s*\+\s*"\.pdf"/);
  for(const file of ["Beam-review.zip","Factory-plans.pdf","Beam-review.xlsx"]){
    assert.ok(component.includes(file),file);
    assert.ok(html.includes(file),file);
  }
  assert.deepEqual(readdirSync(new URL("../"+root,import.meta.url)).sort(),[...pdfs,"explorer.html","Beam-review.xlsx","Beam-review.zip"].sort());
  assert.deepEqual([...archive.keys()].sort(),[...pdfs,"Beam-review.xlsx","Beam-groups.csv","Beam-locations.csv","README.txt"].sort());
  const bundle=html.match(/<script id="bundle"[^>]*>([^<]+)<\/script>/)[1];
  assert.ok(Buffer.from(bundle,"base64").equals(zip),"stale embedded download");
  for(const file of [...pdfs,"Beam-review.xlsx"])assert.ok(archive.get(file).equals(asset(file)),file);
  for(const pdf of pdfs){
    const src=archive.get(pdf).toString("latin1");
    assert.ok(src.startsWith("%PDF-"),pdf);
    assert.equal(src.match(/\/Type\s*\/Page\b/g)?.length,pdf===pdfs[0]?12:1,pdf);
  }
});

function csv(name){
  const [head,...lines]=archive.get(name).toString().trim().split(/\r?\n/);
  const keys=head.split(",");
  return lines.map(line=>{
    // The two review notes can contain quoted commas.
    const values=Array.from(line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g),m=>m[1].replace(/^"|"$/g,"").replace(/""/g,'"'));
    assert.equal(values.length,keys.length,name);
    return Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  });
}

test("both CSV registers reconcile by stable keys, including withheld dimensions",()=>{
  const seen=new Set(),seenBars=new Set();
  for(const row of csv("Beam-locations.csv")){
    const b=byUid.get(row.uid);
    assert.ok(b&&!seen.has(row.uid),row.uid);seen.add(row.uid);
    assert.deepEqual([row.mark,row.grid,row.issue,row.review_en,row.review_zh],[b.id,b.grid,b.issue,b.en,b.zh]);
    assert.deepEqual([+row.R02_plan_page,+row.R01_detail_page,+row.R02_clear_mm,+row.R01_clear_mm,+row.R02_minus_R01_mm],[b.planPage,b.detailPage,b.spans.planClear,b.spans.detailClear,b.spans.delta]);
    near(+row.R02_known_net_kg,b.kg,row.uid);
  }
  assert.equal(seen.size,232);
  for(const row of csv("Beam-groups.csv")){
    const r=groups.get(row.group);
    assert.ok(r&&!seenBars.has(row.group),row.group);seenBars.add(row.group);
    assert.deepEqual([row.mark,row.family,row.shape,+row.qty,+row.bar_no],[byUid.get(row.uid).id,r.family,r.shape,r.qty,r.bar]);
    near(+row.kg_per_m,rates[r.bar].kg,r.mark);
    if(r.shape==="P"){
      assert.deepEqual([row.net_each_mm,row.net_kg],["",""]);
      assert.match(row.hold,/pending/i);
    }else{
      near(+row.net_each_mm,r.netMm,r.mark);
      near(+row.net_kg,r.netKg,r.mark);
    }
  }
  assert.equal(seenBars.size,1624);
});

// The local exporter writes plain XML cells with inline strings and cached numeric formulas.
function cells(i){
  const xml=workbook.get("xl/worksheets/sheet"+i+".xml").toString();
  assert.ok(!xml.includes(' t="e"'),"workbook contains Excel error");
  const map=new Map();
  for(const [,addr,body] of xml.matchAll(/<x:c r="([A-Z]+\d+)"[^>]*?(?:\/>|>(.*?)<\/x:c>)/gs)){
    map.set(addr,{value:body?.match(/<x:v>(.*?)<\/x:v>/s)?.[1],formula:body?.includes("<x:f>")});
  }
  return (key,formula=false)=>{
    const cell=map.get(key);
    if(formula)assert.ok(cell?.formula,key+" formula");
    return cell?.value;
  };
}
test("Excel register and schedule formulas reconcile to R02 at group, beam and building level",()=>{
  const review=cells(1),reg=cells(2),bars=cells(3);
  assert.deepEqual(["C13","D13","E13"].map(k=>+review(k,true)),[232,4,1]);
  near(+review("H13",true),76965.334313,"Review H13");
  for(let i=0;i<232;i++){
    const n=8+i,b=byUid.get(reg("B"+n));
    assert.ok(b,"Beam "+n);
    assert.equal(reg("C"+n),b.id);
    assert.deepEqual(["L","M","N"].map(k=>+reg(k+n,true)),[b.spans.planClear,b.spans.detailClear,b.spans.delta]);
    near(+reg("P"+n,true),b.kg,b.uid);
  }
  for(let i=0;i<1624;i++){
    const n=i+8,r=groups.get(bars("C"+n));
    assert.ok(r,"Group "+n);
    assert.equal(+bars("F"+n),r.qty);
    if(r.shape==="P"){
      assert.equal(bars("J"+n),undefined);assert.equal(bars("M"+n),undefined);
      assert.match(bars("N"+n),/HOLD/);
    }else{
      near(+bars("J"+n,true),r.netMm,r.mark);
      near(+bars("M"+n,true),r.netKg,r.mark);
    }
  }
});

test("the fictional example excludes earlier project references across text, records and metadata",()=>{
  assert.match(component,/fictional/i);
  assert.ok(html.includes("Precision Works")&&html.includes("虛構廠房"));
  assert.match(archive.get("README.txt").toString(),/fictional/i);
  const legacy=/hl\.gov\.tw|Hualien (?:County )?Sports Center|全民運動館|蘇建榮|安泰結構|2F-031|3F-026|1F-035|RC[- ]05/i;
  for(const [name,data] of [["component",component],["gallery",gallery],["viewer",html],...archive,...workbook]){
    assert.ok(!legacy.test(data.toString()),"legacy reference in "+name);
  }
});


test("the two spans and both revision weights match the 3D records used in the estimate",()=>{
  assert.deepEqual(pair.map(b=>b.id),["2G15","2G16"]);
  assert.deepEqual(pair[0].end,pair[1].start);
  assert.deepEqual(pair.map(b=>b.spans.planWidths),[[700,1000],[1000,700]]);
  for (const b of pair){
    const record=beams.find(r=>r.id===b.id);
    for(const k of Object.keys(b))assert.deepEqual(b[k],record[k],b.id+" "+k);
  }
  assert.equal(pair.reduce((total,b)=>total+b.detailKg-b.kg,0).toFixed(2),"22.64");
});
