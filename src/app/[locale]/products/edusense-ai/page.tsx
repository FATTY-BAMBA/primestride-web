import ProductDetail, { productMetadata } from "@/components/ProductDetail";
import "../product-detail.css";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n";
import EduFilm from "@/components/EduFilm";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  return productMetadata("edusense-ai", params.locale);
}

const content = {
  en: {
    ov1: "A student may remember the diagram on the board but forget when the teacher explained it. EduSense organizes recorded classes by topic and connects answers to the relevant part of the lesson.",
    ov2: "Teachers can use recurring questions and quiz results to plan the next lesson. With comparable class data, the academic office can decide where a shared review session would help.",
    chips: ["Recordings and PDFs", "Timestamped chapters", "Practice questions", "Class reports"],
    flowTitle: "From course materials to a review session.",
    flowBody: "Start with a recording, lecture notes or a PDF handout. EduSense turns course material into review notes and practice questions. For video, it also creates a transcript and timestamped chapters. Teachers check the questions before sharing them.",
    demoTitle: "See a biology lesson and its class report",
    taTitle: "EduSense 助教",
    taSub: "AI TA · answers with timestamps",
    st1: "Which stage of photosynthesis actually makes ATP?",
    ai1: "ATP is made in the light reactions, across the thylakoid membrane — the teacher explained it with the electron transport chain diagram.",
    ai1cite: "Source: Biology Ch.4 · 12:36",
    st2: "So how is that different from the Calvin cycle?",
    ai2: "The Calvin cycle builds sugar but doesn't make ATP — it spends the ATP that the light reactions produced.",
    ai2cite: "Source: Biology Ch.4 · 18:02",
    taCaption: "AI teaching assistant · answers from the teacher's real class content, with video timestamps",
    dashTitle: "Class pulse",
    dashSub: "WEEK 7 · BIOLOGY",
    gapHead: "Class mastery by topic",
    gaps: [
      { name: "Light reactions", pct: 84, level: "ok" },
      { name: "Calvin cycle", pct: 61, level: "warn" },
      { name: "Electron transport chain", pct: 47, level: "warn" },
    ],
    gapNote: "2 topics below mastery threshold — reteach suggested",
    classes: [
      { n: 18, label: "Learning well", cls: "ok" },
      { n: 7, label: "Needs attention", cls: "warn" },
      { n: 3, label: "Urgent support", cls: "urgent" },
    ],
    riskName: "S. Wang",
    riskDesc: "no login for 7 days · interaction depth dropping",
    riskFlag: "CHECK IN",
    dashCaption: "Knowledge-gap dashboard · see exactly where the whole class is stuck",
    featTitle: "Support the student, teacher and school.",
    feats: [
      { t: "Smart chaptering", d: "Automatically splits class video into natural, topic-based chapters." },
      { t: "Auto notes & Q&A bank", d: "Generates concise lecture notes and review questions from class content." },
      { t: "AI teaching assistant", d: "Answers from the teacher's real class content, with video timestamps." },
      { t: "Student follow-up", d: "Changes in participation can prompt teachers to check in with individual students." },
      { t: "Class reports", d: "Compare quiz results by topic and identify questions many students share." },
      { t: "Academic planning", d: "Use comparable class results to discuss joint review sessions and track subsequent practice." },
    ],
    whoBody: "Universities, vocational schools, tutoring centers and company training teams that want to connect course materials with practice and follow-up support.",
  },
  zh: {
    ov1: "學生記得黑板上的圖，卻忘了老師在哪一段講解。EduSense 將課程錄影依主題分章，回答問題時也能連回原本的段落。",
    ov2: "老師能從反覆出現的提問和小考結果，決定下一堂課要補充什麼。教務處則可依據各班可比較的資料，評估是否安排跨班複習。",
    chips: ["課程錄影與 PDF", "影片分章與時間標記", "練習題庫", "班級報表"],
    flowTitle: "從課程教材找出複習重點。",
    flowBody: "從課程錄影、上課筆記或 PDF 講義開始，EduSense 會整理複習筆記並草擬練習題，經老師確認後再發給學生。若有錄影，還能產生逐字稿、自動分章並標記時間。",
    demoTitle: "查看生物課問答與班級報表",
    taTitle: "EduSense 助教",
    taSub: "AI 助教 · 回答附時間點",
    st1: "光合作用到底哪個階段在製造 ATP？",
    ai1: "ATP 在光反應階段、類囊體膜上產生，老師是用電子傳遞鏈的圖講解的。",
    ai1cite: "出自：生物 Ch.4 · 12:36",
    st2: "那跟卡爾文循環差在哪？",
    ai2: "卡爾文循環合成糖，但不製造 ATP——它消耗的是光反應產生的 ATP。",
    ai2cite: "出自：生物 Ch.4 · 18:02",
    taCaption: "AI 助教 · 從老師真實的課程內容回答，附上影片時間點",
    dashTitle: "班級學習狀態",
    dashSub: "第 7 週 · 生物",
    gapHead: "全班精熟度（按主題）",
    gaps: [
      { name: "光反應", pct: 84, level: "ok" },
      { name: "卡爾文循環", pct: 61, level: "warn" },
      { name: "電子傳遞鏈", pct: 47, level: "warn" },
    ],
    gapNote: "2 個主題低於精熟門檻，建議安排重教",
    classes: [
      { n: 18, label: "學習良好", cls: "ok" },
      { n: 7, label: "需要關注", cls: "warn" },
      { n: 3, label: "急需支援", cls: "urgent" },
    ],
    riskName: "王同學",
    riskDesc: "7 天未登入 · 互動深度持續下降",
    riskFlag: "建議關心",
    dashCaption: "知識缺口儀表板 · 全班卡在哪裡，一眼看清",
    featTitle: "從學生提問到教務處規劃。",
    feats: [
      { t: "智慧章節切分", d: "自動把課程影片切成自然的主題章節。" },
      { t: "自動筆記與題庫", d: "從課程內容生成重點筆記與複習題。" },
      { t: "AI 助教", d: "用老師真實的課程內容回答，附上影片時間點。" },
      { t: "個別關懷", d: "從學生參與情形的變化，提醒老師適時了解學生的學習狀況。" },
      { t: "班級報表", d: "按主題查看小考結果，找出班上同學常問的問題。" },
      { t: "教務規劃", d: "根據各班可比較的結果討論跨班複習安排，並持續追蹤練習成果。" },
    ],
    whoBody: "適合希望整合課程教材、課後練習與學習輔導的大專院校、技職學校、補習班和企業培訓單位。",
  },
};

