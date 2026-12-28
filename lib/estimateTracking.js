import { GA4_ID } from "./leadEvents";
import { readVariantCookie } from "./lpAbTest";
import { geVariantForLead } from "./geAbTest";

// Runs fn just after the browser has drawn the result of the visitor's tap.
// When GA4 is already loaded it builds and sends an event inside gtag()
// itself, and that work used to sit inside the tap (a noticeably slower first
// tap on a phone). The event is the same; it leaves a frame later.
export function afterPaint(fn) {
  if (typeof window === "undefined") return;
  const run = () => { try { fn(); } catch {} };
  const later = () => window.setTimeout(run, 0);
  if (typeof window.requestAnimationFrame === "function" && !(typeof document !== "undefined" && document.hidden)) window.requestAnimationFrame(later);
  else later();
}

// A GA4 event from a tap handler: step changes, first selection. Not for
// generate_lead (lib/leadEvents.js sends that one itself, at once).
export function trackSoon(name, params) {
  afterPaint(() => { window.gtag?.("event", name, { ...params, send_to: GA4_ID }); });
}

// Track the customer's first actual selection/edit, never the form render.
// No field values, contact details or URL query strings go to analytics.
export function trackEstimateStart(started, label, design) {
  if (started.current) return;
  started.current = true;
  try {
    // Read now, send after the tap has painted.
    const cookies = document.cookie;
    trackSoon("estimate_start", {
      event_label: label,
      form_location: window.location.pathname,
      lp_variant: readVariantCookie(cookies) || "not_in_test",
      ge_variant: geVariantForLead(cookies),
      ...(design ? { home_design: design } : {}),
    });
  } catch {}
}

// An unavailable vendor must never turn an accepted request into a retry.
export function trackAcceptedPixels(id) {
  try { window.fbq?.("track", "Lead"); } catch {}
  try { window.oaiq?.("measure", "lead_created", { type: "customer_action" }, { event_id: id }); } catch {}
  try { window.clarity?.("set", "form_completed", "true"); } catch {}
}
