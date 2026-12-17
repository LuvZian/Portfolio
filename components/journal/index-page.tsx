import { ActionLink } from "@/components/ui-links";
import { LocaleMetadata, Text } from "@/components/locale";
import { Rss } from "lucide-react";
import { SectionHeading } from "@/components/presentation";
import { JournalEmpty } from "@/components/journal/empty";
import { JournalFilters } from "@/components/journal/list";
import { journalArticles, journalEntries } from "@/lib/content/journal";

export function JournalIndex({ title = "개발 기록", category, tag }: {
  title?: string; category?: string; tag?: string;
}) {
  const description = category ? "Dev Journal 카테고리" : tag ? "Dev Journal 태그" : "배움과 고민, 시행착오를 기록하는 개발 일지.";
  const searchText = new Map(journalArticles().map(({ slug, body, translation }) => [slug, [body, translation?.body].filter(Boolean).join(" ").normalize("NFKC").toLocaleLowerCase()]));
  const entries = journalEntries().map(entry => ({
    ...entry,
    searchText: searchText.get(entry.slug) ?? "",
  }));
  return <main id="main" className={`shell subpage journal-page${entries.length ? "" : " journal-page-empty"}`}>
    <LocaleMetadata title={`${title} | ${category || tag ? "개발 기록" : "ZIAN"}`} description={description} />
    {(category || tag) && <ActionLink className="back-link" href="/journal/" arrow="left"><Text value="개발 기록" /></ActionLink>}
    <SectionHeading title={title} as="h1" />
    <p className="journal-intro"><Text value="배움과 고민, 시행착오를 기록하는 개발 일지." /></p>
    {entries.length
      ? <JournalFilters entries={entries} initialCategory={category} initialTag={tag} />
      : <JournalEmpty id="journal-search" />}
    <a className="text-link journal-rss" href="/journal/rss.xml"><Rss size={16} aria-hidden="true" /> RSS</a>
  </main>;
}
