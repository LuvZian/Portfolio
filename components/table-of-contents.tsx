"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/components/locale";
import { ActionLink } from "@/components/ui-links";
import { useActiveSection } from "@/components/use-active-section";

export type SectionHeadingLink = { id: string; title: string; level?: 2 | 3 };

export function TableOfContents({ headings, index, contentLang }: {
  headings: SectionHeadingLink[];
  index: { href: string; label: string };
  contentLang?: "ko" | "en";
}) {
  const t = useT();
  const ids = useMemo(() => headings.map(heading => heading.id), [headings]);
  const { active } = useActiveSection(ids);
  const container = useRef<HTMLDivElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);
  const [groupChoices, setGroupChoices] = useState<Record<string, { expanded: boolean; active: string }>>({});
  const groups: { heading: SectionHeadingLink; children: SectionHeadingLink[] }[] = [];
  for (const heading of headings) {
    const previous = groups.at(-1);
    if (heading.level === 3 && previous && previous.heading.level !== 3) previous.children.push(heading);
    else groups.push({ heading, children: [] });
  }

  function keepActiveVisible() {
    for (const nav of container.current?.querySelectorAll("nav") ?? []) {
      const item = nav.querySelector<HTMLElement>('[aria-current="location"]')
        ?? nav.querySelector<HTMLElement>('[data-active-group]');
      if (!item?.getClientRects().length) continue;
      const bounds = nav.getBoundingClientRect();
      const row = item.getBoundingClientRect();
      if (row.top < bounds.top) nav.scrollTop += row.top - bounds.top - 6;
      if (row.bottom > bounds.bottom) nav.scrollTop += row.bottom - bounds.bottom + 6;
    }
  }

  useEffect(keepActiveVisible, [active, groupChoices]);

  const title = (heading: SectionHeadingLink) => contentLang ? heading.title : t(heading.title);
  function link(heading: SectionHeadingLink, compact: boolean) {
    return <a href={`#${encodeURIComponent(heading.id)}`} lang={contentLang}
      aria-current={active === heading.id ? "location" : undefined} onClick={event => {
        if (!compact || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = document.getElementById(heading.id);
        if (mobile.current) mobile.current.open = false;
        target?.focus({ preventScroll: true });
      }}>{title(heading)}</a>;
  }

  function menu(compact: boolean) {
    return <nav aria-label={t("이 페이지의 목차")}>
      <ul role="list">{groups.map(({ heading, children }) => {
        const activeChild = children.some(child => child.id === active);
        const choice = groupChoices[heading.id];
        const expanded = activeChild && choice?.active !== active
          ? true : choice?.expanded ?? (heading.id === active || activeChild);
        return <li key={heading.id} className={heading.level === 3 ? "detail-toc-child" : undefined}>
          <div className="detail-toc-row" data-active-group={activeChild || undefined}>
            {link(heading, compact)}
            {children.length > 0 && <button type="button" aria-expanded={expanded}
              aria-label={`${t(expanded ? "하위 목차 접기" : "하위 목차 펼치기")} · ${title(heading)}`}
              onClick={() => setGroupChoices(current => ({ ...current, [heading.id]: { expanded: !expanded, active } }))}>
              <ChevronDown size={16} aria-hidden="true" />
            </button>}
          </div>
          {expanded && children.length > 0 && <ul role="list">{children.map(child => <li key={child.id} className="detail-toc-child">{link(child, compact)}</li>)}</ul>}
        </li>;
      })}</ul>
    </nav>;
  }

  return <div className="detail-toc" ref={container}>
    <ActionLink className="detail-back" href={index.href} arrow="left">{t(index.label)}</ActionLink>
    {headings.length > 0 && <>
      <div className="detail-toc-desktop">
        <p className="eyebrow">{t("이 페이지의 목차")}</p>{menu(false)}
      </div>
      <details className="detail-toc-mobile" id={contentLang ? "journal-mobile-toc" : undefined} ref={mobile} onToggle={keepActiveVisible}>
        <summary>{t("이 페이지의 목차")} <ChevronDown size={16} aria-hidden="true" /></summary>{menu(true)}
      </details>
    </>}
  </div>;
}
