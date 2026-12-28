"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n";
import type { Dictionary } from "@/dictionaries/en";
import { serviceInquiries } from "@/content/serviceInquiries";
import { catalog } from "@/content/catalog";
import LangToggle from "./LangToggle";
import StrideIcon from "./StrideIcon";
import s from "./Navigation.module.css";

export default function Nav({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [menu, setMenu] = useState(false);
  const [products, setProducts] = useState(false);
  const header = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const mobile = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const base = `/${locale}`;
  const zh = locale === "zh";
  const services = pathname === `${base}/services` || pathname.startsWith(`${base}/services/`);
  const service = services && serviceInquiries.find(({ slug }) => pathname === `${base}/services/${slug}`);
  const booking = `${base}/contact` + (service ? `?p=construction&service=${service.id}` :
    services ? "?p=construction" :
    pathname.endsWith("/stridebrain") ? "?p=stridebrain" :
    pathname.includes("/products/") ? "?p=" + pathname.split("/").pop() : "");
  const onContact = pathname === `${base}/contact`;
  const action = service ? service[locale] :
    services ? (zh ? "討論專案" : "Project inquiry") :
    onContact ? (zh ? "聯絡我們" : "Contact us") : null;
  const destination = onContact ? "#project-inquiry" : booking;
  const close = () => { setMenu(false); setProducts(false); };

  useEffect(close, [pathname]);
  useEffect(() => {
    if (!menu && !products) return;
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
    }
    const breakpoint = window.matchMedia("(max-width: 980px)");
    breakpoint.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [menu, products]);

  function escape(e: React.KeyboardEvent) {
    if (e.key !== "Escape") return;
    if (products) {
      setProducts(false);
      trigger.current?.focus();
    } else if (menu) {
      close();
      mobile.current?.focus();
    }
  }

  return (
    <header className={s.header} ref={header} onKeyDown={escape}>
      <div className={s.inner}>
        <Link href={base} onClick={close} className={s.brand}>
          <span className={s.mark} aria-hidden="true"><i /><i /><i /></span>
          <strong>PrimeStride AI</strong><small>首越人工智慧</small>
        </Link>
        <button type="button" className={s.mobile} ref={mobile} aria-expanded={menu}
          aria-label={zh ? "選單" : "Menu"} aria-controls="main-navigation"
          onClick={() => menu ? close() : setMenu(true)}>
          <StrideIcon name={menu ? "close" : "menu"} />
        </button>
        <nav id="main-navigation" aria-label={zh ? "主要導覽" : "Main navigation"}
          className={s.links} data-open={menu}>
          <div onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setProducts(false);
          }}>
            <button type="button" className={s.trigger} ref={trigger}
              aria-expanded={products} aria-controls="product-dropdown"
              onClick={() => setProducts(value => !value)}>
              {dict.nav.products}<StrideIcon name="chevron" />
            </button>
            <div className={s.dropdown} id="product-dropdown" hidden={!products}>
              {catalog(locale).map(item => (
                <Link key={item.slug} href={item.href} onClick={close}
                  aria-current={pathname === item.href ? "page" : undefined}>
                  <StrideIcon name={item.slug} />
                  <span><strong>{item.name}</strong><small>{item.area}</small></span>
                </Link>
              ))}
              <Link className={s.all} href={`${base}/products`} onClick={close}>
                {zh ? "查看全部產品" : "View all products"} <StrideIcon name="next" />
              </Link>
            </div>
          </div>
          <Link href={`${base}/services`} onClick={close} aria-current={services ? "page" : undefined}>
            {zh ? "工程服務" : "Services"}
          </Link>
          <Link href={`${base}#solutions`} onClick={close}>{zh ? "解決方案" : "Solutions"}</Link>
          <Link href={`${base}/stridebrain`} className={s.brain} onClick={close}
            aria-current={pathname === `${base}/stridebrain` ? "page" : undefined}>
            {zh ? "AI 營運大腦" : "StrideBrain"}
          </Link>
          <Link href={`${base}/about`} onClick={close}
            aria-current={pathname === `${base}/about` ? "page" : undefined}>
            {zh ? "關於首越" : "About"}
          </Link>
          <Link href={destination} className={s.smallContact} onClick={close}>{action ?? dict.nav.contact}</Link>
        </nav>
        <div className={s.actions}>
          <LangToggle locale={locale} onChange={close} />
          <Link className={s.demo} onClick={close} href={destination}>
            {action ?? (zh ? "預約示範" : "Book a demo")} <StrideIcon name="diagonal" />
          </Link>
        </div>
      </div>
    </header>
  );
}
