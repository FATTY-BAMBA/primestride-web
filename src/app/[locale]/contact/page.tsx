import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, locales, type Locale } from "@/i18n";
import ContactForm from "@/components/ContactForm";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params: { locale } }: { params: { locale: string } }): Metadata {
  return { title: locale === "zh" ? "預約示範 · 首越人工智慧" : "Book a demo · PrimeStride AI" };
}

/* ── SETUP ──────────────────────────────────────────────────────────────
   1. Create a free form at https://formspree.io (submissions go to your
      inbox) and paste its endpoint below.
   2. Paste your LINE add-friend link (LINE Official Account → "Add friend"
      URL, e.g. https://line.me/R/ti/p/@yourid). If you don't have one yet,
      delete the LINE <a> line further down.
   ──────────────────────────────────────────────────────────────────────── */
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xykrerqj";
const LINE_URL = "https://line.me/R/ti/p/@primestride";

const content = {
  en: {
    eyebrow: "Contact",
    title: "Book a demo",
    lead: "Tell us about a task you’d like to try. We’ll use the call to walk through an example for your team or school.",
    expect: [
      "A free 15-minute walkthrough with our team",
      "A government subsidy check for interested companies",
      "We reply within one business day to set a time",
      "Straight answers from the team that builds the product",
    ],
    altLabel: "Prefer to reach us directly?",
    lineLabel: "Message us on LINE",
    formTitle: "Tell us about your team",
    labels: {
      name: "Your name",
      email: "Work email",
      company: "Company or school",
      interest: "Which product or service interests you?",
      message: "What do you need help with?",
      submit: "Request a demo",
      sending: "Sending…",
      successTitle: "Thanks — message received.",
      successBody: "We'll reply within one business day to set up your free 15-minute demo.",
      errorMsg: "Something went wrong. Please email hello@primestrideai.com and we'll sort it out.",
    },
    interestOptions: [
      { value: "", label: "I'm not sure yet" },
      { value: "AI 營運大腦", label: "StrideBrain — Operations" },
      { value: "Construction data services", label: "Construction data services" },
      { value: "Spatial Lab", label: "Spatial Lab — 3D proposals" },
      { value: "Atlas EIP", label: "Atlas EIP — HR" },
      { value: "LyraAI", label: "LyraAI — Interviews" },
      { value: "EduSense AI", label: "EduSense AI — Education" },
      { value: "AI Customer Assistant", label: "AI Customer Assistant" },
      { value: "Pulse", label: "Pulse — Marketing" },
      { value: "AI Knowledge Assistant", label: "AI Knowledge Assistant" },
    ],
  },
  zh: {
    eyebrow: "聯絡我們",
    title: "預約 15 分鐘產品示範",
    lead: "告訴我們你想試試哪一項工作。我們會依照企業或學校的需求，帶你走過一個實際的例子。",
    expect: [
      "15 分鐘免費線上示範",
      "有需要的企業也可洽詢政府補助健檢",
      "我們會在一個工作天內回覆並安排時間",
      "由實際打造產品的團隊，給你直接的答案",
    ],
    altLabel: "想直接聯絡我們？",
    lineLabel: "用 LINE 聯絡我們",
    formTitle: "告訴我們你的團隊狀況",
    labels: {
      name: "您的姓名",
      email: "公司信箱",
      company: "公司或學校名稱",
      interest: "您對哪項產品或服務有興趣？",
      message: "您需要什麼協助？",
      submit: "預約示範",
      sending: "傳送中…",
      successTitle: "已收到，謝謝您。",
      successBody: "我們會在一個工作天內回覆，為您安排 15 分鐘免費示範。",
      errorMsg: "發生錯誤，請寄信至 hello@primestrideai.com，我們會協助處理。",
    },
    interestOptions: [
      { value: "", label: "還不確定" },
      { value: "AI 營運大腦", label: "AI 營運大腦 — 企業營運" },
      { value: "Construction data services", label: "工程影像與圖資服務" },
      { value: "Spatial Lab", label: "Spatial Lab — 3D 設計提案" },
      { value: "Atlas EIP", label: "Atlas EIP — 人資" },
      { value: "LyraAI", label: "LyraAI — 面試教練" },
      { value: "EduSense AI", label: "EduSense AI — 教育" },
      { value: "AI Customer Assistant", label: "AI 智慧客服助理" },
      { value: "Pulse", label: "Pulse — 行銷" },
      { value: "AI Knowledge Assistant", label: "AI 知識助理" },
    ],
  },
};

export default function ContactPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;
  const t = content[locale];

  return (
    <main className="contact-page" lang={locale === "zh" ? "zh-Hant" : "en"}>
      <section className="block">
        <div className="wrap contact-grid">
          <div className="contact-info">
            <span className="eyebrow">{t.eyebrow}</span>
            <h1>{t.title}</h1>
            <p className="lead">{t.lead}</p>
            <ul className="expect">
              {t.expect.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
            <div className="alt-contact">
              <span className="alt-label">{t.altLabel}</span>
              <a href="mailto:hello@primestrideai.com" className="alt-btn">✉&nbsp; hello@primestrideai.com</a>
              <a href={LINE_URL} className="alt-btn line" target="_blank" rel="noreferrer">{t.lineLabel}</a>
            </div>
          </div>
          <div className="contact-card">
            <h2>{t.formTitle}</h2>
            <Suspense fallback={null}>
              <ContactForm endpoint={FORMSPREE_ENDPOINT} labels={t.labels} interestOptions={t.interestOptions} />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
