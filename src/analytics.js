// Sends two lead events to Google Analytics / Tag Manager (when you switch them on in src/config.js):
//   generate_lead  (method: whatsapp)  - someone taps a WhatsApp button or link
//   click_to_call  - someone taps a phone number
// In GA4 mark generate_lead as a "key event" to count enquiries.
function send(name, params) {
  try {
    if (typeof window.gtag === "function") window.gtag("event", name, params);
    else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: name, ...params });
  } catch { /* never break the page for tracking */ }
}
export function initAnalytics() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) send("generate_lead", { method: "whatsapp", link_text: (a.textContent || "").trim().slice(0, 60), page_path: location.pathname });
    else if (href.startsWith("tel:")) send("click_to_call", { link_text: (a.textContent || "").trim().slice(0, 60), page_path: location.pathname });
  }, { capture: true });
}
