import { availableSlug, hasContent, reservedSlugs, slugBase, slugPattern } from "./editor-model.mjs";
import { icon } from "./icons.mjs";

import { strings } from "./messages.mjs";
let categories = {};
let tags = [];
const $ = id => document.getElementById(id);
const mainFields = ["title", "body", "summary", "slug", "category", "tags", "language", "visibility", "pinned", "cover", "translation-enabled",
  "translated-title", "translated-summary", "translated-body"];
const localPrefix = "zian-studio-recovery:";
let language = read("zian-locale") === "en" ? "en" : "ko";
let theme = read("zian-theme") ?? "system";
let csrf, post, publicPost, images = [], items = [], dirty = false, working = false, conflict = false;
let message = "", warning = null, dashboardDeployment = null, articleDeployment = null;
let saveState = "", toastTimer, retrySave = false, slugAutomatic = false;
let localTimer, previewTimer, previewGeneration = 0, previewTarget = "body", routeGeneration = 0, autosaveAfter = 0;
const t = key => strings[key]?.[language === "en" ? 1 : 0] ?? key;

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
function clear(key) {
  try { localStorage.removeItem(key); } catch { /* Optional recovery storage. */ }
}
function element(tag, text, attributes = {}) {
  const node = document.createElement(tag);
  node.textContent = text;
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}
function setSaveState(key) {
  saveState = key;
  $("save-state").textContent = t(key);
  $("save-state").dataset.state = key;
}
function say(key, setWarning = null, canRetry = false) {
  clearTimeout(toastTimer);
  message = key;
  warning = setWarning;
  retrySave = canRetry;
  $("status").textContent = [message, warning].filter(Boolean).map(t).join(" ");
  $("retry-save").hidden = !canRetry;
  $("toast").hidden = !key;
  if (key && !canRetry) toastTimer = setTimeout(() => say(""), setWarning || key === "conflict" ? 8500 : 4200);
}
const categoryLabel = (label, key) => typeof label === "object" && label ? label[language] : t(key);
function categoryOptions() {
  return Object.entries(categories).map(([key, label]) => [key, categoryLabel(label, key)])
    .sort((a, b) => a[1].localeCompare(b[1], language));
}
function refreshCategoryOptions() {
  const options = categoryOptions();
  selected("category", options, true);
  selected("category-filter", [["", t("all")], ...options], true);
  selected("category-choice", [["", t("newCategory")], ...options], true);
}
function selected(id, options, literal = false) {
  const select = $(id);
  const current = select.value;
  select.replaceChildren(...options.map(([value, label]) => element("option", literal ? label : t(label), { value })));
  if (options.some(([value]) => value === current)) select.value = current;
}
function applyTheme() {
  document.documentElement.dataset.theme = theme === "system"
    ? matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark" : theme;
  $("theme").replaceChildren(icon(document.documentElement.dataset.theme === "dark" ? "sun" : "moon"));
}
function applyLanguage() {
  document.documentElement.lang = language;
  $("ko").setAttribute("aria-pressed", String(language === "ko"));
  $("en").setAttribute("aria-pressed", String(language === "en"));
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll("[data-label]")) {
    node.setAttribute("aria-label", t(node.dataset.label));
    if (node.matches("button")) node.title = t(node.dataset.label);
  }
  for (const node of document.querySelectorAll("[data-placeholder]")) node.placeholder = t(node.dataset.placeholder);
  refreshCategoryOptions();
  selected("version", [["body", "original"], ["translated-body", "translation"]]);
  selected("view-filter", [["", "all"], ...["draft", "private", "public", "trashed"].map(key => [key, key])]);
  selected("visibility", [["draft", "draft"], ["private", "private"]]);
  renderToolbar();
  if (csrf) renderList();
  renderImages();
  renderTags();
  countWords();
  setSaveState(saveState);
  renderDeployment("deployment", dashboardDeployment);
  renderDeployment("post-deployment", articleDeployment);
  say(message, warning, retrySave);
}

