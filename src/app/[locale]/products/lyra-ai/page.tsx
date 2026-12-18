import ProductDetail, { productMetadata } from "@/components/ProductDetail";
import "../product-detail.css";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return productMetadata("lyra-ai", params.locale);
}

const content = {
  en: {
    ov1: "A written answer can look clear on a page and still be hard to explain aloud. Candidates practice pacing and structure in a spoken interview, then hear how their answers sound.",
    ov2: "LyraAI supports interviews in Traditional Chinese and English. HR teams and career centers can use a job description to align practice questions and feedback with the role.",
    chips: ["10 competencies", "Traditional Chinese and English", "Session recording", "Role-specific questions"],
    flowTitle: "Listen for evidence in the answer.",
    flowBody: "Each follow-up asks for a detail the interviewer needs. After the session, compare the recording with a ten-skill scorecard. A coach can point to the exact response that needs a clearer example.",
    demoTitle: "Read an interview excerpt and sample scorecard",
    chatTitle: "Live session",
    chatSub: "VOICE · 00:12:34",
    lyra1: "Tell me about a time you led a team through a difficult situation.",
    cand1: "Uh… our project was falling behind, so I just had everyone work overtime to push it through…",
    coach1: "You described the delay. What changed on the project, and how much time did the team recover?",
    coach1meta: "Structure 8/10 · Specifics 4/10",
    chatCaption: "Candidate side · real voice, real coaching, mid-session",
    repTitle: "Session report",
    repSub: "CANDIDATE #1042",
    gapHead: "COMPETENCY SCORES · 10-FRAMEWORK",
    bars: [
      { name: "Communication", pct: 82, level: "ok" },
      { name: "Problem solving", pct: 74, level: "ok" },
      { name: "Adaptability", pct: 68, level: "ok" },
      { name: "Leadership", pct: 61, level: "warn" },
    ],
    stats: [
      { n: "12:34", label: "Session length" },
      { n: "23", label: "Filler words" },
      { n: "3", label: "Questions done" },
      { n: "✓", label: "Audio recorded" },
    ],
    repNote: "Follow up on leadership. Ask how the candidate discussed the revised schedule with the team.",
    repCaption: "Interviewer view · Scores and follow-up notes",
    featTitle: "Prepare for a specific role.",
    feats: [
      { t: "Voice practice", d: "Answer aloud to practice pace, clarity and structure in a live exchange." },
      { t: "10-competency framework", d: "Scores leadership, teamwork, problem-solving, communication, adaptability, and more." },
      { t: "Scoring criteria", d: "Check whether an answer describes a specific action and includes evidence of its impact." },
      { t: "Full session recording", d: "Candidate and AI tracks are both recorded, for self-review and HR transparency." },
      { t: "Role-based practice", d: "Upload a job description to draft interview questions and a scoring rubric." },
      { t: "Interviewer review", d: "HR can review the recording and decide which points to explore with the candidate." },
    ],
    whoBody: "Corporate HR teams standardizing their interviews, universities and bootcamps preparing students, and individual candidates prepping for top-tier interviews.",
  },
  zh: {
    ov1: "寫好的答案讀起來很清楚，開口說明卻可能卡住。求職者能在語音面試中練習節奏和表達結構，再回聽自己回答的方式。",
    ov2: "LyraAI 支援繁體中文和英文面試。人資與職涯輔導中心可以依職缺說明準備練習題和回饋標準。",
    chips: ["十項能力評估", "繁體中文與英文", "面試錄音", "依職缺出題"],
    flowTitle: "從回答裡找出具體事例。",
    flowBody: "面試官根據回答繼續追問細節。練習結束後，對照錄音和十項能力評分，教練可以指出哪一段回答還需要更具體的例子。",
    demoTitle: "查看面試對話與評分報告",
    chatTitle: "面試進行中",
    chatSub: "VOICE · 00:12:34",
    lyra1: "請談談你帶領團隊度過困難的一次經驗。",
    cand1: "呃…那時候專案延誤，我就叫大家加班把它趕完…",
    coach1: "你提到專案延誤。當時調整了什麼做法？團隊最後追回多少時間？",
    coach1meta: "結構 8/10 · 具體性 4/10",
    chatCaption: "求職者端 · 真語音、即時教練回饋",
    repTitle: "面試報告",
    repSub: "候選人 #1042",
    gapHead: "能力評分 · 十項框架",
    bars: [
      { name: "溝通表達", pct: 82, level: "ok" },
      { name: "問題解決", pct: 74, level: "ok" },
      { name: "應變能力", pct: 68, level: "ok" },
      { name: "領導力", pct: 61, level: "warn" },
    ],
    stats: [
      { n: "12:34", label: "面試時長" },
      { n: "23", label: "填充詞次數" },
      { n: "3", label: "完成題數" },
      { n: "✓", label: "雙軌錄音" },
    ],
    repNote: "建議追問候選人如何與團隊討論新的時程，進一步了解領導方式。",
    repCaption: "面試官端 · 評分與追問建議",
    featTitle: "為下一個職缺準備面試。",
    feats: [
      { t: "即時語音面試", d: "透過口說練習節奏、清晰度和回答結構。" },
      { t: "十項能力框架", d: "評估領導、團隊合作、問題解決、溝通、應變等能力。" },
      { t: "評分標準", d: "確認回答是否說明具體行動，並提出成果佐證。" },
      { t: "完整面試錄音", d: "求職者與 AI 雙軌錄音，供自我複習與 HR 檢視。" },
      { t: "依職缺出題", d: "上傳職缺說明，產生適用的問題與評分規準。" },
      { t: "面試官複核", d: "人資可以回聽錄音，決定哪些細節值得與求職者繼續討論。" },
    ],
    whoBody: "統一面試標準的企業 HR、為學生做準備的大專院校與訓練機構，以及準備頂尖企業面試的個人求職者。",
  },
};

export default function LyraAiPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = content[locale];

  return (
    <ProductDetail slug="lyra-ai" locale={locale} content={t}>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.chatTitle}</span>
            <span className="edu-panel-sub">{t.chatSub}</span>
          </div>
          <div className="ly-wave" aria-hidden="true">
            {[38,62,45,80,55,92,70,48,88,60,74,42,66,84,52,72,46,90,58,40,68,82,50,76].map((h, i) => (<i key={i} style={{ height: `${h}%` }}></i>))}
          </div>
          <div className="edu-chat">
            <div className="edu-msg ai">{t.lyra1}</div>
            <div className="edu-msg st">{t.cand1}</div>
            <div className="edu-msg ai">{t.coach1}<span className="meta esc">{t.coach1meta}</span></div>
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
            {t.bars.map((g, i) => (
              <div className="gap-row" key={i}>
                <span className="gap-name">{g.name}</span>
                <span className="gap-pct">{g.pct}</span>
                <div className="gap-bar"><div className={`gap-fill ${g.level}`} style={{ width: `${g.pct}%` }}></div></div>
              </div>
            ))}
            <div className="ca-stats">
              {t.stats.map((s, i) => (<div className="ca-stat" key={i}><b>{s.n}</b><span>{s.label}</span></div>))}
            </div>
            <div className="edu-gapnote">{t.repNote}</div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.repCaption}</p>
      </div>
    </ProductDetail>
  );
}
