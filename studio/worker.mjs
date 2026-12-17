import { visitorAnalytics } from "./analytics.mjs";
import { importMarkdown } from "./transfer.mjs";
import { PUBLIC_REPO, github, verifyAccess } from "./github.mjs";
import { mediaName, previewMarkdown } from "./markdown.mjs";
import { journalStore, validId } from "./posts.mjs";
import { Problem, boundedBody, challenge, cookie, guardWrite, jsonBody, limit, open, random, readCookie, seal } from "./security.mjs";

const studio = "/studio/";
const oauth = "/studio/auth/";
const api = "/studio/api/";
const headers = {
  "Cache-Control": "private, no-store",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};
const json = (data, status = 200) => Response.json(data, { status });
const redirect = location => new Response(null, { status: 303, headers: { Location: location } });
const oauthCookie = "__Host-journal-oauth";
const sessionCookie = "__Host-journal-session";

const cookieName = (env, name) => env.STUDIO_ORIGIN.startsWith("https:") ? name : name.replace("__Host-", "");

function withCookie(response, env, name, value, seconds) {
  response.headers.append("Set-Cookie", cookie(env, cookieName(env, name), value, seconds));
  return response;
}

function idCookie(request, env, name) {
  return readCookie(request, cookieName(env, name));
}

function verifyConfig(url, env) {
  const origin = new URL(env.STUDIO_ORIGIN);
  const local = ["localhost", "127.0.0.1"].includes(origin.hostname);
  if (origin.origin !== url.origin || env.STUDIO_ORIGIN !== origin.origin ||
      !local && origin.protocol !== "https:") throw new Problem(421, "origin");
  if (!/^LuvZian\/[a-zA-Z0-9._-]+$/i.test(env.DRAFT_REPOSITORY) || env.DRAFT_REPOSITORY.toLowerCase() === PUBLIC_REPO.toLowerCase() ||
      !/^[a-zA-Z0-9_-]+$/.test(env.DRAFT_BRANCH) || !/^\d+$/.test(env.ADMIN_ID) ||
      !/^\d+$/.test(env.INSTALLATION_ID) || !env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.SESSION_KEY) {
    throw new Problem(503, "configuration");
  }
}

function callbackUrl(env) {
  return env.STUDIO_ORIGIN + oauth + "callback";
}

async function login(request, env) {
  const source = request.headers.get("Sec-Fetch-Site");
  if (source && !["same-origin", "none"].includes(source)) throw new Problem(403, "forbidden");
  const state = random();
  const verifier = random();
  const parameters = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID, redirect_uri: callbackUrl(env), state,
    code_challenge: await challenge(verifier), code_challenge_method: "S256",
  });
  return withCookie(redirect(`https://github.com/login/oauth/authorize?${parameters}`), env, oauthCookie,
    await seal(env, "oauth", { state, verifier, expires: Date.now() + 600000 }), 600);
}

async function completeLogin(request, url, env) {
  const flow = await open(env, "oauth", idCookie(request, env, oauthCookie));
  const code = url.searchParams.get("code");
  let response;
  try {
    if (!flow || flow.state !== url.searchParams.get("state") || !code || code.length > 200) throw new Problem(403, "oauth");
    const upstream = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code,
        code_verifier: flow.verifier, redirect_uri: callbackUrl(env),
      }),
    });
    const token = await upstream.json();
    if (!upstream.ok || typeof token.access_token !== "string" || !token.access_token.startsWith("ghu_") ||
        !Number.isFinite(token.expires_in) || token.expires_in < 60) throw new Problem(403, "oauth");
    const user = await github(token.access_token, "/user");
    if (String(user.id) !== env.ADMIN_ID) throw new Problem(403, "forbidden");
    await verifyAccess(token.access_token, env);
    const seconds = Math.min(3600, token.expires_in - 30);
    response = withCookie(redirect(studio), env, sessionCookie, await seal(env, "session", {
      token: token.access_token, uid: String(user.id), csrf: random(), expires: Date.now() + seconds * 1000,
    }), seconds);
  } catch (error) {
    const reason = error instanceof Problem ? error.message : "github";
    response = withCookie(redirect(`${studio}?login=${encodeURIComponent(reason)}`), env, sessionCookie, "", 0);
  }
  return withCookie(response, env, oauthCookie, "", 0);
}

