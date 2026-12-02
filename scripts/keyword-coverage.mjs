// Shows which of the 200 planned search phrases appear in the site text (natural wording, "X in Dubai" counts as "X Dubai").
import fs from "node:fs";
import path from "node:path";
import { KEYWORDS } from "../src/data/keywords.js";
let text = fs.readFileSync("index.html", "utf8");
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== "assets") walk(p); } else if (/\.(jsx?|mjs)$/.test(f) && !p.endsWith("keywords.js")) text += "\n" + fs.readFileSync(p, "utf8"); } })("src");
const norm = (s) => s.toLowerCase().replace(/[-_]/g, " ").replace(/\b(in|for|at|the)\b/g, " ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ");
const hay = norm(text);
let hit = 0, total = 0; const missing = [];
for (const [group, list] of Object.entries(KEYWORDS)) for (const k of list) { total++; if (hay.includes(norm(k))) hit++; else missing.push(`${group}: ${k}`); }
console.log(`${hit}/${total} phrases used in the site text`);
if (missing.length) console.log("Not used yet:\n - " + missing.join("\n - "));
