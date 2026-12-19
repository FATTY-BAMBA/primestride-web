import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import TunnelViewer from "@/components/TunnelViewer";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "隧道檢測與歷年比對 · 首越人工智慧" : "Tunnel inspection · PrimeStride AI";
  const description = zh
    ? "比對歷次隧道襯砌影像，追蹤滲水與破損範圍，查看 AI 輔助裂縫標註範例。"
    : "Compare lining photos across tunnel inspections, follow changes in seepage and surface loss, and explore AI-assisted crack tracing.";
  const path = "/services/tunnel-inspection";
  const images = ["/construction/tunnel.webp"];
  return {
    title, description,
    alternates: { canonical: `/${locale}${path}`, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: `/${locale}${path}`, images, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function TunnelService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <TunnelViewer locale={locale} />
    </main>
  );
}

