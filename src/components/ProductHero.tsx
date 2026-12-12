import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n";
import type { catalog } from "@/content/catalog";
import { productStories } from "@/content/product-stories";
import StrideIcon from "@/components/StrideIcon";

type Props = {
  locale: Locale;
  product: ReturnType<typeof catalog>[number];
  media?: ReactNode;
};

export default function ProductHero({ locale, product, media }: Props) {
  const { slug, name, image, position } = product;
  const story = productStories[slug][locale];
  const zh = locale === "zh";
  return (
    <div className="wrap">
      <nav className="pd-nav" aria-label={zh ? "產品頁導覽" : "On this page"}>
        <Link href={`/${locale}/products`}><StrideIcon name="previous" />{zh ? "全部產品" : "All products"}</Link>
        <a href="#demo">{zh ? "互動體驗" : "Walkthrough"}</a>
        <a href="#overview">{zh ? "總覽" : "Overview"}</a>
        <a href="#workflow">{zh ? "運作方式" : "How it works"}</a>
        <a href="#features">{zh ? "核心功能" : "Capabilities"}</a>
        <a href="#faq">{zh ? "常見問題" : "FAQ"}</a>
      </nav>
      <section className="pd-hero" aria-labelledby="product-title">
        <div>
          <h1 id="product-title">
            <span className="pd-label"><StrideIcon name={slug} />{name}</span>
            {story.headline}
          </h1>
          <p>{story.summary}</p>
          <div className="hero-cta">
            <a href="#demo" className="btn btn-primary">{zh ? "試試互動範例" : "Try the example"}<StrideIcon name="down" /></a>
            <Link href={`/${locale}/contact?p=${slug}`} className="pd-link">{zh ? "預約展示" : "Book a demo"}<StrideIcon name="diagonal" /></Link>
          </div>
        </div>
        <div className="pd-photo">
          <Image src={image} alt="" fill sizes="(max-width: 800px) 95vw, (max-width: 1440px) 47vw, 620px"
            style={{ objectPosition: position, objectFit: "cover" }} priority />
          {media && <div className="pd-media">{media}</div>}
        </div>
      </section>
    </div>
  );
}
