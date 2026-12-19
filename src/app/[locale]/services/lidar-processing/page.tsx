import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import LidarViewer from "@/components/LidarViewer";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "LiDAR 光達點雲處理｜3D 地形與 CAD 斷面 · 首越人工智慧" : "LiDAR processing · Terrain and CAD sections · PrimeStride AI";
  const description = zh
    ? "以舊金山雙峰附近的光達資料為例，檢視地面點、選取斷面，下載 DXF、CSV、LAZ 與 GeoTIFF 地形模型。"
    : "Explore LiDAR on a San Francisco hillside, isolate ground returns and select an elevation profile. Download the section in DXF or CSV and the terrain in GeoTIFF.";
  const path = "/services/lidar-processing";
  const images = ["/construction/lidar.webp"];
  return {
    title, description,
    alternates: { canonical: `/${locale}${path}`, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: `/${locale}${path}`, images, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function LidarService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <LidarViewer locale={locale} />
    </main>
  );
}
