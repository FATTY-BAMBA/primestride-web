import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n";
import { catalog } from "@/content/catalog";
import { pillars, pillarCopy } from "@/content/pillars";
import ConstructionSpotlight from "@/components/ConstructionSpotlight";
import Solutions from "@/components/Solutions";
import WorkGallery from "@/components/WorkGallery";
import ConnectionExplorer from "@/components/ConnectionExplorer";
import StrideIcon from "@/components/StrideIcon";
import s from "@/components/Portfolio.module.css";

type Props = { params: { locale: string } };

export function generateMetadata({ params: { locale } }: Props) {
  const zh = locale === "zh";
  const title = zh ? "首越人工智慧 · PrimeStride AI" : "PrimeStride AI · 首越人工智慧";
  const description = zh
    ? "首越人工智慧在台北為企業與學校開發 AI 產品與客製軟體。探索人資、面試、教育、客服、行銷與營運的互動範例。"
    : "Explore AI products and custom software for businesses and schools, built in Taipei. Try a hiring, education, customer service or operations example.";
  const images = ["/images/work/prisms.webp"];
  return {
    title, description,
    alternates: { canonical: `/${locale}`, languages: { en: "/en", "zh-Hant": "/zh" } },
    openGraph: { title, description, images, url: `/${locale}`, locale: zh ? "zh_TW" : "en_US" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function Home({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();
  const zh = locale === "zh";
  const { connections } = getDictionary(locale);
  const process = zh ? [
    ["帶入現有資料", "從團隊每天會用到的資料開始，例如員工手冊、產品報價表或一份課堂講義。"],
    ["找到回答的依據", "員工可以核對原始條文，學生可以回到老師講解的那一刻，確認答案的來由。"],
    ["讓負責的人做決定", "主管簽核假單、老師確認考題、業務核對報價。每一步都保留人的判斷。"],
  ] : [
    ["Start with familiar material", "Choose something your team already uses, like an employee handbook, a price list or a lesson."],
    ["Check the source", "Employees can open the policy behind an answer. Students can jump back to the moment a teacher explained it."],
    ["Keep a person in charge", "A manager approves a request, a teacher reviews the next quiz, or a sales rep checks a quote before it goes out."],
  ];

  return (
    <main className={s.portfolio} lang={zh ? "zh-Hant" : "en"}>
      <section className={s.hero}>
        <div className={s.width}>
          <div className={s.intro}>
            <h1>{zh ? <>讓 AI 走進<br />每一天的工作<span>。</span></> :
              <>AI for the work<br />you do every day<span>.</span></>}</h1>
            <p>{zh ? "從人資、客服、教學、行銷到營建工程，讓 AI 協助團隊處理每天的工作。" :
              "Use AI to support hiring, customer service, teaching, marketing and construction."}</p>
            <div className={s.ctas}>
              <a className={s.primary} href="#products">{zh ? "探索產品" : "Explore products"} <StrideIcon name="next" /></a>
              <a className={s.text} href="#solutions">{zh ? "看看實際應用" : "See it in action"} <StrideIcon name="down" /></a>
            </div>
          </div>
          <div className={s.glass}>
            <Image src="/images/work/prisms.webp" alt="" fill priority unoptimized />
          </div>
        </div>
      </section>

      <section id="products" className={s.products}>
        <div className={s.bar}>
          <h2>{zh ? "我們的產品" : "Our products"}</h2>
          <Link href={`/${locale}/products`}>{zh ? "查看全部" : "View all"} <StrideIcon name="diagonal" /></Link>
        </div>
        <div className={s.directory}>
          {catalog(locale).map(item => (
            <Link key={item.slug} href={item.href}>
              <StrideIcon name={item.slug} />
              <strong>{item.name}</strong>
              <span>{item.area}</span>
            </Link>
          ))}
        </div>
      </section>

      <Solutions locale={locale} />
      <WorkGallery locale={locale} />
      <ConstructionSpotlight locale={locale} />

      <section className={s.platform} aria-label={zh ? "平台介紹" : "Platform"}>
        <details>
          <summary id="platform">{zh ? "AI 如何運用你們的資料？" : "How does AI use your material?"}<StrideIcon name="chevron" /></summary>
          <div className={s.steps}>
            {process.map(([title, description], index) => (
              <div key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p></div>
            ))}
          </div>
        </details>
        <details>
          <summary id="pillars">{zh ? "五大應用領域" : "Five areas of work"}<StrideIcon name="chevron" /></summary>
          <div className={s.domains}>
            {pillars.map(pillar => {
              const c = pillarCopy(pillar, locale);
              return <div key={pillar.char}><span>{pillar.char}</span><h3>{c.name}</h3><p>{c.desc}</p><strong>{c.who}</strong></div>;
            })}
          </div>
        </details>
        <details>
          <summary id="connections">{zh ? "產品之間如何串聯？" : "How do the products connect?"}<StrideIcon name="chevron" /></summary>
          <ConnectionExplorer locale={locale} live={connections.live} planned={connections.plan} />
        </details>
      </section>

      <section id="contact" className={s.contact}>
        <div className={s.width}>
          <h2>{zh ? "想用自己的案例試試看？" : "Want to try your own example?"}</h2>
          <p>{zh ? "帶一份範例文件或教材，我們一起走過團隊每天的工作流程。" :
            "Bring a sample document or lesson. We’ll walk through it with you."}</p>
          <Link className={s.primary} href={`/${locale}/contact`}>{zh ? "預約示範" : "Book a demo"} <StrideIcon name="diagonal" /></Link>
        </div>
      </section>
    </main>
  );
}
