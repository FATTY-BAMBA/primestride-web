import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import AnnotationViewer from "@/components/AnnotationViewer";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "AI 資料標註與複核｜工程影像訓練資料 · 首越人工智慧" : "AI data annotation for construction · PrimeStride AI";
  const description = zh
    ? "試著複核三張工地照片的挖土機與傾卸卡車標註，切換邊界框與遮罩，下載含 COCO、YOLO 標註及複核紀錄的範例。"
    : "Review excavator and dump truck labels in three site photos. Compare boxes and masks, then download the images, COCO polygons, YOLO boxes and review log.";
  const path = "/services/ai-data-annotation";
  const images = ["/construction/annotation/loading.webp"];
  return {
    title, description,
    alternates: { canonical: "/" + locale + path, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: "/" + locale + path, images, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function AnnotationService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
    <AnnotationViewer locale={locale} />
  </main>;
}
