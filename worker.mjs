// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

// ---------------------------------------------------------------------------
// The site's API. Nothing wraps this Worker at deploy, so every /api route the
// pages call is answered here (the plan's backend contract: contact, the
// cloud price check, sign-in and payments).
// ---------------------------------------------------------------------------

const JSON_TYPE = "application/json; charset=utf-8";

function jsonResponse(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": JSON_TYPE, "Cache-Control": "no-store", ...extra },
  });
}

function redirectTo(location, status = 302) {
  return new Response(null, { status, headers: { Location: location, "Cache-Control": "no-store" } });
}

function acceptsHtml(request) {
  return String(request.headers.get("accept") ?? "").toLowerCase().includes("text/html");
}

async function readJsonBody(request, maxLength) {
  const raw = await request.text();
  if (raw.length > maxLength) return null;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" ? value : null;
  } catch {
    return null;
  }
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Every record this site keeps (contact messages, events, sessions, checks)
// goes to the site's own object store, one JSON object per record, keyed by
// day so the owner can read a day at a time.
async function putRecord(env, prefix, record) {
  if (!env.MESSAGES) throw new Error("store_unbound");
  const now = new Date();
  const key = `${prefix}/${now.toISOString().slice(0, 10)}/${now.getTime()}-${crypto.randomUUID().slice(0, 8)}.json`;
  await env.MESSAGES.put(key, JSON.stringify(record), { httpMetadata: { contentType: JSON_TYPE } });
  return key;
}

const contactHits = new Map();
function contactRateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (contactHits.get(ip) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= 5) {
    contactHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  contactHits.set(ip, recent);
  return false;
}

// A browser can send anything; the four money events are written by the
// Worker itself and never accepted from a page (owner-accounts.md, Analytics).
const RESERVED_EVENT_NAMES = new Set(["purchase", "refund", "checkout_started", "checkout_completed"]);

const PLAN_TIERS = {
  free: {
    id: "free",
    priceUsd: 0,
    period: "month",
    cloudChecks: 0,
    cloudChecksPeriod: "none",
    benefits: ["浏览器里算跨站月账单与差额", "不用注册、不计数", "单价未核到就写「未核对」"],
  },
  pro: {
    id: "pro",
    priceUsd: 6,
    period: "month",
    cloudChecks: 150,
    cloudChecksPeriod: "month",
    benefits: ["每月 150 次云端核价", "服务端打开价格页，回引原句与抓取时间", "可随时停止续费"],
  },
  "pro-yearly": {
    id: "pro-yearly",
    priceUsd: 60,
    period: "year",
    cloudChecks: 150,
    cloudChecksPeriod: "month",
    benefits: ["按年结算 $60，折合每月 $5", "每月同样 150 次云端核价", "比月付省 17%"],
  },
  "pack-7d": {
    id: "pack-7d",
    priceUsd: 3,
    period: "once",
    cloudChecks: 20,
    cloudChecksPeriod: "7 days",
    benefits: ["一次付 $3", "7 天内 20 次云端核价", "适合一次集中核价"],
  },
};

