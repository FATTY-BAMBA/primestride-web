import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import LidarMonitoring from "@/components/LidarMonitoring";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "光達點雲與 BIM 比對、地形變遷分析 · 首越人工智慧" : "LiDAR scan to BIM comparison & terrain monitoring · PrimeStride AI";
  const description = zh
    ? "比對室內點雲與 IFC 模型，查看待複核區域。比較花蓮樂樂溪流域兩期光達地形，查看高程差，匯出 CAD 斷面圖與 CSV，協助安排道路邊坡與河岸現勘。"
    : "Compare a building scan with IFC in 3D or review terrain changes in Hualien. Download DXF sections and review distances.";
  const path = "/services/lidar-processing";
  const images = ["/construction/cras/crop4.jpg"];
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

