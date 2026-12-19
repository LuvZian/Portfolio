import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, extname } from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { categories, tagSlug, type CategoryLabels, type JournalEntry, type JournalLanguage } from "@/lib/content/journal-shared";
import { translate } from "@/lib/i18n/messages";
import { estimateReadingMinutes } from "@/lib/content/reading-time.mjs";

export interface JournalBody extends JournalLanguage {
  body: string;
}

export interface JournalArticle extends JournalEntry, JournalBody {
  translation?: JournalBody;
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

function parse(path: string, category: string, categoryLabels: CategoryLabels): JournalArticle {
  const source = readFileSync(path, "utf8");
  if (!/^---[ \t]*\r?\n/.test(source)) throw new Error("Expected YAML frontmatter.");
  const { content, data } = matter(source);
  if ((data.draft !== undefined && data.draft !== false) || (data.status !== undefined && data.status !== "published")) throw new Error("Only published content belongs in this directory.");
  const { title, slug, description, date, updatedAt, coverImage, coverAlt, pinned, publishedAt, author } = data;
  const lang = data.lang ?? "ko";
  if (lang !== "ko" && lang !== "en") throw new Error("lang must be ko or en.");
  if (typeof title !== "string" || !title.trim() || typeof description !== "string" || !description.trim() ||
      typeof slug !== "string" || !slugPattern.test(slug) || reserved.has(slug) ||
      data.category !== category || !validDate(date) || (updatedAt !== undefined && (!validDate(updatedAt) || updatedAt < date))) {
    throw new Error("Check title, description, slug, category and quoted YYYY-MM-DD dates.");
  }
  if (coverImage !== undefined && (typeof coverImage !== "string" || !/^\/images\/[\w./-]+$/.test(coverImage) || coverImage.includes(".."))) {
    throw new Error("coverImage must point to a file inside the public /images/ directory.");
  }
  if (coverAlt !== undefined && (typeof coverAlt !== "string" || coverAlt.length > 250)) {
    throw new Error("coverAlt must be image description text up to 250 characters.");
  }
  const tags = list(data.tags);
  if (tags.some(tag => !tagSlug(tag) || tagSlug(tag) === emptyParam)) throw new Error("Invalid tag.");
  return { lang, title, slug, description, date, updatedAt, publishedAt: typeof publishedAt === "string" ? publishedAt : undefined, author: typeof author === "string" ? author : undefined, pinned: pinned === true, category, categoryLabels, tags, coverImage, coverAlt: coverAlt?.trim(), relatedProjects: list(data.relatedProjects),
    minutes: estimateReadingMinutes(content), body: content };
}

export const journalArticles = cache(() => {
  const root = join(process.cwd(), "content", "journal");
  const bySlug = new Map<string, JournalArticle>();
  const variants = new Map<string, JournalArticle>();
  for (const folder of readdirSync(root, { withFileTypes: true })) {
    const category = folder.name;
    if (!folder.isDirectory() || !slugPattern.test(category) || reserved.has(category)) continue;
    const directory = join(root, category);
    const files = readdirSync(directory, { withFileTypes: true });
    const descriptor = join(directory, "category.json");
    let categoryLabels: CategoryLabels;
    if (existsSync(descriptor)) {
      const value = JSON.parse(readFileSync(descriptor, "utf8"));
      if (!value || !["ko", "en"].every(lang => typeof value[lang] === "string" && value[lang].trim().length > 0 && value[lang].length <= 60)) {
        throw new Error(`Invalid category labels: ${category}`);
      }
      categoryLabels = { ko: value.ko, en: value.en };
    } else if (Object.hasOwn(categories, category)) {
      const label = categories[category as keyof typeof categories];
      categoryLabels = { ko: translate("ko", label), en: translate("en", label) };
    } else {
      if (files.some(file => file.isFile() && /\.mdx?$/.test(file.name))) throw new Error(`Missing category labels: ${category}`);
      continue;
    }
    for (const file of files) {
      const extension = extname(file.name);
      if (!file.isFile() || (extension !== ".md" && extension !== ".mdx")) continue;
      const path = join(directory, file.name);
      try {
        const article = parse(path, category, categoryLabels);
        const languageSuffix = file.name.slice(0, -extension.length).match(/\.(ko|en)$/)?.[1];
        if (languageSuffix && languageSuffix !== article.lang) throw new Error("The filename language suffix must match lang.");
        const collection = languageSuffix ? variants : bySlug;
        if (collection.has(article.slug)) throw new Error(`Duplicate slug: ${article.slug}`);
        collection.set(article.slug, article);
      } catch (error) {
        throw new Error(`Invalid journal file ${file.name}: ${error instanceof Error ? error.message : error}`, { cause: error });
      }
    }
  }
  for (const variant of variants.values()) {
    const original = bySlug.get(variant.slug);
    if (!original || original.lang === variant.lang || original.category !== variant.category) {
      throw new Error(`A translation needs a published original in the same category: ${variant.slug}`);
    }
    const { lang, title, description, body, minutes } = variant;
    original.translation = { lang, title, description, body, minutes };
  }
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
});

export const journalEntries = cache((): JournalEntry[] => journalArticles().map(({
  lang, title, slug, description, date, updatedAt, publishedAt, author, pinned, category, categoryLabels, tags, coverImage, relatedProjects, minutes, translation,
}) => ({ lang, title, slug, description, date, updatedAt, publishedAt, author, pinned, category, categoryLabels, tags, coverImage, relatedProjects, minutes,
  translation: translation && { lang: translation.lang, title: translation.title, description: translation.description, minutes: translation.minutes },
})));

export function paramValues<Key extends string>(key: Key, values: string[]) {
  // Export requires at least one enumerated value even when there are no public posts.
  return (values.length ? values : [emptyParam]).map(value => ({ [key]: value }) as Record<Key, string>);
}