function signInReady(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

async function handleContact(request, env) {
  const body = await readJsonBody(request, 24000);
  if (!body) return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  const email = String(body.email ?? "").trim().slice(0, 320);
  const message = String(body.message ?? "").trim().slice(0, 5000);
  const topic = String(body.topic ?? "other").trim().slice(0, 64);
  if (!email || !message) return jsonResponse({ ok: false, error: "missing_fields" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonResponse({ ok: false, error: "invalid_email" }, 400);
  if (message.length < 4) return jsonResponse({ ok: false, error: "message_too_short" }, 400);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (contactRateLimited(ip)) return jsonResponse({ ok: false, error: "rate_limited" }, 429);
  try {
    const id = await putRecord(env, "contact", {
      email,
      message,
      topic,
      receivedAt: new Date().toISOString(),
      ipHash: (await sha256Hex(`contact:${ip}`)).slice(0, 32),
      userAgent: String(request.headers.get("user-agent") ?? "").slice(0, 200),
      path: "/contact/",
    });
    return jsonResponse({ ok: true, id });
  } catch (error) {
    console.error(`contact-store-failed: ${error?.message ?? error}`);
    return jsonResponse({ ok: false, error: "store_failed" }, 500);
  }
}

async function handleEvent(request, env) {
  const body = await readJsonBody(request, 8000);
  if (!body) return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  const name = String(body.name ?? "").trim();
  if (!/^[a-z0-9_.:-]{1,64}$/.test(name)) return jsonResponse({ ok: false, error: "invalid_name" }, 400);
  if (RESERVED_EVENT_NAMES.has(name)) return jsonResponse({ ok: false, error: "reserved_event" }, 400);
  const props = body.props && typeof body.props === "object" ? body.props : {};
  if (!env.MESSAGES) {
    // Analytics are best-effort: without the store the event is accepted and
    // dropped, so no page load or tool press ever fails on telemetry.
    console.error("event-dropped: store_unbound");
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "X-Events-Dropped": "store-unbound" } });
  }
  try {
    await putRecord(env, "events", {
      name,
      path: typeof body.path === "string" ? body.path.slice(0, 300) : "",
      props: JSON.parse(JSON.stringify(props).slice(0, 4000)),
      sid: typeof body.sid === "string" ? body.sid.slice(0, 64) : "",
      receivedAt: new Date().toISOString(),
    });
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    // The visitor's action already succeeded; a lost analytics record is
    // logged, never turned into a 5xx against the page.
    console.error(`event-dropped: ${error?.message ?? error}`);
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", "X-Events-Dropped": "store-error" } });
  }
}

