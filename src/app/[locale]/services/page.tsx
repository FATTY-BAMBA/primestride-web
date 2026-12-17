import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import ConstructionGallery from "@/components/ConstructionGallery";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "工程影像與圖資服務 · 首越人工智慧" : "Construction data services · PrimeStride AI";
  const description = zh
    ? "將空拍影像、橋隧檢測照片與光達點雲整理成工程圖檔、數量表與檢測紀錄。查看洲美球場範例並下載 DXF。"
    : "Turn aerial imagery, bridge and tunnel photos and LiDAR scans into editable drawings, quantities and inspection records. Explore the Zhoumei CAD example.";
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
