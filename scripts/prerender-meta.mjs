// Runs after `vite build` (see package.json "build"). For every route it writes dist/<route>/index.html with the
// page's own <title>, meta description, canonical, Open Graph / Twitter tags, JSON-LD and a plain-HTML copy of the
// page text inside <div id="root">. So Google, Bing and social/WhatsApp link previews get the right data
// without running JavaScript. React replaces the plain copy as soon as the page loads (nothing changes for visitors).
import fs from "node:fs";
import path from "node:path";
import { BUSINESS } from "../src/config.js";
import { SERVICES, serviceBySlug } from "../src/data/services.js";
import { SERVICE_CONTENT } from "../src/data/serviceContent.js";
import { SERVICE_EXTRAS, extraFaq } from "../src/data/serviceExtras.js";
import { POSTS } from "../src/data/posts.js";
import { reviewsSchema } from "../src/schema.js";
import { PAGE_META } from "../src/data/seoMeta.js";

const DIST = "dist";
const SITE = BUSINESS.siteUrl;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
let shell = fs.readFileSync(path.join(DIST, "index.html"), "utf8");

// Site-verification, Google Tag Manager or Google Analytics 4: added to every page only when the code is set in src/config.js
{
  const A = BUSINESS.analytics || {};
  const head = [];
  if (A.searchConsoleToken) head.push(`<meta name="google-site-verification" content="${esc(A.searchConsoleToken)}" />`);
  if (A.bingToken) head.push(`<meta name="msvalidate.01" content="${esc(A.bingToken)}" />`);
  if (A.gtmId) head.push(`<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${esc(A.gtmId)}');</script>`);
  else if (A.ga4Id) head.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(A.ga4Id)}"></script>`, `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(A.ga4Id)}');</script>`);
  if (head.length) shell = shell.replace("</head>", `    ${head.join("\n    ")}\n  </head>`);
  if (A.gtmId) shell = shell.replace(/<body([^>]*)>/, `<body$1>\n    <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(A.gtmId)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`);
}

// "**bold** and [link](/services/x)" -> safe HTML
const rich = (t) => esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const ld = (o) => `<script data-rh="true" type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const crumbs = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE}${it.path}` })) });
const faqLd = (faqs) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

const pageLinks = `<nav aria-label="Main"><a href="/">Home</a> | <a href="/services">Services</a> | <a href="/portfolio">Portfolio</a> | <a href="/about">About</a> | <a href="/blog">Blog</a> | <a href="/contact">Contact</a></nav>`;
const contact = `<p>${esc(BUSINESS.tradeName)} (${esc(BUSINESS.name)}), ${esc(BUSINESS.addressLine)}. Phone / WhatsApp: <a href="tel:${BUSINESS.phoneTel}">${esc(BUSINESS.phoneDisplay)}</a>. ${esc(BUSINESS.hours)}.</p>`;

const routes = [];
const add = (r) => routes.push(r);

// Main pages
for (const [k, m] of Object.entries(PAGE_META)) {
  const bodies = {
    home: `<h1>Printing Press in Dubai: Technique Printing, Dragon Mart 1</h1><p>${esc(m.description)}</p><h2>Our services</h2><ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}">${esc(s.title)}</a>: ${esc(s.short)}</li>`).join("")}</ul>`,
    services: `<h1>26 Printing and Branding Services in Dubai</h1><p>${esc(m.description)}</p><ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}">${esc(s.title)}</a>: ${esc(s.short)}</li>`).join("")}</ul>`,
    portfolio: `<h1>Our Printing Work in Dubai</h1><p>${esc(m.description)}</p>`,
    about: `<h1>About Technique Printing LLC</h1><p>${esc(m.description)}</p>`,
    blog: `<h1>Printing Guides for Dubai Businesses</h1><p>${esc(m.description)}</p><ul>${POSTS.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a></li>`).join("")}</ul>`,
    contact: `<h1>Contact Technique Printing in Dragon Mart 1</h1><p>${esc(m.description)}</p>`,
  };
  const crumb = k === "home" ? [] : [{ name: "Home", path: "/" }, { name: m.title.split(" | ")[0], path: m.path }];
  add({ path: m.path, title: m.title, description: m.description, image: "/og-image.jpg", type: "website", body: bodies[k], schemas: k === "home" ? [reviewsSchema()] : crumb.length ? [crumbs(crumb)] : [] });
}

// 26 service pages
for (const s of SERVICES) {
  const c = SERVICE_CONTENT[s.slug];
  const p = `/services/${s.slug}`;
  const img = `/assets/services/${s.slug}-1200.webp`;
  const sections = c.sections.map((x) => `<h2>${esc(x.h)}</h2>${(x.p || []).map((t) => `<p>${rich(t)}</p>`).join("")}${x.ul ? `<ul>${x.ul.map((t) => `<li>${rich(t)}</li>`).join("")}</ul>` : ""}${x.ol ? `<ol>${x.ol.map((t) => `<li>${rich(t)}</li>`).join("")}</ol>` : ""}`).join("");
  const x = SERVICE_EXTRAS[s.slug];
  const faqs = [...c.faqs, extraFaq(s.slug)];
  const why = `<h2>Why choose Technique Printing for ${esc(s.title.toLowerCase())}</h2><ul>${x.why.map((t) => `<li>${esc(t)}</li>`).join("")}<li>A real shop you can visit: Dragon Mart 1, International City, Dubai</li><li>Free artwork check before we print</li><li>Small and bulk orders</li><li>Clear WhatsApp quote first. No online payment</li></ul><p>${esc(x.local)}</p>`;
  const faq = `<h2>${esc(c.faqTitle)}</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}`;
  const rel = `<h2>Related services</h2><ul>${c.related.map(([l, sl]) => `<li><a href="/services/${sl}">${esc(l)}</a></li>`).join("")}</ul>`;
  add({
    path: p, title: c.metaTitle, description: c.metaDesc, image: img, imageAlt: x.alt, type: "website",
    body: `<h1>${esc(c.h1)}</h1><p>${rich(c.intro)}</p>${sections}${why}${faq}${rel}`,
    schemas: [
      { "@context": "https://schema.org", "@type": "Service", name: s.title, serviceType: s.title, description: c.short, areaServed: { "@type": "City", name: "Dubai" }, image: `${SITE}${img}`, provider: { "@id": `${SITE}/#business` }, url: `${SITE}${p}` },
      crumbs([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: s.title, path: p }]),
      faqLd(faqs),
    ],
  });
}

