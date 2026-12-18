import ProductDetail, { productMetadata } from "@/components/ProductDetail";
import "../product-detail.css";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return productMetadata("ai-customer-assistant", params.locale);
}

const content = {
  en: {
    ov1: "A delivery question can become a return request halfway through a conversation. The assistant uses your shipping rules, return policy and previous messages to keep track of what has happened.",
    ov2: "When the answer is uncertain, an agent receives the conversation. A weekly report shows which missing policies or instructions would help with future questions.",
    chips: ["Multilingual support", "Agent handoff", "20-turn memory", "Spreadsheet updates"],
    flowTitle: "Keep the order details with the conversation.",
    flowBody: "Your team maintains the answers in a spreadsheet. The assistant checks the relevant policy for each follow-up. When an agent takes over, they can see what the customer asked, what the assistant said and which details still need a decision.",
    demoTitle: "View a shipping conversation and a weekly report",
    chatTitle: "Customer support",
    chatSub: "online · 24/7",
    cust1: "Has my order shipped yet? #A-102",
    ai1: "Hi! #A-102 shipped this afternoon via T-Cat, tracking no. 8321-4602, arriving tomorrow.",
    ai1cite: "Source: Shipping SOP",
    ai1meta: "0.4s",
    cust2: "Can I switch to convenience-store pickup?",
    ai2: "Yes — within 24 hours of shipping you can switch to store pickup. Want me to change it for you?",
    cust3: "Actually, I want a refund — the last item arrived damaged",
    ai3: "I'm sorry about that. Damage refunds need a person to verify, so I've handed this conversation — with full history — to our team. They'll reply within about 3 minutes.",
    ai3meta: "Human handoff · confidence 0.62",
    chatCaption: "What your customers see · instant answers, honest handoffs",
    gapTitle: "Weekly gap report",
    gapSub: "WEEK 29",
    stats: [
      { n: "312", label: "Conversations" },
      { n: "71%", label: "Auto-resolved" },
      { n: "0.4s", label: "Avg first response" },
      { n: "41%", label: "After-hours" },
    ],
    gapHead: "TOP UNANSWERED — AND WHAT TO ADD",
    gaps: [
      { q: "“How do I get an invoice for a return?”", n: "×14", fix: "→ Add: invoicing & credit-note SOP" },
      { q: "“Bulk-order discounts?”", n: "×9", fix: "→ Add: volume pricing table" },
      { q: "“Do you ship to outlying islands?”", n: "×6", fix: "→ Add: island shipping rules" },
    ],
    gapCaption: "What you see · the AI tells you what content to add next",
    featTitle: "Give agents context for the next reply.",
    feats: [
      { t: "Multilingual conversations", d: "Serve customers in multiple languages, including Traditional Chinese. Language coverage is configured for your audience." },
      { t: "Policy citations", d: "Link replies to the relevant shipping or returns policy for customers to check." },
      { t: "Excel-managed knowledge", d: "Your team updates content in a spreadsheet. No IT, no developer queue." },
      { t: "Agent escalation", d: "The assistant can route a question to a person when confidence falls below a set threshold." },
      { t: "20-turn memory", d: "Follow-up questions get coherent, connected answers across the whole chat." },
      { t: "Weekly gap report", d: "Flags what the AI couldn't answer well and tells you what content to add." },
    ],
    whoBody: "Retail, service, hospitality, and professional-services teams handling repeated customer enquiries across languages.",
  },
  zh: {
    ov1: "顧客一開始問配送方式，聊到一半可能改問退貨。助理依據配送規定、退貨辦法和先前的對話，掌握每筆訂單的來龍去脈。",
    ov2: "回覆的把握不足時，真人客服會收到對話紀錄。每週報告也會列出有哪些規定或說明值得補上，方便下次回答。",
    chips: ["多語言服務", "真人接手", "20 輪對話記憶", "試算表維護"],
    flowTitle: "讓訂單資訊跟著對話走。",
    flowBody: "團隊以試算表維護常見問答，助理依照每次追問核對相關規定。真人客服接手時，可以直接看到顧客問過的問題、助理回覆的內容和還需要判斷的事項。",
    demoTitle: "查看配送對話與每週客服報告",
    chatTitle: "AI 客服",
    chatSub: "online · 24/7",
    cust1: "請問我的訂單出貨了嗎？#A-102",
    ai1: "您好！#A-102 已於今天下午出貨，黑貓單號 8321-4602，預計明天送達。",
    ai1cite: "出自：出貨作業流程",
    ai1meta: "0.4 秒",
    cust2: "可以改成超商取貨嗎？",
    ai2: "可以，出貨後 24 小時內都能改超商取貨。我直接幫您改，還是您自己選門市？",
    cust3: "其實我要退款，上次收到的商品有瑕疵",
    ai3: "很抱歉造成您的不便。瑕疵退款需要專人確認，我已將對話完整轉接給真人客服，約 3 分鐘內回覆您。",
    ai3meta: "轉接真人 · 信心度 0.62",
    chatCaption: "客戶端畫面 · 即時回答，誠實轉接",
    gapTitle: "每週缺口報告",
    gapSub: "第 29 週",
    stats: [
      { n: "312", label: "本週對話" },
      { n: "71%", label: "自動解決" },
      { n: "0.4s", label: "平均首字" },
      { n: "41%", label: "非上班時段" },
    ],
    gapHead: "最常被問倒的問題——以及該補的內容",
    gaps: [
      { q: "「退換貨發票怎麼開？」", n: "×14", fix: "→ 建議新增：發票與折讓 SOP" },
      { q: "「大量訂購有折扣嗎？」", n: "×9", fix: "→ 建議新增：批量價格表" },
      { q: "「可以配送到離島嗎？」", n: "×6", fix: "→ 建議新增：離島配送規則" },
    ],
    gapCaption: "老闆端畫面 · AI 主動告訴你該補什麼內容",
    featTitle: "讓客服接得上每一句追問。",
    feats: [
      { t: "多語言客服", d: "支援包含繁體中文在內的多語言服務，依客群需求設定語言範圍。" },
      { t: "回覆附上出處", d: "附上相關配送或退貨規定，方便顧客核對。" },
      { t: "Excel 知識庫", d: "團隊用試算表更新內容，不需 IT、不需重新部署。" },
      { t: "轉接真人客服", d: "回答信心分數低於設定門檻時，可以交由真人客服接手。" },
      { t: "20 輪對話記憶", d: "追問也能在整段對話中得到連貫、連結的回答。" },
      { t: "每週缺口報告", d: "標記 AI 答不好的問題，並告訴你該補充哪些內容。" },
    ],
    whoBody: "需要以不同語言處理重複客戶詢問的零售、服務、餐旅與專業服務團隊。",
  },
};

