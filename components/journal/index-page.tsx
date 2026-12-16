import Link from "next/link";
import { ArrowLeft, Rss } from "lucide-react";
import { SectionHeading } from "@/components/presentation";
import { JournalFilters } from "@/components/journal/list";
import { journalEntries } from "@/lib/content/journal";

export function JournalIndex({ title = "Dev Journal", category, tag }: {
  title?: string; category?: string; tag?: string;
}) {
  return <main id="main" className="shell subpage journal-page page-enter">
    {(category || tag) && <Link className="text-link back-link" href="/journal/"><ArrowLeft size={16} /> Dev Journal</Link>}
    <SectionHeading title={title} as="h1" />
    <p className="journal-intro">배움과 고민, 시행착오를 기록하는 개발 일지.</p>
    <JournalFilters entries={journalEntries()} initialCategory={category} initialTag={tag} />
    <a className="text-link journal-rss" href="/journal/rss.xml"><Rss size={16} aria-hidden="true" /> RSS</a>
  </main>;
}
