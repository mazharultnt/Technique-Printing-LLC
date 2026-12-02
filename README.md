# Technique Printing LLC (Technique Ink And Printing Materials Trading L.L.C.)

Static website for the print shop in Dragon Mart 1, International City, Dubai. React + Vite, no backend.
Every quote / order button opens WhatsApp with a ready message.

## Pages (38 URLs, all in `public/sitemap.xml`)
Home, Services hub, **26 service pages**, Portfolio, About, Contact, Blog hub, **6 blog articles**.

## Run
```bash
npm install
npm run dev        # local preview
npm run build      # sitemap + vite build + per-page SEO HTML (dist/)
```
Deploy the `dist/` folder (Vercel config in `vercel.json`, Apache/cPanel config in `public/.htaccess`).

## Where things live
| What | File |
|---|---|
| Business details (name, trade name, phone, address, hours, social links) | `src/config.js` + the JSON-LD block in `index.html` (keep both in sync) |
| 26 services (short text, tips, categories) | `src/data/services.js` |
| Full SEO text for every service (H1, intro, sections, FAQ, meta title/description, image alt) | `src/data/serviceContent.js` (generated from `scripts/content/s1.py, s2.py, s3.py` with `npm run content`, or edit the JS directly) |
| Blog articles (`seoTitle` = page title) | `src/data/posts.js` |
| Title + description of the 6 main pages | `src/data/seoMeta.js` |
| 200 planned search phrases (`npm run keywords` shows how many the site text uses) | `src/data/keywords.js` |
| Local-search text on the Services page | `src/data/localCopy.js` |
| Per-service "Why choose us", local paragraph, extra FAQ, image alt | `src/data/serviceExtras.js` (from `scripts/content/extras.py`) |
| Google review link, map embed | `src/config.js` (`reviewUrl`, `mapEmbedSrc`) |
| Page head tags (title, description, canonical, Open Graph, Twitter) | `src/components/Seo.jsx` |

## SEO set-up
- Unique title, meta description, canonical, `og:*` and `twitter:*` tags on every page, with Dubai / Dragon Mart 1 keywords.
- `index.html` carries `LocalBusiness` + `ProfessionalService` JSON-LD (legal name, address, geo, phone, hours, 26-service catalog) and `WebSite` JSON-LD.
- Service pages: `Service`, `BreadcrumbList` and `FAQPage` JSON-LD. Blog posts: `BlogPosting` + `BreadcrumbList`.
- `npm run build` also runs `scripts/prerender-meta.mjs`: every route gets its own `dist/<route>/index.html` with its own head tags, JSON-LD and plain-HTML page text, so crawlers and link previews work without JavaScript.
- `public/sitemap.xml` (regenerated on every build) and `public/robots.txt`.
- Images: `alt` text on every image, `loading="lazy"` on all except the first-screen hero images (kept eager for speed).
- No YouTube links or icons anywhere. Social links: Instagram, Facebook, WhatsApp only.

## Before you go live (things only you can confirm)
1. Replace the opening hours in `src/config.js` and `index.html` if "Every day 10:00 am - 10:00 pm" is not real.
2. Add a business email in `src/config.js` (`email`) if you want it shown.
3. Confirm the domain `https://technique-printing-llc.vercel.app` (set in `src/config.js`, `index.html`, `public/robots.txt`).
4. Submit `https://technique-printing-llc.vercel.app/sitemap.xml` in Google Search Console and claim the Google Business Profile.

## Reviews box (Home)
Visitor picks 1-5 stars, writes a comment, presses the button: the comment is copied and our Google review page opens in a new tab. Google does not let a website post a review, so the visitor taps the stars and pastes on Google. All ratings go to Google (no filtering).

## Google reviews carousel
Edit `src/data/reviews.js` (name, text, `when`, `avatar` photo in `public/images/reviews/`). The slider and the Review schema update automatically. To switch on AggregateRating (4.7 stars) schema, set the real number of Google reviews in `src/config.js` (`reviewCount`). The review box asks a quick maths question before it copies the comment and opens Google.

## Deploy on Vercel
Import the project, framework Vite, build command `npm run build`, output `dist`. `vercel.json` already has clean URLs, caching and security headers.

## Website address, Google tools and tracking
- The site currently uses `https://technique-printing-llc.vercel.app` (canonical, sitemap, robots, schema, Open Graph).
- When a domain is bought: `npm run set-domain https://yourdomain.com`, then `npm run build` and deploy.
- Google Tag Manager / GA4 / Search Console / Bing codes go in `src/config.js` (`analytics`). They are added to every page at build time. WhatsApp and phone taps are sent as the events `generate_lead` and `click_to_call`.
