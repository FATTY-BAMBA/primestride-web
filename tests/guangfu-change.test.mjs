import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = "public/construction/guangfu";
const html = readFileSync(root + "/map.html", "utf8");
const start = html.indexOf("const D=");
const end = html.indexOf(";\nconst $=id=>", start);
assert.ok(start >= 0 && end > start, "Map data payload missing");
const data = JSON.parse(html.slice(start + "const D=".length, end));
const cells = Buffer.from(data.vals, "base64");
const side = 690;

test("the three-run figure measures spatial overlap with the greenness mask", () => {
  assert.equal(cells.length, side ** 2);
  const decline = cells.filter(cell => cell & 1);
  assert.equal(decline.length, 37260);
  const counts = [4, 8, 16].map(flag => decline.filter(cell => cell & flag).length);
  assert.deepEqual(counts, [22551, 20922, 22495]);
  assert.equal(Math.round(100 * counts.reduce((a, b) => a + b) / (3 * decline.length)), 59);
});

test("the closest eligible match is B4 and its decline is included in the total", () => {
  const ref = data.tiles.find(t => t.id === "C4");
  const matches = data.tiles
    .map((tile, i) => ({ ...tile, score: ref.scores[i] }))
    .filter(t => t.id !== ref.id && t.coverage >= 90 && !t.nodata)
    .sort((a, b) => b.score - a.score);
  assert.equal(matches.length, 18);
  const best = matches[0];
  assert.equal(best.id, "B4");
  let count = 0;
  for (let y = best.y; y < best.y + 128; y++)
    for (let x = best.x; x < best.x + 128; x++)
      count += cells[y * side + x] & 1;
  assert.equal(count, 3836);
  assert.equal(best.ha, count / 100);
  assert.equal((count * 100 / cells.filter(c => c & 1).length).toFixed(1), "10.3");
});

test("both caption tracks fit the 86-second film", () => {
  const sec = value => value.split(":").reduce((n,v) => n * 60 + Number(v), 0);
  for (const ext of [".vtt", ".zh.vtt"]) {
    const file = readFileSync(root + ext, "utf8");
    assert.ok(file.startsWith("WEBVTT"));
    const times = [...file.matchAll(/^([0-9:.]+) --> ([0-9:.]+)/gm)];
    assert.ok(times.length > 15);
    for (const [,a,b] of times) assert.ok(sec(a) < sec(b) && sec(b) <= 86);
    assert.ok(sec(times.at(-1)[2]) > 84);
  }
});

test("the Clay change ranking uses only eligible tiles and puts C4 first", () => {
  const distances = JSON.parse(html.match(/const clayDistance=(\{.*?\});/)[1]);
  const eligible = data.tiles.filter(t => t.coverage >= 90 && !t.nodata);
  assert.equal(eligible.length,19);
  assert(eligible.every(t => Number.isFinite(distances[t.id])));
  assert.equal(eligible.sort((a,b) => distances[b.id]-distances[a.id])[0].id, "C4");
  assert.deepEqual(eligible.sort((a,b) => b.ha-a.ha).slice(0,3).map(t=>t.id), ["C4","D4","B4"]);
  const csv = readFileSync(root + "/Guangfu-Clay-Rankings.csv","utf8").trim().split(/\r?\n/).slice(1);
  assert.equal(csv.length,19);
  const ids = eligible.sort((a,b) => distances[b.id]-distances[a.id]).map(t=>t.id);
  for (const [index, row] of csv.entries()) {
    const [id, ,rank, distance] = row.split(",");
    assert.equal(id, ids[index]);
    assert.equal(+rank, index+1);
    assert.equal(+distance, distances[id]);
  }
});

test("the site and CSV agree with the original 10 m masks in all three extents", () => {
  const csv = readFileSync(root + "/Guangfu-Spatial-Overlap.csv","utf8").trim().split(/\r?\n/).slice(1);
  const component = readFileSync("src/components/ChangeDetection.tsx","utf8");
  const sizes = [...component.matchAll(/x: (\d+), y: (\d+), sizeX: (\d+), sizeY: (\d+), pct: "([\d.]+)", ha: "([\d.]+)"/g)];
  assert.equal(sizes.length, 3);
  assert.equal(csv.length,9);
  for(const [k, match] of sizes.entries()){
    const [x,y,w,h] = match.slice(1,5).map(Number);
    const [pct,ha] = match.slice(5);
    const labels = ["C4", "C4/D4/B4", "Full study area"];
    const sums = [0,0,0];
    for (const [i,flag] of [4,8,16].entries()){
      let valid=0,drop=0,inside=0,overlap=0;
      for (let row=y; row<y+h; row++)
        for (let col=x; col<x+w; col++) {
          const v=cells[row*side+col];
          if (!(v & 32)) continue;
          valid++;
          if (v&1) drop++;
          if (v&flag) inside++;
          if ((v&1)&&(v&flag)) overlap++;
        }
      const [label,run,...counts]=csv[k*3+i].split(",");
      assert.equal(label,labels[k]);
      assert.equal(+run,i+1);
      assert.deepEqual(counts.slice(0,7).map(Number),[valid,drop,inside,overlap,drop+inside-overlap,drop-overlap,inside-overlap]);
      assert.equal(drop/100,+ha);
      sums[i]=100*overlap/drop;
    }
    assert.equal((sums.reduce((a,b)=>a+b)/3).toFixed(1),pct);
  }
});
