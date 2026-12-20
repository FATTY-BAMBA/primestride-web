import shapes from "./equipmentOutlines.json";

// Original image coordinates. The draft challenges are deliberate variations of
// these example silhouettes, not error measurements from an inference run.
export const photoRoot = "/construction/annotation/";
export type Label = "excavator" | "dump_truck";
export type Status = "pending" | "accepted" | "hold";
export type Region = { label: Label; polygons: number[][][] };
export const classes: Label[] = ["excavator", "dump_truck"];
export const photos = [
  {
    file: "loading.webp", width: 1266, height: 788, issue: "falling_soil", fix: "exclude_load",
    credit: "Oregon Department of Transportation", title: "Oversize excavator loading off-road dump truck",
    source: "https://www.flickr.com/photos/28364885@N02/49097447131/",
    commons: "https://commons.wikimedia.org/wiki/File:Excavator_dump_truck.webp",
    en: { name:"Loading", alt:"An excavator drops soil into a yellow dump truck.", question:"Does the soil count?",
      rule:"Trace the machine and its bucket. Leave the falling soil out of the label.",
      action:"Remove soil", result:"The mask now excludes the soil. The detection box stays the same." },
    zh: { name:"裝土", alt:"挖土機將土石倒進黃色傾卸卡車。", question:"落下的土石也要標嗎？",
      rule:"只標註機具本體和鏟斗，從鏟斗落下的土石不算在內。", action:"排除土石", result:"遮罩已排除土石並保留鏟斗，邊界框大小不變。" },
  },
  {
    file: "hauling.jpg", width: 3216, height: 2136, issue: "incomplete_bucket", fix: "include_bucket",
    credit: "Randy C. Murray, Ft. Stewart Public Affairs", title: "Fort Stewart-Hunter Army Airfield construction",
    source: "https://commons.wikimedia.org/wiki/File:Fort_Stewart-Hunter_Army_Airfield_construction.jpg",
    commons: "https://commons.wikimedia.org/wiki/File:Fort_Stewart-Hunter_Army_Airfield_construction.jpg",
    en: { name:"Bucket", alt:"A tracked excavator extends its bucket over a white truck.",
      question:"Where does the arm end?", rule:"The draft stops short of the bucket. Include the visible attachment, even above the truck.",
      action:"Include bucket", result:"The outline now includes the bucket, so the detection box extends farther left." },
    zh: { name:"鏟斗", alt:"履帶式挖土機的鏟斗伸到白色卡車上方。", question:"挖土機要標到哪裡？",
      rule:"初稿漏掉了鏟斗。即使鏟斗伸到卡車上方，看得到的部分都要算進挖土機。", action:"補上鏟斗", result:"已把鏟斗納入輪廓，邊界框也跟著變寬了。" },
  },
  {
    file: "parked.jpg", width: 1600, height: 1200, issue: "combined_instances", fix: "separate_instances",
    credit: "Roberto Verzo", title: "Construction vehicles",
    source: "https://www.flickr.com/photos/8796022@N07/4520560410/",
    commons: "https://commons.wikimedia.org/wiki/File:Construction_vehicles_-_excavators.jpg",
    en: { name:"Pair", alt:"Two wheeled excavators viewed from behind.", question:"One label or two?",
      rule:"Both excavators belong to the same class. Give each machine its own outline and ID so the model can learn to count them separately.",
      action:"Split machines", result:"Two machines now have separate IDs and boxes. Both are excavators." },
    zh: { name:"並排", alt:"從後方拍攝的兩台輪式挖土機。", question:"同類機具要分開標嗎？",
      rule:"兩台都屬於挖土機，但每台都要有獨立的輪廓和編號，模型才能學會分辨兩個物件。", action:"分開標註", result:"兩台挖土機現在各有自己的編號和邊界框，類別仍然相同。" },
  },
];
export const by = {name:"CC BY 2.0", url:"https://creativecommons.org/licenses/by/2.0/"};
export const licenseFor = (i: number) => i===1 ? {name:"Public domain in the United States · U.S. Army",url:photos[i].commons} : by;
const {loading, hauling, parked} = shapes;
const excavator = (...polygons: number[][][]): Region => ({label:"excavator", polygons});
const truck = (polygon: number[][]): Region => ({label:"dump_truck", polygons:[polygon]});
const examples = [
  [truck(loading.truck),excavator(loading.excavator)],
  [truck(hauling.truck),excavator(hauling.excavator)],
  [excavator(parked.left), excavator(parked.right)],
];

// The two cut points are on opposite sides of the bucket coupling.
const edgeA = hauling.excavator.findIndex(([x,y]) => x===1255 && y===767);
const edgeB = hauling.excavator.findIndex(([x,y]) => x===1251 && y===911);
const drafts = [
  [truck(loading.truck),excavator(loading.excavator,loading.soil)],
  [truck(hauling.truck),excavator(hauling.excavator.slice(edgeA,edgeB+1))],
  [excavator(parked.left,parked.right)],
];
export const highlights = [loading.soil, [...hauling.excavator.slice(edgeB),...hauling.excavator.slice(0,edgeA+1)]];
export function labels(i: number, draft=false) { return (draft ? drafts : examples)[i]; }

export function bounds({polygons}: Region) {
  const points = polygons.flat();
  const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  const x=Math.min(...xs), y=Math.min(...ys);
  return [x,y,Math.max(...xs)-x,Math.max(...ys)-y];
}
export function polygonArea(points: number[][]) {
  return Math.abs(points.reduce((sum,[x,y],j)=>{
    const [u,v] = points[(j+1)%points.length];
    return sum+x*v-y*u;
  },0))/2;
}
