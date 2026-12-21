import { GA4_ID } from "./leadEvents";
import { readVariantCookie } from "./lpAbTest";
import { geVariantForLead } from "./geAbTest";

// Track the customer's first actual selection/edit, never the form render.
// No field values, contact details or URL query strings go to analytics.
export function trackEstimateStart(started, label, design) {
  if (started.current) return;
  started.current = true;
  try {
    const cookies = document.cookie;
    window.gtag?.("event", "estimate_start", {
      send_to: GA4_ID,
      event_label: label,
      form_location: window.location.pathname,
      lp_variant: readVariantCookie(cookies) || "not_in_test",
      ge_variant: geVariantForLead(cookies),
      ...(design ? { home_design: design, hero_variant: document.documentElement.dataset.hero || "not_set" } : {}),
    });
  } catch {}
}

// An unavailable vendor must never turn an accepted request into a retry.
export function trackAcceptedPixels(id) {
  try { window.fbq?.("track", "Lead"); } catch {}
  try { window.oaiq?.("measure", "lead_created", { type: "customer_action" }, { event_id: id }); } catch {}
  try { window.clarity?.("set", "form_completed", "true"); } catch {}
}