export default function EduSensePage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;
  const t = content[locale];

  return (
    <ProductDetail slug="edusense-ai" locale={locale} content={t} media={<EduFilm locale={locale} />}>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.taTitle}</span>
            <span className="edu-panel-sub">{t.taSub}</span>
          </div>
          <div className="edu-chat">
            <div className="edu-msg st">{t.st1}</div>
            <div className="edu-msg ai">{t.ai1}<span className="cite">{t.ai1cite}</span></div>
            <div className="edu-msg st">{t.st2}</div>
            <div className="edu-msg ai">{t.ai2}<span className="cite">{t.ai2cite}</span></div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.taCaption}</p>
      </div>
      <div>
        <div className="edu-panel">
          <div className="edu-panel-head">
            <span className="edu-dot"></span>
            <span className="edu-panel-title">{t.dashTitle}</span>
            <span className="edu-panel-sub">{t.dashSub}</span>
          </div>
          <div className="edu-dash">
            <div className="edu-gaphead">{t.gapHead}</div>
            {t.gaps.map((g, i) => (
              <div className="gap-row" key={i}>
                <span className="gap-name">{g.name}</span>
                <span className="gap-pct">{g.pct}%</span>
                <div className="gap-bar"><div className={`gap-fill ${g.level}`} style={{ width: `${g.pct}%` }}></div></div>
              </div>
            ))}
            <div className="edu-gapnote">{t.gapNote}</div>
            <div className="edu-classes">
              {t.classes.map((c, i) => (
                <div className={`edu-class ${c.cls}`} key={i}><b>{c.n}</b><span>{c.label}</span></div>
              ))}
            </div>
            <div className="edu-risk">
              <b>{t.riskName}</b><span>{t.riskDesc}</span><span className="flag">{t.riskFlag}</span>
            </div>
          </div>
        </div>
        <p className="zg-demo-cap">{t.dashCaption}</p>
      </div>
    </ProductDetail>
  );
}
