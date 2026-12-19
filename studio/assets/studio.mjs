import { availableSlug, hasContent, reservedSlugs, slugBase, slugPattern } from "./editor-model.mjs";
import { icon } from "./icons.mjs";
import { workspaceTools } from "./workspace-tools.mjs";

import { strings } from "./messages.mjs";
let categories = {}, library = {}, page = 1;
let browserSavedAt, originalSignature, mediaFailure;
const editHistory = new WeakMap();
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
const tools = workspaceTools({ $, t, api, element, say, confirm, language: () => language,
  current: () => post && readForm(), items: () => items, category: key => categoryLabel(categories[key], key),
  reload: loadDashboard, openCategories: () => manageCategories(false), applyTemplate, restoreRevision, import: applyImport });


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
  const timestamp = key === "local" ? browserSavedAt : post?.revision ? post.updatedAt : "";
  if (timestamp) $("save-time").dateTime = timestamp;
  else $("save-time").removeAttribute("datetime");
  $("save-time").textContent = timestamp ? `${t("lastSave")} ${displayDate(timestamp, true)}` : "";
}
function say(key, setWarning = null, canRetry = false) {
  clearTimeout(toastTimer);
  message = key;
  warning = setWarning;
  retrySave = canRetry;
  $("status").textContent = [message, warning].filter(Boolean).map(t).join(" ");
  $("retry-save").hidden = !canRetry;
  $("retry-save").textContent = t(canRetry && mediaFailure ? "uploadRetry" : "retrySave");
  $("toast").hidden = !key;
  if (key && !canRetry && !["github","conflict","saveError","uploadRetry","upload","deploy-failed","analytics-error","import-invalid","import-metadata","localError","publish-required","slug-taken","forbidden","repository"].includes(key)) toastTimer = setTimeout(() => say(""), setWarning || key === "conflict" ? 8500 : 4200);
}
const categoryLabel = (label, key) => typeof label === "object" && label ? label[language] : t(key);
function categoryOptions() {
  const order = library.order ?? [];
  const rank = key => order.includes(key) ? order.indexOf(key) : order.length;
  return Object.entries(categories).map(([key, label]) => [key, categoryLabel(label, key)])
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[1].localeCompare(b[1], language));
}
function refreshCategoryOptions() {
  const options = categoryOptions();
  selected("category", options, true);
  selected("category-filter", [["", t("all")], ...options], true);
  selected("category-choice", [["", t("newCategory")], ...options], true);
  refreshTagFilter();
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
  selected("sort-posts", [["updated", "recentEdit"], ["created", "recentCreate"], ["title", "titleSort"]]);
  renderToolbar();
  if (csrf) renderList();
  renderImages();
  renderTags();
  renderEditorMeta();
  tools.translate();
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
  library = {};
  mediaFailure = null;
  originalSignature = null;
  browserSavedAt = null;
  articleDeployment = null;
  dashboardDeployment = null;
  for (const id of ["body","translated-body"]) editHistory.delete($(id));
  $("publish-form").reset();
  tools.cleanup();
  $("publish-dialog").close();
  setSettings(false);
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
  for (const id of [...mainFields, "file", "save", "publish", "add-tag", "upload-button", "edit-category", "settings-save"]) $(id).disabled = working || trashed;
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
function signature(data) {
  const { title, body, summary, category, slug, tags, language, status, pinned, coverImage, translation } = data;
  return JSON.stringify([title, body, summary, category, slug, tags, language, status, pinned, coverImage, translation]);
}
function persist() {
  clearTimeout(localTimer);
  if (post && dirty && !post.deletedAt) {
    const value = readForm();
    if (!post.revision && !hasContent(value)) { clear(localPrefix + post.id); return true; }
    browserSavedAt = new Date().toISOString();
    return store(localPrefix + post.id, JSON.stringify({ ...value, browserSavedAt }));
  }
  return true;
}
function changed() {
  if (!post) return;
  dirty = signature(readForm()) !== originalSignature;
  autosaveAfter = Date.now() + 40000;
  if (!dirty) clear(localPrefix + post.id);
  renderEditorMeta();
  clearTimeout(localTimer);
  setSaveState(dirty ? "modifiedLocally" : post.revision ? "saved" : "");
  if (dirty) localTimer = setTimeout(() => {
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
    language, category: Object.hasOwn(categories, "backend") ? "backend" : "uncategorized", status: "draft", pinned: false, translation: null, updatedAt: new Date().toISOString() };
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
  renderEditorMeta();
  for (const id of ["body", "translated-body"]) editHistory.delete($(id));
  countWords();
}
function edit(value, remote = null, attachments = [], pending = false) {
  post = value;
  browserSavedAt = value.browserSavedAt;
  mediaFailure = null;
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
  originalSignature = pending ? null : signature(readForm());
  setSaveState(pending ? "local" : value.revision ? "saved" : "");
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
  const restore = recovered && !entry.post.deletedAt && await confirm("recoverDraft", "recoverQuestion");
  if (recovered && !restore && !entry.post.deletedAt) clear(localPrefix + item.id);
  edit(restore ? recovered : entry.post, entry.public, entry.images, !!restore);
  conflict = !!restore && recovered.revision !== entry.post.revision;
  say(conflict ? "conflict" : restore ? "recovered" : "");
  if (conflict) renderDeployment("post-deployment", articleDeployment);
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
  tags = [...post.tags];
  originalSignature = signature(readForm());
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
  page = 1;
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
  const activeTag = $("tag-filter").value;
  const sort = $("sort-posts").value;
  const visible = entries.filter(item => (view ? status(item) === view : !item.deletedAt) &&
    (!category || item.category === category) && (!activeTag || item.tags.includes(activeTag)) &&
    [item.title, item.slug, categoryLabel(categories[item.category], item.category), ...item.tags].join(" ").normalize("NFKC").toLowerCase().includes(query));
  visible.sort((a, b) => Number(b.pinned) - Number(a.pinned) || (sort === "title"
    ? a.title.localeCompare(b.title, language) : (b[sort === "created" ? "createdAt" : "updatedAt"] ?? "").localeCompare(a[sort === "created" ? "createdAt" : "updatedAt"] ?? "")));
  const pages = Math.max(1, Math.ceil(visible.length / 15));
  page = Math.min(page, pages);
  $("pagination").hidden = pages === 1;
  $("page-number").textContent = `${page} / ${pages}`;
  $("page-prev").disabled = page === 1;
  $("page-next").disabled = page === pages;
  const rows = visible.slice((page - 1) * 15, page * 15).map(item => {
    const row = element("li", "", { class: "post-row" });
    const title = (item.pinned ? "★ " : "") + (item.title || t("untitled"));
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
      stateBadge(t(item.local ? "local" : status(item)), status(item)), element("time", displayDate(modified), { class: "post-date", datetime: modified, title: t("modified") }), actions);
    return row;
  });
  if (rows.length) { $("posts").replaceChildren(...rows); return; }
  const empty = element("li", "", { class: "empty empty-state" });
  const cat = element("img", "", { src: "/studio/assets/cat.webp", width: 72, height: 72, alt: "" });
  const block = element("div");
  const filtered = !!(query || category || activeTag || view && view !== "trashed");
  block.append(element("p", t(filtered ? "emptySearch" : view === "trashed" ? "emptyTrash" : "noPosts")));
  if (!filtered && view !== "trashed") block.append(element("p", t("startWriting")));
  if (filtered || view !== "trashed") {
    const action = element("button", t(filtered ? "clearFilters" : "newPost"), { type:"button" });
    action.onclick = filtered ? resetFilters : () => tools.templates("new");
    block.append(action);
  }
  empty.append(cat, block);
  $("posts").replaceChildren(empty);
}
async function dashboard() {
  persist();
  post = null;
  setFocusMode(false);
  routeGeneration++;
  show("dashboard");
  await loadDashboard();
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
    const compare = element("button", t("compareConflict"), { type: "button" });
    compare.onclick = () => tools.history(true);
    box.append(compare, copy);
  }
}
async function reportDeployment(id) {
  const seen = routeGeneration;
  try {
    const result = await api(`deployment${id ? `?id=${id}` : ""}`);
    if (seen !== routeGeneration) return;
    const old = id ? articleDeployment : dashboardDeployment;
    if (id) articleDeployment = result;
    else dashboardDeployment = result;
    if (id && result.revision === post?.revision && !dirty && result.state !== old?.state) {
      if (result.state === "deployed") say("publicationComplete");
      if (result.state === "deploy-failed") say("deploy-failed");
    }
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
function publish() {
  if (working || !post || post.deletedAt) return;
  const data = readForm();
  $("pub-title").value = data.title;
  $("pub-summary").value = data.summary || data.body.replace(/^\s*(?:[#>*-]+|\d+[.)])\s*/gm, "").replace(/\s+/g, " ").trim().slice(0, 170);
  selected("pub-category", categoryOptions(), true);
  $("pub-category").value = data.category;
  selected("pub-cover", [["", t("noCover")], ...images.map((name, i) => [name, `${t("image")} ${i+1}`])], true);
  $("pub-cover").value = data.coverImage;
  $("pub-tags").value = data.tags.join(", ");
  $("pub-slug").value = data.slug;
  $("pub-slug").dataset.manual = "";
  selected("pub-visibility", [["public", "publishVisibility"], ["draft", "keepPrivate"]]);
  $("pub-visibility").value = "public";
  $("pub-visibility").onchange();
  showSlugImpact();
  $("publish-dialog").showModal();
}
function showSlugImpact() {
  $("publish-notice").textContent = publicPost?.slug && $("pub-slug").value !== publicPost.slug ? t("slugImpact") : "";
}
async function submitPublication(event) {
  event.preventDefault();
  const submit = $("publish-submit");
  const publishLive = $("pub-visibility").value === "public";
  submit.disabled = true;
  try {
    const data = readForm();
    const title = $("pub-title").value.trim(), summary = $("pub-summary").value.trim();
    let slug = $("pub-slug").value.trim();
    if (publishLive && (!title || !summary || !data.body.trim() ||
        data.translation && !Object.values(data.translation).every(value => value.trim()))) throw new Error("publish-required");
    if (slug || publishLive) {
      if (!slugPattern.test(slug) || reservedSlugs.has(slug)) throw new Error("slugInvalid");
      const check = await api(`posts/${post.id}/slug?value=${encodeURIComponent(slug)}&auto=${slugAutomatic && !$("pub-slug").dataset.manual ? 1 : 0}`);
      if (!check.available) throw new Error("slug-taken");
      slug = check.slug;
      $("pub-slug").value = slug;
    }
    const proposedTags = [...new Set($("pub-tags").value.split(",").map(tag => tag.trim()).filter(Boolean))];
    if (proposedTags.length > 12 || proposedTags.some(tag => tag.length > 40 || !/[\p{L}\p{N}]/u.test(tag))) throw new Error("tagLimit");
    if (publishLive && !await confirm("publish", "publishConfirm")) return;
    $("title").value = title;
    $("summary").value = summary;
    $("category").value = $("pub-category").value;
    $("cover").value = $("pub-cover").value;
    $("slug").value = slug;
    tags = proposedTags;
    $("tags").value = "";
    if (!publishLive) $("visibility").value = "draft";
    slugAutomatic = false;
    changed();
    $("publish-dialog").close();
    await work(async () => {
      await save(true);
      if (!publishLive || !post?.revision || dirty) return;
      const result = await api(`posts/${post.id}/publish`, { method: "POST", data: { revision: post.revision, confirm: true } });
      publicPost = { ...result, slug };
      articleDeployment = result;
      renderDeployment("post-deployment", result);
      say("requested");
    });
  } catch (error) {
    $("publish-notice").textContent = t(error.message);
  } finally { submit.disabled = false; }
}
function activeBody() {
  return $(previewTarget === "translated-body" && $("translation-enabled").checked ? "translated-body" : "body");
}
function insert(before, after = "", fallback = "", replace = false) {
  const node = activeBody();
  if (node.disabled) return;
  if ($("editor").dataset.mode === "preview") setMode("write");
  const value = replace ? fallback : node.value.slice(node.selectionStart, node.selectionEnd) || fallback;
  remember(node);
  const start = node.selectionStart;
  node.setRangeText(before + value + after, start, node.selectionEnd, "end");
  if (!replace) node.setSelectionRange(start + before.length, start + before.length + value.length);
  node.focus();
  changed();
}
function historyState(node) {
  if (!editHistory.has(node)) editHistory.set(node, { undo: [], redo: [], last: 0, kind: "" });
  return editHistory.get(node);
}
function capture(node) { return { value: node.value, start: node.selectionStart, end: node.selectionEnd }; }
function remember(node, kind = "") {
  const history = historyState(node);
  const now = Date.now();
  if (!kind || kind !== history.kind || now - history.last > 750) {
    history.undo.push(capture(node));
    if (history.undo.length > 35) history.undo.shift();
  }
  history.last = now;
  history.kind = kind;
  history.redo.length = 0;
}
function undoEditor(redo = false) {
  const node = activeBody();
  if (node.disabled) return;
  const history = historyState(node);
  const state = (redo ? history.redo : history.undo).pop();
  if (!state) return;
  (redo ? history.undo : history.redo).push(capture(node));
  history.kind = "";
  if ($("editor").dataset.mode === "preview") setMode("write");
  node.value = state.value;
  node.focus({ preventScroll: true });
  node.setSelectionRange(state.start,state.end);
  changed();
}
function renderToolbar() {
  const formats = {
    heading: ["\n## ", "\n", t("heading")], bold: ["**", "**", t("bold")], italic: ["_", "_", t("italic")],
    strike: ["~~", "~~", t("strike")], quote: ["\n> ", "\n", t("quote")], rule: ["\n---\n", "", "", true], list: ["\n- ", "\n", t("list")],
    ordered: ["\n1. ", "\n", t("ordered")], check: ["\n- [ ] ", "\n", t("check")], table: ["\n| A | B |\n| --- | --- |\n| 1 | 2 |\n", "", "", true],
    link: ["[", "](https://example.com)", t("link")], code: ["\n```text\n", "\n```\n", ""], inline: ["`", "`", "code"],
  };
  const headingLevels = element("select", "", { "aria-label": t("heading"), title: t("heading") });
  headingLevels.append(element("option", "H", { value: "" }));
  for (let level = 1; level < 7; level++) headingLevels.append(element("option", `H${level}`, { value: level }));
  headingLevels.onchange = () => {
    if (headingLevels.value) insert(`\n${"#".repeat(Number(headingLevels.value))} `, "\n", t("heading"));
    headingLevels.value = "";
  };
  $("toolbar").replaceChildren(headingLevels, ...[...Object.keys(formats).filter(key => key !== "heading"), "image", "undo", "redo"].map(key => {
    const button = labeledIcon(key, t(key));
    button.dataset.tooltip = t(key);
    button.removeAttribute("title");
    button.onclick = () => key === "image" ? openFile() : key === "undo" || key === "redo" ? undoEditor(key === "redo") : insert(...formats[key]);
    return button;
  }));
}
function previewToc() {
  const preview = $("preview");
  const headings = [...preview.querySelectorAll("h2[id], h3[id], .journal-question > summary[id]")];
  if (!headings.length) return;
  const nav = element("nav", "", { "aria-label": t("toc"), class: "preview-toc" });
  const list = element("ul");
  for (const heading of headings) {
    const row = element("li");
    const link = element("a", heading.textContent, { href: "#" + encodeURIComponent(heading.id) });
    link.onclick = event => { event.preventDefault(); heading.scrollIntoView({ block: "center" }); };
    row.append(link); list.append(row);
  }
  nav.append(element("strong", t("toc")), list);
  preview.prepend(nav);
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
        if (result.html.trim()) { $("preview").innerHTML = result.html; previewToc(); }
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
function imageRef(name, alt = t("imageAlt"), caption = "", width = "") {
  const safeAlt = alt.replaceAll("\\","\\\\").replaceAll("[","\\[").replaceAll("]","\\]").replaceAll("\n", " ");
  const title = [caption.replaceAll("\n"," ").replaceAll('"', '\\"'), width ? `| studio-width:${width}` : ""].filter(Boolean).join(" ");
  return `![${safeAlt}](studio-image:${name}${title ? ` "${title}"` : ""})`;
}
function upload(incoming, replacing = "") {
  const files = Array.isArray(incoming) ? incoming.slice(0,6) : [incoming];
  if (!files[0] || !post || post.deletedAt || working) return;
  mediaFailure = null;
  let remainder = files;
  let inserted = "";
  const completed = [];
  const body = activeBody();
  work(async () => {
    for (const [i,file] of files.entries()) {
      remainder = files.slice(i);
      say("upload");
      $("status").textContent = `${t("uploadProgress")} ${i+1}/${files.length}`;
      const optimized = await optimize(file);
      if (!post.revision && !hasContent(readForm())) {
        const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", await optimized.arrayBuffer()));
        inserted = `${[...hash.slice(0,12)].map(byte => byte.toString(16).padStart(2,"0")).join("")}.webp`;
        remember(body);
        body.value = imageRef(inserted);
        dirty = true;
      }
      if (!post.revision || replacing && dirty) await save(!post.revision);
      if (!post?.revision) return;
      const response = await api(`images/${post.id}${replacing ? `?replace=${encodeURIComponent(replacing)}` : ""}`, { method:"POST", file:optimized });
      images = [...new Set([...images, response.name])];
      if (replacing) {
        const cover = $("cover").value;
        for (const id of ["body", "translated-body"]) $(id).value = $(id).value.replaceAll(`studio-image:${replacing}`, `studio-image:${response.name}`);
        renderImages(cover === replacing ? response.name : cover);
        changed();
        await save();
        if (replacing !== response.name) {
          await api(`images/${post.id}/${replacing}`, { method:"DELETE", data:{ revision:post.revision } });
          images = images.filter(name => name !== replacing);
        }
      } else if (response.name !== inserted) completed.push(response.name);
      remainder = files.slice(i+1);
    }
    say("saved");
  }).then(() => {
    if (!post) return;
    if (completed.length) {
      setSettings(false);
      for (const name of completed) insert("\n", "\n", imageRef(name), true);
    }
    if (inserted) countWords();
    if (remainder.length) { mediaFailure = { files: remainder, replacing }; say(message || "uploadRetry", null, true); }
    queuePreview();
  });
}
function editImage(name) {
  const node = activeBody();
  const escaped = name.replace(".", "\\.");
  const pattern = new RegExp(String.raw`!\[((?:\\.|[^\]])*)\]\(studio-image:${escaped}(?: "((?:\\.|[^"])*)")?\)`);
  const found = node.value.match(pattern);
  const detail = found?.[2]?.split(/\s*\| studio-width:/) ?? [];
  const dialog = $("workspace-dialog");
  $("workspace-title").textContent = t("imageDetails");
  $("workspace-notice").textContent = "";
  const alt = element("input", "", { "aria-label": t("imageAlt"), maxlength: 160 });
  alt.value = found?.[1] ?? "";
  const caption = element("input", "", { "aria-label": t("imageCaption"), maxlength: 200 });
  caption.value = detail[0] ?? "";
  const width = element("select", "", { "aria-label": t("width") });
  for (const value of ["","320","640","960","1280"]) width.append(element("option", value ? value + " px" : t("all"), { value }));
  width.value = detail[1] ?? "";
  const action = element("button", t("insertMedia"), { type: "button", class:"primary" });
  action.onclick = () => {
    const markup = imageRef(name,alt.value,caption.value,width.value);
    dialog.close();
    if (found) {
      remember(node);
      node.setRangeText(markup,found.index,found.index+found[0].length,"end");
      changed();
      return;
    }
    setSettings(false);
    insert("\n", "\n", markup, true);
  };
  const label = (key, input) => {
    const item = element("label");
    item.append(element("span",t(key)),input);
    return item;
  };
  const image = element("img", "", { src: `/studio/api/images/${post.id}/${name}`, alt: "", class: "detail-media" });
  $("workspace-content").replaceChildren(image,label("imageAlt",alt),label("imageCaption",caption),label("width",width),action);
  dialog.showModal();
  alt.focus();
}
function renderImages(cover = $("cover").value) {
  $("cover").replaceChildren(element("option", t("noCover"), { value: "" }),
    ...images.map((name, i) => element("option", `${t("image")} ${i + 1}`, { value: name })));
  $("cover").value = images.includes(cover) ? cover : "";
  $("images").replaceChildren(...images.map((name, i) => {
    const row = element("li");
    row.append(element("img", "", { src: `/studio/api/images/${post.id}/${name}`, alt: "", loading: "lazy", width: "48", height: "36" }),
      element("small", `${t("image")} ${i + 1}`));
    const add = element("button", t("imageDetails"), { type: "button" });
    add.onclick = () => editImage(name);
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
  if (!CSS.supports("field-sizing", "content") && !$("editor").hidden) {
    const title = $("title");
    title.style.height = "auto";
    title.style.height = Math.min(210, title.scrollHeight + 2) + "px";
  }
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
  const drawer = $("settings");
  $("settings-toggle").setAttribute("aria-expanded", String(open));
  if (open && !drawer.open) {
    drawer.hidden = false;
    drawer.showModal();
    if (moveFocus) $("settings-title").focus({ preventScroll: true });
  } else if (!open) {
    if (drawer.open) drawer.close();
    drawer.hidden = true;
    if (moveFocus) $("settings-toggle").focus({ preventScroll: true });
  }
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
  $("category-up").hidden = !key;
  $("category-remove").hidden = !key || key === "uncategorized";
  $("category-target-label").hidden = $("category-remove").hidden;
  selected("category-target", categoryOptions().filter(([value]) => value !== key), true);
  if (Object.hasOwn(categories, "uncategorized")) $("category-target").value = "uncategorized";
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
    const files = [...event.dataTransfer.files];
    if (files.length) { event.preventDefault(); onDrop(files); }
  });
}

function refreshTagFilter() {
  const values = [...new Set([...(library.tags ?? []), ...items.flatMap(item => item.tags)])].sort((a,b) => a.localeCompare(b,language));
  selected("tag-filter", [["", t("all")], ...values.map(tag => [tag,tag])], true);
}
async function loadDashboard() {
  [items, categories, library] = await Promise.all([api("posts"), api("categories"), api("library")]);
  refreshCategoryOptions();
  if (!$("dashboard").hidden) renderList();
}
function resetFilters() {
  for (const key of ["search", "category-filter", "tag-filter", "view-filter"]) $(key).value = "";
  page = 1;
  renderList();
}
function renderEditorMeta() {
  const meta = $("editor-meta");
  const category = $("category").value;
  if (!post || !category) { meta.replaceChildren(); return; }
  const chip = text => {
    const li = element("li");
    const button = element("button", text, { type: "button" });
    button.onclick = () => setSettings(true, true);
    li.append(button);
    return li;
  };
  meta.replaceChildren(chip(categoryLabel(categories[category], category)), ...tags.map(tag => chip("#" + tag)));
}
function setEditorBody(value) {
  const node = activeBody();
  remember(node);
  node.value = value;
  node.setSelectionRange(0,0);
  changed();
}
function applyTemplate(body, mode) {
  if (mode === "new") {
    edit({ ...newPost(), body });
    if (body) { originalSignature = null; changed(); }
  } else if (mode === "replace") setEditorBody(body);
  else insert("\n\n", "\n", body, true);
}
function applyImport(data) {
  if (!post || post.deletedAt) edit(newPost());
  updateVersion();
  $("title").value = data.title ?? $("title").value;
  $("summary").value = data.summary ?? $("summary").value;
  if (data.category && Object.hasOwn(categories, data.category)) $("category").value = data.category;
  if (data.language) $("language").value = data.language;
  if (data.tags) { tags = data.tags; renderTags(); }
  if (!post.revision) {
    $("visibility").value = "draft";
    if (data.slug && !items.some(item => item.id !== post.id && item.slug === data.slug)) {
      $("slug").value = data.slug;
      slugAutomatic = false;
    } else { slugAutomatic = true; suggestSlug(); }
  }
  previewTarget = "body";
  updateVersion();
  setEditorBody(data.body);
}
async function restoreRevision(id, sha) {
  persist();
  await api(`posts/${id}/history/${sha}`, { method: "POST", data: { revision: post.revision, confirm: true } });
  clear(localPrefix + id);
  const entry = await api(`posts/${id}`);
  edit(entry.post, entry.public, entry.images);
  say("revisionRestored");
}
function clearRecoveries() {
  for (const item of recoveries()) clear(localPrefix + item.id);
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
  if (dirty && hasContent(readForm())) {
    try { await save(true); }
    catch { if (!await confirm("logout", "discardOnLogout")) return; }
  }
  await api("logout", { method: "POST" });
  clearRecoveries();
  csrf = null;
  resetSession();
  say("logoutEnd");
});
$("new").onclick = () => { if (!working) tools.templates("new"); };
$("journal-tab").onclick = resetFilters;
$("library-tab").onclick = tools.taxonomy;
$("templates-tab").onclick = () => tools.templates();
$("stats-tab").onclick = tools.stats;
$("backup-tab").onclick = tools.backup;
$("editor-template").onclick = () => tools.templates("apply");
$("markdown-import").onclick = () => { $("markdown-file").value = ""; $("markdown-file").click(); };
$("markdown-file").onchange = () => tools.importFile($("markdown-file").files[0]);
$("markdown-export").onclick = tools.exportFile;
$("history-open").onclick = () => tools.history();
$("shortcuts").onclick = tools.shortcuts;
$("fullscreen").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else setFocusMode(!document.body.classList.contains("focus-mode"));
  } catch { setFocusMode(true); }
};
$("page-prev").onclick = () => { page--; renderList(); };
$("page-next").onclick = () => { page++; renderList(); };
$("toast-close").onclick = () => say("");
$("back").onclick = () => work(dashboard);
$("save").onclick = () => { addTags(); work(() => save(true)); };
$("retry-save").onclick = () => mediaFailure ? upload(mediaFailure.files, mediaFailure.replacing) : work(() => save(true));
$("publish").onclick = () => { addTags(); publish(); };
$("publish-close").onclick = () => $("publish-dialog").close();
$("publish-form").onsubmit = submitPublication;
$("pub-visibility").onchange = () => {
  const publishing = $("pub-visibility").value === "public";
  for (const id of ["pub-title","pub-summary","pub-slug"]) $(id).required = publishing;
};
$("pub-slug").oninput = () => { $("pub-slug").dataset.manual = "true"; showSlugImpact(); };
$("pub-title").oninput = () => {
  if (slugAutomatic && !$("pub-slug").dataset.manual) {
    $("pub-slug").value = slugBase($("pub-title").value, `post-${post.id.slice(0,8)}`);
    showSlugImpact();
  }
};
$("refresh").onclick = () => reportDeployment();
$("post-refresh").onclick = () => reportDeployment(post?.id);
$("focus").onclick = () => setFocusMode(!document.body.classList.contains("focus-mode"));
$("settings-toggle").onclick = () => setSettings($("settings").hidden, true);
$("settings-close").onclick = () => setSettings(false, true);
$("settings-save").onclick = () => { addTags(); work(() => save(true)); };
$("settings").addEventListener("close", () => setSettings(false));
$("category-up").onclick = () => work(async () => {
  const order = categoryOptions().map(([key]) => key);
  const key = $("category-choice").value, i = order.indexOf(key);
  if (i <= 0) return;
  [order[i-1],order[i]] = [order[i],order[i-1]];
  library = await api("library", { method:"PUT", data:{ action:"category-order", order } });
  refreshCategoryOptions();
});
$("category-remove").onclick = async () => {
  if (!await confirm("deleteCategory", "categoryRemoveInfo")) return;
  await work(async () => {
    const target = $("category-target").value, key = $("category-choice").value;
    library = await api("library", { method:"PUT", data:{ action:"category-delete", key, target } });
    const moveCurrent = post && $("category").value === key;
    await loadDashboard();
    if (moveCurrent) { $("category").value = target; changed(); }
    $("categories-dialog").close();
    say("categorySaved");
  });
};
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
  if (event.isComposing || event.keyCode === 229) return;
  if ((event.ctrlKey || event.metaKey) && !event.altKey && csrf && !document.querySelector("dialog[open]")) {
    const key = event.key.toLowerCase();
    if (!$("dashboard").hidden && key === "k") { event.preventDefault(); $("search").focus(); return; }
    if (!$("editor").hidden && key === "s") { event.preventDefault(); $("save").click(); return; }
    if (!$("editor").hidden && key === "p" && event.shiftKey) { event.preventDefault(); setMode($("editor").dataset.mode === "write" ? "preview" : "write"); return; }
    if ((event.target === activeBody()) && ["b","i","k","z"].includes(key)) {
      event.preventDefault();
      if (key === "z") undoEditor(event.shiftKey);
      if (key === "b") insert("**","**",t("bold"));
      if (key === "i") insert("_","_",t("italic"));
      if (key === "k") insert("[","](https://example.com)",t("link"));
      return;
    }
  }
  if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
  const menu = document.querySelector(".row-menu[open]");
  if (menu) { menu.open = false; menu.querySelector("summary").focus(); }
  else if (!$("editor").hidden && !$("settings").hidden) setSettings(false, true);
});
$("add-tag").onclick = addTags;
$("tags").addEventListener("keydown", event => {
  if (!event.isComposing && ["Enter", ","].includes(event.key)) { event.preventDefault(); addTags(); }
});
for (const id of ["search", "category-filter", "view-filter", "tag-filter", "sort-posts"]) $(id).addEventListener("input", () => { page = 1; renderList(); });
for (const id of mainFields.filter(id => id !== "tags")) $(id).addEventListener("input", () => {
  if (id === "slug") slugAutomatic = !$("slug").value.trim();
  if (id === "title" || id === "slug" && slugAutomatic) suggestSlug();
  if (id === "title" && $("title").value.includes("\n")) $("title").value = $("title").value.replace(/\n+/g, " ");
  if (id === "translation-enabled") updateVersion();
  changed();
});
for (const id of ["body", "translated-body"]) {
  const node = $(id);
  bindDrop(node, files => upload(files));
  node.addEventListener("beforeinput", event => {
    if (["historyUndo","historyRedo"].includes(event.inputType)) {
      event.preventDefault();
      undoEditor(event.inputType === "historyRedo");
    } else if (!event.isComposing) remember(node, event.inputType);
  });
  node.addEventListener("compositionstart", () => remember(node));
  node.addEventListener("keydown", event => {
    if (event.key !== "Tab" || event.shiftKey || event.isComposing || node.value[node.selectionStart - 1] === undefined) return;
    const before = node.value.slice(0, node.selectionStart);
    if ((before.match(/^```|^~~~/gm)?.length ?? 0) % 2 === 1) {
      event.preventDefault();
      insert("  ", "", "", true);
    }
  });
  node.addEventListener("paste", event => {
    const files = [...event.clipboardData.files].filter(item => item.type.startsWith("image/"));
    if (files.length) { event.preventDefault(); upload(files); }
  });
}
bindDrop($("upload-zone"), files => upload(files));
$("upload-button").onclick = () => openFile();
$("file").onchange = () => {
  const files = [...$("file").files];
  const replacing = $("file").dataset.replace;
  delete $("file").dataset.replace;
  upload(replacing ? files[0] : files, replacing);
};
$("file").addEventListener("cancel", () => { delete $("file").dataset.replace; });
addEventListener("pagehide", persist);
document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
setInterval(() => {
  if (!csrf || document.hidden) return;
  if (post && dirty && !working && !conflict && !mediaFailure && Date.now() >= autosaveAfter) {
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