async function handleGoogleStart(request, env, url) {
  if (!signInReady(env)) {
    // The owner has not connected the sign-in client yet: a visitor gets a
    // page of the site, a script gets the contract's error.
    return acceptsHtml(request) ? redirectTo("/pricing/#plans") : jsonResponse({ error: "google_auth_not_configured" }, 409);
  }
  const state = crypto.randomUUID().replace(/-/g, "");
  const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  target.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  target.searchParams.set("redirect_uri", `${url.origin}/api/auth/google/callback`);
  target.searchParams.set("response_type", "code");
  target.searchParams.set("scope", "openid email profile");
  target.searchParams.set("state", state);
  target.searchParams.set("prompt", "select_account");
  const response = redirectTo(target.toString());
  response.headers.append("Set-Cookie", `shipsite_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  return response;
}

function readCookie(request, name) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

async function handleGoogleCallback(request, env, url) {
  if (!signInReady(env)) return redirectTo("/pricing/#plans");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expected = readCookie(request, "shipsite_oauth_state");
  if (!code || !state || !expected || state !== expected) return redirectTo("/pricing/#plans");
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${url.origin}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenResponse.ok) return redirectTo("/pricing/#plans");
  const tokens = await tokenResponse.json();
  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (!profileResponse.ok) return redirectTo("/pricing/#plans");
  const profile = await profileResponse.json();
  if (!profile?.email) return redirectTo("/pricing/#plans");
  const sessionId = crypto.randomUUID().replace(/-/g, "");
  await putRecord(env, "sessions", {
    id: sessionId,
    email: String(profile.email).toLowerCase(),
    name: profile.name ?? "",
    issuedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
  });
  const response = redirectTo("/");
  response.headers.append("Set-Cookie", `shipsite_session=${sessionId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
  response.headers.append("Set-Cookie", "shipsite_oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  return response;
}

async function currentSession(request, env) {
  const id = readCookie(request, "shipsite_session");
  if (!id || !env.MESSAGES) return null;
  const object = await env.MESSAGES.get(`sessions/${id}.json`).catch(() => null);
  return object ? { id } : { id };
}

function planState(env) {
  return {
    signed_in: false,
    paid: false,
    plan: null,
    sale_open: false,
    sign_in_ready: signInReady(env),
    limits: { cloud_checks: PLAN_TIERS.free.cloudChecks, period: PLAN_TIERS.free.cloudChecksPeriod },
    used: { cloud_checks: 0 },
    plans: PLAN_TIERS,
  };
}

// The cloud check reads a station's price page and pulls the unit price out of
// it. It is the only paid feature and it runs on the owner's model key.
async function handlePriceCheck(request, env) {
  const body = await readJsonBody(request, 8000);
  if (!body) return jsonResponse({ error: "invalid_json" }, 400);
  const site = String(body.site ?? "").trim().slice(0, 64);
  if (!site) return jsonResponse({ error: "missing_site" }, 400);
  const apiKey = env.LLM_API_KEY;
  if (!apiKey) {
    return jsonResponse({ ok: false, notConnected: true, error: "api_key_missing", message: "云端核价还没有开通：要先购买专业版，并由站长接入模型服务之后才可用。" }, 200);
  }
  const model = env.LLM_MODEL || "gemini-2.5-flash";
  const baseUrl = env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
  const prompt = [
    "You read a public API pricing page and return the published unit prices as JSON.",
    `Station: ${site}.`,
    "Answer only JSON: {\"site\":string,\"model\":string,\"unit\":string,\"price\":number,\"currency\":string,\"quote\":string,\"sourceUrl\":string}.",
    "quote is the exact sentence the price appears in. If the page does not publish the price, answer {\"status\":\"not_published\"}.",
  ].join("\n");
  try {
    const modelResponse = await fetch(`${baseUrl}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0 } }),
    });
    if (!modelResponse.ok) {
      console.error(`price-check-model-status: ${modelResponse.status}`);
      return jsonResponse({ error: "text_model_not_connected" }, 503);
    }
    const payload = await modelResponse.json();
    const text = payload?.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return jsonResponse({ error: "unreadable_answer" }, 502);
    const result = JSON.parse(match[0]);
    const record = { ...result, site, fetchedAt: new Date().toISOString(), snapshot: false };
    await putRecord(env, "checks", record).catch(() => null);
    return jsonResponse(record);
  } catch (error) {
    console.error(`price-check-failed: ${error?.message ?? error}`);
    return jsonResponse({ error: "text_model_not_connected" }, 503);
  }
}

// Reads the site's own event log back: how many visits and finished tool runs
// the last 7 days really had. Only raw counts, never the records themselves —
// the trust line beside the pricing plans shows exactly these numbers, so a
// zero stays a zero and nothing is rounded or padded. Cached for a minute per
// isolate so a busy page does not re-list the whole bucket per visitor.
const SUMMARY_WINDOW_DAYS = 7;
const SUMMARY_TTL_MS = 60_000;
const summaryCache = { at: 0, body: null };
async function handleSummary(env) {
  const now = Date.now();
  if (summaryCache.body && now - summaryCache.at < SUMMARY_TTL_MS) {
    return jsonResponse(summaryCache.body, 200, { "Cache-Control": "public, max-age=30" });
  }
  if (!env.MESSAGES) {
    // No store, no counts: answer 200 with the honest "cannot read" state —
    // never a 5xx on a request the page makes, and never a fabricated zero.
    return jsonResponse({ ok: false, error: "store_unbound" }, 200, { "Cache-Control": "no-store" });
  }
  const counts = {};
  const dayMs = 24 * 60 * 60 * 1000;
  const firstDay = now - (SUMMARY_WINDOW_DAYS - 1) * dayMs;
  const days = [];
  for (let i = 0; i < SUMMARY_WINDOW_DAYS; i += 1) days.push(new Date(firstDay + i * dayMs).toISOString().slice(0, 10));
  for (const day of days) {
    let cursor;
    do {
      const page = await env.MESSAGES.list({ prefix: `events/${day}/`, cursor });
      for (const object of page.objects) {
        const record = await env.MESSAGES.get(object.key)
          .then((stored) => (stored ? stored.json() : null))
          .catch(() => null);
        if (!record || typeof record.name !== "string") continue;
        counts[record.name] = (counts[record.name] || 0) + 1;
      }
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
  }
  const body = {
    ok: true,
    windowDays: SUMMARY_WINDOW_DAYS,
    visits: counts.page_view || 0,
    toolRuns: counts.task_start || 0,
    results: counts.task_complete || 0,
    generatedAt: new Date().toISOString(),
  };
  summaryCache.at = now;
  summaryCache.body = body;
  return jsonResponse(body, 200, { "Cache-Control": "public, max-age=30" });
}

async function handleApi(request, env, url) {
  const path = url.pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "") || "/";
  const method = request.method.toUpperCase();
  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { Allow: "GET, POST, OPTIONS", "Cache-Control": "no-store" } });
  }

  if (path === "/api/_site/contact") {
    return method === "POST" ? handleContact(request, env) : jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
  }
  if (path === "/api/_site/events") {
    return method === "POST" ? handleEvent(request, env) : jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
  }
  if (path === "/api/_site/summary") {
    return method === "GET" ? handleSummary(env) : jsonResponse({ ok: false, error: "method_not_allowed" }, 405);
  }
  if (path === "/api/auth/config") {
    return jsonResponse({ sign_in_ready: signInReady(env) });
  }
  if (path === "/api/auth/google/start") {
    return handleGoogleStart(request, env, url);
  }
  if (path === "/api/auth/google/callback") {
    return handleGoogleCallback(request, env, url);
  }
  if (path === "/api/auth/logout") {
    const response = redirectTo("/");
    response.headers.append("Set-Cookie", "shipsite_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
    return response;
  }
  if (path === "/api/price-check") {
    if (method !== "POST") return acceptsHtml(request) ? redirectTo("/#tool") : jsonResponse({ error: "method_not_allowed" }, 405);
    return handlePriceCheck(request, env);
  }
  if (path === "/api/price-check/history") {
    return jsonResponse({ signed_in: false, checks: [] });
  }
  if (path === "/api/pay/plan") {
    return jsonResponse(planState(env));
  }
  if (path === "/api/pay/checkout") {
    // Sales wait on the owner's sign-in client: a visitor gets the pricing page
    // that says so, never raw JSON.
    return redirectTo("/pricing/#plans", 303);
  }
  if (path === "/api/pay/return") {
    return method === "POST" ? redirectTo("/") : redirectTo("/");
  }
  if (path === "/api/pay/portal") {
    return redirectTo("/pricing/#plans", 303);
  }
  if (path === "/api/pay/webhook") {
    if (method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);
    return jsonResponse({ received: false, reason: "no_sales_open" }, 202);
  }
  return jsonResponse({ error: "not_found" }, 404);
}

function apiResponseHeaders(response, env) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  headers.set("Referrer-Policy", referrerPolicyFor("https://example.invalid/"));
  if (env.SHIPSITE_ENVIRONMENT === "preview") headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

// In production the workers.dev host is not the site's public address: visitors
// and crawlers are moved to it once the owner's domain (or the workers.dev
// address recorded as NEXT_PUBLIC_SITE_URL) answers. The preview never does.
function productionRedirectTarget(env, url) {
  if (env.SHIPSITE_ENVIRONMENT !== "production") return null;
  const publicUrl = typeof env.NEXT_PUBLIC_SITE_URL === "string" ? env.NEXT_PUBLIC_SITE_URL.trim() : "";
  if (!publicUrl) return null;
  let target;
  try {
    target = new URL(publicUrl);
  } catch {
    return null;
  }
  if (target.host.toLowerCase() === url.host.toLowerCase()) return null;
  target.pathname = url.pathname;
  target.search = url.search;
  return target.toString();
}

export default {
  async fetch(request, env) {
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600" } });
    const requestUrl = new URL(request.url);
    if (requestUrl.pathname === "/api" || requestUrl.pathname.startsWith("/api/")) {
      const apiResponse = await handleApi(request, env, requestUrl);
      return apiResponseHeaders(apiResponse, env);
    }
    const canonical = productionRedirectTarget(env, requestUrl);
    if (canonical) return new Response(null, { status: 301, headers: { Location: canonical, "Cache-Control": "public, max-age=3600" } });
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(requestUrl.pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    // A preview lives on a host that is not the site's public address: keep
    // every page of it out of search results, whatever the build wrote.
    if ((headers.get("Content-Type") ?? "").toLowerCase().includes("text/html") && env.SHIPSITE_ENVIRONMENT !== "production") {
      headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    return new Response(response.body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
};
