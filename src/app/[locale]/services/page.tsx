import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import ConstructionGallery from "@/components/ConstructionGallery";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "工程影像處理、CAD 製圖與檢測紀錄 · 首越人工智慧" : "Survey data processing, CAD & inspection records · PrimeStride AI";
  const description = zh
    ? "提供影像與點雲，首越依您的格式製作 CAD 圖檔、數量表與橋隧檢測清冊。查看臺灣案例，下載洲美球場 DXF，或預約專案討論。"
    : "Turn existing imagery and LiDAR scans into CAD drawings, quantities and inspection records in your format. Download a sample DXF or discuss a project.";
  return {
    title, description,
    alternates: { canonical: `/${locale}/services`, languages: { en: "/en/services", "zh-Hant": "/zh/services" } },
    openGraph: { title, description, url: `/${locale}/services`, images: ["/construction/aerial.webp"] },
  };
}

export default function Services({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <ConstructionGallery locale={locale} />
    </main>
  );
}