async function apiRequest(request, env, url) {
  const session = await open(env, "session", idCookie(request, env, sessionCookie));
  if (!session || session.uid !== env.ADMIN_ID) throw new Problem(401, "expired");
  const method = request.method;
  const path = url.pathname.slice(api.length).split("/");
  if (method !== "GET") guardWrite(request, env, session);
  await limit(env.API_LIMIT, session.uid);
  if (path.length === 1 && path[0] === "logout" && method === "POST") {
    const authorization = btoa(`${env.GITHUB_CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`);
    let revoked = false;
    try {
      const result = await fetch(`https://api.github.com/applications/${encodeURIComponent(env.GITHUB_CLIENT_ID)}/token`, {
        method: "DELETE",
        headers: { Authorization: `Basic ${authorization}`, "Content-Type": "application/json", "User-Agent": "Zian-Journal-Studio" },
        body: JSON.stringify({ access_token: session.token }),
      });
      revoked = result.ok || result.status === 404;
    } catch { /* Browser session is cleared even if GitHub is unavailable. */ }
    return withCookie(json({ revoked }), env, sessionCookie, "", 0);
  }

  const store = journalStore(session.token, env);
  if (path.length === 1) {
    if (path[0] === "session" && method === "GET") {
      await verifyAccess(session.token, env);
      return json({ csrf: session.csrf, expiration: session.expires });
    }
    if (path[0] === "posts" && method === "GET") {
      await verifyAccess(session.token, env);
      return json(await store.list());
    }
    if (path[0] === "categories" && (method === "GET" || method === "PUT")) {
      await verifyAccess(session.token, env);
      return json(method === "GET" ? await store.categories() : await store.category(await jsonBody(request, 2048)));
    }
    if (path[0] === "library" && (method === "GET" || method === "PUT")) {
      await verifyAccess(session.token, env);
      return json(method === "GET" ? await store.library() : await store.editLibrary(await jsonBody(request, 60000)));
    }
    if (path[0] === "analytics" && method === "GET") {
      await verifyAccess(session.token, env);
      return json(await visitorAnalytics(env, Number(url.searchParams.get("days") ?? 30)));
    }
    if (path[0] === "import" && method === "POST") {
      await verifyAccess(session.token, env);
      return json(importMarkdown((await jsonBody(request, 380000)).source));
    }
    if (path[0] === "deployment" && method === "GET") {
      const id = url.searchParams.get("id");
      return json(await store.status(id && validId(id)));
    }
  }
  if (path[0] === "posts" && path.length >= 2) {
    const id = validId(path[1]);
    if (path.length === 2 && method === "GET") {
      await verifyAccess(session.token, env);
      return json(await store.get(id));
    }
    if (path.length === 3 && path[2] === "export" && method === "GET") {
      await verifyAccess(session.token, env);
      return json(await store.export(id, url.searchParams.get("scope")));
    }
    if (path.length === 3 && path[2] === "slug" && method === "GET") {
      await verifyAccess(session.token, env);
      return json(await store.checkSlug(id, url.searchParams.get("value") ?? "", url.searchParams.get("auto") === "1"));
    }
    if (path[2] === "history" && (method === "GET" || method === "POST")) {
      await verifyAccess(session.token, env);
      if (path.length === 3 && method === "GET") return json(await store.history(id));
      if (path.length === 4 && /^[a-f0-9]{40}$/.test(path[3])) {
        if (method === "GET") {
          const prior = await store.version(id, path[3]);
          return json({ ...prior, rendered: previewMarkdown(prior.body, id, path[3]) });
        }
        const { revision, confirm } = await jsonBody(request, 2048);
        if (confirm !== true) throw new Problem(422, "confirmation");
        return json(await store.restoreVersion(id, path[3], revision));
      }
    }
    if (path.length === 3 && path[2] === "preview" && method === "POST") {
      const { markdown } = await jsonBody(request, 165000);
      if (typeof markdown !== "string" || markdown.length > 65000) throw new Problem(422, "invalid");
      return json({ html: previewMarkdown(markdown, id) });
    }
    if (method === "PUT" || method === "POST") {
      await verifyAccess(session.token, env);
      if (path.length === 2 && method === "PUT") return json(await store.save({ ...await jsonBody(request, 400000), id }));
      if (path.length === 3 && method === "POST") {
        const { revision, confirm } = await jsonBody(request, 2048);
        if (path[2] === "restore") return json(await store.trash(id, revision, true));
        if (confirm !== true) throw new Problem(422, "confirmation");
        if (path[2] === "trash") return json(await store.trash(id, revision, false));
        if (path[2] === "unpublish") return json(await store.removePublic(id, revision));
        if (path[2] === "publish") return json(await store.publish(id, revision), 202);
      }
    }
  }
  if (path[0] === "images" && path.length >= 2) {
    const id = validId(path[1]);
    if (path.length === 2 && method === "POST") {
      await verifyAccess(session.token, env);
      if (request.headers.get("Content-Type") !== "image/webp") throw new Problem(415, "image-type");
      return json(await store.upload(id, await boundedBody(request, 650000), url.searchParams.get("replace")), 201);
    }
    if (path.length === 3 && mediaName.test(path[2])) {
      if (method === "GET") {
        await verifyAccess(session.token, env);
        const revision = url.searchParams.get("revision");
        if (revision && !/^[a-f0-9]{40}$/.test(revision)) throw new Problem(422, "invalid");
        return new Response(await store.image(id, path[2], url.searchParams.get("scope"), revision), { headers: { "Content-Type": "image/webp" } });
      }
      if (method === "DELETE") {
        await verifyAccess(session.token, env);
        const { revision } = await jsonBody(request, 2048);
        return json(await store.removeImage(id, path[2], revision));
      }
    }
  }
  throw new Problem(404, "missing");
}

