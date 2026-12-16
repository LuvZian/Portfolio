"use client";

import { useActiveSection } from "@/components/site-client";

export function CaseNav({ sections }: { sections: { id: string; title: string }[] }) {
  const active = useActiveSection(sections.map(({ id }) => id));
  return <nav className="case-nav" aria-label="케이스 스터디 목차">
    <p className="eyebrow">ON THIS PAGE</p>
    <ol>{sections.map(({ id, title }) => <li key={id}><a href={`#${id}`} aria-current={active === id ? "location" : undefined}>{title}</a></li>)}</ol>
  </nav>;
}
