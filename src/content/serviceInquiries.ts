// The route, inquiry code and short navigation action for each service.
export const serviceInquiries = [
  { id: "structural", slug: "structural-drawing-analysis", en: "Discuss a floor", zh: "討論單層試作" },
  { id: "aerial", slug: "aerial-imagery-to-cad", en: "Discuss CAD", zh: "討論試繪" },
  { id: "bridge", slug: "infrastructure-inspection", en: "Discuss photos", zh: "討論橋檢照片" },
  { id: "tunnel", slug: "tunnel-inspection", en: "Discuss a section", zh: "討論試作區段" },
  { id: "lidar", slug: "lidar-processing", en: "Discuss LiDAR", zh: "討論光達資料" },
  { id: "site", slug: "change-detection", en: "Discuss a site", zh: "討論影像比對" },
  { id: "annotation", slug: "ai-data-annotation", en: "Discuss labels", zh: "討論資料標註" },
] as const;

export type InquiryId = typeof serviceInquiries[number]["id"];
