import type { ReactNode } from "react";
import { TableOfContents, type SectionHeadingLink } from "@/components/table-of-contents";

export function DetailLayout({ headings, index, contentLang, children }: {
  headings: SectionHeadingLink[];
  index: { href: string; label: string };
  contentLang?: "ko" | "en";
  children: ReactNode;
}) {
  return <div className={`detail-layout${headings.length ? "" : " detail-layout-plain"}`}>
    <TableOfContents key={contentLang} headings={headings} index={index} contentLang={contentLang} />
    <div className="detail-content">{children}</div>
  </div>;
}
