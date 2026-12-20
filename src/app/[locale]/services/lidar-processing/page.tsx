import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import LidarMonitoring from "@/components/LidarMonitoring";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "光達監測與地形分析｜花蓮邊坡 3D 比對 · 首越人工智慧" : "LiDAR monitoring & terrain analysis · PrimeStride AI";
  const description = zh
    ? "比較花蓮樂樂溪流域兩期光達地形，查看高程差，匯出 CAD 斷面圖與 CSV，協助安排道路邊坡與河岸現勘。"
    : "Compare two LiDAR terrain models in Hualien, locate elevation changes and export CAD profiles to plan roadside slope and riverbank inspections.";
  const path = "/services/lidar-processing";
  const images = ["/construction/lidar/hualien.webp"];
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
      <LidarMonitoring locale={locale} />
    </main>
  );
}
