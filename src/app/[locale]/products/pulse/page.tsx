import ProductDetail, { productMetadata } from "@/components/ProductDetail";
import "../product-detail.css";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return productMetadata("pulse", params.locale);
}

const content = {
  en: {
    ov1: "A campaign can spend hours above its cost target before the next dashboard check. Set a limit in LINE and Pulse can pause a connected campaign when the cost per click exceeds that limit.",
    ov2: "A Monday report brings spend and clicks together with conversions and leads. Your team can see which campaigns need new creative and which deserve another test.",
    chips: ["LINE commands", "Meta and Google Ads", "Cost limits", "Monday reports"],
    flowTitle: "Connect a spending rule to the weekly review.",
    flowBody: "Compare this week’s ad performance with the limits you set. Read the results alongside Google Analytics, CRM and email metrics to decide whether the campaign brought in customers at a reasonable cost.",
    demoTitle: "View a LINE command and the Monday report",
    chatTitle: "Pulse 脈動",
    chatSub: "online · watching 4 campaigns",
    cust1: "Pause anything with CPC over NT$8 yesterday.",
    ai1: "Done — paused 2 ad sets: Summer-B and Remarketing-3. Estimated NT$1,400 saved today.",
    ai1meta: "executed in 3.2s",
    ai2: "⚠ Creative fatigue: ad A-17 frequency hit 4.8 and ROAS has slid for 3 days. I've started 3 variant tests automatically.",
    cust2: "Got it. And the report on Monday?",
    ai3: "Already scheduled — lands 08:00 sharp.",
    chatCaption: "Your side · marketing control, from a LINE chat",
    repTitle: "Monday report",
    repSub: "AUTO-SENT · 08:00",
    gapHead: "LAST WEEK ACROSS EVERY CHANNEL",
    rows: [
      { k: "Meta Ads", v: "ROAS 3.2", d: "spend NT$48,200" },
      { k: "Google Ads", v: "CPC NT$6.4", d: "2,180 clicks" },
      { k: "GA", v: "412 conversions", d: "+18% WoW" },
      { k: "Email / CRM", v: "31% open rate", d: "96 new leads" },
    ],
    repNote: "Top insight: Remarketing-3 fatigued — budget shifted to Summer-A (+22% ROAS after change).",
    repCaption: "Your inbox · one report instead of five dashboards",
    featTitle: "Keep track of spend and results.",
    feats: [
      { t: "LINE commands", d: "Manage connected Meta and Google Ads campaigns from a LINE chat." },
      { t: "Automatic pauses", d: "Pause a campaign when the cost per click exceeds a threshold you set." },
      { t: "Creative fatigue alerts", d: "Look for rising frequency and falling returns, then test a variation." },
      { t: "Competitor intelligence", d: "A weekly read on competitor spend trends and messaging shifts." },
      { t: "Traditional Chinese copy", d: "Draft ads using the language and expressions your customers use in Taiwan." },
      { t: "One Monday report", d: "GA, Meta, Google, CRM, and email in one report, auto-sent Monday 8am." },
    ],
    whoBody: "Taiwan marketing managers and business owners running Meta and Google campaigns who currently check dashboards manually and miss overnight anomalies.",
  },
  zh: {
    ov1: "從上一次到下一次打開廣告後台之間，超標的廣告可能已經投放了好幾個小時。透過 LINE 設定每次點擊成本上限，Pulse 就能在超標時暫停已串接的廣告。",
    ov2: "週一報告整合廣告花費、點擊、轉換與潛在客戶。團隊能從中判斷哪些活動需要換素材，哪些值得繼續測試。",
    chips: ["LINE 指令", "Meta 與 Google Ads", "成本上限", "週一報告"],
    flowTitle: "用週報檢視廣告規則。",
    flowBody: "把本週廣告成效與設定的上限對照，再結合 Google Analytics、CRM 與電子郵件數據，判斷取得客戶的成本是否合理。",
    demoTitle: "查看 LINE 指令與週一報告",
    chatTitle: "Pulse 脈動",
    chatSub: "online · 監看 4 個廣告活動",
    cust1: "幫我暫停昨天 CPC 超過 8 元的廣告。",
    ai1: "完成——已暫停 2 個廣告組合：夏季促銷-B、再行銷-3。今日預估省下 NT$1,400。",
    ai1meta: "3.2 秒執行",
    ai2: "⚠ 素材疲乏：廣告 A-17 頻率達 4.8，ROAS 連續 3 天下滑。已自動啟動 3 個變體測試。",
    cust2: "收到。週一的報告記得給我。",
    ai3: "已排程——08:00 準時寄出。",
    chatCaption: "你的 LINE · 用聊天操控行銷",
    repTitle: "週一整合報告",
    repSub: "自動寄送 · 08:00",
    gapHead: "上週全通路一覽",
    rows: [
      { k: "Meta Ads", v: "ROAS 3.2", d: "花費 NT$48,200" },
      { k: "Google Ads", v: "CPC NT$6.4", d: "2,180 次點擊" },
      { k: "GA", v: "412 次轉換", d: "週增 +18%" },
      { k: "Email / CRM", v: "開信率 31%", d: "96 筆新名單" },
    ],
    repNote: "本週重點：再行銷-3 素材疲乏——預算已移至夏季促銷-A（調整後 ROAS +22%）。",
    repCaption: "你的收件匣 · 一份報告取代五個儀表板",
    featTitle: "掌握廣告花費和實際成效。",
    feats: [
      { t: "LINE 指令", d: "透過 LINE 管理已串接的 Meta 與 Google Ads 廣告。" },
      { t: "自動暫停", d: "每次點擊成本超過設定門檻，就能暫停投放。" },
      { t: "素材疲乏提醒", d: "曝光頻率增加且報酬下滑時，提醒團隊測試其他素材。" },
      { t: "競品情報", d: "每週掌握競品的投放趨勢與訊息變化。" },
      { t: "繁體中文文案", d: "使用台灣顧客熟悉的詞彙和語氣撰寫廣告。" },
      { t: "週一整合報告", d: "GA、Meta、Google、CRM 與 Email 整合，週一 8 點自動寄送。" },
    ],
    whoBody: "手動查看儀表板、常錯過深夜異常，經營 Meta 與 Google 廣告的台灣行銷主管與企業主。",
  },
};

export default function PulsePage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = content[locale];

  return (
    <ProductDetail slug="pulse" locale={locale} content={t}>
      <div>
        <div className="line-phone">
          <div className="line-head">
            <span className="line-avatar">脈</span>
            <span className="line-name">{t.chatTitle}<span className="line-status">{t.chatSub}</span></span>
          </div>
          <div className="line-body">
            <div className="msg in">{t.cust1}</div>
            <div className="msg out">{t.ai1}<span className="meta">{t.ai1meta}</span></div>
            <div className="msg out">{t.ai2}</div>
            <div className="msg in">{t.cust2}</div>
            <div className="msg out">{t.ai3}</div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.chatCaption}</p>
      </div>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.repTitle}</span>
            <span className="edu-panel-sub">{t.repSub}</span>
          </div>
          <div className="edu-dash">
            <div className="edu-gaphead">{t.gapHead}</div>
            {t.rows.map((r, i) => (
              <div className="pl-row" key={i}>
                <span className="pl-k">{r.k}</span>
                <b className="pl-v">{r.v}</b>
                <span className="pl-d">{r.d}</span>
              </div>
            ))}
            <div className="edu-gapnote">{t.repNote}</div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.repCaption}</p>
      </div>
    </ProductDetail>
  );
}
