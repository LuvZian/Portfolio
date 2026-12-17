export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const reservedSlugs = new Set(["category", "tag", "static-empty"]);

export function slugBase(text, fallback = "") {
  return text.normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").slice(0, 75).replace(/^-|-$/g, "") || fallback;
}

export function availableSlug(base, taken) {
  let candidate = base;
  let index = 2;
  while (reservedSlugs.has(candidate) || taken.has(candidate)) candidate = `${base}-${index++}`;
  return candidate;
}

export function hasContent(post) {
  return [post.title, post.body, post.summary, post.translation?.title, post.translation?.body, post.translation?.summary]
    .some(value => typeof value === "string" && value.trim());
}
