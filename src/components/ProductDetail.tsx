import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import type { Locale } from "@/i18n";
import { catalog, type ProductSlug } from "@/content/catalog";
import { productStories } from "@/content/product-stories";
import ProductHero from "@/components/ProductHero";
import ProductExperience from "@/components/ProductExperience";
import StrideIcon from "@/components/StrideIcon";

type Props = {
  slug: ProductSlug;
  locale: Locale;
  content: {
    ov1: string;
    ov2: string;
    chips: string[];
    flowTitle: string;
    flowBody: string;
    demoTitle: string;
    featTitle: string;
    feats: { t: string; d: string }[];
    whoBody: string;
  };
  media?: ReactNode;
  children: ReactNode;
};

export function productMetadata(slug: ProductSlug, locale: Locale): Metadata {
  const product = catalog(locale).find(item => item.slug === slug)!;
  const title = product.name + " · " + product.area + " · PrimeStride AI";
  const description = productStories[slug][locale].summary;
  const images = [product.image];
  return {
    title, description,
    alternates: {
      canonical: product.href,
      languages: { en: "/en/products/" + slug, "zh-Hant": "/zh/products/" + slug },
    },
    openGraph: { title, description, images, url: product.href, locale: locale === "zh" ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function ProductDetail({ locale, slug, content, children, media }: Props) {
  const zh = locale === "zh";
  const products = catalog(locale);
  const product = products.find(item => item.slug === slug)!;
  const { context, steps, questions } = productStories[slug][locale];
  return (
    <main className="product-page" lang={zh ? "zh-Hant" : "en"}>
      <ProductHero locale={locale} product={product} media={media} />
      <section className="pd-section pd-demo" id="demo">
        <div className="wrap">
          <span className="pd-label">{zh ? "互動體驗" : "Interactive walkthrough"}</span>
          <h2>{context}</h2>
          <ProductExperience locale={locale} slug={slug} steps={steps} name={product.name} />
        </div>
      </section>
      <section className="wrap pd-section pd-split" id="overview">
        <div>
          <span className="pd-label">{zh ? "產品總覽" : "Overview"}</span>
          <h2>{product.name}</h2>
        </div>
        <div>
          <p>{content.ov1}</p>
          <p>{content.ov2}</p>
          <ul className="pd-chips">{content.chips.map(chip => <li key={chip}>{chip}</li>)}</ul>
        </div>
      </section>
      <section className="wrap pd-section pd-rule" id="workflow">
        <div className="pd-split">
          <div>
            <span className="pd-label">{zh ? "運作方式" : "How it works"}</span>
            <h2>{content.flowTitle}</h2>
          </div>
          <p>{content.flowBody}</p>
        </div>
        <details className="pd-disclosure pd-screens">
          <summary>{content.demoTitle}<StrideIcon name="chevron" /></summary>
          <p>{zh ? "畫面與數據皆為示意。" : "Illustrative product views with sample data."}</p>
          <div className="zg-demo-grid">{children}</div>
        </details>
      </section>
      <section className="pd-section pd-features" id="features">
        <div className="wrap">
          <span className="pd-label">{zh ? "核心功能" : "Capabilities"}</span>
          <h2>{content.featTitle}</h2>
          <ul className="pd-feat-list">
            {content.feats.map((feature, i) => (
              <li key={feature.t}>
                <span aria-hidden="true">0{i + 1}</span>
                <h3>{feature.t}</h3>
                <p>{feature.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="wrap pd-section pd-split" id="faq">
        <div>
          <span className="pd-label">{product.name}</span>
          <h2>{zh ? "常見問題" : "Common questions"}</h2>
        </div>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question} className="pd-disclosure">
              <summary>{question}<StrideIcon name="chevron" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="pd-section pd-fit" id="fit">
        <div className="wrap pd-split">
          <h2>{zh ? "誰適合使用" + product.name + "？" : "Who is " + product.name + " for?"}</h2>
          <div>
            <p>{content.whoBody}</p>
            <Link href={`/${locale}/contact?p=${slug}`} className="btn btn-light">
              {zh ? "預約產品展示" : "Book a product demo"}<StrideIcon name="diagonal" />
            </Link>
          </div>
        </div>
      </section>
      <section className="wrap pd-section">
        <h2>{zh ? "延伸探索" : "Explore more"}</h2>
        <div className="pd-related">
          {productStories[slug].related.map(key => {
            const item = key === "stridebrain" ? {
              name: "StrideBrain", story: zh ? "追蹤一張印刷訂單" : "Follow a print order",
              href: `/${locale}/stridebrain`, image: "/images/work/factory.webp", position: "center",
            } : products.find(candidate => candidate.slug === key)!;
            return (
              <Link href={item.href} key={key}>
                <Image src={item.image} alt="" width={160} height={110} style={{ objectPosition: item.position }} />
                <div><h3>{item.name}</h3><p>{item.story}</p></div>
                <StrideIcon name="next" />
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