async function api(path, { method = "GET", data, file, anonymous = false } = {}) {
  const headers = {};
  if (method !== "GET") headers["X-Journal-CSRF"] = csrf;
  if (data) headers["Content-Type"] = "application/json";
  if (file) headers["Content-Type"] = "image/webp";
  const response = await fetch(`/studio/api/${path}`, { method, headers, body: file ?? (data ? JSON.stringify(data) : undefined) });
  const value = await response.json();
  if (!response.ok) {
    if (response.status === 401 && !anonymous) {
      persist();
      csrf = null;
      resetSession();
    }
    throw new Error(value.error === "slug" ? "slugInvalid" : value.error ?? "github");
  }
  return value;
}
function show(page) {
  for (const id of ["login", "dashboard", "editor"]) $(id).hidden = id !== page;
  $("logout").hidden = !csrf;
}
function resetSession() {
  post = null;
  publicPost = null;
  images = [];
  items = [];
  categories = {};
  tags = [];
  $("categories-dialog").close();
  setFocusMode(false);
  dirty = false;
  conflict = false;
  routeGeneration++;
  previewGeneration++;
  for (const id of ["title", "body", "summary", "slug", "tags", "translated-title", "translated-summary", "translated-body"]) $(id).value = "";
  for (const id of ["preview", "images", "posts", "counts", "tag-chips", "post-deployment", "deployment"]) $(id).replaceChildren();
  show("login");
  setSaveState("");
}
function protectEditor() {
  const trashed = !!post?.deletedAt;
  for (const id of [...mainFields, "file", "save", "publish", "add-tag", "upload-button", "edit-category"]) $(id).disabled = working || trashed;
  for (const id of ["back", "logout", "unpublish", "trash", "restore"]) $(id).disabled = working;
  renderTags();
  $("trash").hidden = trashed;
  $("restore").hidden = !trashed;
  $("unpublish").hidden = !publicPost;
  $("unpublish").textContent = t(trashed ? "retryRemoval" : "unpublish");
}
async function work(task) {
  if (working) return;
  working = true;
  protectEditor();
  try {
    return await task();
  } catch (error) {
    if (error.message === "conflict") conflict = true;
    if (error.message === "conflict" || dirty) persist();
    if (saveState !== "saveError") say(strings[error.message] ? error.message : "github");
  } finally {
    working = false;
    protectEditor();
    renderImages();
    renderTags();
    renderDeployment("post-deployment", articleDeployment);
  }
}

