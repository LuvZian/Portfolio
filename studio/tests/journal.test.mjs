import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../worker.mjs";
import { journalStore } from "../posts.mjs";
import { previewMarkdown, publicMarkdown, validateWebp } from "../markdown.mjs";
import { base64, challenge, open, seal } from "../security.mjs";

const origin = "http://localhost:8787";
const id = "11111111-1111-4111-8111-111111111111";
const privateRepo = "LuvZian/journal-private";
const publicRepo = "LuvZian/luvzian.github.io";
const allow = { limit: async () => ({ success: true }) };
const env = {
  STUDIO_ORIGIN: origin, ADMIN_ID: "123", GITHUB_CLIENT_ID: "test-client", GITHUB_CLIENT_SECRET: "test-secret",
  SESSION_KEY: base64(new Uint8Array(32)), INSTALLATION_ID: "45", DRAFT_REPOSITORY: privateRepo, DRAFT_BRANCH: "main",
  API_LIMIT: allow, AUTH_LIMIT: allow,
};
const bytes = readFileSync(new URL("../assets/cat.webp", import.meta.url));
const api = "/studio/api/";
const request = (path, options) => new Request(origin + path, options);
const post = {
  id, title: "A note", summary: "A brief note", body: "## Trying GFM\n\n- [x] first check\n", category: "architecture",
  tags: ["Java", "아키텍처"], slug: "a-note", language: "en", translation: { title: "제목", summary: "요약", body: "## 작성한 본문" },
  coverImage: "", pinned: true, status: "draft", revision: null,
};

test("preview drops raw HTML, unsafe links and remote images, keeping GFM and code highlighting", () => {
  const html = previewMarkdown("<script>alert(1)</script>\n\n[run](javascript:alert%281%29)\n\n![x](https://example.com/x.png)\n\n- [x] done\n\n~~~js\nconst answer = 42;\n~~~", id);
  assert.doesNotMatch(html, /<script|javascript:|example\.com/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /hljs-keyword/);
  assert.throws(() => publicMarkdown("![x](https://example.com/x.png)", id, new Set(), new Set()), /image-reference/);
  validateWebp(bytes);
  assert.throws(() => validateWebp(new TextEncoder().encode("<svg><script>bad</script>")), /image-type/);
});

