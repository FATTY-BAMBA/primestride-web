import type { ProductSlug } from "@/content/catalog";
import type { Locale } from "@/i18n";

// Only pass the active locale and product to the interactive example.
type Step = { label: string; prompt: string; body: string };
export type ProductStory = {
  headline: string;
  summary: string;
  context: string;
  steps: [Step, Step, Step];
  questions: [question: string, answer: string][];
};

type Detail = {
  related: [ProductSlug | "stridebrain", ProductSlug | "stridebrain"];
} & Record<Locale, ProductStory>;

export const productStories: Record<ProductSlug, Detail> = {
  "atlas-eip": {
    related: ["lyra-ai", "ai-knowledge-assistant"],
    en: {
      headline: "Catch leave and overtime issues before approval.",
      summary: "Employees describe what they need in a sentence. Atlas checks the request, routes it to a manager and points HR to anything that needs a closer look.",
      context: "From a message to approved leave",
      steps: [
        { label: "Request", prompt: "Can I take next Friday off?", body: "Choose the working days you want to take off. Atlas drafts an annual leave request starting next Friday." },
        { label: "Check balance", prompt: "How much leave will I have left?", body: "Compare your request with the eight days of leave available. You can check the remaining balance before submitting." },
        { label: "Manager review", prompt: "Who signs off?", body: "Your manager checks the dates and leave type. After approval you can see the decision and your updated balance." },
      ],
      questions: [
        ["We still use LINE and spreadsheets. Where should we start?", "Pick a request that often needs a follow-up. Bring a sample form and tell us who approves it. We’ll map the same steps in Atlas."],
        ["What if an overtime request raises a flag?", "HR sees the relevant rule and the request history. They can ask for more information and decide what to do before approval."],
        ["Can HR review an existing handbook?", "Atlas flags clauses that may need attention. HR can compare the wording with the cited rule and decide which revisions to adopt."],
        ["Can we keep our HR system?", "Show us where balances, employee records and approvals live today. We’ll review how those records could move between systems and confirm what integration work is needed."],
      ],
    },
    zh: {
      headline: "請假、加班送簽前，先找出疑點。",
      summary: "員工用一句話提出需求，Atlas 協助核對資料並送交主管簽核。需要釐清的情況，人資能直接查看相關規定與紀錄。",
      context: "從一句話到一張假單",
      steps: [
        { label: "提出申請", prompt: "下週五想請特休，可以嗎？", body: "選擇想請假的工作天數，Atlas 將從下週五起算的特休申請整理成草稿。" },
        { label: "核對天數", prompt: "請完假還剩幾天？", body: "對照目前可用的 8 天特休，先看看請完這次假還剩幾天，再送出申請。" },
        { label: "主管審核", prompt: "接下來由誰簽核？", body: "主管核對日期與假別，核准後，員工就能看到簽核結果和更新後的特休餘額。" },
      ],
      questions: [
        ["公司還在用 LINE 和試算表，怎麼開始？", "挑一個常需要來回確認的申請，帶一張表單範例，說明由誰核准。我們會一起確認如何在 Atlas 裡完成相同流程。"],
        ["加班申請出現疑點怎麼辦？", "人資會看到相關規定與申請紀錄，可以先向員工確認細節，再決定如何處理。"],
        ["可以檢查現有的員工手冊嗎？", "可以。Atlas 會標示可能需要調整的條文，人資可對照引用的規定，再判斷要怎麼修訂。"],
        ["能沿用原本的人資系統嗎？", "請先說明假勤餘額、員工資料與簽核紀錄目前存放在哪裡。我們會一起確認資料交換方式與需要串接的範圍。"],
      ],
    },
  },
  "lyra-ai": {
    related: ["atlas-eip", "edusense-ai"],
    en: {
      headline: "Practice the follow-up questions you can’t script.",
      summary: "LyraAI listens to a spoken answer and asks about the details you left out. Try again, then review the recording alongside a scorecard for the role.",
      context: "One interview question, two attempts",
      steps: [
        { label: "Interview", prompt: "What did you do when the project fell behind?", body: "You’re interviewing for a project manager role. The interviewer asks how you got a team back on schedule." },
        { label: "Feedback", prompt: "Which answer makes a stronger case?", body: "The coach looks for a specific action and a result. Compare the two answers to see why the detail matters." },
        { label: "Review", prompt: "What should I practice next?", body: "Revisit the transcript alongside your scorecard. Choose one skill to practice in your next interview." },
      ],
      questions: [
        ["Can we practice for a particular job?", "Share a job description. LyraAI can generate questions and scoring criteria that reflect the responsibilities of that role."],
        ["Which languages can candidates practice?", "Candidates can practice in Mandarin with Traditional Chinese materials or prepare for an English interview."],
        ["What can the coach review?", "The coach can replay the conversation and compare it with competency scores, session length and filler words to agree on the next practice goal."],
        ["How should hiring teams use scores?", "Use the criteria to choose follow-up questions. Listen to the actual answers, consider the full conversation and make your own hiring decision."],
      ],
    },
    zh: {
      headline: "面試官接著怎麼問？開口練一次。",
      summary: "LyraAI 聽完回答，會針對沒說清楚的細節繼續追問。求職者能當場再試一次，面試官也能對照職缺的評分標準，回聽整段對話。",
      context: "同一個面試問題，試著答兩次",
      steps: [
        { label: "面試提問", prompt: "專案進度落後，你當時怎麼辦？", body: "你正在應徵專案經理。面試官想知道，當進度落後時，你怎麼帶團隊趕上進度。" },
        { label: "教練回饋", prompt: "怎麼回答更有說服力？", body: "教練會找出實際行動和成果。試著比對兩次回答，看看哪些細節能說明你的貢獻。" },
        { label: "回顧報告", prompt: "下一次要練習什麼？", body: "回看逐字稿並對照能力評分，挑一個最想加強的項目，作為下一次面試練習的重點。" },
      ],
      questions: [
        ["能針對某個職缺練習嗎？", "可以。提供職缺說明後，LyraAI 會依照工作內容設計面試問題和評分標準。"],
        ["可以用哪些語言練習？", "可以用繁體中文教材練習華語面試，也可以準備英文面試。"],
        ["指導老師可以回顧哪些資料？", "老師可以回聽對話，搭配各項能力分數、面試時間與贅詞紀錄，一起訂出下一次練習的目標。"],
        ["企業如何運用面試評分？", "建議用評分標準找出值得追問的地方。面試官可以回聽實際回答，綜合整場對話再做錄用決定。"],
      ],
    },
  },
  "edusense-ai": {
    related: ["lyra-ai", "ai-knowledge-assistant"],
    en: {
      headline: "See where a lesson needs a second look.",
      summary: "Students jump to the explanation they missed. Teachers spot recurring questions. Explore how academic teams could compare classes and plan a joint review.",
      context: "One lesson, three perspectives",
      steps: [
        { label: "Student", prompt: "Why didn’t the price go back to NT$100?", body: "A student asks why raising a price by 10% and then lowering it by 10% changes the total. Follow the explanation, then try a different amount." },
        { label: "Teacher", prompt: "Where did the class get stuck?", body: "Twelve students chose the original price. The teacher checks a follow-up question based on the lesson before sharing it with the class." },
        { label: "Academic office", prompt: "Would a shared review help?", body: "Three classes struggled with the same concept. Staff can discuss a joint review with teachers and check the next set of results." },
      ],
      questions: [
        ["Can we start with lecture notes or PDFs?", "Bring a handout or PDF to discuss a document-based workflow. For recorded classes, EduSense can generate chapters, notes and questions directly from the video."],
        ["How can students check an answer?", "An answer can link to a timestamp in the original lecture. Students can return to the explanation and ask a follow-up in the same conversation."],
        ["How does EduSense fit our learning platform?", "Your platform manages sign-in and enrollment. EduSense can return chapters, notes, practice questions and assistant responses through an API. We’ll confirm the available reports and integrations with you."],
        ["How should schools use early alerts?", "Changes in participation can prompt a conversation. A teacher can check recent classwork and the student’s circumstances before deciding on support."],
      ],
    },
    zh: {
      headline: "哪一段課，值得再講一次？",
      summary: "學生能回到沒聽懂的那一段，老師從提問中看見反覆出現的問題。也來看看教務處如何比較各班情況，規劃跨班複習。",
      context: "一堂課，三個視角",
      steps: [
        { label: "學生", prompt: "為什麼沒回到原價 100 元？", body: "先漲一成，再降一成，為什麼沒回到原價？看完老師的說明，再換個金額試算一次。" },
        { label: "教師", prompt: "全班卡在哪裡？", body: "全班有 12 人選了原價。老師請 AI 根據課程再出一道類似的題目，確認後再發給全班練習。" },
        { label: "教務處", prompt: "需要安排跨班複習嗎？", body: "三個班級都卡在同一個觀念。教務處可以和老師討論跨班複習，再一起追蹤下一次練習的結果。" },
      ],
      questions: [
        ["可以先用講義或 PDF 嗎？", "歡迎帶一份講義或 PDF，讓我們一起確認文件處理需求。若有課程錄影，EduSense 可以直接從影片整理章節、筆記和練習題。"],
        ["學生如何核對答案？", "回覆可附上原始課程的時間點，讓學生直接回到老師講解的段落，也能接著在同一段對話追問。"],
        ["如何與學校現有的教學平台整合？", "學校平台管理登入和選課，EduSense 可透過 API 提供章節、筆記、練習題與助教回覆。可用報表和串接範圍會一起確認。"],
        ["收到學習預警代表什麼？", "參與情況的變化可以提醒老師多關心學生。老師可綜合近期作業、上課情形和學生個別狀況，再決定是否提供額外協助。"],
      ],
    },
  },
  "ai-customer-assistant": {
    related: ["ai-knowledge-assistant", "pulse"],
    en: {
      headline: "Let customers pick up where they left off.",
      summary: "Answer everyday questions using your own policies. When a case needs a person, an agent gets the full conversation so the customer can skip the recap.",
      context: "A return that needs a person",
      steps: [
        { label: "Customer", prompt: "Can I return this jacket?", body: "A customer wants to return an unworn jacket. Change the delivery date to see how it affects the reply." },
        { label: "Policy check", prompt: "What does the policy say?", body: "The assistant checks the shop’s return window and cites the policy so the customer can verify the next step." },
        { label: "Human handoff", prompt: "What if the zipper is broken?", body: "The customer mentions a broken zipper. An agent receives the order number, damage details and conversation to review the exception." },
      ],
      questions: [
        ["What should we prepare first?", "Choose frequent questions and a few exceptions. Put the current answers in a spreadsheet, then test them with the words customers actually use."],
        ["Can we serve customers overseas?", "Language coverage can be configured for your customers. Bring the same question in different languages and check each answer against company policy."],
        ["When does an agent take over?", "A question outside the policy can trigger a handoff if the assistant’s confidence drops below the configured threshold. The conversation follows the customer."],
        ["How can a manager improve answers?", "Review unanswered questions in the weekly report. If shoppers repeatedly ask about island shipping, add the delivery terms and test those questions again."],
      ],
    },
    zh: {
      headline: "客服換人接手，顧客不用重說一遍。",
      summary: "AI 智慧客服助理全天候依照店家規定回答問題。遇到需要專人判斷的情況，客服人員可以直接接著原本的對話處理。",
      context: "一件外套的退貨過程",
      steps: [
        { label: "顧客提問", prompt: "這件外套還能退嗎？", body: "顧客想退一件沒穿過的外套。切換收貨天數，看看客服的回覆會怎麼改變。" },
        { label: "查詢規定", prompt: "退貨規定怎麼寫？", body: "助理核對店家的退貨期限，並附上出處，方便顧客確認下一步。" },
        { label: "專人接手", prompt: "如果拉鍊壞了呢？", body: "顧客提到外套的拉鍊壞了。客服人員可以看到訂單編號、損壞描述和完整對話，接手處理例外情況。" },
      ],
      questions: [
        ["一開始要準備哪些資料？", "挑出常見問題和幾個例外情況，在試算表整理現行規定，再用顧客實際會問的句子測試。"],
        ["可以服務海外顧客嗎？", "可以依照客群設定不同語言。示範時可以帶同一個問題的不同語言版本，確認各語言的回覆都符合公司規定。"],
        ["哪些情況會由專人接手？", "問題超出規定範圍，且助理的信心分數低於設定門檻時，就會連同對話內容一起轉交真人客服。"],
        ["主管如何改善回覆品質？", "從週報查看尚未解答的問題。若顧客反覆詢問離島配送，就可以補上配送規定，再用相同問題測試。"],
      ],
    },
  },
  pulse: {
    related: ["ai-customer-assistant", "stridebrain"],
    en: {
      headline: "Set ad spending rules from LINE.",
      summary: "Tell Pulse which Meta or Google Ads campaigns to watch. If the cost per click rises above your limit, Pulse can pause the campaign and alert your team.",
      context: "Should the spring campaign keep running?",
      steps: [
        { label: "Set a rule", prompt: "How much should we pay per click?", body: "Choose a cost per click limit for the spring campaign. Compare the rule with the actual cost in the next step." },
        { label: "Cost check", prompt: "Has the campaign crossed the limit?", body: "Pulse divides spend by clicks. A campaign pauses when cost per click exceeds your limit. Try setting it exactly at the current cost." },
        { label: "Monday report", prompt: "What should the team do next?", body: "The team reviews spend, clicks and the rule before deciding whether to restart a paused ad or revise the campaign." },
      ],
      questions: [
        ["Which platforms can I control in LINE?", "Pulse supports connected Meta and Google Ads accounts. Reports can also include Google Analytics, email and customer relationship management data."],
        ["Do I have to pause every expensive ad myself?", "Once you set a rule, Pulse can pause a campaign that exceeds the limit and alert you. Your team decides when to restart it."],
        ["When does an ad need a refresh?", "Watch how often people see an ad alongside its return on ad spend. If frequency keeps rising as returns fall, compare alternative creative."],
        ["What can we decide on Monday?", "Compare clicks and spend with conversions and leads. If visits are high but inquiries are low, check that the page delivers on the offer in the ad."],
      ],
    },
    zh: {
      headline: "用 LINE 管廣告，成本超標就暫停。",
      summary: "告訴 Pulse 要追蹤哪些 Meta 或 Google Ads 廣告活動。每次點擊成本超過上限時，就能暫停廣告並通知團隊。",
      context: "春季廣告，該繼續投放嗎？",
      steps: [
        { label: "設定規則", prompt: "每次點擊最多願意花多少？", body: "設定春季廣告的每次點擊成本上限。下一步就能比對實際成本，看看是否超過門檻。" },
        { label: "檢查成本", prompt: "廣告超過成本上限了嗎？", body: "Pulse 將廣告花費除以點擊次數，成本超過上限時就暫停。試著把上限調整到和目前成本相同。" },
        { label: "週一報告", prompt: "下週如何調整廣告？", body: "團隊一起檢視花費、點擊數與成本上限，再決定是否重啟廣告或調整活動。" },
      ],
      questions: [
        ["可以從 LINE 操作哪些平台？", "Pulse 可操作已串接的 Meta 和 Google Ads 帳戶。週報也可以整合 Google Analytics、電子郵件和客戶管理系統的資料。"],
        ["廣告成本太高時，要自己暫停嗎？", "設定好規則後，Pulse 可以在成本超過上限時暫停廣告並通知你。何時重啟由團隊決定。"],
        ["怎麼知道該換廣告素材了？", "一起看曝光頻率和廣告投資報酬率。若受眾越來越常看到同則廣告，成效卻持續下滑，就值得比較其他版本。"],
        ["週一會議能討論什麼？", "把花費、點擊數與網站轉換、潛在客戶數放在一起比較。若到站人數多卻很少人詢問，可以先確認網頁是否回應了廣告的承諾。"],
      ],
    },
  },
  "ai-knowledge-assistant": {
    related: ["ai-customer-assistant", "stridebrain"],
    en: {
      headline: "Get the answer and the exact page.",
      summary: "Employees ask in their own words. AI Knowledge Assistant searches company documents they can access and links to the relevant passage for verification.",
      context: "A business trip to Taichung",
      steps: [
        { label: "Ask", prompt: "How much can I spend on a hotel?", body: "An employee planning a business trip needs the hotel allowance. Change the length of the stay to check the total." },
        { label: "Check source", prompt: "Where is that written?", body: "The assistant cites the exact policy section. Open the citation to check the nightly limit and how reimbursement works." },
        { label: "Exception", prompt: "Who can approve a higher rate?", body: "The policy doesn’t name an approver for higher rates. Repeated questions flag this gap for the document owner." },
      ],
      questions: [
        ["Which documents should we start with?", "Choose a process that generates frequent questions, such as expenses. Start with the current policy, attachments and diagrams."],
        ["Will everyone get the same answer?", "Answers depend on which documents the employee can access. Two departments with different procedures can check their respective sources."],
        ["What if the policy leaves something out?", "Three low-confidence answers on one topic can alert the document owner to the gap. For a missing approval limit, the team might add a table of approval authorities."],
        ["How do we interpret coverage?", "Coverage measures the share of questions the assistant could answer confidently. To check accuracy, compare a sample of answers with the cited passages."],
      ],
    },
    zh: {
      headline: "問一句，就能翻到規定那一頁。",
      summary: "同事用平常說話的方式提問，AI 知識助理會從他有權查看的公司文件找出答案，並附上章節與頁碼，方便直接核對原文。",
      context: "台中出差，能報多少住宿費？",
      steps: [
        { label: "提出問題", prompt: "這次的住宿費能報多少？", body: "同事準備到台中出差，想知道住宿費能報多少。調整住宿晚數，看看可申請的總額。" },
        { label: "核對來源", prompt: "哪一條規定有寫？", body: "助理指出規定所在的章節與頁碼。打開引用的條文，核對每晚上限和核銷方式。" },
        { label: "確認例外", prompt: "住宿費超額，該找誰核准？", body: "差旅辦法沒有列出超額核准人。同一問題反覆出現時，系統會通知文件負責人補上說明。" },
      ],
      questions: [
        ["第一批文件該怎麼選？", "挑一項同事經常詢問的流程，例如報帳，準備現行辦法、附件與流程圖。"],
        ["不同部門會看到同一個答案嗎？", "要看雙方能查閱哪些文件。若兩個部門適用不同作業流程，可以各自開啟引用文件，核對自己應遵循的步驟。"],
        ["如果規定沒有寫清楚呢？", "同一個主題出現三次信心不足的回答時，系統可提醒文件負責人。例如缺少超額核准人，就能優先補上核准權限表。"],
        ["怎麼解讀每週涵蓋率？", "涵蓋率代表助理有把握回答的問題占多少比例。若要評估回答是否正確，還可以抽查幾個問題，逐一核對引用原文。"],
      ],
    },
  },
};
