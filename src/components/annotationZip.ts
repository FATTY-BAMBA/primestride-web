// Small, deterministic ZIP32 downloads. Store the original image bytes and UTF-8 labels.
const utf8 = new TextEncoder();
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
  return n;
});

function crc32(data: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

export function makeAnnotationZip(files: { name: string; data: Uint8Array | string }[]): Blob {
  if (files.length >= 0xffff) throw new RangeError("Too many ZIP entries");
  const names = new Set<string>();
  const folders = new Set<string>();
  const local: BlobPart[] = [], directory: BlobPart[] = [];
  let offset = 0, dirSize = 0;

  for (const file of files) {
    const key = file.name.normalize("NFC").toLowerCase();
    const parts = key.split("/");
    if (parts.some(part => !part || /[. ]$|[\\:*?"<>|\x00-\x1f\x7f\ud800-\udfff]/u.test(part)
      || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/.test(part))) {
      throw new Error("Unsafe ZIP path");
    }
    if (names.has(key) || folders.has(key)) throw new Error("Duplicate ZIP path");
    for (let i = 1; i < parts.length; i++) {
      const folder = parts.slice(0, i).join("/");
      if (names.has(folder)) throw new Error("Conflicting ZIP paths");
      folders.add(folder);
    }
    names.add(key);
    const name = utf8.encode(file.name);
    const bytes = typeof file.data === "string" ? utf8.encode(file.data) : file.data;
    dirSize += 46 + name.length;
    const next = offset + 30 + name.length + bytes.length;
    if (name.length > 0xffff || next + dirSize + 22 >= 0xffffffff) throw new RangeError("ZIP32 size limit");

    const header = new Uint8Array(30);
    const localFields = new DataView(header.buffer);
    localFields.setUint32(0, 0x04034b50, true);
    localFields.setUint16(4, 20, true); // Version 2.0
    localFields.setUint16(6, 0x0800, true); // UTF-8, stored, no data descriptor
    localFields.setUint16(12, 0x0021, true); // DOS epoch, 1980-01-01
    localFields.setUint32(14, crc32(bytes), true);
    localFields.setUint32(18, bytes.length, true);
    localFields.setUint32(22, bytes.length, true);
    localFields.setUint16(26, name.length, true);
    local.push(header, name, bytes);

    const record = new Uint8Array(46);
    const central = new DataView(record.buffer);
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    record.set(header.subarray(4), 6); // Version through extra field length
    central.setUint32(42, offset, true);
    directory.push(record, name);
    offset = next;
  }

  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, dirSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...local, ...directory, end], { type: "application/zip" });
}
