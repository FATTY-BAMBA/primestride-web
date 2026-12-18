import type { ProductSlug } from "@/content/catalog";

const paths = {
  "atlas-eip": <><circle cx="9" cy="8" r="3.7"/><path d="M2 20v-1.4c0-2.6 2-4.6 4.7-4.6h4.6c2.7 0 4.7 2 4.7 4.6V20M16 4.6a3.7 3.7 0 0 1 0 6.8M18.5 14.3c2.3.7 3.5 2 3.5 4.5V20"/></>,
  "lyra-ai": <path d="M2 10v4M6 6v12M10 3v18M14 8v8M18 5v14M22 10v4"/>,
  "edusense-ai": <path d="M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v15"/>,
  "ai-customer-assistant": <><path d="M3.6 16.4a9.5 9.5 0 1 1 4 4L2 22z"/><path d="M7 12h.1m4.9 0h.1m4.9 0h.1" strokeWidth="2.7"/></>,
  pulse: <path d="M1 12h5L9 3l6 18 3-9h5"/>,
  "ai-knowledge-assistant": <path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>,
  next: <path d="M4 12h16m-7-7 7 7-7 7"/>,
  previous: <path d="M20 12H4m7-7-7 7 7 7"/>,
  down: <path d="M12 4v16m-7-7 7 7 7-7"/>,
  diagonal: <path d="M5 19 19 5M6 5h13v13"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  world: <><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.25" ry="9.5"/><path d="M2.5 12h19"/></>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  close: <path d="M5 5l14 14M19 5 5 19"/>,
  play: <><circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M9.5 7.5v9L17 12z"/></>,
} satisfies Record<ProductSlug | string, React.ReactNode>;

export default function StrideIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
