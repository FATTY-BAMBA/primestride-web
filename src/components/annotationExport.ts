import { photos, bounds, labels, licenseFor, classes, polygonArea, photoRoot, type Status, type Region } from "../content/annotation";
import { makeAnnotationZip } from "./annotationZip";

export function yoloRow(i: number, region: Region) {
  const [x,y,w,h] = bounds(region);
  const {width,height}=photos[i];
  return [classes.indexOf(region.label), ...[(x+w/2)/width,(y+h/2)/height,w/width,h/height].map(n=>n.toFixed(7))].join(" ");
}

export function cocoRow(i: number, region: Region, j: number) {
  return {
    id:10*(i+1)+j+1, image_id:i+1, category_id:classes.indexOf(region.label)+1,
    bbox:bounds(region), area:region.polygons.reduce((a,p)=>a+polygonArea(p),0),
    iscrowd:0, segmentation:region.polygons.map(p=>p.flat()),
  };
}

export function annotationBundle(review: Status[] | null, zh: boolean) {
  if (review && (review.length!==photos.length || !review.includes("accepted"))) throw Error("No approved photographs");
  const selected=photos.flatMap((_,i)=>!review || review[i]==="accepted" ? [i] : []);
  const source = (i: number)=>{
    const p = photos[i];
    return [p.file+" — "+p.title+" · "+p.credit,p.source,p.commons,licenseFor(i).name+" · "+licenseFor(i).url]
      .filter((line,j,all)=>all.indexOf(line)===j).join("\n");
  };
  const coco = {
    info:{ description:"PrimeStride AI • "+(review?"Visitor-approved demo subset":"Illustrative equipment labels"), version:"1.0", contributor:"PrimeStride AI" },
    licenses:selected.map(i=>({id:i+1,...licenseFor(i)})),
    images:selected.map(i=>{
      const p=photos[i];
      return {id:i+1,file_name:"images/"+p.file,width:p.width,height:p.height,license:i+1,credit:p.credit,source:p.source};
    }),
    categories:classes.map((name,i)=>({id:i+1,name,supercategory:"equipment"})),
    annotations:selected.flatMap(i=>labels(i).map((r,j)=>cocoRow(i,r,j))),
  };
  const log=["photo,decision,example_issue,action,exported,instances"];
  photos.forEach((p,i)=>{
    const included=selected.includes(i);
    log.push([p.file,review?.[i]??"example",p.issue,included?p.fix:"",included?1:0,included?labels(i).length:0].join(","));
  });
  const instructions=zh ?
    ["首越人工智慧｜施工機具標註範例",review?"僅含本次操作核准的影像與標註。":"這是預先整理的示範資料，未經使用者複核。",
      "僅標註前景中清楚可辨的挖土機和傾卸卡車。包含機臂、鏟斗與車輪，排除土石、陰影和遠處車輛。並排機具分開標註。狹小空隙與細部輪廓為近似值。",
      "COCO 的類別編號從 1 起算，多邊形與邊界框使用原圖像素。面積依多邊形計算。YOLO 的類別編號從 0 起算，依序為類別、中心點 x、中心點 y、寬與高，坐標按影像尺寸正規化。",
      "review.csv 記錄三張示範照片的處理狀態。example 為預設範例，accepted 為本次核准，hold 為需再確認，pending 為尚未核准。僅 exported=1 的照片與標註會收錄。",
      "原圖未修改。首越人工智慧另附示範標註。初稿差異為教學設計，僅示範交付格式，未經獨立驗證，也未劃分訓練集與測試集。"] :
    ["PrimeStride AI | Construction equipment labels",review?"Includes only photos approved in this demo session.":"These prepared examples are independent of your review decisions.",
      "Label the prominent foreground excavators and dump trucks. Include arms, buckets and wheels. Omit falling material, shadows and distant vehicles. Label adjacent machines separately. Small openings and fine features are approximate.",
      "COCO uses 1-based category IDs, polygon coordinates and xywh boxes in original pixels. Area is computed from the polygon. YOLO detection uses 0-based class IDs with normalized center x, center y, width and height.",
      "review.csv logs all three cases. The example package uses example. Interactive decisions are accepted, hold or pending. Only records with exported=1 have images and labels in the archive.",
      "Original photos unchanged. PrimeStride AI added illustrative labels. Draft differences were prepared for the exercise. This sample illustrates delivery formats, with no independent validation or train/test split."];
  const textFiles = [
    {name:"README.txt",data:instructions.join("\n\n")+"\n\n0 excavator · 挖土機\n1 dump_truck · 傾卸卡車\n\n"+selected.map(source).join("\n\n")+"\n"},
    {name:"annotations.json",data:JSON.stringify(coco,null,2)+"\n"},
    {name:"review.csv",data:log.join("\r\n")+"\r\n"},
    {name:"classes.txt",data:classes.join("\n")+"\n"},
    ...selected.map(i=>({name:"labels/"+photos[i].file.split(".")[0]+".txt",data:labels(i).map(r=>yoloRow(i,r)).join("\n")+"\n"})),
  ];
  return {selected,coco,textFiles};
}

export async function annotationDownload(review:Status[] | null,zh:boolean) {
  const {selected,textFiles}=annotationBundle(review,zh);
  const images=await Promise.all(selected.map(async i=>{
    const file = photos[i].file;
    const response=await fetch(photoRoot+file);
    if(!response.ok || !response.headers.get("Content-Type")?.startsWith("image/")) throw Error("Photo unavailable");
    const data=new Uint8Array(await response.arrayBuffer());
    if(data.length<100 || (file.endsWith(".jpg") ? data[0]!==255 || data[1]!==216 : String.fromCharCode(...data.slice(8,12))!=="WEBP")) throw Error("Bad image");
    return {name:"images/"+file,data};
  }));
  const url=URL.createObjectURL(makeAnnotationZip([...images,...textFiles]));
  const a=document.createElement("a");
  a.download="PrimeStride-Equipment-"+(review?"Review":"Sample")+(zh?"-zh-TW":"-EN")+".zip";
  a.href=url; document.body.append(a); a.click(); a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),30000);
}
