import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import WorkGallery from "@/components/WorkGallery";
import styles from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  return {
    title: locale === "zh" ? "全部產品 · 首越人工智慧" : "Products · PrimeStride AI",
    alternates: {
      canonical: `/${locale}/products`,
      languages: { en: "/en/products", "zh-Hant": "/zh/products" },
    },
  };
}

export default function ProductsIndex({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  return (
    <main className={styles.portfolio} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <WorkGallery locale={locale} directory />
    </main>
  );
}
