import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import ChangeDetection from "@/components/ChangeDetection";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "影像變遷偵測｜花蓮光復 3D 互動地圖 · 首越人工智慧" : "Change detection · Guangfu in 3D · PrimeStride AI";
  const description = zh
    ? "比對樺加沙颱風前後的衛星影像，在 3D 地圖上查看花蓮光復的植被變化，下載圖資與案例報告。"
    : "Compare satellite images of Guangfu before and after Typhoon Ragasa, explore the valley in 3D and download the change map and report.";
  const path = "/services/change-detection";
  const images = ["/construction/guangfu-after.webp"];
  return {
    title, description,
    alternates: { canonical: `/${locale}${path}`, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: `/${locale}${path}`, images, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function ChangeService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <ChangeDetection locale={locale} />
    </main>
  );
}
