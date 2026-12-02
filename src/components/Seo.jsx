import { Helmet } from "react-helmet-async";
import { BUSINESS } from "../config.js";

/**
 * Per-page <head> tags: unique title + description, canonical, Open Graph, Twitter card and JSON-LD.
 * `image` is a site path such as "/assets/services/dtf-printing-1200.webp" (defaults to /og-image.jpg).
 * scripts/prerender-meta.mjs writes the same tags into the built HTML of every route, so crawlers that do not
 * run JavaScript (Bing, social-media scrapers, WhatsApp previews) also see them.
 */
export default function Seo({ title, description, path = "/", jsonLd, noindex = false, type = "website", image = "/og-image.jpg", imageAlt }) {
  const url = `${BUSINESS.siteUrl}${path}`;
  const img = image.startsWith("http") ? image : `${BUSINESS.siteUrl}${image}`;
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="alternate" hrefLang="en-ae" href={url} />
      <link rel="alternate" hrefLang="x-default" href={url} />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1"} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={BUSINESS.name} />
      <meta property="og:locale" content="en_AE" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:image:alt" content={imageAlt || title} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {schemas.map((s, i) => <script key={i} type="application/ld+json">{JSON.stringify(s)}</script>)}
    </Helmet>
  );
}
