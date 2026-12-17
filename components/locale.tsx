"use client";

import { flushSync } from "react-dom";
import { useEffect, useSyncExternalStore } from "react";
import { translate, type Locale } from "@/lib/i18n/messages";

const storageKey = "zian-locale";
const listeners = new Set<() => void>();
let memory: Locale | undefined;

function getLocale(): Locale {
  if (memory) return memory;
  try { return localStorage.getItem(storageKey) === "en" ? "en" : "ko"; } catch { return "ko"; }
}

const defaultLocale = (): Locale => "ko";

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}

export function useLocale() {
  return useSyncExternalStore(subscribe, getLocale, defaultLocale);
}

export function useT() {
  const locale = useLocale();
  return (value: string) => translate(locale, value);
}

export function Text({ value }: { value: string }) {
  const t = useT();
  return t(value);
}

export function DocumentLocale() {
  const locale = useLocale();
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  return null;
}

export function LanguageSwitch() {
  const locale = useLocale();
  const t = useT();

  function select(next: Locale) {
    if (next === locale) return;
    const root = document.documentElement;
    const x = window.scrollX;
    const y = window.scrollY;
    const oldAnchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none";
    memory = next;
    try { localStorage.setItem(storageKey, next); } catch { /* Keep the choice for this session. */ }
    flushSync(() => listeners.forEach(listener => listener()));
    root.lang = next;
    if (window.scrollX !== x || window.scrollY !== y) window.scrollTo({ left: x, top: y, behavior: "instant" });
    root.style.overflowAnchor = oldAnchor;
  }

  return <div className="language-switch" role="group" aria-label={t("언어 선택")}>
    <button type="button" lang="ko" aria-pressed={locale === "ko"} onClick={() => select("ko")}>KO<span className="sr-only"> 한국어</span></button>
    <span aria-hidden="true">/</span>
    <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => select("en")}>EN<span className="sr-only"> English</span></button>
  </div>;
}

export function LocaleMetadata({ title, description, verbatim = false }: { title: string; description: string; verbatim?: boolean }) {
  const locale = useLocale();
  useEffect(() => {
    const update = () => {
      const name = verbatim ? title : title.split(/( \| | · )/).map(part => translate(locale, part)).join("");
      const summary = verbatim ? description : translate(locale, description);
      if (document.title !== name) document.title = name;
      for (const [selector, value] of [
        ['meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', summary],
        ['meta[property="og:title"], meta[name="twitter:title"]', name],
        ['meta[property="og:locale"]', locale === "ko" ? "ko_KR" : "en_US"],
        ['meta[property="og:locale:alternate"]', locale === "ko" ? "en_US" : "ko_KR"],
      ]) document.querySelectorAll(selector).forEach(meta => {
        if (meta.getAttribute("content") !== value) meta.setAttribute("content", value);
      });
    };
    update();
    // Next can commit streamed metadata after the localized page has mounted.
    const observer = new MutationObserver(update);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
    return () => observer.disconnect();
  }, [locale, title, description, verbatim]);
  return null;
}

export function Labelled({ as: Tag = "section", label, children, ...props }: {
  as?: "section" | "nav"; label: string; id?: string; className?: string; children: React.ReactNode;
}) {
  const t = useT();
  return <Tag aria-label={t(label)} {...props}>{children}</Tag>;
}
