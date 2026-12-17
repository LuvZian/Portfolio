import { Problem } from "./security.mjs";
import { reservedSlugs, slugPattern } from "./assets/editor-model.mjs";

export const libraryPath = "journal/library.json";
export const defaultCategory = "uncategorized";
export const defaultLabel = { ko: "미분류", en: "Uncategorized" };

function invalid(code = "invalid") { throw new Problem(422, code); }

function text(value, limit) {
  if (typeof value !== "string" || !value.trim() || value.length > limit || value.includes("\0")) invalid();
  return value.trim();
}

function tag(value) {
  const label = text(value, 40);
  const key = label.normalize("NFKC").toLowerCase();
  if (!/[\p{L}\p{N}]/u.test(key) || key.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") === "static-empty") invalid();
  return { key, label };
}

export function projectMetadata(post, library) {
  const archived = library.archived ?? {};
  const category = Object.hasOwn(archived, post.category) ? archived[post.category] : post.category;
  const tags = [...new Set(post.tags.map(label => {
    const key = label.normalize("NFKC").toLowerCase();
    const aliases = library.tagAliases ?? {};
    return Object.hasOwn(aliases, key) ? aliases[key] : label;
  }).filter(Boolean))];
  return { ...post, category, tags };
}

export function updateLibrary(input, library, categories, posts) {
  const next = structuredClone(library);
  next.templates ??= {};
  next.tags ??= [];
  next.tagAliases ??= {};
  next.archived ??= {};

  switch (input.action) {
    case "template-save": {
      const id = text(input.id, 36);
      if (!/^[a-f0-9-]{36}$/.test(id) || !Object.hasOwn(next.templates, id) && Object.keys(next.templates).length >= 30) invalid();
      next.templates[id] = { id, title: text(input.title, 70), body: text(input.body, 12000) };
      break;
    }
    case "template-delete": {
      const id = text(input.id, 36);
      if (!Object.hasOwn(next.templates, id)) invalid();
      delete next.templates[id];
      break;
    }
    case "category-order": {
      const order = input.order;
      if (!Array.isArray(order) || order.length > 200 || new Set(order).size !== order.length ||
          order.some(key => typeof key !== "string" || !Object.hasOwn(categories, key))) invalid();
      next.order = order;
      break;
    }
    case "category-delete": {
      const key = text(input.key, 60);
      const target = text(input.target, 60);
      if (!slugPattern.test(key) || reservedSlugs.has(key) || key === defaultCategory || key === target ||
          !Object.hasOwn(categories, key) || !Object.hasOwn(categories, target)) invalid();
      for (const [old, current] of Object.entries(next.archived)) if (current === key) next.archived[old] = target;
      next.archived[key] = target;
      break;
    }
    case "tag-add": {
      const { key, label } = tag(input.name);
      if (Object.hasOwn(next.tagAliases, key)) delete next.tagAliases[key];
      if (!next.tags.some(name => tag(name).key === key)) next.tags.push(label);
      break;
    }
    case "tag-move": {
      const { key } = tag(input.name);
      const target = tag(input.target);
      if (key === target.key && input.name === target.label) break;
      if (target.key !== key && Object.hasOwn(next.tagAliases, target.key)) delete next.tagAliases[target.key];
      for (const [old, value] of Object.entries(next.tagAliases)) {
        if (value && tag(value).key === key) next.tagAliases[old] = target.label;
      }
      next.tagAliases[key] = target.label;
      next.tags = next.tags.filter(name => ![key, target.key].includes(tag(name).key));
      next.tags.push(target.label);
      break;
    }
    case "tag-delete": {
      const { key } = tag(input.name);
      if (posts.some(post => !post.deletedAt && projectMetadata(post, next).tags.some(value => tag(value).key === key))) invalid("tag-in-use");
      next.tags = next.tags.filter(name => tag(name).key !== key);
      // Retain aliases still used by entries in Trash, so restoration keeps their tags.
      break;
    }
    default: invalid();
  }
  if (JSON.stringify(next).length > 380000) invalid("large");
  return next;
}

export function activeCategories(defaults, edits, library) {
  const all = { ...defaults, ...edits, [defaultCategory]: defaultLabel };
  for (const key of Object.keys(library.archived ?? {})) delete all[key];
  return all;
}
