import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import StructuralDrawing from "@/components/StructuralDrawing";
import p from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "結構圖說分析與鋼筋數量計算 · 首越人工智慧" : "Structural drawing analysis & rebar takeoff · PrimeStride AI";
  const description = zh
    ? "從結構平面圖查到梁配筋詳圖。旋轉 3D 配筋模型、比對梁淨跨，並下載試算表及待確認事項。"
    : "Inspect a 3D beam, trace each bar group to a preliminary takeoff and see which dimensions need an engineer’s review.";
  const path = "/services/structural-drawing-analysis";
  return {
    title, description, robots:{index:false,follow:false},
    alternates: { canonical: `/${locale}${path}`, languages: { en: "/en" + path, "zh-Hant": "/zh" + path } },
    openGraph: { title, description, url: `/${locale}${path}`, locale: zh ? "zh_TW" : "en_US" },
  };
}
export default function StructuralService({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return <main className={p.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}><StructuralDrawing locale={locale}/></main>;
}
