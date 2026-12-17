import { load, JSON_SCHEMA } from "js-yaml";
import { inspectMarkdown } from "./markdown.mjs";
import { Problem } from "./security.mjs";
import { slugPattern, reservedSlugs } from "./assets/editor-model.mjs";

export function importMarkdown(source) {
  if (typeof source !== "string" || source.length > 95000 || source.includes("\0")) throw new Problem(422, "import-invalid");
  const value = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const front = value.match(/^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/);
  if (!front && /^---[ \t]*\n[\w-]+:/m.test(value.slice(0, 100)) && value.startsWith("---")) throw new Problem(422, "import-metadata");
  let raw = {};
  if (front) {
    try { raw = load(front[1], { schema: JSON_SCHEMA }) ?? {}; } catch { throw new Problem(422, "import-metadata"); }
    if (typeof raw !== "object" || Array.isArray(raw)) throw new Problem(422, "import-metadata");
  }
  const body = front ? value.slice(front[0].length).replace(/^\n/, "") : value;
  const summary = raw.summary ?? raw.description;
  const language = raw.language ?? raw.lang;
  for (const [field, item, max] of [["title", raw.title, 140], ["summary", summary, 400], ["slug", raw.slug, 90], ["category", raw.category, 60]]) {
    if (item !== undefined && (typeof item !== "string" || item.length > max ||
        field === "slug" && (!slugPattern.test(item) || reservedSlugs.has(item)))) throw new Problem(422, "import-metadata");
  }
  if (body.length > 65000 || language !== undefined && !["ko", "en"].includes(language) ||
      raw.tags !== undefined && (!Array.isArray(raw.tags) || raw.tags.length > 12 ||
        raw.tags.some(tag => typeof tag !== "string" || tag.length > 40 || !/[\p{L}\p{N}]/u.test(tag)))) throw new Problem(422, "import-metadata");
  return { body, title: raw.title, summary, category: raw.category, language, slug: raw.slug, tags: raw.tags, ...inspectMarkdown(body) };
}
