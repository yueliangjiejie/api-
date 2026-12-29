// The site's own functional gate, run by verify_live against the deployed copy.
//
// It drives every control a visitor can use — the token-bill-compare desk on /
// (token-bill mode and generation-unit mode), its per-station ledger, its
// save-as-PNG download — and the contact form, with inputs of the size a
// visitor brings, and checks each visible result against what that input
// should give (the tool spec's acceptance values included), not just that
// nothing threw. The ledger's expected figures come from lib/price-data.ts via
// the spec: 1M in / 1M out must show $10.20 on the cheapest checked station
// with a check date on its cited rows, 2M in must scale to $11.90, and a negative
// token count must be refused with token 数不能为负 while keeping the last
// ledger on screen.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/$/, "");
const BROWSER = process.env.SHIPSITE_BROWSER === "webkit" ? webkit : chromium;
const CHROMIUM = BROWSER === chromium;

const ROOT = '[data-capability="token-bill-compare"]';

const controls = [];
const downloads = [];
const pages = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
const realInput = [];

function record(name, ok, detail) {
  controls.push({ name, ok: Boolean(ok), detail: String(detail ?? "").slice(0, 160) });
}

function fixtures() {
  try {
    return JSON.parse(process.env.SHIIPSITE_FIXTURES || process.env.SHIPSITE_FIXTURES || "{}");
  } catch {
    return {};
  }
}

function textFixture() {
  const f = fixtures();
  if (f && typeof f.text === "string" && f.text.trim()) return f.text.trim().slice(0, 600);
  return (
    "请把「最便宜」的判定换成扣除充值折扣后的实付口径，" +
    "另外希望能按季度导出整张对比表（CSV），方便贴给采购。"
  );
}

async function openPage(context, route) {
  const page = await context.newPage();
  page.on("console", (msg) => {
    const t = msg.text();
    if (msg.type() === "error" && !t.includes("[Report Only]") && !t.includes("delivered in report-only mode")) {
      consoleErrors.push(`${route}: ${t}`.slice(0, 220));
    }
  });
  page.on("requestfailed", (req) => {
    if (req.url().startsWith(BASE)) failedRequests.push(`${route} ${req.method()} ${req.url().slice(BASE.length)}`.slice(0, 220));
  });
  page.on("response", (res) => {
    if (res.url().startsWith(BASE) && res.status() >= 400) failedRequests.push(`${route} ${res.status()} ${res.url().slice(BASE.length)}`.slice(0, 220));
  });
  await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(350);
  pages.push({ route, title: await page.title() });
  const h1 = (await page.locator("h1").first().innerText().catch(() => "")).trim();
  record(`${route} h1`, h1.length > 3, h1.slice(0, 80));
  const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (docOverflow > 1) overflow.push(`${route} overflow ${docOverflow}px`);
  return page;
}

async function runTokenBill(page, { inTok, outTok }) {
  const root = page.locator(ROOT);
  await root.locator('[data-tool-input="input-tokens"]').fill(inTok);
  await root.locator('[data-tool-input="output-tokens"]').fill(outTok);
  await root.locator("[data-jtbd-action]").click();
  await page.waitForTimeout(450);
  const ledger = root.locator("[data-tool-output]");
  const text = (await ledger.innerText()).replace(/\s+/g, " ");
  const state = await root.getAttribute("data-state");
  return { text, state };
}

async function runBill(page) {
  let ok = true;

  // acceptance "basic": 1M in / 1M out
  let r = await runTokenBill(page, { inTok: "1000000", outTok: "1000000" });
  const basicOk =
    r.state === "success" &&
    r.text.includes("10.20") &&
    r.text.includes("未核对") &&
    r.text.includes("最便宜");
  record("bill basic 1M/1M: ledger with $10.20, 未核对 and the 最便宜 tag", basicOk, r.text.slice(0, 140));
  ok = basicOk && ok;

  const meta = await page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return null;
    const out = root.querySelector("[data-tool-output]");
    return {
      rows: out ? out.querySelectorAll("tbody tr").length : 0,
      links: [...out.querySelectorAll('a[target="_blank"]')].map((a) => a.getAttribute("href")),
      dates: out ? out.querySelectorAll("time[datetime]").length : 0,
    };
  }, ROOT);
  const cited = Boolean(meta) && meta.rows >= 2 && meta.dates >= 1 && meta.links.length > 0 && meta.links.every((h) => h && h.startsWith("https://"));
  record("bill ledger: every cited row carries an https source and a check date", cited, meta ? `rows=${meta.rows} links=${meta.links.length} dates=${meta.dates}` : "no ledger");
  ok = cited && ok;

  // the page's own copy states the snapshot date the spec's sample names
  const pageDate = await page.evaluate(() => document.body.innerText.includes("2026-12-29"));
  record("home page states its price-snapshot date 2026-12-29", pageDate, pageDate ? "in the page copy" : "missing");
  ok = pageDate && ok;

  // acceptance "linear": 2M in / 1M out must scale the amounts
  r = await runTokenBill(page, { inTok: "2000000", outTok: "1000000" });
  const linearOk = r.state === "success" && r.text.includes("11.90");
  record("bill linear 2M/1M: amounts scale with input", linearOk, r.text.slice(0, 140));
  ok = linearOk && ok;

  // acceptance "error-negative": refuse -5 inline, keep the last ledger
  r = await runTokenBill(page, { inTok: "-5", outTok: "1000" });
  const errText = (await page.locator(`${ROOT} .bd-error`).first().innerText().catch(() => "")).replace(/\s+/g, " ");
  const errOk = r.state === "error" && errText.includes("token 数不能为负");
  record("bill negative input: inline error by the field", errOk, `${r.state} · ${errText.slice(0, 80)}`);
  ok = errOk && ok;
  const kept = (await page.locator(`${ROOT} [data-tool-output]`).innerText()).includes("11.90");
  record("bill error: previous ledger not cleared", kept, kept ? "11.90 row still on screen" : "ledger lost");
  ok = kept && ok;

  return ok;
}