function recovery(id) {
  try { return JSON.parse(read(localPrefix + id)); } catch { return null; }
}
function recoveries() {
  try {
    return Object.keys(localStorage).filter(key => key.startsWith(localPrefix))
      .map(key => recovery(key.slice(localPrefix.length))).filter(Boolean);
  } catch { return []; }
}
function readForm() {
  return { ...post, title: $("title").value, body: $("body").value, summary: $("summary").value, slug: $("slug").value,
    category: $("category").value, tags, slugAutomatic,
    language: $("language").value, status: $("visibility").value, pinned: $("pinned").checked, coverImage: $("cover").value,
    translation: $("translation-enabled").checked ? {
      title: $("translated-title").value, summary: $("translated-summary").value, body: $("translated-body").value,
    } : null };
}
function persist() {
  clearTimeout(localTimer);
  if (post && dirty && !post.deletedAt) {
    const value = readForm();
    if (!post.revision && !hasContent(value)) { clear(localPrefix + post.id); return true; }
    return store(localPrefix + post.id, JSON.stringify(value));
  }
  return true;
}
function changed() {
  dirty = true;
  clearTimeout(localTimer);
  setSaveState("modifiedLocally");
  localTimer = setTimeout(() => {
    const local = persist();
    if (!working && saveState !== "saveError") setSaveState(local ? "local" : "modifiedLocally");
    if (!local) say("localError");
  }, 350);
  countWords();
  if (!$("preview").hidden) queuePreview();
  renderDeployment("post-deployment", articleDeployment);
}
function newPost() {
  return { id: crypto.randomUUID(), revision: null, title: "", body: "", summary: "", slug: "", tags: [], coverImage: "",
    language, category: "backend", status: "draft", pinned: false, translation: null, updatedAt: new Date().toISOString() };
}
function populate(value) {
  for (const id of ["title", "body", "summary", "slug", "category", "language"]) $(id).value = value[id];
  $("visibility").value = value.status;
  tags = [...value.tags];
  $("tags").value = "";
  renderTags();
  $("pinned").checked = value.pinned;
  $("translation-enabled").checked = !!value.translation;
  updateVersion();
  for (const id of ["title", "summary", "body"]) $("translated-" + id).value = value.translation?.[id] ?? "";
  renderImages(value.coverImage);
  countWords();
}
function edit(value, remote = null, attachments = [], pending = false) {
  post = value;
  publicPost = remote;
  images = attachments;
  dirty = pending;
  conflict = false;
  slugAutomatic = value.slugAutomatic ?? (!value.revision && !value.slug);
  autosaveAfter = Date.now() + 60000;
  previewTarget = "body";
  setMode("write");
  setSettings(false);
  setFocusMode(false);
  setSaveState(pending ? "local" : value.revision ? "saved" : "");
  articleDeployment = null;
  routeGeneration++;
  show("editor");
  populate(value);
  protectEditor();
  renderDeployment("post-deployment", publicPost ? { state: "requested" } : null);
  $("title").focus({ preventScroll: true });
  if (publicPost) reportDeployment(post.id);
}
async function openPost(item) {
  const recovered = recovery(item.id);
  if (item.local) {
    edit(item, null, [], true);
    say("recovered");
    return;
  }
  const entry = await api(`posts/${item.id}`);
  edit(recovered && !entry.post.deletedAt ? recovered : entry.post, entry.public, entry.images,
    !!recovered && !entry.post.deletedAt);
  conflict = !!recovered && dirty && recovered.revision !== entry.post.revision;
  say(conflict ? "conflict" : dirty ? "recovered" : "");
}
async function save(force = false) {
  if (!post || post.deletedAt || (!dirty && !force)) return;
  if (!dirty && post.revision) { setSaveState("saved"); return; }
  if (conflict) throw new Error("conflict");
  const data = readForm();
  if (!hasContent(data)) {
    if (force) say("empty-post");
    return;
  }
  persist();
  setSaveState("saving");
  try {
    post = await api(`posts/${post.id}`, { method: "PUT", data });
  } catch (error) {
    if (error.message === "conflict") conflict = true;
    if (post) {
      setSaveState("saveError");
      const hasLocal = persist();
      say(strings[error.message] ? error.message : "github", hasLocal ? "local" : "localError", !conflict);
    }
    throw error;
  }
  slugAutomatic = false;
  dirty = false;
  autosaveAfter = Date.now() + 60000;
  clear(localPrefix + post.id);
  $("title").value = post.title;
  $("slug").value = post.slug;
  setSaveState("saved");
  if (force) say("saved");
}
function stateBadge(label, state) {
  return element("span", label, { class: "badge", "data-state": state });
}
function displayDate(value, clock = false) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat(language, { dateStyle: "medium", ...(clock ? { timeStyle: "short" } : {}) }).format(date);
}
function setFilter(value) {
  $("view-filter").value = value;
  renderList();
}
function labeledIcon(name, label, tag = "button") {
  const node = element(tag, "", { class: "icon-button quiet",
    "aria-label": label, title: label, ...(tag === "button" ? { type: "button" } : {}) });
  node.append(icon(name));
  return node;
}
function renderList() {
  const local = recoveries().filter(item => hasContent(item) && !items.some(saved => saved.id === item.id)).map(item => ({ ...item, local: true }));
  const entries = [...items, ...local];
  const status = item => item.deletedAt ? "trashed" : item.public ? "public" : item.status;
  const view = $("view-filter").value;
  $("trash-filter").setAttribute("aria-pressed", String(view === "trashed"));
  const counts = ["all", "public", "private", "draft"].map(label => {
    const value = label === "all" ? "" : label;
    const button = element("button", "", { type: "button", "aria-pressed": String(view === value) });
    button.append(element("span", t(label)), element("strong", entries.filter(item => label === "all" ? !item.deletedAt : status(item) === label).length));
    button.onclick = () => setFilter(value);
    return button;
  });
  $("counts").replaceChildren(...counts);
  const query = $("search").value.trim().toLowerCase().normalize("NFKC");
  const category = $("category-filter").value;
  const visible = entries.filter(item => (view ? status(item) === view : !item.deletedAt) &&
    (!category || item.category === category) &&
    [item.title, item.slug, ...item.tags].join(" ").normalize("NFKC").toLowerCase().includes(query));
  const rows = visible.map(item => {
    const row = element("li", "", { class: "post-row" });
    const title = item.title || t("untitled");
    const open = () => work(() => openPost(item));
    const titleButton = element("button", title, { type: "button", class: "row-title quiet" });
    titleButton.onclick = open;
    row.onclick = event => { if (!event.target.closest("button, summary, details")) open(); };

    const actions = element("div", "", { class: "post-actions" });
    const editButton = labeledIcon("edit", `${t("editor")} · ${title}`);
    editButton.onclick = open;
    const menu = element("details", "", { class: "row-menu" });
    const summary = labeledIcon("more", `${t("more")} · ${title}`, "summary");
    const options = element("div", "", { class: "menu-window" });
    const actionName = item.deletedAt ? "restore" : "trash";
    const action = element("button", t(actionName), { type: "button", class: "quiet" });
    action.prepend(icon(actionName));
    action.onclick = async () => {
      menu.open = false;
      if (actionName === "trash" && !await confirm(actionName, "removalConfirm")) return;
      work(() => changeVisibility(item, actionName));
    };
    options.append(action);
    if (item.public) {
      const unpublish = element("button", t("unpublish"), { type: "button", class: "quiet" });
      unpublish.onclick = async () => {
        menu.open = false;
        if (await confirm("unpublish", "removalConfirm")) work(() => changeVisibility(item, "unpublish"));
      };
      options.append(unpublish);
    }
    menu.append(summary, options);
    actions.append(editButton, menu);
    const modified = item.updatedAt ?? "";
    row.append(titleButton, element("span", categoryLabel(categories[item.category], item.category), { class: "post-category" }),
      stateBadge(t(status(item)), status(item)), element("time", displayDate(modified), { class: "post-date", datetime: modified, title: t("modified") }), actions);
    return row;
  });
  $("posts").replaceChildren(...(rows.length ? rows : [element("li", t("empty"), { class: "empty" })]));
}
async function dashboard() {
  persist();
  post = null;
  setFocusMode(false);
  routeGeneration++;
  show("dashboard");
  [items, categories] = await Promise.all([api("posts"), api("categories")]);
  refreshCategoryOptions();
  renderList();
  reportDeployment();
}
function renderDeployment(id, result) {
  const box = $(id);
  const article = id === "post-deployment";
  box.replaceChildren();
  if (article) $("post-refresh").hidden = !publicPost;
  if (result && result.state !== "none") {
    const previous = article && post && (dirty || !result.revision || result.revision !== post.revision);
    const label = article && result.state === "deployed" && !previous ? t("publicationComplete") : t(result.state);
    if (previous) box.append(element("span", t("previousPublication")));
    box.append(stateBadge(label, result.state));
    if (result.updatedAt) box.append(element("time", displayDate(result.updatedAt, true), { datetime: result.updatedAt }));
    if (result.url) {
      const link = element("a", t(result.state === "deploy-failed" ? "reviewRun" : "actions"),
        { href: result.url, target: "_blank", rel: "noopener noreferrer" });
      link.append(icon("external"));
      box.append(link);
    }
    if (result.state === "deployed" && result.postUrl && article) box.append(element("a", t("openPost"), { href: result.postUrl }));
    if (result.state === "deploy-failed" && article && post && !post.deletedAt) {
      const retry = element("button", t("retry"), { type: "button", class: "quiet" });
      retry.onclick = publish;
      box.append(retry);
    }
  } else {
    const ready = article && post && !post.deletedAt && ["title", "body", "summary", "slug"].every(id => $(id).value.trim());
    box.append(element("span", t(article ? ready ? "ready" : "noPublication" : "none")));
  }
  if (id === "post-deployment" && post && conflict) {
    const copy = element("button", t("copyDraft"), { type: "button" });
    copy.onclick = () => {
      persist();
      const source = readForm();
      edit({ ...newPost(), title: source.title, body: source.body, summary: source.summary, tags: source.tags,
        language: source.language, category: source.category, translation: source.translation }, null, [], true);
      persist();
      say("restoredCopy");
    };
    box.append(copy);
  }
}
async function reportDeployment(id) {
  const seen = routeGeneration;
  try {
    const result = await api(`deployment${id ? `?id=${id}` : ""}`);
    if (seen !== routeGeneration) return;
    if (id) articleDeployment = result;
    else dashboardDeployment = result;
    renderDeployment(id ? "post-deployment" : "deployment", result);
  } catch (error) {
    if (seen === routeGeneration && !working) say(strings[error.message] ? error.message : "github");
  }
}
function confirm(title, detail) {
  const dialog = $("confirmation");
  $("confirm-title").textContent = t(title);
  $("confirm-description").textContent = t(detail);
  $("approve").textContent = t(title);
  dialog.returnValue = "cancel";
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener("close", () => resolve(dialog.returnValue === "approve"), { once: true }));
}
async function publish() {
  if (working || !post) return;
  const data = readForm();
  if (!data.title.trim() || !data.body.trim() || !data.summary.trim() || !data.slug.trim() ||
      data.translation && !Object.values(data.translation).every(value => value.trim())) {
    setSettings(true);
    say("publish-required");
    return;
  }
  if (!slugPattern.test(data.slug) || reservedSlugs.has(data.slug)) {
    setSettings(true);
    $("slug").focus();
    say("slugInvalid");
    return;
  }
  if (!await confirm("publish", "publishConfirm")) return;
  work(async () => {
    await save(!post.revision);
    const result = await api(`posts/${post.id}/publish`, { method: "POST", data: { revision: post.revision, confirm: true } });
    publicPost = result;
    articleDeployment = result;
    renderDeployment("post-deployment", result);
    say("requested");
  });
}
function activeBody() {
  return $(previewTarget === "translated-body" && $("translation-enabled").checked ? "translated-body" : "body");
}
function insert(before, after = "", fallback = "", replace = false) {
  const node = activeBody();
  if (node.disabled) return;
  if ($("editor").dataset.mode === "preview") setMode("write");
  const value = replace ? fallback : node.value.slice(node.selectionStart, node.selectionEnd) || fallback;
  node.setRangeText(before + value + after, node.selectionStart, node.selectionEnd, "end");
  node.focus();
  changed();
}
function renderToolbar() {
  const formats = {
    heading: ["\n## ", "\n", t("heading")], bold: ["**", "**", t("bold")], italic: ["_", "_", t("italic")],
    quote: ["\n> ", "\n", t("quote")], rule: ["\n---\n", "", "", true], list: ["\n- ", "\n", t("list")],
    check: ["\n- [ ] ", "\n", t("check")], table: ["\n| A | B |\n| --- | --- |\n| 1 | 2 |\n", "", "", true],
    link: ["[", "](https://example.com)", t("link")], code: ["\n```text\n", "\n```\n", ""], inline: ["`", "`", "code"],
  };
  $("toolbar").replaceChildren(...Object.keys({ ...formats, image: [] }).map(key => {
    const button = labeledIcon(key, t(key));
    button.dataset.tooltip = t(key);
    button.removeAttribute("title");
    button.onclick = () => key === "image" ? openFile() : insert(...formats[key]);
    return button;
  }));
}
function queuePreview() {
  clearTimeout(previewTimer);
  const generation = ++previewGeneration;
  const id = post?.id;
  if (!id || $("preview").hidden) return;
  previewTimer = setTimeout(async () => {
    try {
      const result = await api(`posts/${id}/preview`, { method: "POST", data: { markdown: activeBody().value } });
      // The Worker drops raw HTML and unsafe URL schemes before serializing the preview.
      if (generation === previewGeneration && post?.id === id) {
        if (result.html.trim()) $("preview").innerHTML = result.html;
        else $("preview").textContent = t("emptyPreview");
      }
    } catch (error) {
      if (generation === previewGeneration) say(strings[error.message] ? error.message : "github");
    }
  }, 320);
}
async function optimize(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("image-type");
  if (file.size > 16000000) throw new Error("large");
  let bitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error("image-type"); }
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [.85, .72, .58, .44]) {
    const result = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", quality));
    if (result?.type === "image/webp" && result.size <= 650000) return result;
  }
  throw new Error("large");
}
function imageRef(name) { return `![${t("imageAlt")}](studio-image:${name})`; }
function upload(file, replacing = "") {
  if (!file || !post || post.deletedAt) return;
  let inserted = false;
  work(async () => {
    say("upload");
    const optimized = await optimize(file);
    if (!post.revision && !hasContent(readForm())) {
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", await optimized.arrayBuffer()));
      const filename = `${[...hash.slice(0, 12)].map(byte => byte.toString(16).padStart(2, "0")).join("")}.webp`;
      activeBody().value = imageRef(filename);
      dirty = true;
      inserted = true;
    }
    await save(!post.revision);
    if (!post.revision || dirty) return;
    const result = await api(`images/${post.id}`, { method: "POST", file: optimized });
    images = [...new Set([...images, result.name])];
    const cover = $("cover").value;
    if (replacing) {
      for (const id of ["body", "translated-body"]) $(id).value = $(id).value.replaceAll(`studio-image:${replacing}`, `studio-image:${result.name}`);
      renderImages(cover === replacing ? result.name : cover);
      changed();
      await save();
      if (replacing !== result.name) {
        await api(`images/${post.id}/${replacing}`, { method: "DELETE", data: { revision: post.revision } });
        images = images.filter(name => name !== replacing);
      }
    }
    say("saved");
    return result.name;
  }).then(name => {
    if (name && !replacing && !inserted) insert("\n", "\n", imageRef(name), true);
    if (name && inserted) countWords();
    queuePreview();
  });
}
function renderImages(cover = $("cover").value) {
  $("cover").replaceChildren(element("option", t("noCover"), { value: "" }),
    ...images.map((name, i) => element("option", `${t("image")} ${i + 1}`, { value: name })));
  $("cover").value = images.includes(cover) ? cover : "";
  $("images").replaceChildren(...images.map((name, i) => {
    const row = element("li");
    row.append(element("img", "", { src: `/studio/api/images/${post.id}/${name}`, alt: "", loading: "lazy", width: "48", height: "36" }),
      element("small", `${t("image")} ${i + 1}`));
    const add = element("button", t("insertImage"), { type: "button" });
    add.onclick = () => insert("\n", "\n", imageRef(name), true);
    const replace = element("button", t("replaceImage"), { type: "button" });
    replace.onclick = () => openFile(name);
    const remove = element("button", t("deleteImage"), { type: "button" });
    remove.onclick = async () => {
      if (!await confirm("deleteImage", "imageConfirm")) return;
      work(async () => {
        await save();
        await api(`images/${post.id}/${name}`, { method: "DELETE", data: { revision: post.revision } });
        images = images.filter(image => image !== name);
        say("saved");
      });
    };
    for (const button of [add, replace, remove]) button.disabled = working || !!post.deletedAt;
    row.append(add, replace, remove);
    return row;
  }));
}

