import { ActionLink } from "@/components/ui-links";
import { BookOpenText, Rss } from "lucide-react";
import { SectionHeading } from "@/components/presentation";
import { JournalFilters } from "@/components/journal/list";
import { journalEntries } from "@/lib/content/journal";

export function JournalIndex({ title = "Dev Journal", category, tag }: {
  title?: string; category?: string; tag?: string;
}) {
  const entries = journalEntries();
  return <main id="main" className={`shell subpage journal-page${entries.length ? "" : " journal-page-empty"}`}>
    {(category || tag) && <ActionLink className="back-link" href="/journal/" arrow="left">Dev Journal</ActionLink>}
    <SectionHeading title={title} as="h1" />
    <p className="journal-intro">배움과 고민, 시행착오를 기록하는 개발 일지.</p>
    {entries.length
      ? <JournalFilters entries={entries} initialCategory={category} initialTag={tag} />
      : <p className="journal-empty" id="journal-search"><BookOpenText size={21} aria-hidden="true" />아직 공개된 글이 없습니다.</p>}
    <a className="text-link journal-rss" href="/journal/rss.xml"><Rss size={16} aria-hidden="true" /> RSS</a>
  </main>;
}
