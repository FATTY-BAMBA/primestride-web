import ProductDetail, { productMetadata } from "@/components/ProductDetail";
import "../product-detail.css";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return productMetadata("ai-knowledge-assistant", params.locale);
}

const content = {
  en: {
    ov1: "A new colleague planning a trip may know the expense policy exists without knowing where to find it. The assistant searches the handbooks, diagrams and procedures their role can access.",
    ov2: "The answer links back to the source. If colleagues keep asking about a missing exception, the document owner can see which information to add and check whether the next answers improve.",
    chips: ["Word & PDF, visuals indexed too", "Role-based access", "Gap alert after 3+ low-confidence hits", "Weekly coverage score"],
    flowTitle: "Turn repeat questions into better documentation.",
    flowBody: "The weekly coverage report shows which questions the assistant could answer confidently. Review uncertain answers against the cited passages, update the relevant document and test the original question again.",
    demoTitle: "View an employee conversation and coverage report",
    chatTitle: "Knowledge Assistant",
    chatSub: "Sales · SOPs indexed",
    st1: "What's the hotel budget cap for domestic business trips?",
    ai1: "NT$2,400 per night, NT$3,000 in special municipalities.",
    ai1cite: "Source: Travel Policy §4.2 · p.3",
    st2: "And for overseas trips?",
    ai2: "Tiered by region: NT$4,500 for major Asian cities, NT$6,000 for Europe and the Americas.",
    ai2cite: "Source: Travel Policy §4.3 · p.4",
    ai2meta: "20-turn memory",
    chatCaption: "Employee side · ask like a colleague, get the SOP page",
    covTitle: "Coverage report",
    covSub: "THIS WEEK",
    covBig: "87%",
    covLabel: "of team questions answered confidently",
    srcHead: "INDEXED SOURCES",
    rows: [
      { k: "SOP manuals", v: "42" },
      { k: "PDF documents", v: "136" },
      { k: "Flowcharts & diagrams", v: "58" },
    ],
    gapAlert: "“Approval authority limits” hit low confidence 3 times — the document owner has been notified.",
    gapFix: "→ Suggested: upload the 2026 approval-authority table",
    covCaption: "Admin side · you always know what the base can and can't answer",
    featTitle: "Make procedures easier to check.",
    feats: [
      { t: "Natural-language Q&A", d: "Employees ask the way they'd ask a colleague, answers come from your SOPs." },
      { t: "Source citations", d: "Open the cited document, section and page to verify a policy answer." },
      { t: "Word and PDF documents", d: "Index manuals, policies, diagrams and flowcharts together." },
      { t: "Role-based access", d: "HR sees HR docs and the factory sees factory SOPs, so sensitive policies stay protected." },
      { t: "Onboarding mode", d: "New hires walk through real company SOPs from day one, self-service." },
      { t: "Coverage score", d: "A weekly score shows what share of employee questions the base can answer." },
    ],
    whoBody: "Teams that answer the same onboarding, policy and procedure questions across multiple departments, especially when guidance is spread across documents and diagrams.",
  },
  zh: {
    ov1: "準備第一次出差的同事知道公司有差旅辦法，卻未必知道檔案放在哪裡。助理會從同事有權查看的手冊、圖表和作業流程中搜尋相關規定。",
    ov2: "回覆附上出處。如果同事反覆詢問文件中沒有說明的例外情況，負責人就能補上規定，並追蹤後續回答是否改善。",
    chips: ["Word 與 PDF，圖表一併索引", "角色權限管控", "3 次低信心即通報缺口", "每週覆蓋率評分"],
    flowTitle: "從常見問題找出文件缺漏。",
    flowBody: "每週涵蓋率報告顯示助理能有把握回答哪些問題。逐一核對不確定的回覆和引用段落，更新相關文件後，再用原本的問題測試一次。",
    demoTitle: "查看員工問答與涵蓋率報告",
    chatTitle: "知識助理",
    chatSub: "業務部 · 已建立 SOP 索引",
    st1: "國內出差的住宿上限是多少？",
    ai1: "每晚 NT$2,400，直轄市 NT$3,000。",
    ai1cite: "出自：差旅管理辦法 §4.2 · p.3",
    st2: "那國外出差呢？",
    ai2: "依地區分級：亞洲主要城市 NT$4,500，歐美 NT$6,000。",
    ai2cite: "出自：差旅管理辦法 §4.3 · p.4",
    ai2meta: "20 輪對話記憶",
    chatCaption: "員工端 · 像問同事一樣問，拿到 SOP 頁碼",
    covTitle: "覆蓋率報告",
    covSub: "本週",
    covBig: "87%",
    covLabel: "團隊提問能被有把握回答的比例",
    srcHead: "已索引來源",
    rows: [
      { k: "SOP 手冊", v: "42" },
      { k: "PDF 文件", v: "136" },
      { k: "流程圖與圖表", v: "58" },
    ],
    gapAlert: "「簽核權限上限」3 次低信心回答——已通知文件管理者。",
    gapFix: "→ 建議：上傳 2026 簽核權限表",
    covCaption: "管理端 · 永遠知道知識庫答得出什麼、答不出什麼",
    featTitle: "讓同事方便核對作業流程。",
    feats: [
      { t: "自然語言問答", d: "員工像問同事一樣提問，答案來自你的 SOP。" },
      { t: "文件引用", d: "打開回覆引用的文件、章節和頁碼，直接核對規定。" },
      { t: "Word 與 PDF 文件", d: "將手冊、規定、圖表和流程圖一併建立索引。" },
      { t: "角色權限", d: "人資看人資文件、廠務看廠務 SOP，敏感政策受保護。" },
      { t: "到職模式", d: "新人第一天起透過真實公司 SOP 自助上手。" },
      { t: "覆蓋率評分", d: "每週評分顯示知識庫能回答多少比例的員工提問。" },
    ],
    whoBody: "適合需要跨部門回答新人報到、公司規定和作業流程問題的團隊，尤其是資料分散在多份文件與圖表中的企業。",
  },
};

export default function KnowledgeAssistantPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = content[locale];

  return (
    <ProductDetail slug="ai-knowledge-assistant" locale={locale} content={t}>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.chatTitle}</span>
            <span className="edu-panel-sub">{t.chatSub}</span>
          </div>
          <div className="edu-chat">
            <div className="edu-msg st">{t.st1}</div>
            <div className="edu-msg ai">{t.ai1}<span className="cite">{t.ai1cite}</span></div>
            <div className="edu-msg st">{t.st2}</div>
            <div className="edu-msg ai">{t.ai2}<span className="cite">{t.ai2cite}</span><span className="meta">{t.ai2meta}</span></div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.chatCaption}</p>
      </div>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.covTitle}</span>
            <span className="edu-panel-sub">{t.covSub}</span>
          </div>
          <div className="edu-dash">
            <div className="kn-cov">
              <b>{t.covBig}</b>
              <span>{t.covLabel}</span>
            </div>
            <div className="edu-gaphead">{t.srcHead}</div>
            {t.rows.map((r, i) => (
              <div className="pl-row" key={i}>
                <span className="pl-k">{r.k}</span>
                <b className="pl-v">{r.v}</b>
              </div>
            ))}
            <div className="edu-risk">
              <span>{t.gapAlert}</span><span className="flag">GAP</span>
            </div>
            <div className="ca-gap-fix" style={{ marginTop: 0 }}>{t.gapFix}</div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.covCaption}</p>
      </div>
    </ProductDetail>
  );
}
