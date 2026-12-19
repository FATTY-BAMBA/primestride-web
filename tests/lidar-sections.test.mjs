import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";

const grid = JSON.parse(readFileSync("src/content/twinPeaks.json","utf8"));
const { outputText } = ts.transpileModule(readFileSync("src/components/lidarExports.ts","utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const { sectionCsv, sectionDxf } = new Function("exports", outputText + "\nreturn exports;")({});

test("the LiDAR sample and all terrain cells match the verified export", () => {
  const hash = name => createHash("sha256").update(readFileSync("public/construction/lidar/"+name)).digest("hex");
  assert.equal(hash("Twin-Peaks-Terrain.zip"),"7bfdbd95d2c804c48b016eca3b2419304b5c117670e44dfe7866b5f7b09cd801");
  assert.equal(hash("cloud.bin"),"fc72f415b556a52949508932f0c32b1e03f29d9a238a81161f6e2a48bbe04292");
  assert.equal(grid.length,120);
  assert.equal(grid.flat().filter(z=>z===null).length,447);
  const filled = grid.flat().filter(z=>z!==null);
  assert.deepEqual([Math.min(...filled), Math.max(...filled)], [198.34,278.24]);
});

test("all 120 CSV sections preserve UTM sample locations and leave gaps empty", () => {
  grid.forEach((row,j) => {
    const rows = sectionCsv(j,row).trim().split("\r\n").slice(1);
    assert.equal(rows.length,120);
    rows.forEach((record,i) => assert.deepEqual(record.split(","),[
      String(i*2),String(548643+2*i),String(4178587+2*j),row[i]?.toFixed(2) ?? "",
      row[i]===null ? "no_ground_return":"median_ground","32610",
    ]));
  });
  assert.throws(()=>sectionCsv(-1,grid[0]),RangeError);
  assert.throws(()=>sectionDxf(120,grid[0]),RangeError);
});

test("a gap breaks both profile and plan geometry, with no fabricated vertices", () => {
  const row = grid[69];
  assert.deepEqual(row.map((z,i)=>z===null?i*2:null).filter(x=>x!==null),[84,86,88,90,92,94,96,98,100]);
  const dxf = sectionDxf(69,row).split("\r\n");
  for(const layer of ["GROUND_3D","PROFILE_2D"]){
    const onLayer = type => dxf.filter((word,i)=>word===type && dxf[i+1]==="8" && dxf[i+2]===layer).length;
    assert.equal(onLayer("POLYLINE"),2);
    assert.equal(onLayer("VERTEX"),111);
  }
});
