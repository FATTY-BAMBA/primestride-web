import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, locales, type Locale } from "@/i18n";
import ContactForm from "@/components/ContactForm";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params: { locale } }: { params: { locale: string } }): Metadata {
  return {
    title: locale === "zh" ? "聯絡首越人工智慧" : "Contact PrimeStride AI",
    description: locale === "zh"
      ? "預約工程專案討論或產品示範，和首越團隊確認需求與下一步。"
      : "Discuss an engineering project or request a product walkthrough with the PrimeStride AI team.",
  };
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

const project = {
  en: {
    eyebrow: "Construction data services",
    title: "What do you need to deliver?",
    lead: "Tell us what data you have, what files you need and when they’re due. We’ll use a free 15-minute call to plan a small test with your team.",
    expect: [
      "Choose one site, section or set of photos",
      "Match your drawing or report format",
      "Agree on how you’ll check the result",
    ],
    formTitle: "Tell us about your project",
    company: "Company (optional)",
    interest: "Service",
    data: "What data do you have?",
    dataHint: "Two road LiDAR surveys",
    output: "What files do you need?",
    outputHint: "CAD sections and a CSV",
    deadline: "Target date (optional)",
    deadlineHint: "In three weeks",
    privacy: "A short description is enough. Leave out confidential details. You can show a redacted sample on the call.",
    submit: "Request a 15-minute project call",
    successBody: "We’ll reply within one business day to arrange a 15-minute project call.",
  },
  zh: {
    eyebrow: "工程影像與圖資服務",
    title: "這次專案要交付什麼成果？",
    lead: "請簡述現有資料、所需圖檔或報表，以及預計交件日期。我們提供 15 分鐘的免費線上討論，和您一起規劃小範圍試作。",
    expect: [
      "挑選一個工區、一條斷面或一批照片試作",
      "確認貴團隊慣用的圖層規範或報表格式",
      "討論成果的核對方式與驗收標準",
    ],
    formTitle: "請簡述專案需求",
    company: "公司或單位（選填）",
    interest: "服務項目",
    data: "目前有哪些資料？",
    dataHint: "例如，兩期道路光達點雲",
    output: "希望收到哪些檔案？",
    outputHint: "例如，斷面圖與 CSV 高程表",
    deadline: "預計交件日（選填）",
    deadlineHint: "例如，三週後",
    privacy: "請簡述需求即可，避免填寫機密資訊。討論時可出示已遮蔽敏感內容的範例。",
    submit: "預約 15 分鐘專案討論",
    successBody: "我們會在一個工作天內回覆，與您安排 15 分鐘的專案討論。",
  },
};

const drawingProject = {
  en: {
    ...project.en,
    eyebrow: "Structural drawing analysis",
    title: "Which floor should we check first?",
    lead: "Describe one floor and the quantities your estimator needs. On a free 15-minute call, we’ll look at a redacted plan and its beam details together.",
    expect: [
      "Match beam marks to the latest reinforcement details",
      "Agree on the measurement basis and any exclusions",
      "Choose a takeoff format and flag dimensions for review",
    ],
    formTitle: "Tell us about your drawings",
    data: "What drawings do you have?",
    dataHint: "2F plan and beam details, Rev. B",
    output: "What should we prepare?",
    outputHint: "Excel rebar takeoff and review list",
    privacy: "Describe the drawings here. Before the call, remove names, addresses and confidential details from any sample you plan to show.",
  },
  zh: {
    ...project.zh,
    eyebrow: "結構圖說分析",
    title: "想先核對哪一層的配筋？",
    lead: "請簡述樓層與估算需求。預約 15 分鐘免費線上討論，和我們一起核對已遮蔽敏感資訊的結構平面圖與梁配筋詳圖。",
    expect: [
      "依平面圖上的梁號核對最新版配筋詳圖",
      "確認數量計算基準與不計入的項目",
      "確認數量表格式，列出待釐清的尺寸",
    ],
    formTitle: "請簡述圖說與估算需求",
    data: "目前有哪些圖說？",
    dataHint: "例如，二樓結構平面圖與梁配筋詳圖（B 版）",
    output: "希望收到哪些成果？",
    outputHint: "例如，Excel 鋼筋數量初估表與待確認清單",
    privacy: "此處只需簡述圖說內容。線上討論如需出示範例，請先遮蔽姓名、地址與機密資訊。",
  },
};

const inquiries = {
  en: {
    structural: drawingProject.en,
    aerial: {
      eyebrow: "Aerial imagery to CAD",
      title: "What should the drawing include?",
      lead: "Tell us which boundaries you need to trace, which areas to exclude and how your estimator will use the quantities.",
      formTitle: "Tell us about your site drawing",
      dataHint: "Site orthophoto and CAD template",
      outputHint: "DXF outlines and a CSV area table",
    },
    bridge: {
      eyebrow: "Bridge inspection support",
      title: "Which bridge photos need a review?",
      lead: "Choose one component. Describe the photo IDs, any field notes and how your inspectors record suspected defects.",
      formTitle: "Tell us about your bridge photos",
      dataHint: "Beam photos and inspection form",
      outputHint: "Marked photos and a CSV register",
    },
    tunnel: {
      eyebrow: "Tunnel inspection",
      title: "Which section should we compare?",
      lead: "Tell us the inspection dates, how you identify each section and which changes in the lining you need to track.",
      formTitle: "Tell us about your tunnel surveys",
      dataHint: "Lining scans from two visits",
      outputHint: "DXF overlay and seepage register",
    },
    lidar: {
      eyebrow: "LiDAR processing",
      title: "Where do you need a cross-section?",
      lead: "Choose a road, slope or riverbank. Tell us when you surveyed it and which elevations your team needs to compare.",
      formTitle: "Tell us about your surveys",
      dataHint: "Two dated terrain models",
      outputHint: "DXF sections and CSV elevations",
    },
    site: {
      eyebrow: "Change detection",
      title: "What changed between visits?",
      lead: "Describe one site and the changes you want to check. Include the dates of the photos or surveys if you know them.",
      formTitle: "Tell us about your site images",
      dataHint: "Drone images from May and July",
      outputHint: "Change map and site checklist",
    },
    annotation: {
      eyebrow: "AI data annotation",
      title: "Which labels are hard to agree on?",
      lead: "Pick one object your model needs to recognise. Tell us where reviewers disagree about what belongs inside its outline.",
      formTitle: "Tell us about your training data",
      dataHint: "Site photos and equipment classes",
      outputHint: "COCO masks and review notes",
    },
  },
  zh: {
    structural: drawingProject.zh,
    aerial: {
      eyebrow: "空拍影像轉 CAD",
      title: "哪些範圍要畫進圖裡？",
      lead: "請說明要描繪哪些邊界、哪些區域不計入面積，以及估價時需要哪些數量。",
      formTitle: "請簡述製圖需求",
      dataHint: "例如，工區正射影像與 CAD 範本",
      outputHint: "例如，DXF 輪廓圖與 CSV 面積表",
    },
    bridge: {
      eyebrow: "橋梁檢測支援",
      title: "想先複核哪一組橋檢照片？",
      lead: "先挑一個構件，說明照片的編號方式、現場紀錄，以及檢測人員如何登錄疑似劣化。",
      formTitle: "請簡述橋檢照片複核需求",
      dataHint: "例如，主梁照片與檢測表單",
      outputHint: "例如，標註照片與 CSV 檢測清冊",
    },
    tunnel: {
      eyebrow: "隧道檢測",
      title: "想比對哪個里程區間？",
      lead: "請說明歷次檢測日期、里程標示方式，以及想追蹤的襯砌異狀。",
      formTitle: "請簡述隧道比對需求",
      dataHint: "例如，兩期隧道襯砌展開圖",
      outputHint: "例如，DXF 套繪圖與滲水清冊",
    },
    lidar: {
      eyebrow: "光達資料處理",
      title: "想在哪裡比對斷面？",
      lead: "請挑一段道路、邊坡或河岸，說明測量日期，以及想比對哪些位置的高程。",
      formTitle: "請簡述光達測量資料",
      dataHint: "例如，兩期數值地形模型",
      outputHint: "例如，DXF 斷面圖與 CSV 高程表",
    },
    site: {
      eyebrow: "影像變遷偵測",
      title: "您想追蹤哪個地點的變化？",
      lead: "請簡述場址範圍及想確認的變化。若知道各期拍攝或測量日期，也請一併註明。",
      formTitle: "請簡述影像比對需求",
      dataHint: "例如，五月與七月的空拍影像",
      outputHint: "例如，變遷範圍圖與現勘清單",
    },
    annotation: {
      eyebrow: "AI 資料標註",
      title: "哪些標註最難達成共識？",
      lead: "請舉一個團隊對標註範圍有不同看法的例子，說明模型需要辨識的物件。",
      formTitle: "請簡述訓練資料與標註需求",
      dataHint: "例如，工地照片與機具類別表",
      outputHint: "例如，COCO 遮罩與複核紀錄",
    },
  },
};

export default function ContactPage({ params }: { params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;

  return (
    <main className="contact-page" lang={locale === "zh" ? "zh-Hant" : "en"}>
      <section className="block">
        <Suspense fallback={
          <div className="wrap">
            <h1>{content[locale].eyebrow}</h1>
            <a href="mailto:hello@primestrideai.com">hello@primestrideai.com</a>
          </div>
        }>
          <ContactForm endpoint={FORMSPREE_ENDPOINT} lineUrl={LINE_URL}
            content={content[locale]} project={project[locale]} inquiries={inquiries[locale]} />
        </Suspense>
      </section>
    </main>
  );
}
