import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crc32 } from "node:zlib";
import ts from "typescript";

const { outputText } = ts.transpileModule(readFileSync("src/components/annotationZip.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const { makeAnnotationZip } = new Function("exports", outputText + "\nreturn exports;")({});

test("the ZIP index locates exact UTF-8, binary and empty payloads", async () => {
  const files = [
    { name: "labels/標註.json", data: '{"類別":"挖土機"}\n' },
    { name: "images/01.webp", data: new Uint8Array([99, 0, 1, 127, 128, 255, 99]).subarray(1, 6) },
    { name: "labels/empty.txt", data: "" },
  ];
  const zip = makeAnnotationZip(files);
  assert.equal(zip.type, "application/zip");
  const buf = Buffer.from(await zip.arrayBuffer());
  assert.deepEqual(buf, Buffer.from(await makeAnnotationZip(files).arrayBuffer()));
  const end = buf.length - 22;
  assert.equal(buf.readUInt32LE(end), 0x06054b50);
  assert.equal(buf.readUInt16LE(end + 10), files.length);
  let index = buf.readUInt32LE(end + 16);
  assert.equal(index + buf.readUInt32LE(end + 12), end);
  for (const file of files) {
    const data = Buffer.from(file.data);
    assert.equal(buf.readUInt32LE(index), 0x02014b50);
    const offset = buf.readUInt32LE(index + 42);
    assert.equal(buf.readUInt32LE(offset), 0x04034b50);
    assert.equal(buf.readUInt16LE(offset + 6), 0x0800);
    assert.equal(buf.readUInt16LE(offset + 8), 0);
    assert.equal(buf.readUInt32LE(offset + 14), crc32(data));
    assert.equal(buf.readUInt32LE(offset + 18), data.length);
    assert.equal(buf.readUInt32LE(offset + 22), data.length);
    const size = buf.readUInt16LE(index + 28);
    assert.equal(buf.readUInt16LE(offset + 26), size);
    assert.equal(buf.toString("utf8", index + 46, index + 46 + size), file.name);
    assert.equal(buf.toString("utf8", offset + 30, offset + 30 + size), file.name);
    const start = offset + 30 + size;
    assert.deepEqual(buf.subarray(start, start + data.length), data);
    index += 46 + size;
  }
  assert.equal(index, end);
});

test("the ZIP writer rejects unsafe and colliding file names", () => {
  const pack = (...names) => makeAnnotationZip(names.map(name => ({ name, data: "" })));
  for (const name of ["", "/root", "../x", "a/../x", "a/./b", "a//b", "C:x", "a\\x", "a\0b", "nul.txt", "a."]) {
    assert.throws(() => pack(name), /Unsafe/);
  }
  for (const pair of [["a", "a"], ["A", "a"], ["a", "a/b"], ["a/b", "a"], ["é", "e\u0301"]]) {
    assert.throws(() => pack(...pair), /Duplicate|Conflicting/);
  }
  assert.throws(() => pack("標".repeat(22000)), RangeError);
  assert.equal(pack().size, 22);
});