export default function CustomerAssistantPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = content[locale];

  return (
    <ProductDetail slug="ai-customer-assistant" locale={locale} content={t}>
      <div>
        <div className="line-phone">
          <div className="line-head">
            <span className="line-avatar">AI</span>
            <span className="line-name">{t.chatTitle}<span className="line-status">{t.chatSub}</span></span>
          </div>
          <div className="line-body">
            <div className="msg in">{t.cust1}</div>
            <div className="msg out">{t.ai1}<span className="cite">{t.ai1cite}</span><span className="meta">{t.ai1meta}</span></div>
            <div className="msg in">{t.cust2}</div>
            <div className="msg out">{t.ai2}</div>
            <div className="msg in">{t.cust3}</div>
            <div className="msg out">{t.ai3}<span className="meta esc">{t.ai3meta}</span></div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.chatCaption}</p>
      </div>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.gapTitle}</span>
            <span className="edu-panel-sub">{t.gapSub}</span>
          </div>
          <div className="edu-dash">
            <div className="ca-stats">
              {t.stats.map((s, i) => (
                <div className="ca-stat" key={i}><b>{s.n}</b><span>{s.label}</span></div>
              ))}
            </div>
            <div className="ca-gaphead">{t.gapHead}</div>
            {t.gaps.map((g, i) => (
              <div className="ca-gap" key={i}>
                <div className="ca-gap-q">{g.q}<span className="ca-n">{g.n}</span></div>
                <div className="ca-gap-fix">{g.fix}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="zg-demo-cap">{t.gapCaption}</p>
      </div>
    </ProductDetail>
  );
}
