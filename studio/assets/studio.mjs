const strings = {
  theme: ["테마 전환", "Toggle theme"], logout: ["로그아웃", "Sign out"],
  signInDescription: ["GitHub로 로그인해 개발일지를 관리하세요.", "Sign in with GitHub to manage your journal."],
  signIn: ["GitHub로 로그인", "Sign in with GitHub"], posts: ["개발일지", "Journal"],
  newPost: ["새 글", "New post"], search: ["글 검색", "Search posts"], category: ["카테고리", "Category"],
  view: ["보기", "View"], all: ["전체", "All"], private: ["비공개", "Private"], draft: ["임시 저장", "Draft"],
  public: ["공개", "Published"], trash: ["휴지통으로 이동", "Move to trash"], trashed: ["휴지통", "Trash"],
  restore: ["복구", "Restore"], unpublished: ["공개 삭제 요청을 보냈습니다. 배포 후 사이트에 반영됩니다.", "Removal requested. The live site updates after deployment."],
  recovered: ["브라우저의 임시 저장 내용을 불러왔습니다.", "Recovered local changes."],
  local: ["브라우저에 임시 저장했습니다.", "Changes saved locally."],
  localOnly: ["GitHub에 저장하지 못했습니다. 브라우저 사본을 보관했습니다.", "GitHub save failed. The local copy is retained."],
  localError: ["브라우저에 임시 저장할 수 없습니다. GitHub에 저장해 주세요.", "Local recovery is unavailable. Save to GitHub."],
  restoredCopy: ["충돌 내용을 새 초안으로 복사했습니다.", "Copied your conflicting edits into a new draft."],
  copyDraft: ["새 초안으로 복사", "Copy to new draft"], saving: ["저장 중…", "Saving…"], saved: ["GitHub에 저장했습니다.", "Saved to GitHub."],
  latestDeployment: ["최근 배포", "Latest deployment"], refresh: ["새로고침", "Refresh"], back: ["목록으로", "Back to posts"],
  preview: ["미리보기", "Preview"], focus: ["집중 모드", "Focus mode"], save: ["저장", "Save"],
  publish: ["공개 발행", "Publish"], editor: ["글 편집", "Edit post"], title: ["제목", "Title"], markdown: ["Markdown 본문", "Markdown body"],
  addTranslation: ["작성한 번역본 추가", "Add an authored translation"], translatedTitle: ["번역 제목", "Translated title"],
  translatedSummary: ["번역 요약", "Translated summary"], translatedBody: ["번역 본문", "Translated body"],
  summary: ["요약", "Summary"], slug: ["URL 슬러그", "URL slug"], tags: ["태그 · 쉼표로 구분", "Tags · separated by commas"],
  originalLanguage: ["원문 언어", "Original language"], visibility: ["저장 상태", "Saved visibility"], pin: ["상단 고정", "Pin post"],
  cover: ["대표 이미지", "Cover image"], addImage: ["이미지 추가", "Add image"], noCover: ["선택 안 함", "No cover"],
  upload: ["이미지 저장 중…", "Saving image…"], insertImage: ["본문에 삽입", "Insert in body"], deleteImage: ["이미지 삭제", "Remove image"],
  replaceImage: ["교체", "Replace"], unpublish: ["공개 내리기", "Unpublish"], untitled: ["제목 없는 글", "Untitled post"],
  empty: ["표시할 글이 없습니다.", "No posts to show."], cancel: ["취소", "Cancel"], tools: ["Markdown 편집 도구", "Markdown formatting"],
  publishConfirm: ["이 버전의 본문, 번역본과 사용한 이미지가 공개 Git 저장소와 사이트에 올라갑니다. 공개 기록은 이후에도 남을 수 있습니다.",
    "This version, its translation, and its referenced images will enter the public repository and site. Public copies and commit history can remain."],
  removalConfirm: ["이미 공개된 내용은 Git 기록, 검색엔진 캐시나 복제본에 남을 수 있습니다.", "Previously published content can remain in Git history, search caches, and clones."],
  imageConfirm: ["현재 초안의 저장소에서 이 이미지를 제거합니다.", "Remove this image from the draft repository."],
  requested: ["발행 요청 완료", "Publication requested"], building: ["빌드 중", "Building"], deploying: ["배포 중", "Deploying"],
  deployed: ["배포 완료", "Deployed"], "deploy-failed": ["배포 실패", "Deployment failed"], none: ["배포 기록 없음", "No deployment yet"],
  ready: ["발행 준비", "Ready to publish"], actions: ["Actions 실행 보기", "View Actions run"], openPost: ["공개 글 보기", "Open live post"],
  retry: ["저장한 내용으로 재발행", "Republish saved draft"], "publish-required": ["제목, 요약, 슬러그와 본문을 채워 주세요. 번역을 선택했다면 번역 필드도 채워 주세요.",
    "Add a title, summary, slug, and body. Complete all translation fields if you enable a translation."],
  "slug-taken": ["이미 공개된 글에서 사용하는 슬러그입니다.", "This slug is used by another published post."],
  "image-reference": ["본문과 대표 이미지에는 이 글에 업로드한 이미지를 사용해 주세요.", "Use images uploaded to this post for its body and cover."],
  "image-used": ["본문과 대표 이미지에서 먼저 제거한 뒤 저장해 주세요.", "Remove all references and save the draft first."],
  "image-limit": ["글당 최대 6개의 이미지를 저장할 수 있습니다.", "A post can contain up to six images."],
  "image-type": ["PNG, JPEG 또는 WebP 이미지를 선택해 주세요.", "Select a PNG, JPEG, or WebP image."],
  "save-first": ["먼저 글을 저장해 주세요.", "Save the post first."], conflict: ["다른 편집이나 커밋과 충돌했습니다. 원본은 유지했습니다. 다시 열거나 새 초안으로 복사하세요.",
    "Another edit or commit conflicted. The original was preserved. Reopen it or copy your changes to a new draft."],
  expired: ["세션이 끝났습니다. 다시 로그인해 주세요.", "Your session ended. Sign in again."],
  forbidden: ["관리 권한이 없습니다.", "This account is not authorized."], oauth: ["GitHub 인증을 완료하지 못했습니다. 다시 시도해 주세요.", "GitHub sign-in could not finish. Try again."],
  repository: ["GitHub App 설치 및 저장소 접근 권한을 확인해 주세요.", "Check the GitHub App installation and repository access."],
  rate: ["요청이 많습니다. 잠시 뒤 다시 시도하세요.", "Too many requests. Try again shortly."],
  "github-rate": ["GitHub API 한도에 도달했습니다. 잠시 뒤 다시 시도하세요.", "GitHub rate limit reached. Try again shortly."],
  github: ["GitHub에 연결할 수 없습니다. 다시 시도해 주세요.", "GitHub is unavailable. Try again."],
  invalid: ["입력 형식과 길이를 확인해 주세요.", "Check the format and length of your inputs."],
  large: ["업로드 크기 제한을 초과했습니다.", "The upload exceeds the size limit."],
  missing: ["글을 찾을 수 없습니다.", "Post not found."], confirmation: ["확인이 필요합니다.", "Confirmation is required."],
  configuration: ["운영 설정을 확인해 주세요.", "Check the Studio configuration."],
  trashPending: ["글을 휴지통에 보관했습니다. 공개본 삭제는 다시 시도해 주세요.", "The draft is in Trash. Retry removing the public copy."],
  retryRemoval: ["공개본 삭제 재시도", "Retry public removal"], logoutEnd: ["로그아웃했습니다.", "Signed out."],
  backend: ["백엔드", "Backend"], frontend: ["프론트엔드", "Frontend"], database: ["데이터베이스", "Database"],
  infrastructure: ["인프라", "Infrastructure"], architecture: ["아키텍처", "Architecture"], troubleshooting: ["트러블슈팅", "Troubleshooting"],
  til: ["오늘 배운 것", "TIL"], project: ["프로젝트", "Project"], retrospective: ["회고", "Retrospective"],
  heading: ["제목", "Heading"], bold: ["굵게", "Bold"], italic: ["기울임", "Italic"], quote: ["인용", "Quote"],
  rule: ["구분선", "Rule"], list: ["목록", "List"], check: ["체크리스트", "Checklist"], table: ["표", "Table"],
  link: ["링크", "Link"], image: ["이미지", "Image"], code: ["코드 블록", "Code block"], inline: ["인라인 코드", "Inline code"],
  imageAlt: ["이미지 설명", "Image description"], modified: ["수정", "Updated"], created: ["작성", "Created"],
};
const categories = ["backend", "frontend", "database", "infrastructure", "architecture", "troubleshooting", "til", "project", "retrospective"];
const $ = id => document.getElementById(id);
const mainFields = ["title", "body", "summary", "slug", "category", "tags", "language", "visibility", "pinned", "cover", "translation-enabled",
  "translated-title", "translated-summary", "translated-body"];
