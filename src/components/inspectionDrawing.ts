import { decisions, inspectionPhotos, sources, tw08Detail, type Photo, type Review, type Mark } from "@/content/inspection";
import type { Locale } from "@/i18n";

export const folder = "/construction/inspection";
type Mode = "photo" | "prompt" | "outline" | "edited";
export type { Mode };
export type Layers = { photo: HTMLImageElement; mask: HTMLCanvasElement };

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

export async function loadLayers(item: Photo, detail: boolean): Promise<Layers> {
  const [photo, source] = await Promise.all([
    loadImage(folder + "/" + item.id + ".jpg"),
    item.box ? loadImage(folder + "/" + item.id + (detail && item.id === "TW08" ? "-detail.png" : ".png")) : null,
  ]);
  const mask = document.createElement("canvas");
  mask.width = photo.naturalWidth;
  mask.height = photo.naturalHeight;
  if (source) {
    if (source.naturalWidth !== mask.width || source.naturalHeight !== mask.height) throw Error("Mask dimensions");
    const ctx = mask.getContext("2d")!;
    ctx.drawImage(source, 0, 0);
    const raw = ctx.getImageData(0, 0, mask.width, mask.height);
    for (let i = 0; i < raw.data.length; i += 4) raw.data[i+3] = raw.data[i];
    ctx.putImageData(raw, 0, 0);
  }
  return { photo, mask };
}