// 6 blog posts
for (const post of POSTS) {
  const p = `/blog/${post.slug}`;
  const img = `/assets/services/${post.service}-1200.webp`;
  add({
    path: p, title: post.seoTitle || `${post.title} | Technique Printing`, description: post.description, image: img, imageAlt: post.title, type: "article",
    body: `<article><h1>${esc(post.title)}</h1><p>${esc(post.description)}</p>${post.sections.map((x) => `<h2>${esc(x.h)}</h2>${x.p.map((t) => `<p>${esc(t)}</p>`).join("")}`).join("")}<p>Related service: <a href="/services/${post.service}">${esc(serviceBySlug(post.service)?.title || post.service)}</a></p></article>`,
    schemas: [
      { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description, datePublished: post.date, dateModified: post.date, mainEntityOfPage: `${SITE}${p}`, image: `${SITE}${img}`, inLanguage: "en-AE", author: { "@type": "Organization", name: BUSINESS.name, legalName: BUSINESS.tradeName }, publisher: { "@id": `${SITE}/#business` } },
      crumbs([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: p }]),
    ],
  });
}

function render(r) {
  const url = `${SITE}${r.path === "/" ? "/" : r.path}`;
  const img = `${SITE}${r.image}`;
  const alt = r.imageAlt || r.title;
  const tags = [
    `<title data-rh="true">${esc(r.title)}</title>`,
    `<meta data-rh="true" name="description" content="${esc(r.description)}" />`,
    `<meta data-rh="true" name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link data-rh="true" rel="canonical" href="${url}" />`,
    `<link data-rh="true" rel="alternate" hreflang="en-ae" href="${url}" />`,
    `<link data-rh="true" rel="alternate" hreflang="x-default" href="${url}" />`,
    `<meta data-rh="true" property="og:type" content="${r.type}" />`,
    `<meta data-rh="true" property="og:site_name" content="${esc(BUSINESS.name)}" />`,
    `<meta data-rh="true" property="og:locale" content="en_AE" />`,
    `<meta data-rh="true" property="og:title" content="${esc(r.title)}" />`,
    `<meta data-rh="true" property="og:description" content="${esc(r.description)}" />`,
    `<meta data-rh="true" property="og:url" content="${url}" />`,
    `<meta data-rh="true" property="og:image" content="${img}" />`,
    `<meta data-rh="true" property="og:image:alt" content="${esc(alt)}" />`,
    `<meta data-rh="true" name="twitter:card" content="summary_large_image" />`,
    `<meta data-rh="true" name="twitter:title" content="${esc(r.title)}" />`,
    `<meta data-rh="true" name="twitter:description" content="${esc(r.description)}" />`,
    `<meta data-rh="true" name="twitter:image" content="${img}" />`,
    ...r.schemas.map(ld),
  ].join("\n    ");
  // drop the home-page tags from the shell (everything marked data-rh), then add this route's tags
  let html = shell.replace(/[ \t]*<(title|meta|link)\b[^>]*data-rh="true"[^>]*>(?:[^<]*<\/title>)?\s*\n?/g, "");
  html = html.replace("</head>", `    ${tags}\n  </head>`);
  const fallback = `<div id="seo-fallback">${pageLinks}${r.body}${contact}</div>`;
  html = html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`);
  return html;
}

let n = 0;
for (const r of routes) {
  const out = r.path === "/" ? path.join(DIST, "index.html") : path.join(DIST, r.path, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(r));
  n++;
}
// 404 page for unknown URLs (hosts that support it). noindex so it never gets listed.
fs.writeFileSync(path.join(DIST, "404.html"), shell.replace(/<meta data-rh="true" name="robots"[^>]*>/, '<meta data-rh="true" name="robots" content="noindex, nofollow" />'));
console.log(`prerender-meta: ${n} pages written (${routes.filter((r) => r.path.startsWith("/services/")).length} services, ${routes.filter((r) => r.path.startsWith("/blog/")).length} blog posts)`);
