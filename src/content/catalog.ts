import type { Locale } from "@/i18n";

// Shared by the main menu, product directory and application gallery.
const entries = [
  {
    slug: "atlas-eip", image: "atlas", position: "72% 38%",
    en: ["Atlas EIP", "HR management", "From leave request to approval"],
    zh: ["Atlas EIP", "人資管理", "從請假到簽核"],
  },
  {
    slug: "lyra-ai", image: "lyra", position: "50% 33%",
    en: ["LyraAI", "Interview coaching", "Practice your next interview"],
    zh: ["LyraAI", "面試教練", "練習下一場面試"],
  },
  {
    slug: "edusense-ai", image: "school", position: "86% 45%",
    en: ["EduSense AI", "Education", "Hear the question no one asked"],
    zh: ["EduSense AI", "教育培訓", "看見學生沒問出口的問題"],
  },
  {
    slug: "ai-customer-assistant", image: "service", position: "56% 44%",
    en: ["AI Customer Assistant", "Customer service", "Hand off a tricky return"],
    zh: ["AI 智慧客服", "客戶服務", "退貨問題，交給專人接手"],
  },
  {
    slug: "pulse", image: "pulse", position: "50% 43%",
    en: ["Pulse", "Marketing", "Pause an ad when costs jump"],
    zh: ["Pulse", "行銷管理", "廣告成本超標，及時暫停"],
  },
  {
    slug: "ai-knowledge-assistant", image: "knowledge", position: "53% 42%",
    en: ["AI Knowledge Assistant", "Company knowledge", "Check a travel policy at the source"],
    zh: ["AI 知識助理", "企業知識", "核對差旅規定，找到原文"],
  },
] as const;

export type ProductSlug = (typeof entries)[number]["slug"];

export function catalog(locale: Locale) {
  return entries.map(entry => {
    const [name, area, story] = entry[locale];
    return {
      slug: entry.slug, name, area, story,
      image: `/images/work/${entry.image}.webp`, position: entry.position,
      href: `/${locale}/products/${entry.slug}`,
    };
  });
}
