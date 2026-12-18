import type { Locale } from "@/i18n";

export type ProjectId = "education" | "coaching" | "operations";

export type Project = {
  id: ProjectId;
  tab: string;
  category: string;
  title: string;
  body: string;
  label: string;
  file: string;
  question: string;
  answer: string;
  detail: string;
  source: string;
  reveal: string;
};

type AboutCopy = {
  hero: [string, string];
  projects: Project[];
  steps: { title: string; body: string }[];
  sampleData: string;
  about: string;
  lead: string;
  storyLink: string;
  workLink: string;
  photoAlt: string;
  story: string;
  title: string;
  research: string;
  invoice: string;
  launch: string;
  role: string;
  degree: string;
  publications: string;
  selectedWork: string;
  workTitle: string;
  projectPicker: string;
  approach: string;
  approachTitle: string;
  scope: string;
  closing: string;
  closingNote: string;
  demo: string;
  allProducts: string;
  date: string;
  registration: string;
  description: string;
};

export const aboutCopy: Record<Locale, AboutCopy> = {
  en: {
    description: "Meet the Taipei team behind PrimeStride AI. Explore our engineering roots, software for education and business, and how we work with customers.",
    about: "About PrimeStride AI",
    hero: ["No one should have", "to start from scratch."],
    lead: "Our Taipei team builds AI products and custom software for businesses and schools. We help people find the right minute of a lesson or the right line of a quote, and see where the answer came from.",
    storyLink: "Our story",
    workLink: "See our work",
    photoAlt: "Illustration of building outlines traced over an aerial image.",
    story: "Our beginnings",
    title: "Why we started with invoices.",
    research: "Before founding PrimeStride AI, Dr. Abdoulie Fatty worked with fellow researchers to identify individual buildings in aerial images of dense cities. His postdoctoral work focused on extracting data from engineering documents and organizing it into searchable databases.",
    invoice: "We saw a familiar problem in offices. Someone was typing out information that was already on a page. So we built our first product, InvoiceAI, to read invoices and extract those details.",
    launch: "Read the original launch post",
    role: "Founder & CEO, PrimeStride AI",
    degree: "PhD, National Taiwan University of Science and Technology",
    publications: "Research",
    selectedWork: "Selected work",
    workTitle: "How one person’s work helps the next.",
    projectPicker: "Choose a project",
    sampleData: "Sample data",
    projects: [
      {
        id: "education",
        tab: "Education",
        category: "EduSense AI · Platform integration",
        title: "Go straight to the explanation.",
        body: "A student remembers the problem. Where did the teacher explain it? We integrated EduSense into an existing learning platform. It turns recordings into chapters, notes and practice questions. Students can ask in their own words and jump from an answer to the exact moment in class.",
        label: "Explore EduSense AI",
        file: "Math · Percentage changes",
        question: "“Why doesn’t a 10% decrease undo a 10% increase?”",
        answer: "The base changes. NT$100 rises to NT$110. The discount is now NT$11, so you pay NT$99.",
        detail: "Read the lesson excerpt",
        source: "12:36 · Worked example",
        reveal: "“Ten percent of which number? Circle 110 first. That’s the number we’re working from this time.”",
      },
      {
        id: "coaching",
        tab: "Team coaching",
        category: "Custom software · Advisor coaching",
        title: "Turn one conversation into practice for the next.",
        body: "We built coaching software for an education provider. Before a consultation, advisors get a briefing based on the campaign. Afterward, the software compares the transcript with team guidelines and successful examples, then suggests a question the advisor could try next time.",
        label: "Discuss a custom project",
        file: "Consultation review · Discovery",
        question: "“I’d like to keep studying, but my shifts change every week.”",
        answer: "The learner flagged a scheduling problem. Find out how their shifts work before recommending a class.",
        detail: "See a suggested follow-up",
        source: "Team guide · Check constraints",
        reveal: "“When do you usually get next week’s schedule? Let’s see which class format could work around it.”",
      },
      {
        id: "operations",
        tab: "Operations",
        category: "StrideBrain · Operations demo",
        title: "Give the next quote a starting point.",
        body: "Two orders can look identical until someone checks the specification. In our StrideBrain demo, a sales rep finds comparable jobs and reviews past prices. The person preparing the quote checks what changed and decides what to offer.",
        label: "Explore StrideBrain",
        file: "Quote history · Job 208",
        question: "“What did we quote for this part last time?”",
        answer: "The last order was for 120 units at NT$85 each. The quantity matches, but the finish has changed. Check the new cost with production.",
        detail: "Compare specifications",
        source: "Part P-208 · Previous record",
        reveal: "The original part was uncoated. The new order calls for matte black. Confirm the coating cost and lead time before sending the quote.",
      },
    ],
    approach: "Working with us",
    approachTitle: "Start with a task you know well.",
    scope: "Sometimes an existing product fits. Sometimes the right answer is a custom feature inside software you already use. We work that out with the people doing the job.",
    steps: [
      {
        title: "Choose a recurring task",
        body: "Bring a recurring question, an old quote or a support request. Walk us through it and show us where someone has to stop and ask for help.",
      },
      {
        title: "Test it on a familiar example",
        body: "We build a demonstration with a redacted example. Your team checks the source, points out exceptions and decides which steps need a person’s approval.",
      },
      {
        title: "Agree on what to roll out",
        body: "Compare the time it takes, how often people need to make corrections and what still gets stuck. Then we agree on integrations, hosting and the scope of a first rollout.",
      },
    ],
    closing: "What does your team keep looking up?",
    closingNote: "Bring one example to a 15-minute conversation with our product team.",
    demo: "Book a demo",
    allProducts: "Explore all products",
    date: "Taipei, Taiwan · Incorporated July 2025",
    registration: "Taiwan business ID 60548106",
  },
  zh: {
    description: "認識首越人工智慧的台北團隊，了解我們如何從工程研究出發，為企業與學校開發 AI 產品和客製軟體。",
    about: "關於首越人工智慧",
    hero: ["有了前人的經驗，", "不必從頭摸索。"],
    lead: "我們是來自台北的 AI 工程團隊，為企業與學校開發產品和客製軟體。讓一堂好課、一次面談、一份報價，成為下一個人用得上的經驗。",
    storyLink: "我們的故事",
    workLink: "看看我們的作品",
    photoAlt: "概念示意圖，描圖紙上的建物輪廓與空拍影像。",
    story: "我們的起點",
    title: "我們為什麼從發票開始？",
    research: "創辦人 Abdoulie Fatty 博士曾與研究夥伴一起，運用電腦視覺從密集的都市空拍影像中辨識一棟棟建築。博士後研究期間，他則從格式不一的工程文件擷取資料，整理成可查詢的資料庫。",
    invoice: "辦公室裡也有類似的問題。發票上已經有了需要的資料，何必再逐欄輸入一次？於是，首越開發了第一個產品 InvoiceAI，自動讀取發票上的資訊。",
    launch: "閱讀最初的產品發表貼文",
    role: "創辦人暨執行長 · 首越人工智慧",
    degree: "國立臺灣科技大學博士",
    publications: "研究著作",
    selectedWork: "我們的作品",
    workTitle: "經驗怎麼傳給下一個人？",
    projectPicker: "切換案例",
    sampleData: "示意資料",
    projects: [
      {
        id: "education",
        tab: "教育",
        category: "EduSense AI · 教學平台整合",
        title: "回到老師講解的那一刻",
        body: "學生知道自己哪裡卡住了，卻不記得老師在哪一段講過。我們把 EduSense 接到原有的教學平台，將錄影整理成章節、筆記與練習題。學生用自己的話提問，就能看到解答，並點選時間回到原課程。",
        label: "探索 EduSense AI",
        file: "數學課 · 百分比",
        question: "「先漲一成，再降一成，為什麼沒回到原價？」",
        answer: "第二次的計算基準變了。原價 100 元漲到 110 元，降價時扣掉的是 11 元，所以最後是 99 元。",
        detail: "查看課堂逐字稿",
        source: "12:36 · 課堂例題",
        reveal: "「這裡的 10% 是哪個數字的 10%？先把 110 圈起來。那才是我們這次要用的數字。」",
      },
      {
        id: "coaching",
        tab: "顧問培訓",
        category: "客製軟體 · 顧問培訓",
        title: "讓一次面談成為下一次的練習",
        body: "我們為教育機構開發一套顧問培訓系統。面談前，顧問可先查看招生方案與建議提問。面談後，系統會依照部門的服務準則比對逐字稿，找出可以追問的地方，並參考過去的優良案例提供具體建議。",
        label: "討論客製開發",
        file: "面談回顧 · 了解需求",
        question: "「我想繼續上課，但我每週的班表都不一樣。」",
        answer: "學員提到上課時間有困難。先釐清排班方式，再推薦合適的課程。",
        detail: "查看建議問法",
        source: "服務準則 · 確認限制",
        reveal: "「您通常什麼時候知道下週的班表？我們可以一起看看哪種上課方式比較適合。」",
      },
      {
        id: "operations",
        tab: "企業營運",
        category: "StrideBrain · 營運示範",
        title: "下次報價，先看看上次怎麼做",
        body: "兩筆訂單的品項相同，規格卻可能不同。在 StrideBrain 示範中，業務可找出相似的歷史案件，比對數量和單價，再確認這次有哪些條件改變。最後由負責人決定報價。",
        label: "探索 AI 營運大腦",
        file: "歷史報價 · 案件 208",
        question: "「上次報這個品項，單價是多少？」",
        answer: "上次訂了 120 件，單價為新臺幣 85 元。這次數量相同，但表面處理方式有變更，請先向工廠確認。",
        detail: "比對兩筆規格",
        source: "料號 P-208 · 前次紀錄",
        reveal: "前次為原色，這次指定霧黑塗裝。確認塗裝費與新增工時後，再寄出報價。",
      },
    ],
    approach: "合作方式",
    approachTitle: "從你熟悉的工作開始",
    scope: "有時現有產品就能解決問題。有時需要的是一項能接進原有系統的客製功能。我們會和實際使用的人一起釐清。",
    steps: [
      {
        title: "挑一件常常遇到的事",
        body: "選一道學生常問的題目、一份報價，或一則客服詢問。先說明現在怎麼處理，以及哪一步最費時間。",
      },
      {
        title: "拿熟悉的例子一起試",
        body: "我們用去識別化的範例做出示範。熟悉這項工作的人可以檢查資料來源、指出例外，也能決定哪些步驟需要人工核准。",
      },
      {
        title: "確認成效，再決定導入範圍",
        body: "比較新舊做法需要的時間、更正次數，以及哪些問題仍未解決。再一起確認系統串接、部署方式與下一步。",
      },
    ],
    closing: "團隊最常反覆查找哪份資料？",
    closingNote: "帶一個例子，和我們的產品團隊聊 15 分鐘。",
    demo: "預約示範",
    allProducts: "查看全部產品",
    date: "台灣台北 · 2025 年 7 月設立",
    registration: "統一編號 60548106",
  },
};
