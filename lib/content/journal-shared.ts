import type { Locale } from "@/lib/i18n/messages";
import categories from "@/content/journal/categories.json";

export { categories };
export type CategoryLabels = Record<Locale, string>;

export interface JournalLanguage {
  lang: Locale;
  title: string;
  description: string;
  minutes: number;
}

export interface JournalEntry extends JournalLanguage {
  slug: string;
  translation?: JournalLanguage;
  date: string;
  updatedAt?: string;
  publishedAt?: string;
  author?: string;
  pinned: boolean;
  category: string;
  categoryLabels: CategoryLabels;
  tags: string[];
  coverImage?: string;
  coverAlt?: string;
  relatedProjects: string[];
}

export function tagSlug(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

export function getJournalTags(entries: JournalEntry[]) {
  return [...new Map(entries.flatMap(entry => entry.tags.map(tag => [tagSlug(tag), tag] as const))).entries()]
    .map(([slug, label]) => ({ slug, label })).sort((a, b) => a.label.localeCompare(b.label));
}

export function tagHref(tag: string) {
  return `/journal/tag/${encodeURIComponent(tagSlug(tag))}/`;
}
