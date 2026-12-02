// Runs automatically before every build (npm run build). Writes public/sitemap.xml with every page.
import fs from "node:fs";
import { SERVICES } from "../src/data/services.js";
import { POSTS } from "../src/data/posts.js";
import { BUSINESS } from "../src/config.js";

const today = new Date().toISOString().slice(0, 10);
const pages = [["/", 1.0, "weekly"], ["/services", 0.9, "weekly"], ["/portfolio", 0.8, "weekly"], ["/about", 0.6, "monthly"], ["/blog", 0.7, "weekly"], ["/contact", 0.8, "monthly"]];
const urls = [
  ...pages,
  ...SERVICES.map((s) => [`/services/${s.slug}`, 0.8, "monthly", `/assets/services/${s.slug}-1200.webp`, s.title]),
  ...POSTS.map((p) => [`/blog/${p.slug}`, 0.6, "monthly", `/assets/services/${p.service}-1200.webp`, p.title, p.date]),
];
const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const entry = ([u, pr, freq, img, imgTitle, date]) =>
  `  <url>\n    <loc>${BUSINESS.siteUrl}${u === "/" ? "/" : u}</loc>\n    <lastmod>${date || today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${pr.toFixed(1)}</priority>` +
  (img ? `\n    <image:image><image:loc>${BUSINESS.siteUrl}${img}</image:loc><image:title>${x(imgTitle)}</image:title></image:image>` : "") + `\n  </url>`;
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map(entry).join("\n")}\n</urlset>\n`;
fs.writeFileSync("public/sitemap.xml", xml);
console.log(`sitemap.xml: ${urls.length} URLs`);
