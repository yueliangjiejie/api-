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

// The assets layer answers a read from the selected version's own files, and
// a deploy's traffic change takes a few seconds to reach every location
// (Cloudflare: "deployment propagation" — during it, locations can serve
// different versions). Keep the per-fetch asset cache out of that path for
// every name that is not a content hash: hashed /_next/static files are
// byte-identical under their name, but a page, font or manifest under a
// stable name must not be answered from a copy a deploy has already
// replaced (QA's real-use Chromium runs seconds after deploy and was handed
// the previous version's HTML, whose tool markup then "went missing").
function assetsFetchOptions(pathname) {
  return pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")
    ? undefined
    : { cacheControl: { bypassCache: true } };
}

// A hashed stylesheet never changes under its name, so a 404 for one during a
// propagation window (a stale HTML page naming a CSS file the new deploy has
// replaced) is recoverable from the edge cache instead of landing the visitor
// on an unstyled page. Production only, plain GET of a public hashed CSS path
// only; the copy is written in the background via ctx.waitUntil so asset
// delivery never waits on the cache, and Cache availability never blocks
// asset delivery.
async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      !/^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && /^text\/css\b/i.test(old.headers.get("Content-Type"))) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && /^text\/css\b/i.test(response.headers.get("Content-Type")) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control"))) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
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
    cloudChecks: 30,
    cloudChecksPeriod: "month",
    anonymousDaily: 1,
    benefits: [
      "浏览器里算跨站月账单与差额，不限次",
      "核价：未登录每天 1 次",
      "Google 登录后核价每月 30 次（替代每日额度）",
    ],
  },
  "plan-pack-40": {
    id: "plan-pack-40",
    priceUsd: 5,
    period: "once",
    cloudChecks: 40,
    cloudChecksPeriod: "once",
    benefits: ["一次付 $5", "40 次核价，约 $0.125/次", "核价额度永不过期"],
  },
  "plan-pack-250": {
    id: "plan-pack-250",
    priceUsd: 25,
    period: "once",
    cloudChecks: 250,
    cloudChecksPeriod: "once",
    recommended: true,
    benefits: ["一次付 $25", "250 次核价，约 $0.10/次", "核价额度永不过期"],
  },
  "plan-pack-1200": {
    id: "plan-pack-1200",
    priceUsd: 100,
    period: "once",
    cloudChecks: 1200,
    cloudChecksPeriod: "once",
    benefits: ["一次付 $100", "1200 次核价，约 $0.083/次", "核价额度永不过期"],
  },
  "plan-monthly": {
    id: "plan-monthly",
    priceUsd: 15,
    period: "month",
    cloudChecks: 450,
    cloudChecksPeriod: "month",
    benefits: ["每月 450 次核价", "约 $0.033/次", "额度每月重置，可随时取消"],
  },
  "plan-monthly-annual": {
    id: "plan-monthly-annual",
    priceUsd: 150,
    period: "year",
    cloudChecks: 450,
    cloudChecksPeriod: "month",
    benefits: ["按年结算 $150，折合每月 $12.50", "每月同样 450 次核价", "比月付省 $30（约 17%）"],
  },
  "plan-studio": {
    id: "plan-studio",
    priceUsd: 40,
    period: "month",
    cloudChecks: 1300,
    cloudChecksPeriod: "month",
    benefits: ["每月 1300 次核价", "约 $0.031/次", "适合多人、多项目反复核价"],
  },
  "plan-studio-annual": {
    id: "plan-studio-annual",
    priceUsd: 400,
    period: "year",
    cloudChecks: 1300,
    cloudChecksPeriod: "month",
    benefits: ["按年结算 $400，折合每月约 $33.33", "每月同样 1300 次核价", "比月付省 $80（约 17%）"],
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
  const name = String(body.name ?? "").trim().slice(0, 200);
  if (!email || !message) return jsonResponse({ ok: false, error: "missing_fields" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonResponse({ ok: false, error: "invalid_email" }, 400);
  if (message.length < 4) return jsonResponse({ ok: false, error: "message_too_short" }, 400);
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (contactRateLimited(ip)) return jsonResponse({ ok: false, error: "rate_limited" }, 429);
  const receivedAt = new Date().toISOString();
  try {
    // The D1 shipsite_contact_messages row is the primary record (contract
    // shape: id "msg_" + 16 hex, path, payload JSON with name/email/message,
    // created_at ISO) so Shipsite's copy reads every letter; the R2 record
    // stays as the fallback while the Worker runs without the DB binding.
    if (env.DB) {
      const id = `msg_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
      await env.DB
        .prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?1, ?2, ?3, ?4)")
        .bind(id, "/contact/", JSON.stringify({ name, email, message, topic }), receivedAt)
        .run();
      return jsonResponse({ ok: true, id });
    }
    const id = await putRecord(env, "contact", {
      email,
      message,
      topic,
      receivedAt,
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

// 近 7 天的漏斗计数，每个转换步骤一个数：来访（page_view）、开始用工具
// （task_start）、拿到结果（task_complete）、站内确认的跨站账单
// （cross_site_bill）、导出（export）、看到付费卡（paywall_shown）、点了
// 购买（cta_click）、打开付款页（checkout_started）、付款（purchase）。
// purchase/refund/checkout_* 是保留事件名：页面发不进来，只有 /api/pay/webhook
// 在服务端核对原始订单（供应商、项目、档位、金额一致）后才写入，所以这里的
// 付款计数只含服务端已确认的付款。自动化探针（props.probe=1）不是访客，
// 排除在计数之外；没有记录的步骤如实报 0。
const FUNNEL_NAMES = {
  page_view: "visits",
  task_start: "tool_starts",
  task_complete: "task_completes",
  cross_site_bill: "cross_site_bills",
  export: "exports",
  paywall_shown: "paywall_views",
  cta_click: "buy_clicks",
  checkout_started: "checkout_opens",
  purchase: "purchases",
};

function emptyFunnelCounts() {
  const counts = {};
  for (const key of Object.values(FUNNEL_NAMES)) counts[key] = 0;
  return counts;
}

async function handleSummary(env) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const counts = emptyFunnelCounts();
  const names = Object.keys(FUNNEL_NAMES);
  const wanted = new Set(names);
  try {
    if (env.DB) {
      const { results } = await env.DB
        .prepare(
          `SELECT name, COUNT(*) AS n FROM shipsite_events WHERE name IN (${names.map(() => "?").join(",")}) AND occurred_at >= ?${names.length + 1} AND json_extract(props,'$.probe') IS NULL GROUP BY name`
        )
        .bind(...names, since)
        .all();
      for (const row of results ?? []) {
        const key = FUNNEL_NAMES[String(row.name)];
        if (key) counts[key] = Number(row.n) || 0;
      }
    } else if (env.MESSAGES) {
      // The R2 fallback stores events/<ISO date>/<ts>-<rand>.json; ISO dates sort
      // lexically, so listing from the 7-day-ago prefix reads only recent ones.
      const prefix = `events/${since.slice(0, 10)}/`;
      let cursor;
      do {
        const page = await env.MESSAGES.list({ prefix, cursor });
        for (const object of page.objects ?? []) {
          const record = await env.MESSAGES.get(object.key).then((get) => (get ? get.json() : null)).catch(() => null);
          if (!record || !wanted.has(record.name)) continue;
          if (record.props && typeof record.props === "object" && record.props.probe) continue;
          if (String(record.receivedAt ?? "") < since) continue;
          counts[FUNNEL_NAMES[record.name]] += 1;
        }
        cursor = page.truncated ? page.cursor : undefined;
      } while (cursor);
    }
    return jsonResponse(
      {
        ok: true,
        window_days: 7,
        ...counts,
        generated_at: new Date().toISOString(),
      },
      200,
      { "Cache-Control": "no-store" }
    );
  } catch (error) {
    console.error(`summary-failed: ${error?.message ?? error}`);
    return jsonResponse({ ok: false, error: "summary_failed" }, 500, { "Cache-Control": "no-store" });
  }
}

async function handleEvent(request, env) {
  const body = await readJsonBody(request, 8000);
  if (!body) return jsonResponse({ ok: false, error: "invalid_json" }, 400);
  const name = String(body.name ?? "").trim();
  if (!/^[a-z0-9_.:-]{1,64}$/.test(name)) return jsonResponse({ ok: false, error: "invalid_name" }, 400);
  if (RESERVED_EVENT_NAMES.has(name)) return jsonResponse({ ok: false, error: "reserved_event" }, 400);
  const props = body.props && typeof body.props === "object" ? body.props : {};
  const path = typeof body.path === "string" ? body.path.slice(0, 300) : "";
  const sid = typeof body.sid === "string" ? body.sid.slice(0, 64) : "";
  // props is stored as JSON text, truncated the way the R2 record is: slice
  // the serialized text, then re-parse so the stored column stays valid JSON.
  let propsText = "{}";
  try {
    propsText = JSON.stringify(JSON.parse(JSON.stringify(props).slice(0, 4000)));
  } catch {
    // A slice that cut mid-string is not valid JSON; keep the empty object.
  }
  const occurredAt = new Date().toISOString();
  try {
    // Shipsite's copy reads this table off the Worker's DB binding, so the
    // D1 shipsite_events row is the primary record (contract shape:
    // id TEXT, name, path, props JSON text, occurred_at ISO, sid).
    if (env.DB) {
      await env.DB
        .prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
        .bind(crypto.randomUUID(), name, path, propsText, occurredAt, sid)
        .run();
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    }
    await putRecord(env, "events", {
      name,
      path,
      props: JSON.parse(propsText),
      sid,
      receivedAt: occurredAt,
    });
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(`event-store-failed: ${error?.message ?? error}`);
    return jsonResponse({ ok: false, error: "store_failed" }, 500);
  }
}

async function handleGoogleStart(request, env, url) {
  if (!signInReady(env) || !env.DB) {
    // The owner has not connected the sign-in client yet, or no D1 binding
    // exists to hold one row per attempt: a visitor gets a page of the site,
    // a script gets the contract's error.
    return acceptsHtml(request) ? redirectTo("/pricing/#plans") : jsonResponse({ error: "google_auth_not_configured" }, 409);
  }
  const state = crypto.randomUUID().replace(/-/g, "");
  // Each start writes its own row in D1, keyed by its state, together with a
  // browser proof: the HMAC of this state under this browser's persistent
  // random secret cookie. A second start writes a second row and never
  // overwrites the first attempt, and both callbacks check out in either
  // arrival order.
  let browserSecret = readCookie(request, "shipsite_oauth_browser");
  let setBrowserCookie = false;
  if (!browserSecret || browserSecret.length < 32) {
    browserSecret = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
    setBrowserCookie = true;
  }
  const proofHash = await hmacHex(browserSecret, state);
  const now = Date.now();
  const stored = await storeOauthState(env, state, proofHash, now + 600000, now);
  if (!stored) {
    // The state could not be stored: never send the visitor to Google with a
    // state that nothing can verify afterwards.
    console.error("oauth_state_store_failed: no row written");
    return acceptsHtml(request) ? redirectTo("/pricing/#plans") : jsonResponse({ error: "state_store_failed" }, 503);
  }
  const response = redirectTo(buildGoogleAuthUrl(env, url, state).toString());
  if (setBrowserCookie) {
    response.headers.append("Set-Cookie", `shipsite_oauth_browser=${browserSecret}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000`);
  }
  return response;
}

function buildGoogleAuthUrl(env, url, state) {
  const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  target.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  target.searchParams.set("redirect_uri", `${url.origin}/api/auth/google/callback`);
  target.searchParams.set("response_type", "code");
  target.searchParams.set("scope", "openid email profile");
  target.searchParams.set("state", state);
  target.searchParams.set("prompt", "select_account");
  return target;
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(mac)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// One D1 row per attempt, keyed by its state. Expired rows are cleaned up
// after each insert. There is no second mechanism: the callback below only
// ever consumes what this wrote.
async function storeOauthState(env, state, proofHash, expiresAt, now) {
  if (!env.DB) return false;
  try {
    await env.DB.prepare(
      "INSERT INTO oauth_states (state, proof_hash, created_at, expires_at) VALUES (?, ?, ?, ?)",
    )
      .bind(state, proofHash, now, expiresAt)
      .run();
    await env.DB.prepare("DELETE FROM oauth_states WHERE expires_at < ?").bind(now).run();
    return true;
  } catch (error) {
    console.error(`oauth_state_store_failed: ${error?.message ?? error}`);
    return false;
  }
}

// Atomic consumption before the code exchange: the row is deleted and read
// back in one statement, so a replayed, expired or cross-order callback finds
// nothing. Returns true only when the row existed, was alive, and its stored
// proof matches this browser's proof for this state.
async function consumeOauthState(env, state, proofHash) {
  const now = Date.now();
  if (!env.DB) return false;
  try {
    const rows = await env.DB.prepare(
      "DELETE FROM oauth_states WHERE state = ? AND expires_at > ? AND proof_hash = ? RETURNING proof_hash",
    )
      .bind(state, now, proofHash)
      .all();
    const row = rows?.results?.[0];
    return Boolean(row) && row.proof_hash === proofHash;
  } catch (error) {
    console.error(`oauth_state_consume_failed: ${error?.message ?? error}`);
    return false;
  }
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
  if (!code || !state) return redirectTo("/pricing/#plans");
  // The state is bound to this browser's proof and consumed atomically
  // before the code exchange: a replayed, expired or cross-order callback
  // finds its row already gone and is turned away.
  const browserSecret = readCookie(request, "shipsite_oauth_browser") ?? "";
  // No browser cookie means the state cannot belong to this browser:
  // turn it away without touching the row (and without hashing an empty key).
  if (!browserSecret) return redirectTo("/pricing/#plans");
  const proofHash = await hmacHex(browserSecret, state);
  const consumed = await consumeOauthState(env, state, proofHash);
  if (!consumed) return redirectTo("/pricing/#plans");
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
    limits: {
      cloud_checks: PLAN_TIERS.free.cloudChecks,
      period: PLAN_TIERS.free.cloudChecksPeriod,
      anonymous_daily: PLAN_TIERS.free.anonymousDaily ?? 0,
    },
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
    return jsonResponse({ ok: false, notConnected: true, error: "api_key_missing", message: "云端核价还没有开通：由站长接入模型服务后开放，届时未登录每天 1 次、登录后每月 30 次。" }, 200);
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
    // 近 7 天真实结果的原始计数（visits / cross_site_bills）：/pricing/ 的证明块
    // 与其余统计行共用这一个端点，两处数字必然一致。GET only, never cached.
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
  if (path === "/api/pay/status") {
    // The pricing contract's readiness shape: what is bound, which mode the
    // checkout would charge in, and whether selling can actually open (it
    // needs the payment keys AND the owner's sign-in client).
    const production = env.SHIPSITE_ENVIRONMENT === "production";
    const live = Boolean(env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY);
    const test = Boolean(env.PAYMENT_TEST_MERCHANT_ID && env.PAYMENT_TEST_PRIVATE_KEY);
    const keysBound = production ? live : live || test;
    const saleOpen = keysBound && signInReady(env);
    return jsonResponse({
      keysBound,
      mode: !keysBound ? "setup" : production ? "live" : "test",
      project: env.SHIPSITE_PROJECT_ID ?? null,
      products: saleOpen ? ["pro", "pro-annual", "pack-7d"] : [],
      sign_in_ready: signInReady(env),
      sale_open: saleOpen,
      ready: saleOpen,
    });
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
  async fetch(request, env, ctx) {
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600" } });
    const requestUrl = new URL(request.url);
    if (requestUrl.pathname === "/api" || requestUrl.pathname.startsWith("/api/")) {
      const apiResponse = await handleApi(request, env, requestUrl);
      return apiResponseHeaders(apiResponse, env);
    }
    const canonical = productionRedirectTarget(env, requestUrl);
    if (canonical) return new Response(null, { status: 301, headers: { Location: canonical, "Cache-Control": "public, max-age=3600" } });
    // A production 404 on a hashed stylesheet falls back to the exact CSS this
    // Worker last served from cache (retainedStyle, below); every other asset
    // answer passes through untouched. It runs before the header pipeline so
    // the restored response still gets the same security headers as a live one.
    let response = await env.ASSETS.fetch(request, assetsFetchOptions(requestUrl.pathname));
    response = await retainedStyle(request, response, env, ctx);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(requestUrl.pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // A page response must not sit in the response cache: with max-age=0
    // revalidation the first seconds after a deploy can confirm a stale copy
    // against a location that has not propagated yet and keep serving the
    // previous version (cf-cache-status: HIT on the old page). no-store sends
    // every page fetch to the selected version's own copy — the assets fetch
    // above already bypasses the per-fetch asset cache for non-hashed names —
    // so a page and its scripts answer one version. HTML never had a long
    // cache here; this removes the stored-and-revalidated copy as well.
    if (!cacheControl && response.status === 200 && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      headers.set("Cache-Control", "no-store");
    }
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
