"use client";

import Link from "next/link";
import { useActiveSection } from "@/components/site-client";

export function CaseNav({ sections, label = "케이스 스터디 목차" }: { sections: { id: string; title: string }[]; label?: string }) {
  const active = useActiveSection(sections.map(({ id }) => id));
  return <nav className="case-nav" aria-label={label}>
    <p className="eyebrow">ON THIS PAGE</p>
    <ol>{sections.map(({ id, title }) => <li key={id}><Link href={`#${id}`} aria-current={active === id ? "location" : undefined}>{title}</Link></li>)}</ol>
  </nav>;
}
