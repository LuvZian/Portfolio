import defaultCategories from "../content/journal/categories.json" with { type: "json" };
import { PUBLIC_BRANCH, PUBLIC_REPO, SITE, deployment, repoClient } from "./github.mjs";
import { activeCategories, defaultCategory, defaultLabel, libraryPath, projectMetadata, updateLibrary } from "./library.mjs";
import { Problem } from "./security.mjs";
import { availableSlug, hasContent, reservedSlugs, slugBase, slugPattern } from "./assets/editor-model.mjs";
import { markdownFile } from "./assets/workspace-data.mjs";
import { mediaName, publicMarkdown, validateWebp } from "./markdown.mjs";

const indexPath = "journal/index.json";
const categoryPath = "journal/categories.json";
const contentRoot = "content/journal";
const encoder = new TextEncoder();
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const articlePath = /^content\/journal\/([a-z0-9-]+)\/([a-z0-9-]+)(?:\.(?:ko|en))?\.mdx?$/;
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", dateStyle: "short" });
const lockPath = id => `journal/locks/${id}.json`;
const docPath = id => `journal/posts/${id}.json`;
const imageRoot = id => `journal/images/${id}/`;
const publicImages = id => `public/images/journal/${id}/`;
const markerPath = id => `${contentRoot}/.published/${id}.json`;
const serialize = value => `${JSON.stringify(value, null, 2)}\n`;
const problem = code => new Problem(422, code);

export function validId(id) {
  if (typeof id !== "string" || !uuid.test(id)) throw problem("invalid");
  return id;
}

function field(value, max) {
  if (typeof value !== "string" || value.length > max || value.includes("\0")) throw problem("invalid");
  return value;
}

function copy(data) {
  if (!data || typeof data !== "object") throw problem("invalid");
  return {
    title: field(data.title, 140).trim(),
    summary: field(data.summary, 400).trim(),
    body: field(data.body, 65000),
  };
}

