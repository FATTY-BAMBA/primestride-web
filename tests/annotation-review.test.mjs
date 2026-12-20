import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";
const require=createRequire(import.meta.url);
function load(file,modules={},globals={}) {
  const {outputText}=ts.transpileModule(readFileSync("src/"+file,"utf8"), {
    fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true},
  });
  const result={};
  new Function("exports","require",...Object.keys(globals),outputText)(result,id=>modules[id]??require(id),...Object.values(globals));
  return result;
}
const shapes=require("../src/content/equipmentOutlines.json");
const content=load("content/annotation.ts",{"./equipmentOutlines.json":shapes});
const zip=load("components/annotationZip.ts");
const exporter=(globals={})=>load("components/annotationExport.ts",{"../content/annotation":content,"./annotationZip":zip},globals);
const {photos,labels,bounds,polygonArea}=content;
const {annotationBundle}=exporter();
const pixels=file=>readFileSync("public/construction/annotation/"+file);
test("all six polygons have distinct vertices inside the source images with simple boundaries",()=>{
  assert.equal(photos.length,3);
  const cross=([x,y],[u,v],[s,t])=>(u-x)*(t-y)-(v-y)*(s-x);
  for(const [i,photo] of photos.entries()){
    assert.ok(pixels(photo.file).length>100000);
    assert.equal(labels(i).length,2);
    for(const {polygons} of labels(i)){
      assert.equal(polygons.length,1);
      const p=polygons[0];
      assert.ok(p.length>3 && polygonArea(p)>1000);
      assert.equal(new Set(p.map(String)).size,p.length);
      for(const [j,a] of p.entries()){
        assert.ok(a[0]>=0 && a[0]<=photo.width && a[1]>=0 && a[1]<=photo.height);
        const b=p[(j+1)%p.length];
        for(let k=j+2;k<p.length;k++){
          const c=p[k],d=p[(k+1)%p.length];
          assert.ok(cross(a,b,c)*cross(a,b,d)>=0 || cross(c,d,a)*cross(c,d,b)>=0,"crossing on "+photo.file);
        }
      }
    }
  }
});
test("guided challenges change the intended labels and never enter the corrected sample",()=>{
  assert.equal(labels(0,true)[1].polygons.length,2);
  assert.deepEqual(labels(0)[1].polygons,[shapes.loading.excavator]);
  assert.ok(bounds(labels(1,true)[1])[2]<bounds(labels(1)[1])[2]);
  assert.equal(labels(2,true).length,1);
  const {coco}=annotationBundle(null,false);
  assert.equal(coco.annotations.length,6);
  assert.equal(new Set(coco.annotations.map(x=>x.id)).size,6);
  assert.equal(coco.annotations.filter(r=>r.category_id===1).length,4);
});
test("every review combination filters photos, records, category IDs and credits together",()=>{
  for(let n=0;n<27;n++) {
    const decisions=photos.map((_,i)=>["pending","accepted","hold"][Math.floor(n/3**i)%3]);
    const included=photos.flatMap((_,i)=>decisions[i]==="accepted"?[i]:[]);
    if(!included.length) { assert.throws(()=>annotationBundle(decisions,true)); continue; }
    const {coco,textFiles,selected}=annotationBundle(decisions,n%2===0);
    const read=name=>textFiles.find(f=>f.name===name)?.data;
    assert.deepEqual(selected,included);
    assert.deepEqual(coco.images.map(im=>im.id),included.map(i=>i+1));
    assert.equal(coco.annotations.length,2*included.length);
    assert.equal(read("review.csv").trim().split("\n").length,4);
    photos.forEach((p,i)=>{
      const content=read("labels/"+p.file.split(".")[0]+".txt");
      assert.equal(!!content,included.includes(i));
      assert.equal(read("README.txt").includes(p.credit),included.includes(i));
      assert.ok(read("review.csv").includes(p.file+","+decisions[i]+","));
      if(!content)return;
      const rows=content.trim().split("\n");
      const objects=coco.annotations.filter(a=>a.image_id===i+1);
      assert.equal(rows.length,2);
      rows.forEach((line,j)=>{
        const [id,x,y,w,h]=line.split(" ").map(Number);
        assert.ok([x,y,w,h].every(v=>v>0 && v<=1));
        assert.equal(id+1,objects[j].category_id);
        assert.deepEqual(objects[j].segmentation,[labels(i)[j].polygons[0].flat()]);
        const box=[(x-w/2)*p.width,(y-h/2)*p.height,w*p.width,h*p.height];
        box.forEach((v,k)=>assert.ok(Math.abs(v-objects[j].bbox[k])<.001));
      });
    });
  }
});
test("approved ZIP downloads original photos and handles failed image requests",async()=>{
  let blob,clicked=false;
  const a={click:()=>{clicked=true;},remove(){}};
  const mocks={document:{createElement:()=>a,body:{append(){}}},URL:{createObjectURL:b=>{blob=b;return "blob:sample";}},window:{setTimeout(){}}};
  const ok=exporter({...mocks,fetch:async path=>new Response(readFileSync("public"+path),{headers:{"Content-Type":"image/"+(path.endsWith("jpg")?"jpeg":"webp")}})});
  await ok.annotationDownload(["hold","accepted","pending"],true);
  assert.ok(clicked && a.download.endsWith("Review-zh-TW.zip"));
  const b=Buffer.from(await blob.arrayBuffer());
  assert.ok(b.includes(pixels(photos[1].file)));
  assert.ok(!b.includes(pixels(photos[0].file)));
  assert.ok(!b.includes(pixels(photos[2].file)));
  clicked=false;
  await assert.rejects(exporter({...mocks,fetch:async()=>new Response("oops")}).annotationDownload(null,false));
  assert.ok(!clicked);
});