const localPrefix = "zian-studio-recovery:";
let language = read("zian-locale") === "en" ? "en" : "ko";
let theme = read("zian-theme") ?? "system";
let csrf, post, publicPost, images = [], items = [], dirty = false, working = false, conflict = false;
let message = "", warning = null, dashboardDeployment = null, articleDeployment = null;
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
function say(key, setWarning = null) {
  message = key;
  warning = setWarning;
  $("status").textContent = [message, warning].filter(Boolean).map(t).join(" ");
}
function selected(id, options) {
  const select = $(id);
  const current = select.value;
  select.replaceChildren(...options.map(([value, label]) => element("option", t(label), { value })));
  if (options.some(([value]) => value === current)) select.value = current;
}
function applyTheme() {
  document.documentElement.dataset.theme = theme === "system"
    ? matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark" : theme;
}
function applyLanguage() {
  document.documentElement.lang = language;
  $("ko").setAttribute("aria-pressed", String(language === "ko"));
  $("en").setAttribute("aria-pressed", String(language === "en"));
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll("[data-label]")) node.setAttribute("aria-label", t(node.dataset.label));
  selected("category", categories.map(key => [key, key]));
  selected("category-filter", [["", "all"], ...categories.map(key => [key, key])]);
  selected("view-filter", [["", "all"], ...["draft", "private", "public", "trashed"].map(key => [key, key])]);
  selected("visibility", [["draft", "draft"], ["private", "private"]]);
  renderToolbar();
  renderList();
  renderImages();
  renderDeployment("deployment", dashboardDeployment);
  renderDeployment("post-deployment", articleDeployment);
  say(message, warning);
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
    throw new Error(value.error ?? "github");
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
  dirty = false;
  conflict = false;
  routeGeneration++;
  previewGeneration++;
  for (const id of ["title", "body", "summary", "slug", "tags", "translated-title", "translated-summary", "translated-body"]) $(id).value = "";
  for (const id of ["preview", "images", "posts", "counts", "post-deployment", "deployment"]) $(id).replaceChildren();
  show("login");
}
function protectEditor() {
  const trashed = !!post?.deletedAt;
  for (const id of [...mainFields, "file", "save", "publish"]) $(id).disabled = working || trashed;
  for (const id of ["back", "logout", "unpublish", "trash", "restore"]) $(id).disabled = working;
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
    say(strings[error.message] ? error.message : "github", dirty && error.message !== "expired" ? "localOnly" : null);
  } finally {
    working = false;
    protectEditor();
    renderImages();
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
    category: $("category").value, tags: $("tags").value.split(",").map(tag => tag.trim()).filter(Boolean),
    language: $("language").value, status: $("visibility").value, pinned: $("pinned").checked, coverImage: $("cover").value,
    translation: $("translation-enabled").checked ? {
      title: $("translated-title").value, summary: $("translated-summary").value, body: $("translated-body").value,
    } : null };
}
function persist() {
  clearTimeout(localTimer);
  if (post && dirty && !post.deletedAt) return store(localPrefix + post.id, JSON.stringify(readForm()));
  return true;
}
function changed() {
  dirty = true;
  clearTimeout(localTimer);
  localTimer = setTimeout(() => say(persist() ? "local" : "localError", conflict ? "conflict" : null), 350);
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
  $("tags").value = value.tags.join(", ");
  $("pinned").checked = value.pinned;
  $("translation-enabled").checked = !!value.translation;
  $("translation-fields").hidden = !value.translation;
  for (const id of ["title", "summary", "body"]) $("translated-" + id).value = value.translation?.[id] ?? "";
  renderImages(value.coverImage);
}
function edit(value, remote = null, attachments = [], pending = false) {
  post = value;
  publicPost = remote;
  images = attachments;
  dirty = pending;
  conflict = false;
  autosaveAfter = Date.now() + 60000;
  previewTarget = "body";
  $("preview").hidden = true;
  $("preview-toggle").setAttribute("aria-pressed", "false");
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
  if ((!dirty && !force) || post?.deletedAt) return;
  if (conflict) throw new Error("conflict");
  persist();
  say("saving");
  const data = readForm();
  post = await api(`posts/${post.id}`, { method: "PUT", data });
  dirty = false;
  autosaveAfter = Date.now() + 60000;
  clear(localPrefix + post.id);
  if (data.title !== post.title) $("title").value = post.title;
  say("saved");
}
function renderList() {
  const local = recoveries().filter(item => !items.some(saved => saved.id === item.id)).map(item => ({ ...item, local: true }));
  const entries = [...items, ...local];
  const status = item => item.deletedAt ? "trashed" : item.public ? "public" : item.status;
  const counts = ["all", "public", "private", "draft"].map(label => {
    const group = element("div");
    group.append(element("dt", t(label)), element("dd", entries.filter(item => label === "all" ? !item.deletedAt : status(item) === label).length));
    return group;
  });
  $("counts").replaceChildren(...counts);
  const query = $("search").value.trim().toLowerCase().normalize("NFKC");
  const category = $("category-filter").value;
  const view = $("view-filter").value;
  const visible = entries.filter(item => (view ? status(item) === view : !item.deletedAt) &&
    (!category || item.category === category) &&
    [item.title, item.slug, ...item.tags].join(" ").normalize("NFKC").toLowerCase().includes(query));
  const rows = visible.map(item => {
    const row = element("li");
    const button = element("button", item.title || t("untitled"), { type: "button" });
    button.onclick = () => work(() => openPost(item));
    const renderDate = value => new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(new Date(value));
    const details = [t(status(item)), t(item.category)];
    if (item.createdAt) details.push(`${t("created")} ${renderDate(item.createdAt)}`);
    if (item.updatedAt) details.push(`${t("modified")} ${renderDate(item.updatedAt)}`);
    row.append(button, element("small", details.join(" · ")));
    return row;
  });
  $("posts").replaceChildren(...(rows.length ? rows : [element("li", t("empty"))]));
}
async function dashboard() {
  persist();
  post = null;
  routeGeneration++;
  show("dashboard");
  items = await api("posts");
  renderList();
  reportDeployment();
}
function renderDeployment(id, result) {
  const box = $(id);
  box.replaceChildren();
  if (result) {
    box.append(element("p", t(result.state)));
    if (result.url) box.append(element("a", t("actions"), { href: result.url, target: "_blank", rel: "noopener noreferrer" }));
    if (result.state === "deployed" && result.postUrl) box.append(" · ", element("a", t("openPost"), { href: result.postUrl }));
    if (result.state === "deploy-failed" && post && id === "post-deployment" && !post.deletedAt) {
      const retry = element("button", t("retry"), { type: "button" });
      retry.onclick = publish;
      box.append(" ", retry);
    }
  }
  if (id === "post-deployment" && post && !post.deletedAt && !result && $("title").value && $("body").value &&
      $("summary").value && $("slug").value) box.append(element("p", t("ready")));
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
  if (working || !await confirm("publish", "publishConfirm")) return;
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
    const button = element("button", t(key), { type: "button" });
    button.onclick = () => key === "image" ? $("file").click() : insert(...formats[key]);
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
      if (generation === previewGeneration && post?.id === id) $("preview").innerHTML = result.html;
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
  work(async () => {
    await save(!post.revision);
    say("upload");
    const result = await api(`images/${post.id}`, { method: "POST", file: await optimize(file) });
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
    if (name && !replacing) insert("\n", "\n", imageRef(name), true);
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
    replace.onclick = () => {
      $("file").dataset.replace = name;
      $("file").click();
    };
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
$("new").onclick = () => { edit(newPost()); say(""); };
$("back").onclick = () => work(dashboard);
$("save").onclick = () => work(() => save(true));
$("publish").onclick = publish;
$("refresh").onclick = () => reportDeployment();
$("focus").onclick = () => {
  const focus = document.body.classList.toggle("focus-mode");
  $("focus").setAttribute("aria-pressed", String(focus));
};
$("preview-toggle").onclick = () => {
  $("preview").hidden = !$("preview").hidden;
  $("preview-toggle").setAttribute("aria-pressed", String(!$("preview").hidden));
  queuePreview();
};
for (const id of ["trash", "restore", "unpublish"]) $(id).onclick = async () => {
  if (id !== "restore" && !await confirm(id, "removalConfirm")) return;
  work(async () => {
    if (!post.revision) {
      clear(localPrefix + post.id);
      dirty = false;
      await dashboard();
      return;
    }
    if (!post.deletedAt && dirty) await save();
    const result = await api(`posts/${post.id}/${id}`, { method: "POST", data: { revision: post.revision, confirm: true } });
    if (result.post) post = result.post;
    await dashboard();
    say(result.removalError ? "trashPending" : id === "restore" ? "saved" : "unpublished", result.removalError);
  });
};
for (const id of ["search", "category-filter", "view-filter"]) $(id).addEventListener("input", renderList);
for (const id of mainFields) $(id).addEventListener("input", () => {
  $("translation-fields").hidden = !$("translation-enabled").checked;
  changed();
});
for (const id of ["body", "translated-body"]) {
  const node = $(id);
  node.addEventListener("focus", () => { previewTarget = id; if (!$("preview").hidden) queuePreview(); });
  node.addEventListener("dragover", event => { if (event.dataTransfer.types.includes("Files")) event.preventDefault(); });
  node.addEventListener("drop", event => {
    const [file] = event.dataTransfer.files;
    if (file) { event.preventDefault(); previewTarget = id; upload(file); }
  });
  node.addEventListener("paste", event => {
    const file = [...event.clipboardData.files].find(item => item.type.startsWith("image/"));
    if (file) { event.preventDefault(); previewTarget = id; upload(file); }
  });
}
$("file").onclick = () => { $("file").value = ""; };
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