export function normalize(input, current, categories) {
  const { id, language, category, pinned, status } = input;
  validId(id);
  if (!["ko", "en"].includes(language) || !Object.hasOwn(categories, category) ||
      typeof pinned !== "boolean" || !["draft", "private"].includes(status) ||
      !Array.isArray(input.tags) || input.tags.length > 12) throw problem("invalid");
  const tags = [...new Set(input.tags.map(tag => field(tag, 40).trim()).filter(Boolean))];
  if (tags.some(tag => !/[\p{L}\p{N}]/u.test(tag) || tag.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") === "static-empty")) {
    throw problem("invalid");
  }
  if (!hasContent(input)) throw problem("empty-post");
  const slug = field(input.slug, 90).trim();
  if (slug && (!slugPattern.test(slug) || reservedSlugs.has(slug))) throw problem("slug");
  const coverImage = field(input.coverImage, 32);
  if (coverImage && !mediaName.test(coverImage)) throw problem("image-reference");
  const now = new Date().toISOString();
  const text = copy(input);
  if (input.translation !== null && typeof input.translation !== "object") throw problem("invalid");
  const translation = input.translation ? copy(input.translation) : null;
  return {
    id, ...text, language, category, pinned, status, tags, slug, coverImage, translation,
    revision: crypto.randomUUID(), createdAt: current?.createdAt ?? now, updatedAt: now,
    deletedAt: current?.deletedAt ?? null,
  };
}

function publicFile(post, fields, language, body, publishedAt) {
  const meta = {
    id: post.id, title: fields.title, slug: post.slug, description: fields.summary,
    category: post.category, tags: post.tags, lang: language,
    date: date.format(new Date(post.createdAt)), updatedAt: date.format(new Date(post.updatedAt)),
    createdAt: post.createdAt, publishedAt, pinned: post.pinned, author: "LuvZian",
    ...(post.coverImage ? { coverImage: `/images/journal/${post.id}/${post.coverImage}` } : {}),
  };
  return `---\n${Object.entries(meta).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join("\n")}\n---\n\n${body}`;
}

function requireRevision(current, revision) {
  if ((current?.revision ?? null) !== revision) throw new Problem(409, "conflict");
}

function summary({ id, title, slug, category, language, status, pinned, tags, createdAt, updatedAt, deletedAt, revision }) {
  return { id, title, slug, category, language, status, pinned, tags, createdAt, updatedAt, deletedAt, revision };
}

export function journalStore(token, env) {
  const draft = repoClient(token, env.DRAFT_REPOSITORY, env.DRAFT_BRANCH);
  const published = repoClient(token, PUBLIC_REPO, PUBLIC_BRANCH);

  async function snapshot() {
    const head = await draft.head();
    const [index, categoryEdits, libraryEdits] = await Promise.all([
      draft.json(indexPath, head, true), draft.json(categoryPath, head, true), draft.json(libraryPath, head, true),
    ]);
    const library = libraryEdits ?? {};
    const edits = categoryEdits ?? {};
    return { head, entries: index ?? {}, categories: activeCategories(defaultCategories, edits, library), edits, library };
  }

  async function requireUnlocked(id, ref) {
    const locked = await draft.json(lockPath(id), ref, true);
    if (locked?.until > Date.now()) throw new Problem(409, "conflict");
  }

  async function publicOperation(id, revision, task) {
    const state = await snapshot();
    if (!state.entries[id]) throw new Problem(404, "missing");
    requireRevision(state.entries[id], revision);
    await requireUnlocked(id, state.head);
    const nonce = crypto.randomUUID();
    const head = await draft.commit(state.head, `journal: lock ${id}`, {
      [lockPath(id)]: serialize({ nonce, until: Date.now() + 180000 }),
    });
    try {
      return await task({ ...state, head });
    } finally {
      // Another post can change the branch while this operation holds its article lock.
      // A failed unlock expires automatically.
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const latest = await draft.head();
          const current = await draft.json(lockPath(id), latest, true);
          if (current?.nonce === nonce) await draft.commit(latest, `journal: unlock ${id}`, {}, [lockPath(id)]);
          break;
        } catch (error) {
          if (!(error instanceof Problem) || error.status !== 409) break;
        }
      }
    }
  }

  async function saveRecord({ head, entries }, post, action, extra = {}) {
    entries[post.id] = summary(post);
    await draft.commit(head, `journal: ${action} ${post.id}`,
      { ...extra, [indexPath]: serialize(entries), [docPath(post.id)]: serialize(post) });
    return post;
  }

  async function publicState(id) {
    const head = await published.head();
    const tree = await published.tree(head);
    const marker = markerPath(id);
    const record = tree.has(marker) ? await published.json(marker, head) : null;
    const owned = name => {
      if (name === marker || name.startsWith(publicImages(id))) return true;
      const parts = name.match(articlePath);
      return record?.id === id && !!parts && parts[1] === record.category && parts[2] === record.slug && name.endsWith(".md");
    };
    return { head, tree, marker, record, owned };
  }

  async function unpublish(id) {
    const { head, tree, marker, record, owned } = await publicState(id);
    if (record) await published.commit(head, `journal: unpublish ${record.slug}`, {}, [...tree].filter(owned));
    return { marker };
  }

  async function version(id, sha) {
    const records = await draft.history(docPath(id));
    if (!records.some(record => record.sha === sha)) throw new Problem(404, "missing");
    const entry = await draft.json(docPath(id), sha, true);
    if (!entry || entry.id !== id) throw new Problem(404, "missing");
    return entry;
  }

  async function slugAvailability(id) {
    const [state, remote] = await Promise.all([snapshot(), publicState(id)]);
    const taken = new Set(Object.values(state.entries).filter(item => item.id !== id).map(item => item.slug));
    for (const path of remote.tree) {
      const parts = path.match(articlePath);
      if (parts && !remote.owned(path)) taken.add(parts[2]);
    }
    return taken;
  }

  return {
    async library() { return (await snapshot()).library; },
    async editLibrary(input) {
      const state = await snapshot();
      const next = updateLibrary(input, state.library, state.categories, Object.values(state.entries));
      await draft.commit(state.head, "journal: update library", { [libraryPath]: serialize(next) });
      return next;
    },
    async export(id, scope) {
      if (scope === "public") {
        const state = await publicState(id);
        if (!state.record) throw new Problem(404, "missing");
        const files = [];
        for (const path of [...state.tree].filter(state.owned)) {
          if (path.startsWith(publicImages(id))) {
            const name = path.slice(publicImages(id).length);
            if (mediaName.test(name)) files.push({ path: "images/" + name, href: `/studio/api/images/${id}/${name}?scope=public` });
          } else if (articlePath.test(path)) {
            const content = new TextDecoder().decode(await published.read(path, state.head));
            files.push({ path: path.split("/").at(-1), text: content.replaceAll(`/images/journal/${id}/`, "images/") });
          }
        }
        return { slug: state.record.slug, files };
      }
      if (scope !== "private") throw problem("invalid");
      const state = await snapshot();
      const post = await draft.json(docPath(id), state.head, true);
      if (!post) throw new Problem(404, "missing");
      const tree = await draft.tree(state.head);
      const name = post.slug || "draft";
      const files = [{ path: name + ".md", text: markdownFile(post, post.body, "images/") }];
      if (post.translation) {
        const language = post.language === "ko" ? "en" : "ko";
        files.push({ path: `${name}.${language}.md`, text: markdownFile({ ...post, ...post.translation, language }, post.translation.body, "images/") });
      }
      for (const path of tree) if (path.startsWith(imageRoot(id))) {
        const media = path.slice(imageRoot(id).length);
        if (mediaName.test(media)) files.push({ path: "images/" + media, href: `/studio/api/images/${id}/${media}` });
      }
      return { slug: name, files };
    },
    async history(id) { return draft.history(docPath(id)); },
    version,
    async restoreVersion(id, sha, revision) {
      const [state, previous] = await Promise.all([snapshot(), version(id, sha)]);
      const current = await draft.json(docPath(id), state.head, true);
      if (!current || current.deletedAt) throw new Problem(404, "missing");
      requireRevision(current, revision);
      await requireUnlocked(id, state.head);
      const restored = normalize({ ...projectMetadata(previous, state.library), slug: current.slug, status: "draft" }, current, state.categories);
      const savedImages = await draft.tree(state.head);
      const names = new Set([restored.coverImage, ...[restored.body, restored.translation?.body ?? ""].flatMap(body =>
        [...body.matchAll(/studio-image:([a-f0-9]{24}\.webp)/g)].map(match => match[1]))].filter(Boolean));
      const extra = {};
      for (const name of names) {
        const path = imageRoot(id) + name;
        if (savedImages.has(path)) continue;
        const bytes = await draft.read(path, sha, true);
        if (!bytes) throw problem("image-reference");
        validateWebp(bytes);
        extra[path] = bytes;
      }
      if (Object.keys(extra).length + [...savedImages].filter(path => path.startsWith(imageRoot(id))).length > 6 ||
          Object.values(extra).reduce((size, bytes) => size + bytes.length, 0) > 3900000) throw problem("image-limit");
      return saveRecord(state, restored, "restore revision", extra);
    },
    async checkSlug(id, slug, automatic) {
      if (!slug || slug.length > 90 || !slugPattern.test(slug) || reservedSlugs.has(slug)) throw problem("slug");
      const taken = await slugAvailability(id);
      return { slug: automatic ? availableSlug(slug.slice(0, 75).replace(/-$/, ""), taken) : slug, available: automatic || !taken.has(slug) };
    },
    async categories() {
      return (await snapshot()).categories;
    },
    async category(input) {
      const { key, create } = input;
      if (typeof key !== "string" || key.length > 60 || !slugPattern.test(key) || reservedSlugs.has(key)) throw problem("category-key");
      const ko = field(input.ko, 60).trim();
      const en = field(input.en, 60).trim();
      if (!ko || !en || typeof create !== "boolean") throw problem("category-labels");
      const state = await snapshot();
      if (create && (Object.hasOwn(state.categories, key) || Object.hasOwn(state.library.archived ?? {}, key))) throw problem("category-taken");
      if (!create && !Object.hasOwn(state.categories, key)) throw problem("missing");
      const edits = { ...state.edits, [key]: { ko, en } };
      await draft.commit(state.head, `journal: update category ${key}`, { [categoryPath]: serialize(edits) });
      return { key, label: edits[key] };
    },
    async list() {
      const [data, publicHead] = await Promise.all([snapshot(), published.head()]);
      const tree = await published.tree(publicHead);
      return Object.values(data.entries).map(item => ({ ...projectMetadata(item, data.library), public: tree.has(markerPath(item.id)) }))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async get(id) {
      const [{ head, library }, publicHead] = await Promise.all([snapshot(), published.head()]);
      const [post, tree, record] = await Promise.all([
        draft.json(docPath(id), head, true), draft.tree(head), published.json(markerPath(id), publicHead, true),
      ]);
      if (!post) throw new Problem(404, "missing");
      return { post: projectMetadata(post, library), public: record, images: [...tree].filter(path => path.startsWith(imageRoot(id)))
        .map(path => path.slice(imageRoot(id).length)).filter(name => mediaName.test(name)) };
    },
    async save(input) {
      const id = validId(input.id);
      const state = await snapshot();
      const current = state.entries[id];
      requireRevision(current, input.revision);
      await requireUnlocked(id, state.head);
      if (current?.deletedAt) throw problem("trashed");
      const incoming = normalize(input, current, { ...state.categories, ...Object.fromEntries(Object.keys(state.library.archived ?? {}).map(key => [key, true])) });
      const post = projectMetadata(incoming, state.library);
      if (input.slugAutomatic !== undefined && typeof input.slugAutomatic !== "boolean") throw problem("slug");
      if (input.slugAutomatic || !current || current.slug !== post.slug) {
        const publicStateForPost = await publicState(id);
        const taken = new Set(Object.values(state.entries).filter(item => item.id !== id).map(item => item.slug));
        for (const path of publicStateForPost.tree) {
          const parts = path.match(articlePath);
          if (parts && !publicStateForPost.owned(path)) taken.add(parts[2]);
        }
        if (input.slugAutomatic && post.title) {
          post.slug = availableSlug(slugBase(post.title, `post-${id.slice(0, 8)}`), taken);
        } else if (post.slug && taken.has(post.slug)) throw problem("slug-taken");
      }
      if (current) {
        const existing = await draft.json(docPath(id), state.head);
        const comparable = ({ title, body, summary, slug, category, tags, language, status, pinned, coverImage, translation }) =>
          ({ title, body, summary, slug, category, tags, language, status, pinned, coverImage, translation });
        if (JSON.stringify(comparable(post)) === JSON.stringify(comparable(existing))) return existing;
      }
      return saveRecord(state, post, "save");
    },
    async trash(id, revision, restore) {
      if (restore) {
        const state = await snapshot();
        await requireUnlocked(id, state.head);
        const current = await draft.json(docPath(id), state.head, true);
        if (!current) throw new Problem(404, "missing");
        requireRevision(current, revision);
        return { post: await saveRecord(state, { ...current, deletedAt: null, revision: crypto.randomUUID() }, "restore") };
      }
      return publicOperation(id, revision, async state => {
        const current = await draft.json(docPath(id), state.head);
        const post = { ...current, deletedAt: new Date().toISOString(), revision: crypto.randomUUID() };
        const saved = await saveRecord(state, post, "trash");
        try { await unpublish(id); }
        catch (error) {
          if (!(error instanceof Problem)) throw error;
          return { post: saved, removalError: error.message };
        }
        return { post: saved };
      });
    },
    async upload(id, bytes, replace = null) {
      validateWebp(bytes);
      const state = await snapshot();
      const current = state.entries[id];
      if (!current || current.deletedAt) throw problem("save-first");
      await requireUnlocked(id, state.head);
      const tree = await draft.tree(state.head);
      if (replace && (!mediaName.test(replace) || !tree.has(imageRoot(id) + replace))) throw problem("image-reference");
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      const name = `${[...digest.slice(0, 12)].map(value => value.toString(16).padStart(2, "0")).join("")}.webp`;
      const path = imageRoot(id) + name;
      if (!tree.has(path)) {
        const imageCount = [...tree].filter(path => path.startsWith(imageRoot(id))).length;
        if (imageCount >= (replace ? 7 : 6)) throw problem("image-limit");
        await draft.commit(state.head, `journal: add image ${id}`, { [path]: bytes });
      }
      return { name };
    },
    async removeImage(id, name, revision) {
      const { head, entries } = await snapshot();
      requireRevision(entries[id], revision);
      await requireUnlocked(id, head);
      const post = await draft.json(docPath(id), head, true);
      if (!post || post.deletedAt) throw problem("save-first");
      if ([post.body, post.translation?.body, post.coverImage].some(value => value?.includes(name))) throw problem("image-used");
      const tree = await draft.tree(head);
      const path = imageRoot(id) + name;
      if (tree.has(path)) await draft.commit(head, `journal: remove image ${id}`, {}, [path]);
      return { name };
    },
    async image(id, name, scope, revision) {
      if (revision) {
        await version(id, revision);
        return draft.read(imageRoot(id) + name, revision);
      }
      if (scope === "public") {
        const state = await publicState(id);
        if (!state.record || !state.tree.has(publicImages(id) + name)) throw new Problem(404, "missing");
        return published.read(publicImages(id) + name, state.head);
      }
      return draft.read(imageRoot(id) + name, await draft.head());
    },
    async removePublic(id, revision) {
      return publicOperation(id, revision, async () => {
        await unpublish(id);
        return { removed: true };
      });
    },
    async publish(id, revision) {
      return publicOperation(id, revision, async ({ head: draftHead, edits, library }) => {
        const saved = await draft.json(docPath(id), draftHead, true);
        const post = saved && projectMetadata(saved, library);
        if (!post || post.deletedAt) throw problem("save-first");
        requireRevision(post, revision);
        if (!post.slug || !post.title || !post.summary || !post.body.trim() ||
            post.translation && (!post.translation.title || !post.translation.summary || !post.translation.body.trim())) {
          throw problem("publish-required");
        }
        const [state, tree] = await Promise.all([publicState(id), draft.tree(draftHead)]);
        if ([...state.tree].some(path => path.startsWith(`${contentRoot}/`) && !state.owned(path) &&
            new RegExp(`^${post.slug}(?:\\.(?:ko|en))?\\.mdx?$`).test(path.split("/").at(-1)))) throw problem("slug-taken");
        const available = new Set([...tree].filter(path => path.startsWith(imageRoot(id)))
          .map(path => path.slice(imageRoot(id).length)).filter(name => mediaName.test(name)));
        const used = new Set();
        if (post.coverImage) {
          if (!available.has(post.coverImage)) throw problem("image-reference");
          used.add(post.coverImage);
        }
        const base = `${contentRoot}/${post.category}/${post.slug}`;
        const publishedAt = state.record?.publishedAt ?? new Date().toISOString();
        const files = { [`${base}.md`]: publicFile(post, post, post.language,
          publicMarkdown(post.body, id, available, used), publishedAt) };
        if (post.translation) {
          const language = post.language === "ko" ? "en" : "ko";
          files[`${base}.${language}.md`] = publicFile(post, post.translation, language,
            publicMarkdown(post.translation.body, id, available, used), publishedAt);
        }
        for (const name of used) {
          const bytes = await draft.read(imageRoot(id) + name, draftHead);
          validateWebp(bytes);
          files[publicImages(id) + name] = bytes;
        }
        if (Object.values(files).reduce((size, value) => size + (typeof value === "string" ? encoder.encode(value).length : value.length), 0) > 4400000) {
          throw problem("image-limit");
        }
        if (Object.hasOwn(edits, post.category) || post.category === defaultCategory) {
          files[`${contentRoot}/${post.category}/category.json`] = serialize(edits[post.category] ?? defaultLabel);
        }
        const updatedAt = new Date().toISOString();
        files[state.marker] = serialize({ id, slug: post.slug, category: post.category, publishedAt, requestedAt: updatedAt, revision });
        const deleted = [...state.tree].filter(path => state.owned(path) && !Object.hasOwn(files, path));
        const sha = await published.commit(state.head, `journal: publish ${post.slug}`, files, deleted);
        return { state: "requested", sha, revision, updatedAt, postUrl: `${SITE}/journal/${post.slug}/` };
      });
    },
    async status(id) {
      if (!id) return deployment(token);
      const record = await published.json(markerPath(id), await published.head(), true);
      if (!record) return { state: "none" };
      return { ...await deployment(token, markerPath(id)), revision: record.revision, postUrl: `${SITE}/journal/${record.slug}/` };
    },
  };
}
