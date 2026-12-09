import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/package.json");
const { chromium } = require("playwright");
const root = process.cwd() + "/dist";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain", ".xml": "application/xml" };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  let f = path.join(root, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    const alt = path.join(root, p + ".html");
    if (fs.existsSync(alt)) f = alt;
    else { res.writeHead(404); res.end("nf"); return; }
  }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => srv.listen(4199, "127.0.0.1", r));
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
pg.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text().slice(0, 200)); });
await pg.goto("http://127.0.0.1:4199/", { waitUntil: "networkidle" });
console.log("SURFACES", await pg.$$eval('[data-capability][data-operation="tool-spec"]', (els) => els.map((e) => e.getAttribute("data-capability"))));
async function panel(idx) { return (await pg.$$('[data-capability][data-operation="tool-spec"]'))[idx]; }
async function bind(P, id, val) {
  return P.evaluate((el, [id, val]) => {
    const c = document.querySelector(`[data-tool-input="${id}"]`);
    if (!c) return "missing:" + id;
    const proto = c.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(c, val);
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.dispatchEvent(new Event("change", { bubbles: true }));
    return c.value;
  }, [id, val]);
}
async function run(idx, given, label) {
  const P = await panel(idx);
  await pg.reload({ waitUntil: "networkidle" });
  const P2 = await panel(idx);
  if (!P2) { console.log(label, "NO PANEL"); return; }
  for (const [k, v] of Object.entries(given)) console.log(" bind", k, JSON.stringify(v), "->", JSON.stringify(await bind(P2, k, v)));
  const btn = await P2.$("[data-jtbd-action]");
  if (!btn) { console.log(label, "NO BUTTON"); return; }
  console.log(label, "BTN", JSON.stringify(await btn.evaluate((e) => ({ dis: e.disabled, aria: e.getAttribute("aria-disabled"), text: e.textContent.trim().slice(0, 30), vis: !!e.getClientRects().length }))));
  try { await btn.click({ timeout: 2500 }); console.log(" clicked ok"); } catch (e) { console.log(" CLICK FAILED", String(e).slice(0, 140)); }
  await pg.waitForTimeout(500);
  const out = await P2.evaluate((p) => { const o = p.querySelector("[data-tool-output]"); return { state: p.getAttribute("data-state"), text: (o ? o.textContent : "").replace(/\s+/g, " ").slice(0, 1200) }; });
  console.log(label, "RESULT", JSON.stringify(out));
}
await run(0, { model: "gemini-3-8-flash", "input-tokens": "30000000", "output-tokens": "10000000" }, "BILL30");
await run(0, { model: "gemini-3-8-flash", "input-tokens": "30000000", "output-tokens": "" }, "BILLmissing");
await run(1, { "media-model": "gpt-image-2-ext-1024", "monthly-units": "500" }, "MEDIA500");
await run(1, { "media-model": "gpt-image-2-ext-1024", "monthly-units": "" }, "MEDIAmissing");
await b.close();
srv.close();
