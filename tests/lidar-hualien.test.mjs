import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync("public/construction/lidar/hualien.html","utf8");
const [grid, files, logic] = Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g), m=>m[1]);
const D = JSON.parse(grid);
const build = runInNewContext(files+"\n;({makeCSV,makeDXF,makePlanDXF})");
const screen = runInNewContext(logic.slice(0,logic.indexOf("function updateStats"))+"\n;classify",{
  URLSearchParams, location:{hash:"#en", search:"?view=inline&lang=en"},
  document:{getElementById:()=>({textContent:grid}),documentElement:{classList:{toggle(){}}}}
});

test("Hualien grids, example stations and terrain filter results match the study",()=>{
  assert.deepEqual([D.west,D.north,D.step,D.cols,D.rows],[264800,2587600,20,121,101]);
  for (const a of [D.grid15,D.grid23]) assert.equal(a.length,121*101);
  const delta = col=>D.grid23[39*121+col]-D.grid15[39*121+col];
  assert.deepEqual([delta(31),delta(55)],[-11816,13872]);
  for(const [threshold,lower,higher] of [[5,536,862],[10,423,635],[20,344,434],[50,242,186]]) {
    const {down,up,mask}=screen(threshold);
    assert.deepEqual([down,up],[lower,higher]);
    assert.equal(mask.length,120*100);
  }
});

test("all 101 section exports retain both years and source coordinates",()=>{
  for(let i=0;i<D.rows;i++){
    const north=D.north-i*D.step;
    const lines=[D.grid15,D.grid23].map(a=>a.slice(i*D.cols,(i+1)*D.cols).map(y=>y/100));
    const rows=build.makeCSV(north,...lines).trim().split(/\r?\n/).slice(1);
    assert.equal(rows.length,121);
    rows.forEach((row,col)=>{
      const values=row.split(",").slice(1,7).map(Number);
      const [a,b]=lines.map(year=>year[col]);
      assert.deepEqual(values,[col*20,D.west+col*20,north,a,b,Number((b-a).toFixed(2))]);
    });
    assert.equal(build.makeDXF(north,...lines).split("\nLWPOLYLINE\r").length-1,2);
    assert.equal(build.makePlanDXF(north,...lines).split("\nVERTEX\r").length-1,242);
  }
});
