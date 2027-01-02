import { brand } from "@/content/brand";
import Link from "next/link";
import { catalog } from "@/content/catalog";
import type { Locale } from "@/i18n";
import type { Dictionary } from "@/dictionaries/en";

export default function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const base = `/${locale}`;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <Link href={base} className="brand"><span className="mark"><i /><i /><i /></span> PrimeStride&nbsp;AI</Link>
            <p className="fdesc">{locale === "zh" ? "我們在台北，為企業與學校開發 AI 產品與客製軟體。" : "AI products and custom software for businesses and schools, built in Taipei."}</p>
            <Link href={base+"/services"} className="fdesc">{brand[locale].positioning}</Link>
          </div>
          <div className="foot-col">
            <h4>{dict.footer.productsTitle}</h4>
            {catalog(locale).map((p) => (
              <Link key={p.slug} href={p.href}>{p.name}</Link>
            ))}
          </div>
          <div className="foot-col">
            <h4>{dict.footer.platformTitle}</h4>
            <Link href={`${base}#platform`}>{dict.footer.howItWorks}</Link>
            <Link href={`${base}#pillars`}>{dict.footer.fivePillars}</Link>
            <Link href={`${base}#connections`}>{dict.footer.compounds}</Link>
            <Link href={`${base}/stridebrain`}>{locale === "zh" ? "AI 營運大腦" : "StrideBrain"}</Link>
          </div>
          <div className="foot-col">
            <h4>{dict.footer.companyTitle}</h4>
            <Link href={`${base}/contact`}>{dict.footer.contact}</Link>
            <Link href={`${base}/services`}>{locale === "zh" ? "工程影像與圖資服務" : "Construction data services"}</Link>
            <Link href={`${base}/about`}>{locale === "zh" ? "關於首越" : "About PrimeStride"}</Link>
            <a href="mailto:hello@primestrideai.com">hello@primestrideai.com</a>
          </div>
        </div>
        <div className="foot-bot">
          <span>© 2026 PrimeStride AI · 首越人工智慧</span>
          <span>{dict.footer.location}</span>
        </div>
      </div>
    </footer>
  );
}
