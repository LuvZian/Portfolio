import { ActionLink } from "@/components/ui-links";
import { LocaleMetadata, Text } from "@/components/locale";
import { Rss } from "lucide-react";
import { SectionHeading } from "@/components/presentation";
import { JournalEmpty } from "@/components/journal/empty";
import type { CategoryLabels } from "@/lib/content/journal-shared";
import { JournalIndexHeading } from "@/components/journal/index-heading";
import { JournalFilters } from "@/components/journal/list";
import { journalArticles, journalEntries } from "@/lib/content/journal";

export function JournalIndex({ title = "개발일지", category, tag, labels }: {
  title?: string; category?: string; tag?: string; labels?: CategoryLabels;
}) {
  const description = category ? "Journal 카테고리" : tag ? "Journal 태그" : "배움과 고민, 시행착오를 기록하는 개발일지.";
  const searchText = new Map(journalArticles().map(({ slug, body, translation }) => [slug, [body, translation?.body].filter(Boolean).join(" ").normalize("NFKC").toLocaleLowerCase()]));
  const entries = journalEntries().map(entry => ({
    ...entry,
    searchText: searchText.get(entry.slug) ?? "",
  }));
  return <main id="main" className={`shell subpage journal-page${entries.length ? "" : " journal-page-empty"}`}>
    {!labels && <LocaleMetadata title={`${title} | ${category || tag ? "개발일지" : "ZIAN"}`} description={description} />}
    {(category || tag) && <ActionLink className="back-link" href="/journal/" arrow="left"><Text value="개발일지" /></ActionLink>}
    <div className="journal-index-heading">
      <div>
        {labels ? <JournalIndexHeading labels={labels} description={description} /> : <SectionHeading title={title} as="h1" />}
        <p className="journal-intro"><Text value="배움과 고민, 시행착오를 기록하는 개발일지." /></p>
      </div>
      <a className="text-link journal-rss" href="/journal/rss.xml"><Rss size={16} aria-hidden="true" /> RSS</a>
    </div>
    {entries.length
      ? <JournalFilters entries={entries} initialCategory={category} initialTag={tag} />
      : <JournalEmpty id="journal-search" />}
  </main>;
}