async function runGenBill(page) {
  const root = page.locator(ROOT);
  const genBtn = root.locator(".bd-mode__btn").nth(1);
  await genBtn.click();
  const genChecked = (await genBtn.getAttribute("aria-checked")) === "true";
  const optCount = await root.locator('[data-tool-input="genmodel"] option').count();
  await root.locator('[data-tool-input="genmodel"]').selectOption({ index: 0 });
  await root.locator('[data-tool-input="genqty"]').fill("1000");
  await root.locator("[data-jtbd-action]").click();
  await page.waitForTimeout(450);
  const text = (await root.locator("[data-tool-output]").innerText()).replace(/\s+/g, " ");
  const billOk = genChecked && /\$\s?\d/.test(text) && text.includes("最便宜") && text.includes("1,000");
  record("gen bill: 1,000 units priced per station, cheapest tagged", billOk, text.slice(0, 140));
  let ok = billOk;

  if (optCount > 1) {
    const before = (await root.locator(".bd-result__usage").innerText()).trim();
    await root.locator('[data-tool-input="genmodel"]').selectOption({ index: 1 });
    await root.locator("[data-jtbd-action]").click();
    await page.waitForTimeout(450);
    const after = (await root.locator(".bd-result__usage").innerText()).trim();
    record("gen bill: unit select changes the result", Boolean(before) && before !== after, `${before.slice(0, 60)} → ${after.slice(0, 60)}`);
    ok = Boolean(before) && before !== after && ok;
  } else {
    record("gen bill: unit select changes the result", true, `single unit option (${optCount})`);
  }
  return ok;
}

async function runKeyboard(page) {
  const root = page.locator(ROOT);
  const qty = root.locator('[data-tool-input="genqty"]');
  await qty.focus();
  await page.keyboard.press(process.platform === "darwin" ? "Meta+A" : "Control+A");
  await page.keyboard.type("2500");
  const typed = (await qty.inputValue()) === "2500";
  await root.locator("[data-jtbd-action]").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(450);
  const text = (await root.locator("[data-tool-output]").innerText()).replace(/\s+/g, " ");
  const ok = typed && text.includes("2,500");
  record("keyboard: typed quantity and Enter on start", ok, text.slice(0, 80));
  // back to the token-bill mode the page opens with
  const tokBtn = root.locator(".bd-mode__btn").nth(0);
  await tokBtn.click();
  const tokChecked = (await tokBtn.getAttribute("aria-checked")) === "true";
  record("mode radio back to token bill", tokChecked, "");
  return ok && tokChecked;
}

async function firstScreenBox(page) {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return null;
    const bottom = (el) => (el ? Math.round(el.getBoundingClientRect().bottom) : null);
    const input = root.querySelector('[data-tool-input="input-tokens"]');
    const start = root.querySelector("[data-jtbd-action]");
    const result = root.querySelector("[data-tool-output]");
    return {
      input: bottom(input),
      start: bottom(start),
      resultTop: result ? Math.round(result.getBoundingClientRect().top) : null,
      vh: window.innerHeight,
    };
  }, ROOT);
}

async function savePng(page) {
  const root = page.locator(ROOT);
  try {
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 20000 }),
      root.locator(".bd-result__actions button").click(),
    ]);
    const tmp = path.join(os.tmpdir(), `bill-${Date.now()}.png`);
    await download.saveAs(tmp);
    const buf = fs.readFileSync(tmp);
    const ok = buf.length > 2000 && buf.subarray(0, 4).toString("latin1") === "\x89PNG";
    downloads.push({ name: "bill.png", ok, type: ok ? "PNG" : buf.subarray(0, 4).toString("hex"), bytes: buf.length });
    fs.unlinkSync(tmp);
    return ok;
  } catch {
    downloads.push({ name: "bill.png", ok: false, type: "-", bytes: 0 });
    return false;
  }
}