function countWords() {
  const body = activeBody().value.trim();
  const characters = body.length;
  const words = body ? body.split(/\s+/u).length : 0;
  const minutes = body ? Math.max(1, Math.ceil(words / 180)) : 0;
  const count = new Intl.NumberFormat(language).format(characters);
  $("word-count").textContent = language === "ko" ? `${count}자 · 약 ${minutes}분 읽기` : `${count} characters · ~${minutes} min read`;
}
function updateVersion() {
  const hasTranslation = $("translation-enabled").checked;
  if (!hasTranslation) previewTarget = "body";
  $("version-label").hidden = !hasTranslation;
  $("version").value = previewTarget;
  $("translation-settings").hidden = !hasTranslation;
  $("translation-fields").hidden = previewTarget !== "translated-body";
  $("body-field").hidden = previewTarget !== "body";
  countWords();
}
function setMode(mode) {
  $("editor").dataset.mode = mode;
  $("preview").hidden = mode === "write";
  if (mode !== "write") $("preview").textContent = activeBody().value.trim() ? "" : t("emptyPreview");
  for (const button of document.querySelectorAll("[data-mode-button]")) {
    button.setAttribute("aria-pressed", String(button.dataset.modeButton === mode));
  }
  queuePreview();
}
function setSettings(open, moveFocus = false) {
  $("settings-toggle").setAttribute("aria-expanded", String(open));
  $("settings").hidden = !open;
  if (moveFocus) $(open ? "settings-title" : "settings-toggle").focus();
}
function setFocusMode(focus) {
  document.body.classList.toggle("focus-mode", focus);
  $("focus").setAttribute("aria-pressed", String(focus));
  if (focus) setSettings(false);
}
function renderTags() {
  $("tag-chips").replaceChildren(...tags.map((tag, index) => {
    const row = element("li");
    const button = element("button", tag, { type: "button", "aria-label": `${t("removeTag")} · ${tag}` });
    button.append(icon("close"));
    button.disabled = working || !!post?.deletedAt;
    button.onclick = () => {
      tags = tags.filter((_, i) => i !== index);
      renderTags();
      $("tags").focus();
      changed();
    };
    row.append(button);
    return row;
  }));
}
function addTags() {
  const additions = $("tags").value.split(",").map(value => value.trim()).filter(Boolean);
  const next = [...new Set([...tags, ...additions])];
  if (next.length > 12 || additions.some(tag => tag.length > 40 || !/[\p{L}\p{N}]/u.test(tag))) {
    say("tagLimit");
    return;
  }
  $("tags").value = "";
  if (!additions.length) return;
  tags = next;
  renderTags();
  changed();
}
function suggestSlug() {
  if (!post || !slugAutomatic) return;
  const title = $("title").value.trim();
  const taken = new Set(items.filter(item => item.id !== post.id).map(item => item.slug));
  $("slug").value = title ? availableSlug(slugBase(title, `post-${post.id.slice(0, 8)}`), taken) : "";
}
function categoryDetails() {
  const key = $("category-choice").value;
  const label = categories[key];
  $("category-key").value = key;
  $("category-key").readOnly = !!key;
  $("category-ko").value = typeof label === "object" ? label.ko : strings[key]?.[0] ?? "";
  $("category-en").value = typeof label === "object" ? label.en : strings[key]?.[1] ?? "";
  $("category-error").textContent = "";
}
function manageCategories(inEditor) {
  $("category-choice").value = inEditor ? $("category").value : "";
  categoryDetails();
  $("categories-dialog").showModal();
}
async function changeVisibility(item, action) {
  if (post?.id === item.id && !post.deletedAt && dirty && hasContent(readForm())) {
    await save();
    item = post;
    if (dirty) return;
  }
  if (!item.revision) {
    clear(localPrefix + item.id);
    if (post?.id === item.id) dirty = false;
  } else {
    const result = await api(`posts/${item.id}/${action}`, { method: "POST", data: { revision: item.revision, confirm: true } });
    if (post?.id === item.id && result.post) post = result.post;
    if (result.removalError) {
      await dashboard();
      say("trashPending", result.removalError);
      return;
    }
    say(action === "restore" ? "saved" : action === "unpublish" || item.public ? "unpublished" : "trashed");
  }
  await dashboard();
}
function openFile(replacing = "") {
  if ($("file").disabled) return;
  $("file").value = "";
  $("file").dataset.replace = replacing;
  $("file").click();
}
function bindDrop(node, onDrop) {
  node.addEventListener("dragover", event => {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      node.dataset.drag = "";
    }
  });
  node.addEventListener("dragleave", event => { if (!node.contains(event.relatedTarget)) delete node.dataset.drag; });
  node.addEventListener("drop", event => {
    delete node.dataset.drag;
    const [file] = event.dataTransfer.files;
    if (file) { event.preventDefault(); onDrop(file); }
  });
}

