// Cloudflare Pages Function: POST /api/leads (#248). Fails closed; never logs request data.
import { strings } from "../../src/strings.js";
import { LEAD_TYPES, MAX_LENGTH } from "../../src/lead.js";

const MAX_BODY_BYTES = 8 * 1024;
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MIN_KV_TTL = 60;

const reply = (status, error) =>
  new Response(JSON.stringify(error ? { error } : { ok: true }), {
    status,
    // public/_headers does not apply to Functions.
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(status === 405 && { Allow: "POST" }),
    },
  });

const fail = (status, code) => {
  if (status >= 500) console.error(JSON.stringify({ error: code }));
  return reply(status, code);
};

function seconds(value, { allowZero = false } = {}) {
  const n = /^\d+$/.test(value ?? "") ? Number(value) : NaN;
  return (allowZero && n === 0) || n >= MIN_KV_TTL ? n : null;
}

function readConfig(env) {
  const config = {
    kv: env.LEADS,
    secret: env.TURNSTILE_SECRET_KEY,
    hostnames: (env.TURNSTILE_HOSTNAMES ?? "").split(",").map((h) => h.trim()).filter(Boolean),
    leadsTtl: seconds(env.LEADS_TTL_SECONDS),
    newsTtl: seconds(env.NEWS_TTL_SECONDS, { allowZero: true }),
  };
  const ok = config.kv && config.secret && config.hostnames.length && config.leadsTtl !== null && config.newsTtl !== null;
  return ok ? config : null;
}

// Returns null as soon as the body exceeds the limit, without buffering the rest.
async function readBody(request) {
  if (Number(request.headers.get("Content-Length")) > MAX_BODY_BYTES) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
}

// Trimmed string within [min, max], or null if invalid. Optional fields may be absent.
function field(value, max, min = 0) {
  if (value === undefined && min === 0) return "";
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v.length >= min && v.length <= max ? v : null;
}

function parseLead(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const lead = {
    name: field(data.name, MAX_LENGTH.name, 1),
    email: field(data.email, MAX_LENGTH.email, 3),
    org: field(data.org, MAX_LENGTH.org),
    type: LEAD_TYPES.includes(data.type) ? data.type : null,
    message: field(data.message, MAX_LENGTH.message),
    // Only the boolean true counts as consent.
    news: data.news === true,
    lang: data.lang === "es" || data.lang === "en" ? data.lang : null,
  };
  const token = field(data.token, 2048, 1);
  if (Object.values(lead).includes(null) || token === null) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return null;
  return { lead, token };
}

const hostnameAllowed = (hostname, allowed) =>
  typeof hostname === "string" && allowed.some((a) => (a.startsWith(".") ? hostname.endsWith(a) : hostname === a));

// Returns the verified hostname, or null if the challenge is rejected. Throws if siteverify is unreachable.
async function verifyToken(token, request, config) {
  const body = new FormData();
  body.set("secret", config.secret);
  body.set("response", token);
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) body.set("remoteip", ip);
  const res = await fetch(SITEVERIFY, { method: "POST", body, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error("siteverify");
  const result = await res.json();
  const ok = result.success === true && result.action === "lead" && hostnameAllowed(result.hostname, config.hostnames);
  return ok ? result.hostname : null;
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return reply(405, "method");
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(403, "origin");
  const contentType = (request.headers.get("Content-Type") ?? "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return reply(415, "content_type");
  const config = readConfig(env);
  if (!config) return fail(503, "not_configured");

  const text = await readBody(request);
  if (text === null) return reply(413, "too_large");
  const parsed = parseLead(text);
  if (!parsed) return reply(400, "invalid");
  const { lead, token } = parsed;

  let hostname;
  try {
    hostname = await verifyToken(token, request, config);
  } catch {
    return fail(503, "siteverify_unavailable");
  }
  if (!hostname) return reply(403, "challenge");

  const createdAt = new Date().toISOString();
  try {
    await config.kv.put(`lead:${createdAt}:${crypto.randomUUID()}`, JSON.stringify({ ...lead, createdAt }), {
      expirationTtl: config.leadsTtl,
    });
    if (lead.news) {
      // Separate entry as proof of consent; the text comes from the server, never from the client.
      const consent = {
        email: lead.email,
        consentAt: createdAt,
        lang: lead.lang,
        consentText: strings[lead.lang].newsLabel,
        hostname,
      };
      await config.kv.put(`news:${crypto.randomUUID()}`, JSON.stringify(consent), config.newsTtl ? { expirationTtl: config.newsTtl } : {});
    }
  } catch {
    return fail(503, "storage_failed");
  }
  return reply(201);
}
