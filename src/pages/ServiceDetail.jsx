import { Link, useParams } from "react-router-dom";
import Faq from "../components/Faq.jsx";
import Rich, { Section } from "../components/Rich.jsx";
import Seo from "../components/Seo.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import SmartImage, { serviceBase } from "../components/SmartImage.jsx";
import WhatsAppCta from "../components/WhatsAppCta.jsx";
import { BUSINESS, quoteLink } from "../config.js";
import { SERVICE_CONTENT } from "../data/serviceContent.js";
import { SERVICE_EXTRAS, extraFaq } from "../data/serviceExtras.js";
import { categoryOfService, SERVICES, serviceBySlug } from "../data/services.js";
import { breadcrumb, faqSchema } from "../schema.js";

const STEPS = ["Message us with your idea, quantity and deadline.", "Send your logo or artwork. We check it for free.", "Get a clear quote on WhatsApp.", "Approve the artwork. We produce your order.", "Collect from Dragon Mart 1, or ask about delivery."];

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = serviceBySlug(slug);
  if (!service) return <div className="container section"><h1>Service not found</h1><Link to="/services">See all services</Link></div>;

  // Rich SEO copy (src/data/serviceContent.js). Every one of the 26 services has it; the short text in services.js is the fallback.
  const c = SERVICE_CONTENT[slug];
  const x = SERVICE_EXTRAS[slug];
  const faqs = [...(c ? c.faqs : service.faqs), ...(x ? [extraFaq(slug)] : [])].map(([q, a]) => ({ q, a }));
  const cat = categoryOfService(slug);
  const related = (cat ? cat.slugs.filter((s) => s !== slug) : []).concat(SERVICES.map((s) => s.slug)).filter((s, i, a) => s !== slug && a.indexOf(s) === i).slice(0, 4).map(serviceBySlug);
  const path = `/services/${slug}`;
  const h1 = c ? c.h1 : `${service.title} in Dubai`;
  const title = c ? c.metaTitle : `${service.title} in Dubai | Technique Printing, Dragon Mart 1`;
  const description = c ? c.metaDesc : `${service.short} ${service.title} at Technique Printing LLC, Dragon Mart 1, Dubai. Get a quote on WhatsApp.`;
  const imageAlt = x ? x.alt : c ? c.alt : `${service.title} in Dubai`;

  return (
    <>
      <Seo
        title={title}
        description={description}
        path={path}
        image={`${serviceBase(slug)}-1200.webp`}
        imageAlt={imageAlt}
        jsonLd={[
          { "@context": "https://schema.org", "@type": "Service", name: service.title, serviceType: service.title, description: c ? c.short : service.short, areaServed: { "@type": "City", name: "Dubai" }, image: `${BUSINESS.siteUrl}${serviceBase(slug)}-1200.webp`, provider: { "@id": `${BUSINESS.siteUrl}/#business` }, url: `${BUSINESS.siteUrl}${path}` },
          breadcrumb([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: service.title, path }]),
          faqSchema(faqs),
        ]}
      />
      <div className="container section">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to="/services">Services</Link> / <span aria-current="page">{service.title}</span></nav>
        <div className="detail">
          <SmartImage base={serviceBase(slug)} alt={imageAlt} icon={service.icon} className="detail-media" sizes="(max-width: 900px) 92vw, 560px" eager />
          <div>
            {cat && <p className="card-cat">{cat.title}</p>}
            <h1>{h1}</h1>
            <p className="lead">{service.short}</p>
            <div className="card-actions">
              <a className="btn btn-wa btn-big" href={quoteLink(service.title)} target="_blank" rel="noopener noreferrer">{c ? c.cta : "Get a quote on WhatsApp"}</a>
              <a className="btn btn-ghost btn-big" href={`tel:${BUSINESS.phoneTel}`}>Call us</a>
            </div>
            <p className="hint">WhatsApp opens with this service name ready. No online payment: we reply with a quote first.</p>
            <ul className="ticks"><li>Made in our shop in Dragon Mart 1, Dubai</li><li>Small and bulk orders</li><li>Free artwork check</li></ul>
          </div>
        </div>

        <div className="detail-body">
          <article className="prose">
            {c ? (
              <>
                <p className="lead-copy"><Rich text={c.intro} /></p>
                {c.sections.map((s) => <Section key={s.h} {...s} />)}
              </>
            ) : (
              <>
                <h2>About {service.title.toLowerCase()}</h2>
                {service.what.map((t, i) => <p key={i}>{t}</p>)}
                <h2>Good for</h2>
                <ul>{service.bestFor.map((b) => <li key={b}>{b}</li>)}</ul>
              </>
            )}
            <section className="why-box" aria-labelledby="why-title">
              <h2 id="why-title">Why choose Technique Printing for {service.title.toLowerCase()}</h2>
              <ul className="ticks">
                {x && x.why.map((t) => <li key={t}>{t}</li>)}
                <li>A real shop you can visit: Dragon Mart 1, International City, Dubai</li>
                <li>Free artwork check before we print</li>
                <li>One piece or a thousand: small and bulk orders</li>
                <li>Clear WhatsApp quote first. No online payment</li>
              </ul>
              {x && <p>{x.local}</p>}
              <div className="cta-strip">
                <a className="btn btn-wa btn-big" href={quoteLink(service.title)} target="_blank" rel="noopener noreferrer">{c ? c.cta : "Get a quote on WhatsApp"}</a>
                <a className="btn btn-ghost btn-big" href={`tel:${BUSINESS.phoneTel}`}>Call {BUSINESS.phoneDisplay}</a>
              </div>
            </section>
            <h2>How to order {service.title.toLowerCase()}</h2>
            <ol>{STEPS.map((t) => <li key={t}>{t}</li>)}</ol>
          </article>
          <aside className="panel">
            <h2>Tips before you order</h2>
            <ul className="ticks">{service.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="hint">Send your logo as PDF, AI, PSD, PNG or high-quality JPG.</p>
            {c && c.related.length > 0 && (
              <>
                <h3>You may also like</h3>
                <ul>{c.related.map(([label, s]) => <li key={s}><Link to={`/services/${s}`}>{label}</Link></li>)}</ul>
              </>
            )}
          </aside>
        </div>

        <Faq items={faqs} title={c ? c.faqTitle : `${service.title}: common questions`} />
        <h2>More services you may need</h2>
        <div className="grid">{related.map((s) => <ServiceCard key={s.slug} service={s} />)}</div>
        <p className="hint">See all <Link to="/services">26 printing services</Link>, our <Link to="/portfolio">recent work</Link> or <Link to="/contact">visit us in Dragon Mart 1</Link>.</p>
      </div>
      <WhatsAppCta title={`Need ${service.title.toLowerCase()} in Dubai?`} text="Message us on WhatsApp and we will reply with a clear quote." />
    </>
  );
}
