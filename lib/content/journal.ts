import { readdirSync, readFileSync } from "node:fs";
import { join, extname } from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { categories, tagSlug, type JournalCategory, type JournalEntry } from "@/lib/content/journal-shared";

export interface JournalArticle extends JournalEntry {
  body: string;
  format: "md" | "mdx";
}

export const emptyParam = "static-empty";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reserved = new Set(["category", "tag", emptyParam]);

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function list(value: unknown) {
  if (value === undefined) return [];
  if (Array.isArray(value) && value.every((item): item is string => typeof item === "string" && !!item.trim())) {
    return [...new Set(value.map(item => item.trim()))];
  }
  throw new Error("Expected a list of nonempty strings.");
}

function parse(path: string, category: JournalCategory, format: JournalArticle["format"]): JournalArticle | null {
  const { content, data } = matter(readFileSync(path, "utf8"));
  if (data.draft === true) return null;
  if (data.draft !== undefined && data.draft !== false) throw new Error("draft must be a boolean.");
  const { title, slug, description, date, updatedAt, coverImage } = data;
  if (typeof title !== "string" || !title.trim() || typeof description !== "string" || !description.trim() ||
      typeof slug !== "string" || !slugPattern.test(slug) || reserved.has(slug) ||
      data.category !== category || !validDate(date) || (updatedAt !== undefined && (!validDate(updatedAt) || updatedAt < date))) {
    throw new Error("Check title, description, slug, category and quoted YYYY-MM-DD dates.");
  }
  if (coverImage !== undefined && (typeof coverImage !== "string" || !/^\/images\/[\w./-]+$/.test(coverImage) || coverImage.includes(".."))) {
    throw new Error("coverImage must point to a file inside the public /images/ directory.");
  }
  const tags = list(data.tags);
  if (tags.some(tag => !tagSlug(tag) || tagSlug(tag) === emptyParam)) throw new Error("Invalid tag.");
  const count = content.trim().split(/\s+/).length;
  return { title, slug, description, date, updatedAt, category, tags, coverImage, relatedProjects: list(data.relatedProjects),
    minutes: Math.max(1, Math.ceil(count / 180)), body: content, format };
}

export const journalArticles = cache(() => {
  const root = join(process.cwd(), "content", "journal");
  const bySlug = new Map<string, JournalArticle>();
  for (const category of Object.keys(categories) as JournalCategory[]) {
    const directory = join(root, category);
    const files = readdirSync(directory, { withFileTypes: true });
    for (const file of files) {
      const extension = extname(file.name);
      if (!file.isFile() || (extension !== ".md" && extension !== ".mdx")) continue;
      const path = join(directory, file.name);
      try {
        const article = parse(path, category, extension === ".md" ? "md" : "mdx");
        if (!article) continue;
        if (bySlug.has(article.slug)) throw new Error(`Duplicate slug: ${article.slug}`);
        bySlug.set(article.slug, article);
      } catch (error) {
        throw new Error(`Invalid journal file ${file.name}: ${error instanceof Error ? error.message : error}`, { cause: error });
      }
    }
  }
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
});

export const journalEntries = cache((): JournalEntry[] => journalArticles().map(({
  title, slug, description, date, updatedAt, category, tags, coverImage, relatedProjects, minutes,
}) => ({ title, slug, description, date, updatedAt, category, tags, coverImage, relatedProjects, minutes })));

export function paramValues<Key extends string>(key: Key, values: string[]) {
  // Export requires at least one enumerated value even when there are no public posts.
  return (values.length ? values : [emptyParam]).map(value => ({ [key]: value }) as Record<Key, string>);
}