async function handle(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/robots.txt" && request.method === "GET") return new Response("User-agent: *\nDisallow: /\n");
  if (!url.pathname.startsWith(studio) && url.pathname !== "/studio") throw new Problem(404, "missing");
  verifyConfig(url, env);
  if (request.method === "GET") {
    if (url.pathname === "/studio") return redirect(studio);
    if (url.pathname === studio) return env.ASSETS.fetch(new URL("/index.html", url));
    if (url.pathname.startsWith(`${studio}assets/`)) {
      const asset = url.pathname.slice(`${studio}assets/`.length);
      if (["studio.css", "studio.mjs", "editor-model.mjs", "icons.mjs", "messages.mjs", "workspace-tools.mjs", "templates.mjs", "workspace-data.mjs", "vendor/fflate.mjs", "cat.webp", "fonts/pretendard.woff2", "fonts/fraunces.woff2"].includes(asset)) return env.ASSETS.fetch(new URL(`/${asset}`, url));
    }
    if (url.pathname === `${oauth}login` || url.pathname === `${oauth}callback`) {
      await limit(env.AUTH_LIMIT, request.headers.get("CF-Connecting-IP") ?? "local");
      return url.pathname.endsWith("/login") ? login(request, env) : completeLogin(request, url, env);
    }
  }
  if (url.pathname.startsWith(api)) return apiRequest(request, env, url);
  throw new Problem(404, "missing");
}

const worker = {
  async fetch(request, env) {
    let response;
    try {
      response = await handle(request, env);
    } catch (error) {
      const known = error instanceof Problem;
      response = json({ error: known ? error.message : "github" }, known ? error.status : 502);
    }
    const protectedResponse = new Response(response.body, response);
    for (const [key, value] of Object.entries(headers)) protectedResponse.headers.set(key, value);
    return protectedResponse;
  },
};

export default worker;
