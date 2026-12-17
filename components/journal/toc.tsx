"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "@/components/locale";
import { useActiveSection } from "@/components/use-active-section";

export type JournalHeading = { id: string; title: string; level: 2 | 3 };

export function JournalToc({ headings }: { headings: JournalHeading[] }) {
  const t = useT();
  const ids = useMemo(() => headings.map(heading => heading.id), [headings]);
  const active = useActiveSection(ids);
  const container = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const groups: { heading: JournalHeading; children: JournalHeading[] }[] = [];
  for (const heading of headings) {
    const previous = groups.at(-1);
    if (heading.level === 3 && previous?.heading.level === 2) previous.children.push(heading);
    else groups.push({ heading, children: [] });
  }

  useEffect(() => {
    for (const nav of container.current?.querySelectorAll("nav") ?? []) {
      const item = nav.querySelector<HTMLElement>('[aria-current="location"], [data-active-group]');
      if (!item?.getClientRects().length) continue;
      const bounds = nav.getBoundingClientRect();
      const row = item.getBoundingClientRect();
      if (row.top < bounds.top) nav.scrollTop += row.top - bounds.top - 6;
      if (row.bottom > bounds.bottom) nav.scrollTop += row.bottom - bounds.bottom + 6;
    }
  }, [active, collapsed]);

  function link(heading: JournalHeading) {
    return <a href={`#${encodeURIComponent(heading.id)}`} aria-current={active === heading.id ? "location" : undefined}>{heading.title}</a>;
  }

  function menu() {
    return <nav aria-label={t("게시글 목차")}>
      <ol>{groups.map(({ heading, children }) => {
        const expanded = !collapsed.includes(heading.id);
        return <li key={heading.id} className={heading.level === 3 ? "journal-toc-child" : undefined}>
          <div className="journal-toc-row" data-active-group={!expanded && children.some(child => child.id === active) || undefined}>
            {link(heading)}
            {children.length > 0 && <button type="button" aria-expanded={expanded}
              aria-label={`${t(expanded ? "하위 목차 접기" : "하위 목차 펼치기")} · ${heading.title}`}
              onClick={() => setCollapsed(current => expanded ? [...current, heading.id] : current.filter(id => id !== heading.id))}>
              <ChevronDown size={16} aria-hidden="true" />
            </button>}
          </div>
          {expanded && children.length > 0 && <ol>{children.map(child => <li key={child.id} className="journal-toc-child">{link(child)}</li>)}</ol>}
        </li>;
      })}</ol>
    </nav>;
  }

  return <div className="journal-toc" ref={container}>
    <div className="journal-toc-desktop">
      <p className="eyebrow">{t("게시글 목차")}</p>{menu()}
    </div>
    <details className="journal-toc-mobile">
      <summary>{t("게시글 목차")} <ChevronDown size={16} aria-hidden="true" /></summary>{menu()}
    </details>
  </div>;
}
