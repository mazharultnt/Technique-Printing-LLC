import { Link } from "react-router-dom";

/** Turns "text with **bold** and [a link](/services/x)" into React nodes. Internal links use the router. */
export default function Rich({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    let m = part.match(/^\*\*([^*]+)\*\*$/);
    if (m) return <strong key={i}>{m[1]}</strong>;
    m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return m[2].startsWith("/") ? <Link key={i} to={m[2]}>{m[1]}</Link> : <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>;
    return part;
  });
}

/** Renders a content section: {h, p: [..], ul: [..], ol: [..]} */
export function Section({ h, p = [], ul, ol, level = 2 }) {
  const H = `h${level}`;
  return (
    <section className="copy-section">
      {h && <H>{h}</H>}
      {p.map((t, i) => <p key={i}><Rich text={t} /></p>)}
      {ul && <ul>{ul.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>}
      {ol && <ol>{ol.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ol>}
    </section>
  );
}
