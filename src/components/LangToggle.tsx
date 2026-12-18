"use client";

import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/i18n";
import StrideIcon from "./StrideIcon";
import s from "./Navigation.module.css";

export default function LangToggle({ locale, onChange }: { locale: Locale; onChange: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const zh = locale === "zh";
  const other = zh ? "en" : "zh";

  function switchLanguage() {
    // Carry product preselection and section links across the locale boundary.
    const target = path.replace(/^\/(en|zh)(?=\/|$)/, `/${other}`);
    onChange();
    router.push(target + window.location.search + window.location.hash, { scroll: false });
  }

  return (
    <button type="button" onClick={switchLanguage} className={s.language}
      aria-label={zh ? "Switch to English" : "切換至繁體中文"}>
      <StrideIcon name="world" />
      <span className={s.both}><b className={zh ? s.chosen : ""}>繁中</b> / <b className={zh ? "" : s.chosen}>EN</b></span>
      <span className={s.other}>{zh ? "EN" : "繁中"}</span>
    </button>
  );
}