test("numbered Markdown questions keep their anchors and group the answer without accepting raw HTML", () => {
  const source = [
    "## 면접 질문", "### Q1. 연결이 필요한 이유는?", "첫 번째 답변입니다.", "- 추가 설명",
    "<script>alert(1)</script>", "### Q2. 답변이 없는 질문", "### 일반 소제목", "일반 문단입니다.",
  ].join("\n\n");
  const html = previewMarkdown(publicMarkdown(source, id, new Set(), new Set()), id);
  assert.match(html, /<details class="journal-question"><summary id="journal-preview-q1-/);
  assert.match(html, /첫 번째 답변입니다\.[\s\S]*<li>추가 설명<\/li>[\s\S]*<\/details>/);
  assert.match(html, /<h3[^>]+>Q2\. 답변이 없는 질문<\/h3>[\s\S]*<h3[^>]+>일반 소제목/);
  assert.doesNotMatch(html, /<script|<details[^>]+ open/);
});

test("structured interview answers nest closed follow-ups and preserve ordinary answers", () => {
  const source = [
    "### Q1. 심화 질문", "**질문 의도**", "의도 설명", "**예상 답변**", "답변 설명",
    "**꼬리 질문 1. 첫 질문**", "첫 답변", "**꼬리 질문 2. 다음 질문**",
    "두 번째 답변과 `TCP` 예시", "> **핵심 키워드:** 계층, 책임 분리", "### Q2. 일반 질문", "일반 답변",
  ].join("\n\n");
  const html = previewMarkdown(publicMarkdown(source, id, new Set(), new Set()), id);
  assert.equal((html.match(/<details class="journal-question">/g) ?? []).length, 2);
  assert.equal((html.match(/<details class="journal-followup">/g) ?? []).length, 2);
  assert.match(html, /<summary>꼬리 질문 2\. 다음 질문<\/summary>[\s\S]*두 번째 답변과 <code>TCP<\/code>/);
  assert.match(html, /class="journal-answer-keywords"><li>계층<\/li><li>책임 분리<\/li>/);
  assert.match(html, /<div class="journal-answer">[\s\S]*<p>일반 답변<\/p>/);
  assert.doesNotMatch(html, /<details[^>]+ open/);
});

test("review blocks retain explanations, examples and separate answer and recap styles", () => {
  const source = [
    "### 실무 질문", "**질문 의도**", "질문의 맥락",
    "**면접 예상 답변**", "응용 계층을 다룹니다.",
    "**개념 정리**", "기존 개념 설명", "**기억할 핵심**", "핵심 요약",
    "### 면접 예시", "> **답변 예시**\n>\n> 결론부터 말합니다.",
  ].join("\n\n");
  const html = previewMarkdown(publicMarkdown(source, id, new Set(), new Set()), id);
  assert.match(html, /<p><strong>질문 의도<\/strong><\/p>[\s\S]*<p>질문의 맥락<\/p>/);
  assert.match(html, /class="journal-answer-highlight"><p class="journal-answer-label">면접 예상 답변<\/p>[\s\S]*?<p>응용 계층을 다룹니다\.<\/p>[\s\S]*?<\/div>[\s\S]*?<p><strong>개념 정리<\/strong><\/p>[\s\S]*?<p>기존 개념 설명<\/p>/);
  assert.match(html, /class="journal-recap"><p class="journal-answer-label">기억할 핵심<\/p>[\s\S]*?<p>핵심 요약<\/p>/);
  assert.match(html, /<blockquote class="journal-answer-highlight">[\s\S]*?<p>결론부터 말합니다\.<\/p>/);
});

test("private paths and write API require an unexpired session, exact origin and a valid CSRF token", async () => {
  const session = await seal(env, "session", { uid: "123", token: "ghu_test", csrf: "test", expires: Date.now() + 5000 });
  assert.equal(await open(env, "oauth", session), null);
  for (const path of ["categories", "library", "analytics", "posts", `posts/${id}`, `posts/${id}/history`, `posts/${id}/export?scope=private`, `images/${id}/${"a".repeat(24)}.webp`]) {
    assert.equal((await worker.fetch(request(api + path), env)).status, 401);
  }
  const cookie = `journal-session=${session}`;
  for (const path of ["import", "library", `posts/${id}/history/${"a".repeat(40)}`]) {
    assert.equal((await worker.fetch(request(api + path, { method: "POST" }), env)).status, 401);
  }
  const unauthorizedCategory = await worker.fetch(request(api + "categories", {
    method: "PUT", headers: { Cookie: cookie, Origin: "https://luvzian.github.io", "X-Journal-CSRF": "test" },
  }), env);
  assert.equal(unauthorizedCategory.status, 403);
  assert.equal((await worker.fetch(request(api + `posts/${id}`, {
    method: "PUT", headers: { Cookie: cookie, Origin: "https://luvzian.github.io" },
  }), env)).status, 403);
  assert.equal((await worker.fetch(request(api + `posts/${id}`, {
    method: "PUT", headers: { Cookie: cookie, Origin: origin, "X-Journal-CSRF": "wrong" },
  }), env)).status, 403);
  assert.equal((await worker.fetch(request(api + "session", { headers: { Cookie: cookie } }), {
    ...env, API_LIMIT: { limit: async () => ({ success: false }) },
  })).status, 429);
  const expired = await seal(env, "session", { uid: "123", token: "ghu_test", expires: Date.now() - 200 });
  assert.equal((await worker.fetch(request(api + "session", { headers: { Cookie: `journal-session=${expired}` } }), env)).status, 401);
  assert.equal((await worker.fetch(request(api + "posts", { headers: { Cookie: cookie } }), { ...env, DRAFT_REPOSITORY: publicRepo })).status, 503);
});

test("OAuth verifies exact redirect, PKCE, account ID, installation, private visibility and logout", async () => {
  let userId = 999;
  let allowPrivate = true;
  let auth;
  let revoked = false;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (resource, options) => {
    const url = new URL(resource);
    if (url.hostname === "github.com" && url.pathname === "/login/oauth/access_token") {
      assert.equal(options.body.get("redirect_uri"), origin + "/studio/auth/callback");
      assert.equal(await challenge(options.body.get("code_verifier")), auth.searchParams.get("code_challenge"));
      return Response.json({ access_token: "ghu_private_fixture", expires_in: 28800 });
    }
    if (url.pathname === "/user") return Response.json({ id: userId });
    if (url.pathname === "/user/installations/45/repositories") return Response.json({ repositories: [
      { full_name: publicRepo, private: false, permissions: { push: true } },
      { full_name: privateRepo, private: allowPrivate, permissions: { push: true } },
    ] });
    if (url.pathname === "/applications/test-client/token") {
      revoked = true;
      return new Response(null, { status: 204 });
    }
    throw new Error("Unexpected upstream request");
  };
  try {
    async function start() {
      const login = await worker.fetch(request("/studio/auth/login"), env);
      auth = new URL(login.headers.get("location"));
      assert.equal(auth.searchParams.get("code_challenge_method"), "S256");
      return login.headers.get("set-cookie").split(";")[0];
    }
    async function callback(cookie, valid = true) {
      const state = valid ? auth.searchParams.get("state") : "invalid";
      return worker.fetch(request(`/studio/auth/callback?code=test-code&state=${state}`, { headers: { Cookie: cookie } }), env);
    }
    assert.match((await callback(await start(), false)).headers.get("Location"), /oauth/);
    assert.match((await callback(await start())).headers.get("Location"), /forbidden/);
    userId = 123;
    allowPrivate = false;
    assert.match((await callback(await start())).headers.get("Location"), /repository/);
    allowPrivate = true;
    const success = await callback(await start());
    assert.equal(success.headers.get("Location"), "/studio/");
    const cookie = success.headers.getSetCookie().find(value => value.startsWith("journal-session=")).split(";")[0];
    assert.ok(!cookie.includes("ghu_private_fixture"));
    const response = await worker.fetch(request(api + "session", { headers: { Cookie: cookie } }), env);
    const body = await response.json();
    assert.ok(body.csrf);
    assert.ok(!JSON.stringify(body).includes("ghu_private_fixture"));
    const logout = await worker.fetch(request(api + "logout", {
      method: "POST", headers: { Cookie: cookie, Origin: origin, "X-Journal-CSRF": body.csrf },
    }), env);
    assert.ok(revoked);
    assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
  } finally { globalThis.fetch = originalFetch; }
});

test("publication is atomic, uses explicit content and assets, preserves drafts through conflicts and Actions failure", async () => {
  const history = new Map();
  const head = {};
  let sequence = 0;
  let changedPublic = false;
  let failActions = true;
  let missingArticleCommit = false;
  const update = (repo, files) => {
    const sha = (++sequence).toString(16).padStart(40, "0");
    history.set(sha, files);
    head[repo] = sha;
    return sha;
  };
  update(privateRepo, {});
  update(publicRepo, {});
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (resource, options) => {
    const url = new URL(resource);
    if (url.pathname === "/graphql") {
      const { branch, fileChanges, expectedHeadOid } = JSON.parse(options.body).variables.input;
      const repo = branch.repositoryNameWithOwner;
      if (repo === publicRepo && changedPublic) {
        update(repo, { ...history.get(head[repo]) });
        changedPublic = false;
      }
      if (head[repo] !== expectedHeadOid) return Response.json({ errors: [{ message: "Expected branch to point to old SHA" }] });
      const files = { ...history.get(expectedHeadOid) };
      for (const { path } of fileChanges.deletions) delete files[path];
      for (const { path, contents } of fileChanges.additions) files[path] = contents;
      return Response.json({ data: { createCommitOnBranch: { commit: { oid: update(repo, files) } } } });
    }
    const [, , owner, name, ...parts] = url.pathname.split("/");
    const path = parts.join("/");
    const repo = owner + "/" + name;
    if (path.startsWith("git/ref/")) return Response.json({ object: { sha: head[repo] } });
    if (path.startsWith("git/commits/")) return Response.json({ tree: { sha: parts.at(-1) } });
    if (path.startsWith("git/trees/")) return Response.json({ tree: Object.keys(history.get(parts.at(-1))).map(p => ({ path: p, type: "blob" })) });
    if (path.startsWith("contents/")) {
      const files = history.get(url.searchParams.get("ref"));
      const content = files[parts.slice(1).join("/")];
      return content === undefined ? new Response(null, { status: 404 }) : Response.json({ encoding: "base64", content, type: "file" });
    }
    if (path === "commits") return Response.json(missingArticleCommit ? [] : [{ sha: head[repo] }]);
    if (path === "actions/workflows/deploy.yml/runs") return Response.json({
      workflow_runs: [{ status: "completed", conclusion: failActions ? "failure" : "success", head_sha: head[repo], id: 1 }],
    });
    throw new Error("Unexpected upstream request: " + url.pathname);
  };
  try {
    const store = journalStore("ghu_test", env);
    await assert.rejects(() => store.save({ ...post, title: "", summary: "", body: "", translation: null }), /empty-post/);
    assert.equal(Object.keys(history.get(head[privateRepo])).length, 0);
    const saved = await store.save(post);
    const secondId = "22222222-2222-4222-8222-222222222222";
    await assert.rejects(() => store.save({ ...post, id: secondId }), /slug-taken/);
    const another = await store.save({ ...post, id: secondId, slugAutomatic: true });
    assert.equal(another.slug, "a-note-2");
    await store.category({ key: "persistence-lab", ko: "영속성 실험실", en: "Persistence Lab", create: true });
    await assert.rejects(() => store.category({ key: "persistence-lab", ko: "중복", en: "Duplicate", create: true }), /category-taken/);
    await store.category({ key: "persistence-lab", ko: "DB 실험실", en: "Database Lab", create: false });
    assert.deepEqual((await store.categories())["persistence-lab"], { ko: "DB 실험실", en: "Database Lab" });
    assert.deepEqual(history.get(head[publicRepo]), {});
    const { name } = await store.upload(id, bytes);
    const updated = await store.save({ ...saved, category: "persistence-lab", coverImage: name, body: saved.body + `\n![cat](studio-image:${name})` });
    await assert.rejects(() => store.save(saved), /conflict/);
    await assert.rejects(() => store.publish(id, saved.revision), /conflict/);
    changedPublic = true;
    await assert.rejects(() => store.publish(id, updated.revision), /conflict/);
    assert.equal((await store.get(id)).post.body, updated.body);
    const result = await store.publish(id, updated.revision);
    assert.equal(result.state, "requested");
    const files = history.get(head[publicRepo]);
    assert.deepEqual(Object.keys(files).sort(), [
      `content/journal/.published/${id}.json`, "content/journal/persistence-lab/a-note.ko.md",
      "content/journal/persistence-lab/a-note.md", "content/journal/persistence-lab/category.json", `public/images/journal/${id}/${name}`,
    ].sort());
    assert.match(Buffer.from(files["content/journal/persistence-lab/a-note.md"], "base64").toString(), /\/images\/journal\//);
    assert.deepEqual(JSON.parse(Buffer.from(files["content/journal/persistence-lab/category.json"], "base64")), { ko: "DB 실험실", en: "Database Lab" });
    assert.equal((await store.status(id)).state, "deploy-failed");
    assert.equal((await store.status(id)).revision, updated.revision);
    missingArticleCommit = true;
    assert.equal((await store.status(id)).state, "requested");
    missingArticleCommit = false;
    await store.publish(id, updated.revision);
    failActions = false;
    assert.equal((await store.status(id)).state, "deployed");
    const edited = await store.save({ ...updated, category: "architecture", tags: ["Pages", "Markdown"], translation: null });
    assert.equal((await store.status(id)).revision, updated.revision);
    const republished = await store.publish(id, edited.revision);
    assert.notEqual(republished.sha, result.sha);
    assert.equal(republished.postUrl, result.postUrl);
    const newFiles = history.get(head[publicRepo]);
    assert.ok(!Object.hasOwn(newFiles, "content/journal/persistence-lab/a-note.md"));
    assert.ok(!Object.hasOwn(newFiles, "content/journal/persistence-lab/a-note.ko.md"));
    assert.match(Buffer.from(newFiles["content/journal/architecture/a-note.md"], "base64").toString(), /tags: \["Pages","Markdown"\]/);
    assert.ok(Object.hasOwn(newFiles, `public/images/journal/${id}/${name}`));
    assert.equal((await store.status(id)).revision, edited.revision);
    const trashed = (await store.trash(id, edited.revision, false)).post;
    assert.ok(trashed.deletedAt);
    assert.deepEqual(Object.keys(history.get(head[publicRepo])), ["content/journal/persistence-lab/category.json"]);
    const restored = (await store.trash(id, trashed.revision, true)).post;
    assert.equal(restored.deletedAt, null);
    assert.equal(restored.body, edited.body);
    assert.equal((await store.get(id)).images[0], name);
  } finally { globalThis.fetch = originalFetch; }
});

test("Markdown import reads safe frontmatter and signals external files and unsupported syntax", async () => {
  const { importMarkdown } = await import("../transfer.mjs");
  const value = importMarkdown('---\ntitle: "공부 기록"\ndescription: 메모\ntags: [Spring, Test]\nlang: ko\n---\n\n## 개요\n\n![첨부](./picture.png)\n\n[[Obsidian]]');
  assert.equal(value.title, "공부 기록");
  assert.equal(value.summary, "메모");
  assert.deepEqual(value.tags, ["Spring", "Test"]);
  assert.deepEqual(value.images, ["./picture.png"]);
  assert.equal(value.platformSyntax, true);
  assert.throws(() => importMarkdown("---\ntitle: !!js/function '() => false'\n---\nTest"), /import-metadata/);
  assert.throws(() => importMarkdown("---\nslug: ../private\n---\nTest"), /import-metadata/);
});

test("taxonomy projects post metadata and leaves original records and publication untouched", async () => {
  const { updateLibrary, activeCategories, projectMetadata } = await import("../library.mjs");
  const original = { category: "backend", tags: ["Spring", "Java"], title: "Original" };
  const defaults = { backend: "Backend", java: "Java" };
  let state = updateLibrary({ action:"tag-move", name:"Spring", target:"Java" }, {}, defaults, [original]);
  state = updateLibrary({ action:"category-delete", key:"backend", target:"uncategorized" }, state, { ...defaults, uncategorized: "Uncategorized" }, [original]);
  assert.equal(Object.hasOwn(activeCategories(defaults, {}, state), "backend"), false);
  assert.deepEqual(projectMetadata(original, state), { ...original, category:"uncategorized", tags:["Java"] });
  assert.equal(original.category, "backend");
  assert.throws(() => updateLibrary({ action:"tag-delete", name:"Java" }, state, defaults, [original]), /tag-in-use/);
  const templateId = "11111111-2222-4333-8444-555555555555";
  state = updateLibrary({ action:"template-save", id:templateId, title:"Template", body:"## Original" }, state, defaults, [original]);
  state = updateLibrary({ action:"template-save", id:templateId, title:"Renamed", body:"## Updated" }, state, defaults, [original]);
  assert.equal(state.templates[templateId].body, "## Updated");
  state = updateLibrary({ action:"template-delete", id:templateId }, state, defaults, [original]);
  assert.deepEqual(state.templates, {});

});

test("diff and private learning stats read only the selected data", async () => {
  const { activity, lineDiff, markdownFile } = await import("../assets/workspace-data.mjs");
  assert.deepEqual(lineDiff("a\nb\nc", "a\nx\nc").map(row=>row.kind), ["context","delete","add","context"]);
  const report = activity([
    { createdAt:"2026-12-17T09:00:00Z", status:"private", title:"K", tags:["API"], category:"test" },
    { createdAt:"2026-12-17T09:00:00Z", status:"draft", title:"Removed", tags:[], category:"test", deletedAt:"2026-12-18" },
  ], new Date("2026-12-17T10:00:00Z"));
  assert.equal(report.counts.private,1);
  assert.equal(report.counts.draft,0);
  assert.equal(report.calendar.at(-1).count,1);
  assert.match(markdownFile({ title:"T", tags:[], body:"![](studio-image:"+"a".repeat(24)+".webp)" }, undefined, "images/"), /!\[\]\(images\//);
});

test("visitor analytics has an explicit unconnected state and returns provider aggregates only", async () => {
  const { visitorAnalytics } = await import("../analytics.mjs");
  assert.deepEqual(await visitorAnalytics({}, 30), { connected:false });
  await assert.rejects(() => visitorAnalytics({}, 2), /invalid/);
  const original = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(new URL(url).hostname, "api.cloudflare.com");
    assert.equal(JSON.parse(options.body).variables.filter.requestHost, "luvzian.github.io");
    return Response.json({ data:{ viewer:{ accounts:[{ totals:[{ count:4,sum:{visits:3} }], journal:[{count:2}],
      paths:[{dimensions:{requestPath:"/journal/fixture/"},count:1},{dimensions:{requestPath:"/studio/"},count:99}],
      daily:[{ dimensions:{date:"2026-12-17"},count:4 }],sources:[{ dimensions:{refererHost:"example.org"},count:1 }],
    }] } } });
  };
  try {
    const data = await visitorAnalytics({ ANALYTICS_ACCOUNT_ID:"id", ANALYTICS_SITE_TAG:"tag", ANALYTICS_API_TOKEN:"test" }, 7);
    assert.equal(data.views,4);
    assert.equal(data.journal,2);
    assert.deepEqual(data.posts,[{label:"/journal/fixture/",count:1}]);
  } finally { globalThis.fetch = original; }
});
