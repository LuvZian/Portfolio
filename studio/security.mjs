export class Problem extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function base64(bytes) {
  if (typeof bytes.toBase64 === "function") return bytes.toBase64();
  let result = "";
  for (let offset = 0; offset < bytes.length; offset += 16384) {
    result += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  }
  return btoa(result);
}

export function decode64(value) {
  if (typeof Uint8Array.fromBase64 === "function") return Uint8Array.fromBase64(value);
  return Uint8Array.from(atob(value), char => char.charCodeAt(0));
}

export function url64(bytes) {
  return base64(bytes).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function random() {
  return url64(crypto.getRandomValues(new Uint8Array(32)));
}

export async function challenge(verifier) {
  return url64(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(verifier))));
}

async function key(env) {
  const raw = decode64(env.SESSION_KEY);
  if (raw.length !== 32) throw new Error("Invalid session key.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function seal(env, purpose, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({
    name: "AES-GCM", iv, additionalData: encoder.encode(purpose),
  }, await key(env), encoder.encode(JSON.stringify(value)));
  return `${base64(iv)}.${base64(new Uint8Array(encrypted))}`;
}

export async function open(env, purpose, value) {
  if (!value || value.length > 3800) return null;
  try {
    const [iv, encrypted] = value.split(".");
    const plain = await crypto.subtle.decrypt({
      name: "AES-GCM", iv: decode64(iv), additionalData: encoder.encode(purpose),
    }, await key(env), decode64(encrypted));
    const result = JSON.parse(decoder.decode(plain));
    return Date.now() < result.expires ? result : null;
  } catch {
    return null;
  }
}

export function readCookie(request, name) {
  return request.headers.get("Cookie")?.split(/;\s*/).find(value => value.startsWith(`${name}=`))?.slice(name.length + 1);
}

export function cookie(env, name, value, maxAge) {
  const secure = new URL(env.STUDIO_ORIGIN).protocol === "https:" ? "; Secure" : "";
  return `${name}=${value}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

export function guardWrite(request, env, session) {
  if (request.headers.get("Origin") !== env.STUDIO_ORIGIN || request.headers.get("X-Journal-CSRF") !== session.csrf) {
    throw new Problem(403, "forbidden");
  }
}

export async function limit(binding, key) {
  if (!binding || !(await binding.limit({ key })).success) throw new Problem(429, "rate");
}

export async function boundedBody(request, max) {
  if (Number(request.headers.get("content-length")) > max) throw new Problem(413, "large");
  const reader = request.body?.getReader();
  if (!reader) throw new Problem(400, "invalid");
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > max) { await reader.cancel(); throw new Problem(413, "large"); }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const result = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

export async function jsonBody(request, max) {
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json") throw new Problem(415, "invalid");
  const bytes = await boundedBody(request, max);
  try {
    const body = JSON.parse(decoder.decode(bytes));
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw new Problem(400, "invalid");
  }
}