export function paint(target: HTMLCanvasElement, item: Photo, layers: Layers, mode: Mode, edits: Mark[], detail = false) {
  const { photo, mask } = layers;
  const { width: w, height: h } = mask;
  if (target.width !== w || target.height !== h) { target.width = w; target.height = h; }
  const ctx = target.getContext("2d")!;
  ctx.drawImage(photo, 0, 0);
  if (mode === "photo") return;
  if (mode === "prompt") {
    if (!item.box) return;
    const prompt = detail && item.id === "TW08" ? tw08Detail : item;
    const [refW, refH] = "size" in prompt ? prompt.size : [1000, 1000];
    const [x,y,x2,y2] = prompt.box.map((a,i) => i % 2 ? a*h/refH : a*w/refW);
    const [u,v] = [prompt.point[0]*w/refW, prompt.point[1]*h/refH];
    ctx.save();
    ctx.shadowColor = "#0a1033"; ctx.shadowBlur = 4;
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.4; ctx.setLineDash([9,5]);
    ctx.strokeRect(x,y,x2-x,y2-y);
    ctx.setLineDash([]); ctx.fillStyle = "#4929f9"; ctx.beginPath();
    ctx.arc(u,v,6,0,2*Math.PI); ctx.fill(); ctx.stroke(); ctx.restore();
    return;
  }
  const layer = document.createElement("canvas");
  layer.width = w; layer.height = h;
  const pen = layer.getContext("2d")!;
  pen.drawImage(mask, 0, 0);
  if (mode === "edited") {
    pen.lineJoin = "round"; pen.lineCap = "round";
    for (const stroke of edits) {
      pen.globalCompositeOperation = stroke.erase ? "destination-out" : "source-over";
      pen.lineWidth = stroke.size;
      if (stroke.points.length === 1) {
        pen.beginPath();pen.arc(...stroke.points[0], stroke.size/2, 0, 2*Math.PI);pen.fill();continue;
      }
      pen.beginPath(); pen.moveTo(...stroke.points[0]);
      for (const [x,y] of stroke.points) pen.lineTo(x,y);
      pen.stroke();
    }
  }
  // Trace the one-pixel perimeter and tint the interior while retaining surface detail.
  const {data} = pen.getImageData(0,0,w,h);
  const overlay = ctx.createImageData(w,h);
  for (let i = 3; i < data.length; i+=4) {
    if (data[i] < 128) continue;
    const edge = !data[i-4] || !data[i+4] || !data[i-4*w] || !data[i+4*w];
    overlay.data[i-3] = 255; overlay.data[i-2] = edge ? 232 : 186;
    overlay.data[i-1] = edge ? 124 : 22; overlay.data[i] = edge ? 255 : 104;
  }
  pen.putImageData(overlay,0,0);
  ctx.drawImage(layer,0,0);
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function recordDetails(locale: Locale, item: Photo, row: Review) {
  const zh = locale === "zh";
  const detail = item.id === "TW08" && row.detail ? tw08Detail : null;
  const view = detail ? (zh ? "局部裁切，人工重設提示點與框" : "Crop with manually revised point and box")
    : (zh ? "全圖" : "Full image");
  const finding = item.id === "TW08"
    ? (zh ? "高速公路局手冊記載，現場確認為冷縫。" : "The Freeway Bureau manual reports a cold joint confirmed on site.")
    : "";
  const outline = row.strokes.length ? (zh ? "已編輯" : "Edited") : item.box ? (zh ? "AI 草稿" : "AI draft") : (zh ? "無標示" : "None");
  const source = item.box ? sources.tw : sources.or;
  const licence = item.box ? sources.ogdl : sources.cc;
  const credit = item.box
    ? (zh ? "交通部高速公路局（2025），《高速公路橋梁目視檢測手冊》，圖 " : "Taiwan Freeway Bureau, MOTC (2025), 高速公路橋梁目視檢測手冊, Fig. ") + item.figure
    : "OregonDOT, St. Johns Bridge at dusk (2022)";
  const changes = item.box
    ? (zh ? "轉為 JPEG 並疊加標示 · 政府資料開放授權條款第 1 版" : "JPEG conversion and review overlays · OGDL 1.0")
    : (zh ? "調整尺寸，編輯後疊加標示 · CC 姓名標示 2.0" : "Resized, annotated if edited · CC BY 2.0");
  return { detail, view, finding, outline, source, licence, credit, changes };
}

export function exportRegister(locale: Locale, rows: Review[]) {
  const zh = locale === "zh";
  const headers = zh ? [
    "照片編號","構件","AI 初步觀察","原始點 (0–1000)","原始框 (0–1000)","取景","複核決定","備註","標示","來源","授權","出處","修改說明",
    "重設點 (原圖像素 x y)","重設框 (原圖像素 x1 y1 x2 y2)","裁切範圍 (原圖像素 x1 y1 x2 y2)","手冊查證結果",
  ] : [
    "Photo ID","Component","Initial AI observation","Original point (0–1000)","Original box (0–1000)","View","Decision","Notes","Outline","Source","Licence","Credit","Changes",
    "Revised point (original px x y)","Revised box (original px x1 y1 x2 y2)","Crop (original px x1 y1 x2 y2)","Finding in source manual",
  ];
  const body = inspectionPhotos.map((item,i) => {
    const row = rows[i];
    const { detail, view, finding, outline, source, licence, credit, changes } = recordDetails(locale,item,row);
    return [
      item.id,item[locale].component,item[locale].flag,item.point?.join(" ") || "",item.box?.join(" ") || "",
      view,decisions[locale][row.status],row.note,outline,source,licence,credit,"PrimeStride AI · "+changes,
      detail?.point.join(" ") || "",detail?.box.join(" ") || "",detail?.crop.join(" ") || "",finding,
    ];
  });
  const quote = (text: string) => {
    const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(text) ? "'"+text : text;
    return '"'+safe.replace(/"/g,'""')+'"';
  };
  const csv = [headers,...body].map(row=>row.map(quote).join(",")).join("\r\n");
  save(new Blob(["\uFEFF",csv,"\r\n"],{type:"text/csv;charset=utf-8"}),"PrimeStride-Inspection-"+locale+".csv");
}

export function exportImage(locale: Locale, item: Photo, layers: Layers, row: Review) {
  const zh = locale === "zh";
  const { detail, view, finding, outline, source, licence, credit, changes } = recordDetails(locale,item,row);
  const canvas = document.createElement("canvas");
  paint(canvas,item,layers,"edited",row.strokes,row.detail);
  const result = document.createElement("canvas");
  const w = canvas.width, h = canvas.height;
  const flag = item.box ? (zh ? "AI 初判 " : "AI flag · ") + item[locale].flag : item[locale].flag;
  const title = [item.id,item[locale].component,flag,decisions[locale][row.status]].join("  ·  ");
  const lines = [
    finding,
    [detail ? view : "",outline,zh ? "示範紀錄，需由檢測人員確認" : "Sample for inspector review"].filter(Boolean).join("  ·  "),
    credit, "PrimeStride AI  ·  " + changes, source + "  ·  " + licence,
  ].filter(Boolean);
  const footer = 42 + lines.length * 20;
  result.width = w; result.height = h + footer;
  const ctx = result.getContext("2d")!;
  ctx.drawImage(canvas,0,0);
  ctx.fillStyle="#11101e";ctx.fillRect(0,h,w,footer);
  ctx.fillStyle="#ffffff";ctx.font="bold 16px sans-serif";
  ctx.fillText(title,16,h+26,w-32);
  ctx.fillStyle="#e4e2ff";ctx.font="12px sans-serif";
  lines.forEach((line,i) => ctx.fillText(line,16,h+47+i*20,w-32));
  result.toBlob(blob=>{ if(blob) save(blob,"PrimeStride-"+item.id+"-"+locale+".png"); },"image/png");
}
