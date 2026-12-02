import { useMemo, useRef, useState } from "react";
import { BUSINESS } from "../config.js";
import { REVIEWS } from "../data/reviews.js";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const newSum = () => { const a = 2 + Math.floor(Math.random() * 8); const b = 2 + Math.floor(Math.random() * 8); return [a, b]; };

/** Copies text with the most reliable method available (works inside a click handler on iOS, Android and desktop). */
function copyText(text, el) {
  let ok = false;
  try { if (el) { el.focus(); el.select(); el.setSelectionRange(0, text.length); ok = document.execCommand("copy"); } } catch { /* try next */ }
  try { if (navigator.clipboard) { navigator.clipboard.writeText(text).catch(() => {}); ok = true; } } catch { /* ignore */ }
  return ok;
}

const Stars = ({ n = 5 }) => <span className="stars" aria-label={`${n} out of 5 stars`}>{"★".repeat(n)}</span>;

/** Slider with real Google reviews from src/data/reviews.js. */
function ReviewsCarousel() {
  const track = useRef(null);
  if (!REVIEWS.length) return null;
  const go = (dir) => { const t = track.current; if (t) t.scrollBy({ left: dir * Math.max(280, t.clientWidth * 0.85), behavior: "smooth" }); };
  return (
    <div className="rv-wrap" role="region" aria-roledescription="carousel" aria-label="Google reviews from our customers">
      <div className="rv-summary">
        <span className="rv-score">{BUSINESS.reviewRating.toFixed(1)}</span>
        <div><Stars /><p>Rated {BUSINESS.reviewRating.toFixed(1)} out of 5 on Google{BUSINESS.reviewCount ? ` · ${BUSINESS.reviewCount} reviews` : ""}</p></div>
      </div>
      <div className="rv-stage">
        <button type="button" className="rv-btn prev" aria-label="Previous reviews" onClick={() => go(-1)}>‹</button>
        <div className="rv-track" ref={track} tabIndex={0}>
          {REVIEWS.map((r) => (
            <figure className="rv-card" key={r.name}>
              <header>
                <img src={r.avatar} alt={`${r.name}, Google reviewer`} width="48" height="48" loading="lazy" decoding="async" />
                <div><strong>{r.name}</strong><span>{r.localGuide ? "Local Guide · " : ""}{r.when}</span></div>
                <span className="g-badge" aria-hidden="true">G</span>
              </header>
              <Stars n={r.rating} />
              <blockquote>{r.text}</blockquote>
            </figure>
          ))}
        </div>
        <button type="button" className="rv-btn next" aria-label="Next reviews" onClick={() => go(1)}>›</button>
      </div>
      <p className="center"><a className="btn btn-ghost btn-big" href={BUSINESS.reviewUrl} target="_blank" rel="noopener noreferrer">Read All Reviews on Google</a></p>
    </div>
  );
}

/**
 * Customer trust: real reviews slider + a rating box. The visitor picks 1-5 stars, writes a comment, answers a quick maths check and
 * presses the button: the comment is copied and our Google review page opens in a new tab, so the visitor taps the stars and pastes.
 * (Google does not let a website post a review for someone, so the last step is always done by the customer on Google.)
 * Every visitor is sent to Google, whatever the rating: we never filter out low ratings.
 */
export default function Reviews() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [sum, setSum] = useState(newSum);
  const [answer, setAnswer] = useState("");
  const [bad, setBad] = useState(false);
  const [trap, setTrap] = useState(""); // hidden field: real people never fill it, many bots do
  const area = useRef(null);
  const shown = hover || rating;
  const total = useMemo(() => sum[0] + sum[1], [sum]);

  function submit(e) {
    e.preventDefault();
    if (trap) return;
    if (Number(answer.trim()) !== total) { setBad(true); setDone(false); setAnswer(""); setSum(newSum()); return; }
    setBad(false);
    const text = comment.trim() || `I rated Technique Printing ${rating} out of 5 stars.`;
    if (!comment.trim()) setComment(text);
    copyText(text, area.current);
    setDone(true);
    const w = window.open(BUSINESS.reviewUrl, "_blank");
    if (w) w.opener = null; else window.location.href = BUSINESS.reviewUrl;
  }

  return (
    <div>
      <div className="trust-head">
        <p className="pill">Trusted print shop in Dragon Mart 1, Dubai</p>
        <h2>Share Your Experience with Technique Printing Dubai</h2>
        <p className="muted">Real customers, real reviews on Google. Your review helps other businesses in Dubai find a printing shop they can trust.</p>
      </div>

      <ReviewsCarousel />

      <form className="trust-card review-box" onSubmit={submit}>
        <h3>Rate Our Printing Service on Google</h3>
        <div className="star-row" role="radiogroup" aria-label="Your rating from 1 to 5 stars" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={`star ${n <= shown ? "on" : ""}`} onMouseEnter={() => setHover(n)} onClick={() => { setRating(n); setDone(false); }}>★</button>
          ))}
        </div>
        <p className="star-label" aria-live="polite">{shown ? `${shown} / 5 · ${LABELS[shown]}` : "Tap a star to rate us"}</p>
        <label className="sr" htmlFor="review-comment">Your comment</label>
        <textarea id="review-comment" ref={area} rows={4} maxLength={1000} value={comment} onChange={(e) => { setComment(e.target.value); setDone(false); }}
          placeholder="What did you order? How was the quality, the speed and our service?" />
        <div className="captcha">
          <label htmlFor="review-captcha">Quick check: what is {sum[0]} + {sum[1]}?</label>
          <input id="review-captcha" inputMode="numeric" autoComplete="off" pattern="[0-9]*" maxLength={3} value={answer} onChange={(e) => { setAnswer(e.target.value); setBad(false); }} placeholder="Answer" required />
        </div>
        <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        {bad && <p className="hint center bad" role="alert">That answer is not right. Please try the new question.</p>}
        <button className="btn btn-primary btn-big btn-block" disabled={!rating}>Copy my review and open Google</button>
        {done
          ? <p className="hint center ok" role="status">✅ Your comment is copied. On Google, tap your {rating} star{rating > 1 ? "s" : ""} and paste it (long-press, then Paste). Thank you!</p>
          : <p className="hint center">We copy your comment and open our Google review page. Then you tap your stars and paste. Thank you!</p>}
        <p className="center"><a href={BUSINESS.reviewUrl} target="_blank" rel="noopener noreferrer">Go straight to our Google review page</a> · <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer">See us on Google Maps</a></p>
      </form>
    </div>
  );
}
