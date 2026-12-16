import type { MetadataRoute } from "next";
import { journalEntries } from "@/lib/content/journal";
import { getJournalTags, tagHref } from "@/lib/content/journal-shared";
import { projects } from "@/content/projects";
import { deployedUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const notes = journalEntries();
  const paths = ["/", "/projects/", "/resume/", "/journal/", ...projects.map(({ slug }) => `/projects/${slug}/`),
    ...new Set(notes.map(({ category }) => `/journal/category/${category}/`)),
    ...getJournalTags(notes).map(({ label }) => tagHref(label))];
  const articles = notes.map(note => ({ url: deployedUrl(`/journal/${note.slug}/`), lastModified: note.updatedAt ?? note.date }));
  return [...paths.map(path => ({ url: deployedUrl(path) })), ...articles];
}
