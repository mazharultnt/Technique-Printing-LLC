import { BUSINESS } from "./config.js";
import { REVIEWS } from "./data/reviews.js";

export const breadcrumb = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: `${BUSINESS.siteUrl}${it.path}`,
  })),
});

export const faqSchema = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Review markup for our own business page, built from src/data/reviews.js. AggregateRating is added only when BUSINESS.reviewCount is set to the real number of Google reviews. */
export const reviewsSchema = () => ({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${BUSINESS.siteUrl}/#business`,
  name: BUSINESS.name,
  ...(BUSINESS.reviewCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: BUSINESS.reviewRating, bestRating: 5, worstRating: 1, reviewCount: BUSINESS.reviewCount } } : {}),
  review: REVIEWS.map((r) => ({
    "@type": "Review",
    author: { "@type": "Person", name: r.name },
    reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    reviewBody: r.text,
    publisher: { "@type": "Organization", name: "Google" },
  })),
});
