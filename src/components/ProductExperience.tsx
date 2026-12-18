"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import type { ProductSlug } from "@/content/catalog";
import type { ProductStory } from "@/content/product-stories";
import ProductJourney from "@/components/ProductJourney";
import StrideIcon from "@/components/StrideIcon";

type SceneProps = {
  step: number;
  t: (en: string, zh: string) => string;
};

function Options({ items, value, onChoose }: {
  items: string[];
  value: number;
  onChoose: (index: number) => void;
}) {
  return (
    <div className="pd-options">
      {items.map((item, index) => (
        <button key={item} type="button" aria-pressed={index === value} onClick={() => onChoose(index)}>
          {item}
        </button>
      ))}
    </div>
  );
}

function Rows({ data }: { data: [string, string][] }) {
  return (
    <dl className="pd-rows">
      {data.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}

function Leave({ step, t }: SceneProps) {
  const [index, setIndex] = useState(0);
  const [approved, setApproved] = useState(false);
  const days = [1, 3, 5, 8][index];
  const format = (n: number) => t(n + (n === 1 ? " day" : " days"), n + " 天");
  const remaining = format(8 - days);
  if (step === 0) return (
    <>
      <strong>{t("Working days off", "請假天數")}</strong>
      <Options items={[1, 3, 5, 8].map(format)} value={index} onChoose={i => {
        setIndex(i);
        setApproved(false);
      }} />
      <p className="pd-bubble">{t(
        `I’d like to take ${format(days)} of annual leave starting next Friday.`,
        `我想從下週五開始請 ${format(days)}特休。`
      )}</p>
    </>
  );
  if (step === 1) return (
    <Rows data={[
      [t("Available", "目前可用"), format(8)],
      [t("Requested", "本次申請"), "− " + format(days)],
      [t("After approval", "核准後剩餘"), remaining],
    ]} />
  );
  return (
    <>
      <Rows data={[
        [t("Annual leave", "特休"), t("Next Friday", "下週五起") + " · " + format(days)],
        [t("Manager decision", "主管簽核"), approved ? t("Approved", "已核准") : t("Pending", "待簽核")],
      ]} />
      {approved ? <p>{t("New balance", "特休餘額") + " · " + remaining}</p> :
        <button type="button" className="btn btn-primary" onClick={() => setApproved(true)}>
          {t("Approve sample request", "核准示範假單")}
        </button>}
    </>
  );
}

function Interview({ step, t }: SceneProps) {
  const [attempt, setAttempt] = useState(0);
  const answers = [
    t("I encouraged everyone to work harder. We managed to catch up.", "我鼓勵大家一起努力，最後順利趕上進度。"),
    t("I split testing between two teams so they could work in parallel. We saved three days and shipped on time.", "我把測試分給兩組同步進行，省下三天，最後準時交付。"),
  ];
  if (step === 0) return (
    <>
      <strong>{t("Candidate", "應徵者")}</strong>
      <p className="pd-bubble">{answers[0]}</p>
      <strong>{t("LyraAI follow-up", "LyraAI 追問")}</strong>
      <p>{t("What did you personally change, and how much time did it save?", "你自己改變了哪些做法？這樣省下了多少時間？")}</p>
    </>
  );
  return (
    <>
      <Options items={[t("First attempt", "第一次"), t("Second attempt", "第二次")]} value={attempt} onChoose={setAttempt} />
      <p className="pd-bubble">{answers[attempt]}</p>
      {step === 1 ? <p>{attempt
        ? t("You explained the decision and measured the result. What trade-off did you consider?", "你說明了決策和量化的結果。當時有哪些取捨？")
        : t("“Encouraged” leaves your role unclear. Give one decision you made and its impact.", "「鼓勵」沒有說明你的角色。請舉出一個你做的決定和帶來的影響。")}</p> :
        <Rows data={[
          [t("Specific actions", "具體行動"), attempt ? "8 / 10" : "4 / 10"],
          [t("Evidence of impact", "成果佐證"), attempt ? "9 / 10" : "5 / 10"],
          [t("Next practice", "下次練習"), attempt ? t("Trade-offs", "說明取捨") : t("Your contribution", "個人貢獻")],
        ]} />}
    </>
  );
}

function Lesson({ step, t }: SceneProps) {
  const [answer, setAnswer] = useState(-1);
  const [reviewed, setReviewed] = useState(false);
  const problem = t("Now try NT$200. After the same two changes, what’s the price?", "換成 200 元，一樣先漲一成再降一成，最後是多少？");
  if (step === 0) return (
    <>
      <strong>{t("Lesson 4 · 12:36 · Percentages", "第 4 課 · 12:36 · 百分比")}</strong>
      <p>{t("The 10% discount is on NT$110. That takes NT$11 off, leaving NT$99.", "漲價後是 110 元，降價的一成是 11 元，所以最後是 99 元。")}</p>
      <strong>{problem}</strong>
      <Options items={["NT$180", "NT$198", "NT$200"]} value={answer} onChoose={setAnswer} />
      {answer >= 0 && <p>{answer === 1
        ? t("Correct. NT$220 less NT$22 is NT$198.", "答對了，220 元減 22 元等於 198 元。")
        : t("Start with NT$220 after the increase. What’s 10% of NT$220? Try again.", "漲價後是 220 元。220 元的一成是多少？再試一次。")}</p>}
    </>
  );
  if (step === 1) return (
    <>
      <Rows data={[[t("Chose NT$100", "選了 100 元"), "12 / 30"]]} />
      <strong>{t("Draft question · Class handout", "講義出題 · 草稿")}</strong>
      <p>{problem}</p>
      {reviewed ? <p className="pd-bubble">{t("Reviewed · Ready to share with Class A", "已確認 · 可發給甲班練習")}</p> :
        <button type="button" className="btn btn-primary" onClick={() => setReviewed(true)}>
          {t("Approve question", "確認題目")}
        </button>}
    </>
  );
  return (
    <>
      <strong>{t("Chose the original price · 31 of 90", "選了原價 · 共 90 人中有 31 人")}</strong>
      {[12, 10, 9].map((n, index) => (
        <div key={n} className="pd-result">
          <span>{t(["Class A", "Class B", "Class C"][index], ["甲班", "乙班", "丙班"][index])}</span>
          <div><span style={{ width: (100 * n / 30) + "%" }} /></div>
          <b>{n} / 30</b>
        </div>
      ))}
      <p>{t("Review topic for all three classes — which amount does the percentage apply to?", "建議跨班複習「計算百分比時，要用哪一個數字當基準？」")}</p>
    </>
  );
}

function Return({ step, t }: SceneProps) {
  const [date, setDate] = useState(0);
  const dates = [t("4 days ago", "4 天前"), t("16 days ago", "16 天前")];
  const reply = date
    ? t("That’s outside our standard return window. I can ask a team member to review your order.", "已超過一般退貨期限，我可以轉請專人確認訂單。")
    : t("Yes, this falls within the return window. Please keep the tags on and include your order number.", "還在退貨期限內。請保留吊牌，並附上訂單編號。");
  if (step === 2) return (
    <>
      <strong>{t("Support queue · #A-102", "客服待處理 · #A-102")}</strong>
      <Rows data={[
        [t("Delivery", "收貨時間"), dates[date]],
        [t("Item", "商品"), t("Unworn jacket", "未穿過的外套")],
        [t("Issue", "問題"), t("Broken zipper", "拉鍊損壞")],
      ]} />
      <details><summary>{t("Show conversation", "查看對話")}</summary>
        <p>{t("Can I return this jacket?", "我可以退這件外套嗎？")}</p>
        <p className="pd-bubble">{reply}</p>
        <p>{t("I’ve just noticed the zipper is broken.", "我剛發現拉鍊壞了。")}</p>
      </details>
    </>
  );
  return (
    <>
      <strong>{t("Order #A-102 · Delivered", "訂單 #A-102 · 收貨時間")}</strong>
      <Options items={dates} value={date} onChoose={setDate} />
      <p className="pd-bubble">{reply}</p>
      {step === 1 && <details><summary>{t("Read return policy · §2", "查看退貨規定 · 第 2 條")}</summary>
        <p>{t("For unworn items with the tags attached, request a return within 14 days of delivery. Contact our team about damaged items.", "未穿用且吊牌完整的商品，可於收貨後 14 天內申請退貨。瑕疵品請洽客服。")}</p>
      </details>}
    </>
  );
}

function Campaign({ step, t }: SceneProps) {
  const [index, setIndex] = useState(0);
  const thresholds = [30, 32, 35];
  const limit = thresholds[index];
  const cpc = 3200 / 100;
  return (
    <>
      {step < 2 && <>
        <strong>{t("Cost per click limit", "每次點擊成本上限")}</strong>
        <Options items={thresholds.map(n => "NT$" + n)} value={index} onChoose={setIndex} />
      </>}
      {step === 0 ? <p className="pd-bubble">{t(
        `Pause the spring campaign if the cost per click goes above NT$${limit}.`,
        `春季廣告每次點擊成本超過 ${limit} 元就暫停。`
      )}</p> : <>
        <Rows data={[
          [t("Spend / clicks", "花費／點擊數"), "NT$3,200 / 100"],
          [t("Cost per click", "每次點擊成本"), "NT$" + cpc],
          [t("Limit", "成本上限"), "NT$" + limit],
          [t("Spring campaign", "春季廣告"), cpc > limit ? t("Paused", "已暫停") : t("Running", "投放中")],
        ]} />
        {step === 2 && <p>{cpc > limit
          ? t("Check targeting and creative before restarting.", "重啟廣告之前，先檢查受眾和素材。")
          : t("Costs are within the limit. Check how many clicks led to orders.", "成本在上限內，再確認有多少點擊轉成訂單。")}</p>}
      </>}
    </>
  );
}

function Travel({ step, t }: SceneProps) {
  const [index, setIndex] = useState(1);
  const total = "NT$" + ((index + 1) * 3000).toLocaleString("en-US");
  if (step === 2) return (
    <>
      <p className="pd-bubble">{t("Who approves a room over NT$3,000 a night?", "住宿每晚超過 3,000 元，要找誰核准？")}</p>
      <Rows data={[
        [t("Unclear answers", "未明確回答"), t("3 this week", "本週 3 次")],
        [t("Document owner", "文件負責人"), t("Finance team notified", "已通知財務部")],
      ]} />
      <p>{t("Suggested update — add an approval table to the travel policy.", "建議在差旅辦法中加上核准權限表。")}</p>
    </>
  );
  return (
    <>
      <strong>{t("Nights in Taichung", "台中住宿晚數")}</strong>
      <Options items={[t("1 night", "1 晚"), t("2 nights", "2 晚"), t("3 nights", "3 晚")]} value={index} onChoose={setIndex} />
      <Rows data={[[t("Nightly limit", "每晚上限"), "NT$3,000"], [t("Maximum claim", "核銷上限"), total]]} />
      {step === 1 && <details><summary>{t("Travel policy · §4.2 · p. 3", "差旅辦法 · 第 4.2 條 · 第 3 頁")}</summary>
        <p>{t("Claim actual lodging expenses with a receipt. The nightly limit is NT$2,400 or NT$3,000 in special municipalities, including Taichung.", "國內住宿費需檢附收據，按實際支出核銷。每晚上限 2,400 元，台中等直轄市上限 3,000 元。")}</p>
      </details>}
    </>
  );
}

const scenes = {
  "atlas-eip": Leave,
  "lyra-ai": Interview,
  "edusense-ai": Lesson,
  "ai-customer-assistant": Return,
  pulse: Campaign,
  "ai-knowledge-assistant": Travel,
};

type Props = { slug: ProductSlug; locale: Locale; name: string; steps: ProductStory["steps"] };

export default function ProductExperience({ slug, locale, name, steps }: Props) {
  const [step, setStep] = useState(0);
  const [session, setSession] = useState(0);
  const t = (en: string, zh: string) => locale === "zh" ? zh : en;
  const Scene = scenes[slug];
  const last = step === steps.length - 1;

  return (
    <>
      <ProductJourney steps={steps} active={step} onChange={setStep} />
      <div className="pd-example" id="product-example">
        <div className="pd-narrative">
          <h3>{steps[step].prompt}</h3>
          <p>{steps[step].body}</p>
          <button type="button" className="pd-link" onClick={() => {
            if (last) setSession(session + 1);
            setStep(last ? 0 : step + 1);
          }}>
            {last ? t("Start again", "重新體驗") : steps[step + 1].label}
            <StrideIcon name={last ? "previous" : "next"} />
          </button>
        </div>
        <div className="pd-panel">
          <div className="pd-panel-head">
            <StrideIcon name={slug} /><b>{name}</b><span>{t("Sample data", "示範資料")}</span>
          </div>
          <div className="pd-panel-content" aria-live="polite">
            <Scene key={session} step={step} t={t} />
          </div>
        </div>
      </div>
    </>
  );
}
