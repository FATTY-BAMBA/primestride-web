import type { Locale } from "@/i18n";

export interface Pillar {
  char: string;
  finance?: boolean;
  en: { name: string; domain: string; desc: string; who: string };
  zh: { name: string; domain: string; desc: string; who: string };
}

export const pillars: Pillar[] = [
  {
    char: "人",
    en: { name: "People", domain: "HR & Compliance", desc: "Check leave balances, route requests and review overtime records.", who: "Atlas EIP · live" },
    zh: { name: "人事", domain: "HR & Compliance", desc: "查詢假別與餘額、送出申請，並核對加班紀錄。", who: "Atlas EIP · 已上線" },
  },
  {
    char: "發",
    en: { name: "Talent", domain: "Training & Talent", desc: "Practice interview answers or revisit a difficult moment in a lesson.", who: "LyraAI · EduSense AI · live" },
    zh: { name: "人才培育", domain: "Training & Talent", desc: "練習面試回答，或回到課堂中最難懂的段落。", who: "LyraAI · EduSense AI · 已上線" },
  },
  {
    char: "銷",
    en: { name: "Sales & Service", domain: "Sales & Service", desc: "Answer customer questions and monitor campaign spending.", who: "Customer AI · Pulse · live" },
    zh: { name: "銷售與服務", domain: "Sales & Service", desc: "回答顧客提問，追蹤廣告支出。", who: "AI 客服 · Pulse · 已上線" },
  },
  {
    char: "知",
    en: { name: "Knowledge", domain: "Shared knowledge", desc: "Find a policy or procedure and open the document behind an answer.", who: "AI Knowledge Assistant · live" },
    zh: { name: "知識管理", domain: "Shared knowledge", desc: "查詢公司規章與作業流程，從答案回到原始文件。", who: "AI 知識助理 · 已上線" },
  },
  {
    char: "財",
    finance: true,
    en: { name: "Finance", domain: "Emerging · 2027", desc: "Explore how staffing and overtime costs could inform budget planning.", who: "In development" },
    zh: { name: "財務", domain: "Emerging · 2027", desc: "探索如何運用人力與加班支出，協助編列預算。", who: "開發中" },
  },
];

export function pillarCopy(p: Pillar, locale: Locale) {
  return locale === "zh" ? p.zh : p.en;
}
