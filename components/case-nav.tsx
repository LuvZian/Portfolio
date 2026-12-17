"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { useActiveSection } from "@/components/use-active-section";

export function CaseNav({ sections, label = "케이스 스터디 목차" }: { sections: { id: string; title: string }[]; label?: string }) {
  const ids = useMemo(() => sections.map(({ id }) => id), [sections]);
  const active = useActiveSection(ids);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const rail = nav.current;
    const link = rail?.querySelector('[aria-current="location"]');
    if (!rail || !link || rail.scrollWidth <= rail.clientWidth) return;
    const bounds = rail.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.left < bounds.left) rail.scrollLeft += item.left - bounds.left - 6;
    if (item.right > bounds.right) rail.scrollLeft += item.right - bounds.right + 6;
  }, [active]);

  return <nav ref={nav} className="case-nav" aria-label={label}>
    <p className="eyebrow">ON THIS PAGE</p>
    <ol>{sections.map(({ id, title }) => <li key={id}><Link href={`#${id}`} aria-current={active === id ? "location" : undefined}>{title}</Link></li>)}</ol>
  </nav>;
}
