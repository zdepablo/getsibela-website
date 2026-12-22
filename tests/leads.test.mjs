import { test, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/leads.js";
import { strings } from "../src/strings.js";

const URL_ = "http://localhost:8788/api/leads";
const LEAD = { name: "Ada Prueba", email: "ada@example.test", org: "Museo X", type: "museo", message: "Hola", lang: "es", token: "tok" };
const realFetch = globalThis.fetch;
let puts, env, verify, sent, logged;

beforeEach(() => {
  puts = [];
  sent = null;
  logged = [];
  env = {
    LEADS: { put: async (key, value, options) => puts.push({ key, value: JSON.parse(value), options }) },
    TURNSTILE_SECRET_KEY: "secret",
    TURNSTILE_HOSTNAMES: ".getsibela-website.pages.dev, getsibela.com",
    LEADS_TTL_SECONDS: "604800",
    NEWS_TTL_SECONDS: "604800",
  };
  verify = { success: true, action: "lead", hostname: "x.getsibela-website.pages.dev" };
  globalThis.fetch = async (url, init) => {
    sent = { url, body: init.body };
    return Response.json(verify);
  };
  for (const level of ["log", "info", "warn", "error", "debug"]) mock.method(console, level, (...a) => logged.push(a.join(" ")));
});
afterEach(() => {
  globalThis.fetch = realFetch;
  mock.restoreAll();
});

function post(body = LEAD, { headers = {}, method = "POST" } = {}) {
  const request = new Request(URL_, {
    method,
    headers: { Origin: "http://localhost:8788", "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.7", ...headers },
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
  return onRequest({ request, env });
}

async function rejects(response, status) {
  assert.equal((await response).status, status);
  assert.equal(puts.length, 0);
}

test("a valid lead is stored with TTL and without IP or token", async () => {
  const res = await post();
  assert.equal(res.status, 201);
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(puts.length, 1);
  assert.match(puts[0].key, /^lead:\d{4}-\d\d-\d\dT[\d:.]+Z:[0-9a-f-]{36}$/);
  const { createdAt, ...stored } = puts[0].value;
  const { token, ...fields } = LEAD;
  assert.deepEqual(stored, { ...fields, news: false });
  assert.ok(createdAt);
  assert.deepEqual(puts[0].options, { expirationTtl: 604800 });
  assert.equal(sent.body.get("remoteip"), "203.0.113.7");
  assert.equal(sent.body.get("response"), "tok");
});

test("news=true writes a separate consent entry with the server text", async () => {
  assert.equal((await post({ ...LEAD, news: true, consentText: "forged" })).status, 201);
  assert.equal(puts.length, 2);
  const news = puts[1];
  assert.match(news.key, /^news:[0-9a-f-]{36}$/);
  assert.deepEqual(news.value, {
    email: LEAD.email,
    consentAt: puts[0].value.createdAt,
    lang: "es",
    consentText: strings.es.newsLabel,
    hostname: "x.getsibela-website.pages.dev",
  });
  assert.deepEqual(news.options, { expirationTtl: 604800 });
});

test("NEWS_TTL_SECONDS=0 stores the consent without expiry", async () => {
  env.NEWS_TTL_SECONDS = "0";
  assert.equal((await post({ ...LEAD, news: true })).status, 201);
  assert.deepEqual(puts[1].options, {});
});

test("only the boolean true opts in to news", async () => {
  for (const news of ["true", 1, "on", false]) assert.equal((await post({ ...LEAD, news })).status, 201);
  assert.equal(puts.filter((p) => p.key.startsWith("news:")).length, 0);
});

test("missing or invalid configuration fails closed", async () => {
  const base = env;
  for (const [name, value] of [
    ["LEADS", undefined],
    ["TURNSTILE_SECRET_KEY", ""],
    ["TURNSTILE_HOSTNAMES", " "],
    ["LEADS_TTL_SECONDS", undefined],
    ["LEADS_TTL_SECONDS", "0"],
    ["NEWS_TTL_SECONDS", undefined],
    ["NEWS_TTL_SECONDS", "30"],
    ["NEWS_TTL_SECONDS", "never"],
  ]) {
    env = { ...base, [name]: value };
    await rejects(post(), 503);
  }
});

test("method, origin, content type and size are enforced", async () => {
  await rejects(post(undefined, { method: "GET" }), 405);
  await rejects(post(LEAD, { headers: { Origin: "http://evil.example.com" } }), 403);
  await rejects(post(LEAD, { headers: { Origin: "http://localhost:9999" } }), 403);
  await rejects(post(LEAD, { headers: { Origin: "" } }), 403);
  await rejects(post(LEAD, { headers: { "Content-Type": "text/plain" } }), 415);
  await rejects(post(JSON.stringify({ ...LEAD, pad: "x".repeat(9000) })), 413);
  assert.equal(sent, null);
});

test("invalid data is rejected before calling siteverify", async () => {
  for (const bad of [
    "not json",
    "null",
    { ...LEAD, name: "  " },
    { ...LEAD, name: "x".repeat(101) },
    { ...LEAD, email: "nope" },
    { ...LEAD, org: 3 },
    { ...LEAD, type: "bar" },
    { ...LEAD, message: "x".repeat(2001) },
    { ...LEAD, lang: "fr" },
    { ...LEAD, token: "" },
  ]) {
    await rejects(post(bad), 400);
  }
  assert.equal(sent, null);
});

test("a failed, foreign or mismatched challenge is rejected", async () => {
  const good = verify;
  for (const change of [{ success: false }, { action: "login" }, { hostname: "evil.example.com" }, { hostname: "getsibela-website.pages.dev.evil.com" }, { hostname: "www.getsibela.com" }]) {
    verify = { ...good, ...change };
    await rejects(post(), 403);
  }
});

test("siteverify and KV failures answer 503 and logs carry no personal data", async () => {
  globalThis.fetch = async () => {
    throw new Error(LEAD.email);
  };
  await rejects(post(), 503);
  globalThis.fetch = async () => new Response("", { status: 500 });
  await rejects(post(), 503);
  globalThis.fetch = async () => Response.json(verify);
  env.LEADS = {
    put: async () => {
      throw new Error(LEAD.email);
    },
  };
  assert.equal((await post()).status, 503);
  assert.deepEqual(logged, ['{"error":"siteverify_unavailable"}', '{"error":"siteverify_unavailable"}', '{"error":"storage_failed"}']);
});
