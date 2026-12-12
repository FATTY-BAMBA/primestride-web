import ProductDetail, { productMetadata } from "@/components/ProductDetail";
import "../product-detail.css";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return productMetadata("atlas-eip", params.locale);
}

const content = {
  en: {
    ov1: "A request may start in LINE, move to a spreadsheet and end up in a payroll system. The challenge for HR is knowing which balance is current and who approved the change.",
    ov2: "Atlas EIP keeps the request, balance check and manager’s decision together. HR can also review handbook wording against applicable rules and prepare records for an inspection.",
    chips: ["Annual leave", "Overtime", "Handbook review", "Inspection reports"],
    flowTitle: "A missing detail can change a decision.",
    flowBody: "Four days of overtime tells HR how often someone plans to work late. To review the request, HR also needs the hours. Atlas connects the request to the employee’s history so the reviewer can ask the right follow-up question.",
    demoTitle: "View an overtime request and a handbook review",
    chatTitle: "Atlas Assistant",
    chatSub: "Request checks",
    st1: "I want to take one day of annual leave next Wednesday.",
    ai1: "I’ve sent your request to your manager. After one day of leave, you’ll have seven days left.",
    ai1meta: "Balance checked",
    st2: "Also — I plan to work overtime 4 days in a row next month.",
    ai2: "How many hours per day? HR will need that detail to check the monthly total. I’ve attached your request history for review.",
    ai2meta: "Hours needed",
    chatCaption: "Employee view · Requests and follow-up questions",
    scanTitle: "Handbook conflict scan",
    scanSub: "Review queue",
    stats: [
      { n: "128", label: "Clauses scanned" },
      { n: "3", label: "Flagged" },
      { n: "2", label: "Update suggested" },
      { n: "1", label: "Needs context" },
    ],
    gapHead: "CLAUSES FOR HR REVIEW",
    gaps: [
      { q: "§7.2 Annual leave table differs from leave policy", n: "conflict", fix: "→ Compare with leave policy" },
      { q: "§4.1 Probation pay differs from salary schedule", n: "conflict", fix: "→ Compare with salary schedule" },
      { q: "§9.3 OT notice period wording unclear", n: "review", fix: "→ Flagged for HR review" },
    ],
    scanCaption: "HR view · Review wording before updating the handbook",
    featTitle: "Keep the record behind each decision.",
    feats: [
      { t: "Leave and overtime", d: "Employees describe a request. Atlas identifies the type and sends it to the approver." },
      { t: "Compliance checks", d: "HR can review requests flagged against applicable Taiwan labor rules." },
      { t: "Handbook review", d: "Upload your handbook to find potential conflicts and review suggested revisions." },
      { t: "Subsidy screening", d: "Check potential eligibility for programs related to parental leave, flexible work and innovation." },
      { t: "Inspection preparation", d: "Collect requests, rule checks and approval records in a report for HR to verify." },
      { t: "Built-in knowledge assistant", d: "Policy questions answered from your own documents, cited to the exact handbook section." },
    ],
    whoBody: "HR teams and general managers at Taiwan companies with 20 to 500 employees, especially those reconciling requests across LINE, Excel and an existing ERP.",
  },
  zh: {
    ov1: "請假訊息在 LINE，特休餘額在試算表，最後還得手動更新薪資系統。人資要確認哪個數字最新、誰已經簽核，往往得來回核對。",
    ov2: "Atlas EIP 將申請、餘額檢查和主管簽核紀錄放在一起。人資也能比對手冊條文與適用規定，整理勞檢需要的資料。",
    chips: ["特休管理", "加班申請", "手冊審查", "勞檢報告"],
    flowTitle: "先確認時數，再審核加班。",
    flowBody: "只知道連續四天加班，還不清楚總共要加幾小時。Atlas 附上過往申請紀錄，讓人資釐清每天的時數，再根據適用規定審核。",
    demoTitle: "查看加班申請和手冊審查範例",
    chatTitle: "Atlas 助手",
    chatSub: "申請檢查",
    st1: "我下週三想請特休一天。",
    ai1: "已送交主管簽核。這次申請 1 天特休，核准後剩下 7 天。",
    ai1meta: "已核對餘額",
    st2: "那我下個月想連續加班 4 天。",
    ai2: "請問每天加班幾小時？人資需要時數才能確認當月累計。我已附上過往申請紀錄供人資檢查。",
    ai2meta: "待補時數",
    chatCaption: "員工端 · 查看申請和待補充資料",
    scanTitle: "員工手冊衝突掃描",
    scanSub: "待審核",
    stats: [
      { n: "128", label: "條款掃描" },
      { n: "3", label: "標記條文" },
      { n: "2", label: "建議更新" },
      { n: "1", label: "待補資料" },
    ],
    gapHead: "請人資複核以下條款",
    gaps: [
      { q: "§7.2 特休天數與請假辦法不一致", n: "衝突", fix: "→ 核對請假辦法" },
      { q: "§4.1 試用期薪資與薪資表不一致", n: "衝突", fix: "→ 核對薪資表" },
      { q: "§9.3 加班通知期限文字不明確", n: "待確認", fix: "→ 已標記請人資複核" },
    ],
    scanCaption: "人資端 · 更新手冊前，逐條確認建議",
    featTitle: "每個決定都有紀錄可查。",
    feats: [
      { t: "請假與加班", d: "員工說明需求，Atlas 辨識申請類別並送交簽核。" },
      { t: "勞動法規檢核", d: "系統比對台灣勞動法規，並列出需要人資複核的申請。" },
      { t: "手冊條文審核", d: "上傳員工手冊，查看可能有衝突的條文和修正建議。" },
      { t: "補助資格篩選", d: "協助篩選育嬰留停、彈性工時及研發創新等相關補助。" },
      { t: "勞檢準備", d: "彙整申請資料、檢查結果與簽核紀錄，供人資核對。" },
      { t: "內建知識助理", d: "政策問題直接從你的文件回答，引用到確切的手冊章節。" },
    ],
    whoBody: "適合員工人數 20 至 500 人的台灣企業，特別是需要在 LINE、Excel 和現有 ERP 之間核對假單與加班紀錄的人資主管和總經理。",
  },
};

export default function AtlasEipPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = content[locale];

  return (
    <ProductDetail slug="atlas-eip" locale={locale} content={t}>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.chatTitle}</span>
            <span className="edu-panel-sub">{t.chatSub}</span>
          </div>
          <div className="edu-chat">
            <div className="edu-msg st">{t.st1}</div>
            <div className="edu-msg ai">{t.ai1}<span className="meta">{t.ai1meta}</span></div>
            <div className="edu-msg st">{t.st2}</div>
            <div className="edu-msg ai">{t.ai2}<span className="meta esc">{t.ai2meta}</span></div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.chatCaption}</p>
      </div>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.scanTitle}</span>
            <span className="edu-panel-sub">{t.scanSub}</span>
          </div>
          <div className="edu-dash">
            <div className="ca-stats">
              {t.stats.map((s, i) => (<div className="ca-stat" key={i}><b>{s.n}</b><span>{s.label}</span></div>))}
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
        <p className="zg-demo-cap">{t.scanCaption}</p>
      </div>
    </ProductDetail>
  );
}
