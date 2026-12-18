import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import CourtViewer from "@/components/CourtViewer";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "空拍影像轉 CAD｜臺北洲美球場 · 首越人工智慧" : "Aerial imagery to CAD · Zhoumei, Taipei · PrimeStride AI";
  const description = zh
    ? "選取臺北洲美的網球場，比對空拍影像和 CAD 邊界、估算鋪面面積，並下載含 TWD97 坐標的 DXF 圖檔與數量表。"
    : "Choose courts in Zhoumei, Taipei, compare the aerial image with editable outlines and download a georeferenced DXF and quantity table for your selection.";
  const path = "/services/aerial-imagery-to-cad";
  const images = ["/construction/zhoumei.jpg"];
  return {
    title, description,
    alternates: { canonical: `/${locale}${path}`, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: `/${locale}${path}`, images, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function AerialService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <CourtViewer locale={locale} />
    </main>
  );
}
