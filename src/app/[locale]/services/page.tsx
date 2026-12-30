import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import ConstructionGallery from "@/components/ConstructionGallery";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "結構圖說分析、測繪資料處理與檢測紀錄 · 首越人工智慧" : "Structural drawing analysis, CAD & inspection records · PrimeStride AI";
  const description = zh
    ? "從結構圖說分析與鋼筋數量初估，到空拍轉 CAD、光達點雲與 BIM 比對、變遷偵測、橋隧檢測紀錄與 AI 資料標註。操作 3D 配筋模型，下載工程成果範例。"
    : "Review drawings and 3D rebar models. Download samples of aerial CAD, scan-to-BIM checks, change maps, bridge and tunnel records, and AI training labels.";
  return {
    title, description,
    alternates: { canonical: `/${locale}/services`, languages: { en: "/en/services", "zh-Hant": "/zh/services" } },
    openGraph: { title, description, url: `/${locale}/services`, images: ["/construction/aerial.webp"], locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images: ["/construction/aerial.webp"] },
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