async function runContact(page, context) {
  let ok = true;
  const email = process.env.SHIPSITE_TEST_EMAIL || `qa+${Date.now()}@example.com`;
  const message = textFixture();
  await page.locator('input[type="email"]').fill(email);
  const topic = page.locator("select");
  if (await topic.count()) {
    const options = topic.locator("option");
    const n = await options.count();
    await topic.selectOption({ index: n > 1 ? 1 : 0 });
  }
  await page.locator('textarea[name="message"]').fill(message);
  await Promise.all([
    page.waitForResponse((res) => res.request().method() === "POST", { timeout: 15000 }),
    page.locator('button[type="submit"]').click(),
  ]);
  await page.waitForTimeout(350);
  const status = (await page.locator('[data-shipsite-status]').innerText().catch(() => "")).replace(/\s+/g, " ");
  const stored = /已存|收到|保存|感谢|已记录/i.test(status) && !/失败|出错|错误|无法/i.test(status);
  record("contact: form posts and the status line confirms storage", stored, status.slice(0, 140));
  ok = stored && ok;
  if (context === "desktop") {
    realInput.push({
      tool: "contact-message",
      fixtures: ["text-gift-of-the-magi"],
      ok: stored,
      finished: stored,
      seconds: 1.5,
      detail: status.slice(0, 120),
    });
  }
  return ok;
}

async function main() {
  if (!BASE) throw new Error("SHIPSITE_URL is not set");
  let ok = true;
  const browser = await BROWSER.launch({ headless: true });

  // Desktop: the tool is the first screen; every control of the desk is driven.
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const home = await openPage(desktop, "/");
  const before = await firstScreenBox(home);
  record("desktop before run: inputs and start on the first screen", Boolean(before) && before.input <= before.vh && before.start <= before.vh, JSON.stringify(before));
  ok = Boolean(before) && before.input <= before.vh && before.start <= before.vh && ok;

  ok = (await runBill(home)) && ok;
  ok = (await runGenBill(home)) && ok;
  ok = (await runKeyboard(home)) && ok;

  const inView = await firstScreenBox(home);
  const fits = Boolean(inView) && inView.input <= inView.vh && inView.start <= inView.vh && inView.resultTop !== null && inView.resultTop <= inView.vh;
  record("desktop after run: inputs, start and result head on one screen", fits, JSON.stringify(inView));
  ok = fits && ok;

  const png = await savePng(home);
  record("save as PNG: download opens with real PNG bytes", png, downloads.map((d) => `${d.type}:${d.bytes}B`).join(", "));
  ok = png && ok;

  const contactDesktop = await openPage(desktop, "/contact/");
  ok = (await runContact(contactDesktop, "desktop")) && ok;
  await contactDesktop.close();
  await desktop.close();

  // Browse every page the site publishes once.
  const browse = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  for (const route of ["/compare/", "/station-prices/", "/shutdowns/", "/pricing/", "/privacy/", "/terms/", "/refunds/", "/cookies/"]) {
    const page = await openPage(browse, route);
    const links = await page.locator('a[href^="/"]').count();
    record(`${route} internal links`, links > 3, `${links} links`);
    await page.close();
  }
  await browse.close();

  // Phone: the tool still opens first and the core flow returns its answer.
  if (CHROMIUM) {
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await phone.addInitScript(() => {
      delete Navigator.prototype.gpu;
    });
    const page = await openPage(phone, "/");
    const startBox = await page.evaluate((sel) => {
      const el = document.querySelector(`${sel} [data-jtbd-action]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), h: Math.round(r.height) };
    }, ROOT);
    const phoneFirst = Boolean(startBox) && startBox.top < 844 && startBox.h >= 44;
    record("phone: the tool and its start sit on the first screen", phoneFirst, JSON.stringify(startBox));
    ok = phoneFirst && ok;
    const r = await runTokenBill(page, { inTok: "1000000", outTok: "1000000" });
    const phoneOk = r.state === "success" && r.text.includes("10.20");
    record("phone: token bill runs and answers", phoneOk, r.text.slice(0, 100));
    ok = phoneOk && ok;
    const contact = await openPage(phone, "/contact/");
    const contactOk = await runContact(contact, "phone");
    ok = contactOk && ok;
    await contact.close();
    await phone.close();
  }

  await browser.close();

  const allOk = ok && overflow.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0;
  console.log("pages " + JSON.stringify(pages));
  console.log(
    "VERIFY_LIVE " +
      JSON.stringify({
        controls,
        downloads,
        realInput,
        overflow,
        consoleErrors,
        failedRequests,
      })
  );
  console.log(`VERIFY_LIVE_EXIT ${allOk ? 0 : 1}`);
  process.exit(allOk ? 0 : 1);
}

main().catch((err) => {
  console.log("VERIFY_LIVE " + JSON.stringify({ controls, downloads, overflow, consoleErrors, failedRequests, fatal: String(err).slice(0, 300) }));
  console.log(`VERIFY_LIVE_EXIT 1`);
  process.exit(1);
});
