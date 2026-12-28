"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { serviceInquiries, type InquiryId } from "@/content/serviceInquiries";
import styles from "./ContactForm.module.css";

export type FormLabels = {
  name: string;
  email: string;
  company: string;
  interest: string;
  message: string;
  submit: string;
  sending: string;
  successTitle: string;
  successBody: string;
  errorMsg: string;
};

export type InterestOption = { value: string; label: string };

// Maps a product-page slug (?p=atlas-eip) to the matching dropdown value.
const SLUG_TO_INTEREST: Record<string, string> = {
  "atlas-eip": "Atlas EIP",
  "lyra-ai": "LyraAI",
  "edusense-ai": "EduSense AI",
  "ai-customer-assistant": "AI Customer Assistant",
  pulse: "Pulse",
  "ai-knowledge-assistant": "AI Knowledge Assistant",
  stridebrain: "AI 營運大腦",
  construction: "Construction data services",
  "spatial-lab": "Spatial Lab",
  "ai-zhanggui": "AI 營運大腦", // Keep existing campaign links and submission values compatible.
};

type Intro = {
  eyebrow: string;
  title: string;
  lead: string;
  expect: string[];
  formTitle: string;
};

type ContactCopy = Intro & {
  altLabel: string;
  lineLabel: string;
  labels: FormLabels;
  interestOptions: InterestOption[];
};

type ProjectCopy = Intro & {
  company: string;
  interest: string;
  data: string;
  dataHint: string;
  output: string;
  outputHint: string;
  deadline: string;
  deadlineHint: string;
  privacy: string;
  submit: string;
  successBody: string;
};

// Specific services share the existing construction inbox.
type Inquiry = Pick<ProjectCopy, "eyebrow" | "title" | "lead" | "dataHint" | "outputHint"> & Partial<ProjectCopy>;

export default function ContactForm({ endpoint, lineUrl, content, project: generalProject, inquiries }: {
  endpoint: string;
  lineUrl: string;
  content: ContactCopy;
  project: ProjectCopy;
  inquiries: Record<InquiryId, Inquiry>;
}) {
  const query = useSearchParams();
  const slug = query.get("p") ?? "";
  const interest = Object.prototype.hasOwnProperty.call(SLUG_TO_INTEREST, slug)
    ? SLUG_TO_INTEREST[slug] : "";
  const engineering = interest === SLUG_TO_INTEREST.construction;
  const service = engineering ? serviceInquiries.find(s => s.id === query.get("service")) : undefined;
  const project = service ? { ...generalProject, ...inquiries[service.id] } : generalProject;
  const intro = engineering ? project : content;
  const choices = content.interestOptions.flatMap(o => o.value === SLUG_TO_INTEREST.construction
    ? [o, ...serviceInquiries.map(({ id }) => ({ value: id, label: inquiries[id].eyebrow }))] : [o]);
  const labels = content.labels;
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [form, setForm] = useState({
    name: "", email: "", company: "", message: "", _gotcha: "",
    data: "", output: "", deadline: "",
  });

  // The language switch carries the query string, including manual selections.
  function selectInterest(value: string) {
    const selected = serviceInquiries.find(s => s.id === value);
    const key = selected ? "construction" :
      Object.keys(SLUG_TO_INTEREST).find(k => SLUG_TO_INTEREST[k] === value);
    const url = new URL(window.location.href);
    if (key) url.searchParams.set("p", key);
    else url.searchParams.delete("p");
    if (selected) url.searchParams.set("service", selected.id);
    else url.searchParams.delete("service");
    window.history.replaceState(null, "", url);
    setStatus("idle");
  }

  const update =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form._gotcha) {
      setStatus("ok");
      return;
    }
    setStatus("sending");

    // Keep the original submission fields. Never send drafts from the other mode.
    const { name, email, company, _gotcha } = form;
    const message = engineering ? [
      ...(service ? [project.eyebrow, ""] : []),
      project.data, form.data.trim(), "",
      project.output, form.output.trim(),
      ...(form.deadline.trim() ? ["", project.deadline, form.deadline.trim()] : []),
    ].join("\n") : form.message;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, company, interest, message, _gotcha }),
      });
      setStatus(res.ok ? "ok" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="wrap contact-grid">
      <div className="contact-info">
        <span className="eyebrow">{intro.eyebrow}</span>
        <h1>{intro.title}</h1>
        <p className="lead">{intro.lead}</p>
        <ul className="expect">
          {intro.expect.map(item => <li key={item}>{item}</li>)}
        </ul>
        <div className="alt-contact">
          <span className="alt-label">{content.altLabel}</span>
          <a href="mailto:hello@primestrideai.com" className="alt-btn">✉&nbsp; hello@primestrideai.com</a>
          <a href={lineUrl} className="alt-btn line" target="_blank" rel="noreferrer">{content.lineLabel}</a>
        </div>
      </div>
      <div className={`contact-card ${styles.card}`} id="project-inquiry" tabIndex={-1}>
        <h2 aria-live="polite">{intro.formTitle}</h2>
        {status === "ok" ? (
          <div className="form-success" role="status">
            <h3>{labels.successTitle}</h3>
            <p>{engineering ? project.successBody : labels.successBody}</p>
          </div>
        ) : (
          <form className={`contact-form ${engineering ? styles.project : ""}`} onSubmit={submit}>
            <label>
              {labels.name}
              <input autoComplete="name" required value={form.name} onChange={update("name")} />
            </label>
            <label>
              {labels.email}
              <input autoComplete="email" required type="email" value={form.email} onChange={update("email")} />
            </label>
            <label>
              {engineering ? project.company : labels.company}
              <input autoComplete="organization" value={form.company} onChange={update("company")} />
            </label>
            <label>
              {engineering ? project.interest : labels.interest}
              <select value={service?.id ?? interest} disabled={status === "sending"} onChange={e => selectInterest(e.target.value)}>
                {choices.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            {engineering ? (
              <>
                <label>
                  {project.data}
                  <input required pattern=".*\S.*" placeholder={project.dataHint}
                    value={form.data} onChange={update("data")} />
                </label>
                <label>
                  {project.output}
                  <input required pattern=".*\S.*" placeholder={project.outputHint}
                    value={form.output} onChange={update("output")} />
                </label>
                <label>
                  {project.deadline}
                  <input placeholder={project.deadlineHint} value={form.deadline} onChange={update("deadline")} />
                </label>
                <p className={styles.privacy}>{project.privacy}</p>
              </>
            ) : (
              <label>
                {labels.message}
                <textarea required rows={4} value={form.message} onChange={update("message")} />
              </label>
            )}
            {/* Honeypot — hidden from humans, catches bots. Do not remove. */}
            <input type="text" name="_gotcha" className="hp-field" tabIndex={-1}
              autoComplete="off" aria-hidden="true" value={form._gotcha} onChange={update("_gotcha")} />
            {status === "error" && <p className="form-error" role="alert">{labels.errorMsg}</p>}
            <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
              {status === "sending" ? labels.sending : engineering ? project.submit : labels.submit}
              <span className="chev" aria-hidden="true">›</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
