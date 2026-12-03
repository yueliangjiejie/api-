// Every character the site can render, for the CJK font subset
// (scripts/build-cjk-fonts.sh reads this on stdout).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set(["node_modules", ".git", ".next", "dist", "out", ".cache", "shots", ".shipsite", "public"]);
const chars = new Set();
for (let c = 0x20; c < 0x7f; c++) chars.add(String.fromCharCode(c));
for (const c of "　、。〃々〈〉《》「」『』【】〔〕・ー―‐–—‘’“”…※！＃＄％＆（）＊＋，－．／：；＜＝＞？＠［］＾＿｛｜｝～￥·×÷°′″€£¥←→↑↓•") chars.add(c);

function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { walk(p); continue; }
    if (!/\.(json|ts|tsx|css|md|txt)$/.test(name)) continue;
    if (name === "cjk-chars.mjs") continue;
    for (const ch of readFileSync(p, "utf8")) chars.add(ch);
  }
}
walk("content");
walk("lib");
walk("components");
walk("app");
process.stdout.write([...chars].filter((c) => c.codePointAt(0) >= 0x20).sort().join(""));