for (const node of document.querySelectorAll("[data-icon]")) node.prepend(icon(node.dataset.icon));
for (const key of ["ko", "en"]) $(key).onclick = () => {
  language = key;
  store("zian-locale", key);
  applyLanguage();
  protectEditor();
};
$("theme").onclick = () => {
  theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  store("zian-theme", theme);
  applyTheme();
};
matchMedia("(prefers-color-scheme: light)").addEventListener("change", applyTheme);
$("logout").onclick = () => work(async () => {
  persist();
  await api("logout", { method: "POST" });
  csrf = null;
  resetSession();
  say("logoutEnd");
});
$("new").onclick = () => { if (!working) { edit(newPost()); say(""); } };
$("back").onclick = () => work(dashboard);
$("save").onclick = () => { addTags(); work(() => save(true)); };
$("retry-save").onclick = () => work(() => save(true));
$("publish").onclick = () => { addTags(); void publish(); };
$("refresh").onclick = () => reportDeployment();
$("post-refresh").onclick = () => reportDeployment(post?.id);
$("focus").onclick = () => setFocusMode(!document.body.classList.contains("focus-mode"));
$("settings-toggle").onclick = () => setSettings($("settings").hidden, true);
$("settings-close").onclick = () => setSettings(false, true);
for (const button of document.querySelectorAll("[data-mode-button]")) button.onclick = () => setMode(button.dataset.modeButton);
$("version").onchange = () => {
  previewTarget = $("version").value;
  updateVersion();
  queuePreview();
};
$("category-manager").onclick = () => manageCategories(false);
$("edit-category").onclick = () => manageCategories(true);
$("category-choice").onchange = categoryDetails;
$("category-close").onclick = () => $("categories-dialog").close();
$("category-form").onsubmit = async event => {
  event.preventDefault();
  const button = $("category-submit");
  button.disabled = true;
  try {
    const data = { key: $("category-key").value, ko: $("category-ko").value, en: $("category-en").value, create: !$("category-choice").value };
    const result = await api("categories", { method: "PUT", data });
    categories[result.key] = result.label;
    refreshCategoryOptions();
    if (post && data.create) { $("category").value = result.key; changed(); }
    if (!$("dashboard").hidden) renderList();
    $("categories-dialog").close();
    say("categorySaved");
  } catch (error) {
    $("category-error").textContent = t(strings[error.message] ? error.message : "github");
  } finally {
    button.disabled = false;
  }
};
$("trash-filter").onclick = () => setFilter($("view-filter").value === "trashed" ? "" : "trashed");
for (const id of ["trash", "restore", "unpublish"]) $(id).onclick = async () => {
  if (id !== "restore" && !await confirm(id, "removalConfirm")) return;
  work(() => changeVisibility(post, id));
};
document.addEventListener("click", event => {
  for (const menu of document.querySelectorAll(".row-menu[open]")) if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
  const menu = document.querySelector(".row-menu[open]");
  if (menu) { menu.open = false; menu.querySelector("summary").focus(); }
  else if (!$("editor").hidden && !$("settings").hidden) setSettings(false, true);
});
$("add-tag").onclick = addTags;
$("tags").addEventListener("keydown", event => {
  if (!event.isComposing && ["Enter", ","].includes(event.key)) { event.preventDefault(); addTags(); }
});
for (const id of ["search", "category-filter", "view-filter"]) $(id).addEventListener("input", renderList);
for (const id of mainFields.filter(id => id !== "tags")) $(id).addEventListener("input", () => {
  if (id === "slug") slugAutomatic = !$("slug").value.trim();
  if (id === "title" || id === "slug" && slugAutomatic) suggestSlug();
  if (id === "translation-enabled") updateVersion();
  changed();
});
for (const id of ["body", "translated-body"]) {
  const node = $(id);
  bindDrop(node, file => upload(file));
  node.addEventListener("paste", event => {
    const file = [...event.clipboardData.files].find(item => item.type.startsWith("image/"));
    if (file) { event.preventDefault(); upload(file); }
  });
}
bindDrop($("upload-zone"), file => upload(file));
$("upload-button").onclick = () => openFile();
$("file").onchange = () => {
  const [file] = $("file").files;
  const replacing = $("file").dataset.replace;
  delete $("file").dataset.replace;
  upload(file, replacing);
};
$("file").addEventListener("cancel", () => { delete $("file").dataset.replace; });
addEventListener("pagehide", persist);
document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
setInterval(() => {
  if (!csrf || document.hidden) return;
  if (post && dirty && !working && !conflict && Date.now() >= autosaveAfter) {
    autosaveAfter = Date.now() + 60000;
    work(() => save());
  }
  if (!working && (!post || publicPost)) reportDeployment(post?.id);
}, 12000);

applyTheme();
applyLanguage();
try {
  const session = await api("session", { anonymous: true });
  csrf = session.csrf;
  await dashboard();
} catch (error) {
  const failure = new URLSearchParams(location.search).get("login");
  show("login");
  say(failure && strings[failure] ? failure : error.message === "expired" ? "" : strings[error.message] ? error.message : "github");
  if (failure) history.replaceState(null, "", "/studio/");
}
