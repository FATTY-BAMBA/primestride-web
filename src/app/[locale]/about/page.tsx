import { brand } from "@/content/brand";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { aboutCopy } from "./content";
import ProjectExplorer from "./ProjectExplorer";
import styles from "./about.module.css";

type Props = { params: { locale: string } };

const sources = {
  research: "https://www.researchgate.net/profile/Abdoulie-Fatty",
  linkedin: "https://www.linkedin.com/in/fatty-bamba/",
  launch: "https://www.linkedin.com/posts/fatty-bamba_primestrideai-ai-automation-activity-7207328011686223872-EpSV",
  register: "https://findbiz.nat.gov.tw/fts/company/60548106",
};

const skyline = "/images/company/taipei.webp";

export function generateMetadata({ params: { locale } }: Props): Metadata {
  if (!isLocale(locale)) notFound();

  const { description } = aboutCopy[locale];
  const title = locale === "zh" ? "關於首越人工智慧 · PrimeStride AI" : "About PrimeStride AI · 首越人工智慧";
  const url = `/${locale}/about`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { en: "/en/about", "zh-Hant": "/zh/about", "x-default": "/en/about" },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: "PrimeStride AI",
      locale: locale === "zh" ? "zh_TW" : "en_US",
      images: [skyline],
    },
    twitter: { card: "summary_large_image", title, description, images: [skyline] },
  };
}

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}

export default function AboutPage({ params: { locale } }: Props) {
  if (!isLocale(locale)) notFound();

  const copy = aboutCopy[locale];
  return (
    <main className={styles.about} lang={locale === "zh" ? "zh-Hant" : "en"}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.view}>
          <Image src={skyline} width={2061} height={763} priority sizes="100vw" alt="" />
        </div>
        <div className={`${styles.wrap} ${styles.start}`}>
          <div className={styles.brandline}>{copy.about}</div>
          <h1 id="about-title">
            {copy.hero[0]} <br />
            <em>{copy.hero[1]}</em>
          </h1>
          <p>{copy.lead}</p>
          <p>{locale==="zh"?"工程服務":"Engineering services"} · {brand[locale].positioning}</p>
          <div className={styles.heroLinks}>
            <a className={styles.button} href="#our-story">{copy.storyLink} <span aria-hidden="true">↓</span></a>
            <a className={styles.quiet} href="#our-work">{copy.workLink} <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>

      <section className={`${styles.origin} ${styles.wrap}`} id="our-story" aria-labelledby="story-title">
        <div className={styles.originGrid}>
          <div className={styles.photo}>
            <Image
              src="/images/company/research.webp"
              width={1536}
              height={1024}
              sizes="(max-width: 760px) 90vw, (max-width: 1720px) 43vw, 728px"
              alt={copy.photoAlt}
            />
          </div>
          <div className={styles.copy}>
            <p className={styles.label}>{copy.story}</p>
            <h2 id="story-title">{copy.title}</h2>
            <p>{copy.research}</p>
            <p>{copy.invoice}</p>
            <SourceLink href={sources.launch}>{copy.launch}</SourceLink>
          </div>
        </div>
        <div className={styles.founder}>
          <Image src="/images/company/abdoulie-fatty.jpg" width={474} height={600} sizes="110px" alt="Abdoulie Fatty" />
          <div className={styles.person}>
            <h3>Abdoulie Fatty, PhD</h3>
            <p>{copy.role}</p>
          </div>
          <p className={styles.university}>{copy.degree}</p>
          <div className={styles.bioLinks}>
            <SourceLink href={sources.research}>{copy.publications}</SourceLink>
            <SourceLink href={sources.linkedin}>LinkedIn</SourceLink>
          </div>
        </div>
      </section>

      <section className={styles.work} id="our-work" aria-labelledby="work-title">
        <div className={styles.wrap}>
          <p className={styles.label}>{copy.selectedWork}</p>
          <h2 id="work-title">{copy.workTitle}</h2>
          <ProjectExplorer
            locale={locale}
            projects={copy.projects}
            label={copy.projectPicker}
            sampleLabel={copy.sampleData}
          />
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.process}`} id="our-approach" aria-labelledby="approach-title">
        <div>
          <p className={styles.label}>{copy.approach}</p>
          <h2 id="approach-title">{copy.approachTitle}</h2>
          <p className={styles.scope}>{copy.scope}</p>
        </div>
        <ol>
          {copy.steps.map(({ title, body }, index) => (
            <li key={title}>
              <span aria-hidden="true">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.close} id="about-contact" aria-labelledby="contact-title">
        <div className={styles.wrap}>
          <div>
            <h2 id="contact-title">{copy.closing}</h2>
            <p>{copy.closingNote}</p>
            <div className={styles.reach}>
              <Link className={styles.button} href={`/${locale}/contact`}>
                {copy.demo} <span aria-hidden="true">↗</span>
              </Link>
              <Link className={styles.quiet} href={`/${locale}/products`}>
                {copy.allProducts} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className={styles.record}>
            <b>PrimeStride AI <span lang="zh-Hant">首越人工智慧</span></b>
            <p>{copy.date}</p>
            <a className={styles.mail} href="mailto:hello@primestrideai.com">hello@primestrideai.com</a>
            <p lang="zh-Hant">首越人工智能有限公司</p>
            <SourceLink href={sources.register}>{copy.registration}</SourceLink>
          </div>
        </div>
      </section>
    </main>
  );
}
