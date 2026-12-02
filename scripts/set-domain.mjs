// Usage: npm run set-domain https://yourdomain.com
// Replaces the website address in index.html, src/config.js, public/robots.txt and README.md, then rebuild with npm run build.
import fs from "node:fs";
const arg = process.argv[2];
if (!arg || !/^https:\/\/[a-z0-9.-]+$/i.test(arg)) { console.error("Give the new address, for example: npm run set-domain https://www.example.com  (https, no trailing slash)"); process.exit(1); }
const m = fs.readFileSync("src/config.js", "utf8").match(/siteUrl:\s*"([^"]+)"/);
if (!m) { console.error("siteUrl not found in src/config.js"); process.exit(1); }
const old = m[1].replace(/\/$/, "");
for (const f of ["index.html", "src/config.js", "public/robots.txt", "README.md"]) {
  if (!fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, "utf8");
  fs.writeFileSync(f, t.split(old).join(arg));
}
console.log(`Website address changed: ${old} -> ${arg}\nNow run: npm run build`);
