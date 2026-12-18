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

test("both caption tracks fit the 70-second film", () => {
  const sec = value => value.split(":").reduce((n,v) => n * 60 + Number(v), 0);
  for (const ext of [".vtt", ".zh.vtt"]) {
    const file = readFileSync(root + ext, "utf8");
    assert.ok(file.startsWith("WEBVTT"));
    const times = [...file.matchAll(/^([0-9:.]+) --> ([0-9:.]+)/gm)];
    assert.ok(times.length > 15);
    for (const [,a,b] of times) assert.ok(sec(a) < sec(b) && sec(b) <= 70);
    assert.ok(sec(times.at(-1)[2]) > 68);
  }
});
