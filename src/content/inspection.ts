// Original prompt coordinates, normalized to 0–1000 on each axis. The displayed masks are fixed SAM 2.1 Tiny outputs.
export const inspectionPhotos = [
  {
    id: "TW01", point: [389, 382], box: [158, 213, 770, 685], figure: "3.2-3",
    en: { component: "Main beam", short: "Beam", flag: "Possible spalling", hint: "Check where the rough patch ends along the lower edge of the beam.", alt: "Rough exposed aggregate on the underside of a concrete beam" },
    zh: { component: "主梁", short: "主梁", flag: "疑似混凝土剝落", hint: "沿著主梁下緣，確認混凝土剝落的範圍。", alt: "混凝土主梁下緣表面粗糙，可見粒料外露" },
  },
  {
    id: "TW03", point: [696, 586], box: [492, 505, 945, 680], figure: "3.2-6",
    en: { component: "Pot bearing", short: "Bearing", flag: "Possible corrosion", hint: "Inspect the rust-colored area along the bottom plate. Check whether the outline includes adjacent concrete.", alt: "Rust-colored patches on the metal bearing beneath a beam" },
    zh: { component: "盤式支承", short: "支承", flag: "疑似鏽蝕", hint: "檢視支承底板的鏽斑，確認標示範圍是否涵蓋了旁邊的混凝土。", alt: "主梁下方的金屬支承可見鏽斑" },
  },
  {
    id: "TW08", point: [625, 508], box: [335, 372, 974, 711], figure: "3.2-2",
    en: { component: "Main beam", short: "Joint", flag: "Possible crack", hint: "The AI flagged a possible crack. The manual reports that inspectors confirmed a cold joint on site. Compare the cropped image with a manually revised point and box.", alt: "A thin dark line across the concrete face of a main beam" },
    zh: { component: "主梁", short: "接縫", flag: "疑似裂縫", hint: "AI 初判為疑似裂縫。高速公路局手冊記載，現場查證結果為冷縫。切換至局部取景，比較人工重設提示點與框後的標示。", alt: "主梁側面可見一道細長的深色痕跡" },
  },
  {
    id: "OR01", point: null, box: null, figure: "",
    en: { component: "Bridge overview", short: "Overview", flag: "No AI suggestion", hint: "This wide view gives context. Request a close-up of the component before assessing its surface.", alt: "St. Johns Bridge in Portland, Oregon, seen from a distance at dusk" },
    zh: { component: "橋梁全景", short: "全景", flag: "AI 未標示異狀", hint: "全景照可協助辨識位置。請補拍構件近照，再判讀表面狀況。", alt: "遠望美國奧勒岡州波特蘭市的聖約翰橋" },
  },
] as const;

// The second SAM prompt was set manually. All coordinates use the original
// photo's top-left origin, even though inference used a cropped region.
export const tw08Detail = {
  size: [606, 404], point: [210, 251], box: [190, 244, 588, 328], crop: [173, 219, 600, 351],
} as const;

export const sources = {
  tw: "https://data.gov.tw/dataset/174913",
  ogdl: "https://data.gov.tw/license",
  or: "https://www.flickr.com/photos/28364885@N02/51874770682/",
  cc: "https://creativecommons.org/licenses/by/2.0/",
};

export type Photo = (typeof inspectionPhotos)[number];
export type Mark = { erase: boolean; size: number; points: [number, number][] };
export type Review = { status: number; note: string; strokes: Mark[]; detail: boolean };
export const decisions = {
  en: ["Pending", "Keep observation", "Check on site", "Request close-up", "Dismiss flag"],
  zh: ["待複核", "保留紀錄", "需現場確認", "需補拍近照", "排除標記"],
};
