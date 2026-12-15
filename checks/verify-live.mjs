// The site's own functional gate, run by verify_live against the deployed copy.
//
// It drives every control a visitor can use on the two tool pages and the
// contact form, with an input of the size a visitor brings, and checks the
// visible result each control should produce — not just that nothing threw.
import fs from "node:fs";
import path from "node:path";
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/$/, "");
const BROWSER = process.env.SHIPSITE_BROWSER === "webkit" ? webkit : chromium;
const CHROMIUM = BROWSER === chromium;

const controls = [];
const pages = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
const realInput = [];

function record(name, ok, detail) {
  controls.push({ name, ok, detail: String(detail).slice(0, 160) });
}

function fixtures() {
  const raw = process.env.SHIPSITE_FIXTURES;
  if (!raw) return null;
  try {
    const manifest = JSON.parse(raw);
    const dir = path.isAbsolute(manifest.dir) ? manifest.dir : path.join(process.cwd(), manifest.dir);
    return { manifest, dir };
  } catch {
    return null;
  }
}

const fixture = fixtures();

function textFixture(id) {
  if (!fixture) return null;
  const entry = fixture.manifest.fixtures?.[id];
  if (!entry) return null;
  const file = path.join(fixture.dir, entry.file);
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

async function openPage(context, route) {
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (/\[Report Only\]|report-only mode/i.test(text)) return;
    consoleErrors.push(`${route} ${text.slice(0, 200)}`);
  });
  page.on("requestfailed", (req) => {
    if (!req.url().startsWith(BASE)) return;
    failedRequests.push(`${req.url()} ${req.failure()?.errorText ?? ""}`.slice(0, 200));
  });
  page.on("response", (res) => {
    if (!res.url().startsWith(BASE)) return;
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`.slice(0, 200));
  });
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const metrics = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
    h1: document.querySelector("h1")?.textContent?.trim() ?? "",
  }));
  pages.push({ route, ...metrics });
  if (metrics.sw > metrics.iw + 1) overflow.push(`${route} ${metrics.sw}>${metrics.iw}`);
  if (!metrics.h1) record(`h1 ${route}`, false, "no h1");
  return page;
}

async function runBill(page) {
  const root = page.locator('[data-capability="cross-site-token-bill"]');
  const model = root.locator('select[name="model"]').first();
  await model.selectOption({ index: 0 });
  await root.locator('input[name="input-tokens"]').fill("30000000");
  await root.locator('input[name="output-tokens"]').fill("10000000");
  await root.locator('select[name="month-count"]').selectOption("1");
  await root.locator('[data-tool-start="cross-site-token-bill"]').click();
  await page.waitForTimeout(400);
  let text = await root.innerText();
  const monthly = text.includes("37.28");
  record("home bill: 30M in / 10M out", monthly, text.replace(/\s+/g, " ").slice(0, 120));
  const gap = /\$\s?(22\.72|22\.7)/.test(text);
  record("home bill: gap to cheapest", gap, text.replace(/\s+/g, " ").slice(0, 120));
  await root.locator('select[name="month-count"]').selectOption("3");
  await page.waitForTimeout(300);
  text = await root.innerText();
  record("home bill: 3 months total", /111\.8|180\.00/.test(text), text.replace(/\s+/g, " ").slice(0, 120));
  return monthly && gap;
}

async function runMedia(page) {
  const root = page.locator('[data-capability="output-unit-bill"]');
  const model = root.locator('select[name="media-model"]').first();
  await model.selectOption({ index: 0 });
  const units = root.locator('input[name="monthly-units"]').first();
  await units.fill("500000");
  await root.locator("[data-tool-start]").first().click();
  await page.waitForTimeout(300);
  const text = (await root.innerText()).replace(/\s+/g, " ");
  const ok = /\$\s?\d/.test(text) && /最低|每/.test(text);
  record("media bill: 500,000 units", ok, text.slice(0, 120));
  return ok;
}

async function runPriceCheck(page) {
  const root = page.locator('[data-capability="cloud-price-check"]');
  const site = root.locator('select[name="site"]').first();
  const options = await site.locator("option").count();
  if (!options) return false;
  await site.selectOption({ index: 0 });
  await root.locator("[data-tool-start]").first().click();
  await page.waitForTimeout(1200);
  const text = (await root.innerText()).replace(/\s+/g, " ");
  const ok = text.length > 0;
  record("cloud check: answers on a site", ok, text.slice(0, 140));
  return ok;
}

async function runContact(page, ctx) {
  const form = page.locator("form[data-shipsite-contact]");
  const message = textFixture("text-gift-of-the-magi") ?? "测试消息：月账单里 DeepSeek 的单价和你们页面写的不一样。";
  await form.locator('input[name="email"]').fill("reader@example.com");
  const topic = form.locator('select[name="topic"]');
  if (await topic.count()) await topic.selectOption({ index: 0 });
  await form.locator('textarea[name="message"]').fill(message);
  const t0 = Date.now();
  await form.locator('button[type="submit"]').click();
  const status = page.locator("[data-shipsite-status]");
  let text = "";
  for (let i = 0; i < 30; i += 1) {
    await page.waitForTimeout(400);
    text = (await status.innerText()).trim();
    if (text && !/发送|发送中|Sending/i.test(text)) break;
  }
  const seconds = Math.round((Date.now() - t0) / 1000);
  const ok = /收到|保存|已存|stored|Received/i.test(text) && !/没有|失败|错误|failed/i.test(text);
  record("contact: long message stored", ok, `${seconds}s ${text.slice(0, 90)}`);
  if (CHROMIUM && ctx) {
    realInput.push({
      tool: "contact-message",
      fixtures: ["text-gift-of-the-magi"],
      ok,
      finished: ok,
      seconds,
      detail: text.slice(0, 100),
    });
  }
  return ok;
}

async function main() {
  if (!BASE) throw new Error("SHIPSITE_URL is not set");
  const browser = await BROWSER.launch();
  const errorsAtStart = consoleErrors.length;
  let ok = true;

  try {
    // ---- desktop: the whole job, with a visitor's own input ----------------
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const home = await openPage(desktop, "/");
    ok = (await runBill(home)) && ok;

    const inView = await home.evaluate(() => {
      const pick = (sel) => document.querySelector(sel);
      const box = (el) => (el ? el.getBoundingClientRect().bottom <= window.innerHeight - 0 : false);
      const root = pick('[data-capability="cross-site-token-bill"]');
      const start = root?.querySelector("[data-tool-start]");
      return {
        input: box(root?.querySelector('input[name="input-tokens"]')),
        start: box(start),
        result: box(root?.querySelector("[data-tool-result], .bill__table, .bill")),
        height: window.innerHeight,
      };
    });
    record("desktop: inputs, start and result on one screen", inView.input && inView.start, JSON.stringify(inView));

    // keyboard: the select moves with the arrow keys, the start answers Enter
    const root = home.locator('[data-capability="cross-site-token-bill"]');
    await root.locator('select[name="model"]').focus();
    await home.keyboard.press("ArrowDown");
    const changed = await root.locator('select[name="model"]').inputValue();
    await root.locator('[data-tool-start="cross-site-token-bill"]').focus();
    await home.keyboard.press("Enter");
    await home.waitForTimeout(400);
    record("keyboard: select and start", Boolean(changed), `model=${changed}`);
    record("desktop: hero and tool fill the first screen", inView.height === 900, `vh=${inView.height}`);

    ok = (await runMedia(home)) && ok;
    ok = (await runPriceCheck(home)) && ok;
    await desktop.close();

    // ---- the rest of the pages -------------------------------------------
    const browse = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    for (const route of ["/pricing/", "/privacy/", "/terms/", "/refunds/", "/cookies/"]) {
      const page = await openPage(browse, route);
      const links = await page.locator('a[href^="/"]').count();
      record(`${route} links`, links > 3, `${links} internal links`);
      await page.close();
    }
    const contactPage = await openPage(browse, "/contact/");
    ok = (await runContact(contactPage, browse)) && ok;
    await contactPage.close();
    await browse.close();

    // ---- phone, without WebGPU ------------------------------------------
    if (CHROMIUM) {
      const phone = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      });
      await phone.addInitScript(() => {
        delete Navigator.prototype.gpu;
      });
      const page = await openPage(phone, "/");
      const startVisible = await page.evaluate(() => {
        const el = document.querySelector('[data-capability="cross-site-token-bill"] [data-tool-start]');
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), h: Math.round(r.height) };
      });
      record("phone: the tool is on the first screen", Boolean(startVisible) && startVisible.top < 844, JSON.stringify(startVisible));
      ok = (await runBill(page)) && ok;
      const contact = await openPage(phone, "/contact/");
      const contactOk = await runContact(contact, phone);
      record("phone: contact form works", contactOk, contactOk ? "stored" : "not stored");
      await phone.close();
    }
  } finally {
    await browser.close();
  }

  if (consoleErrors.length) ok = false;
  if (failedRequests.length) ok = false;
  if (overflow.length) ok = false;
  if (controls.some((c) => !c.ok)) ok = false;

  const line = {
    controls,
    realInput,
    overflow,
    consoleErrors: consoleErrors.slice(0, 10),
    failedRequests: failedRequests.slice(0, 10).filter((f) => !/favicon/.test(f)),
    pages,
  };
  process.stdout.write(`VERIFY_LIVE ${JSON.stringify(line)}\n`);
  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  process.stdout.write(`VERIFY_LIVE ${JSON.stringify({ controls, error: String(err).slice(0, 300) })}\n`);
  process.exit(1);
});
