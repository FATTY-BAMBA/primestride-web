import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import BridgeViewer from "@/components/BridgeViewer";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "AI 輔助基礎設施檢測｜橋梁照片複核 · 首越人工智慧" : "AI-assisted infrastructure inspection · PrimeStride AI";
  const description = zh
    ? "從橋梁構件照片比對 AI 標示的疑似異狀，修正範圍、記錄後續處置，並匯出標註照片與 CSV 檢測清冊。"
    : "Review bridge photos by component, compare AI outlines with the original images and export annotated photos and a CSV inspection register.";
  const path = "/services/infrastructure-inspection";
  const images = ["/construction/bridge.webp"];
  return {
    title, description,
    alternates: { canonical: `/${locale}${path}`, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: `/${locale}${path}`, images, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function InspectionService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <BridgeViewer locale={locale} />
    </main>
  );
}
