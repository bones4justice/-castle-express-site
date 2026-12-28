// Scroll to the estimate form and focus its first visible interactive control
// (an input/select on typed steps, or the first option card on tap steps).
// Used by "Get Free Estimate" buttons and the mobile sticky bar. Returns false
// when there is no form on the page so callers can fall back to a normal link.
// The scroll position is worked out by hand (form top minus its CSS
// scroll-margin-top) because scrollIntoView left the top of the form under the
// sticky header on the desktop homepage. `highlight` flashes a gold ring on the
// form, for clicks where the form may already be on screen (the hero photo).
export function scrollToEstimate({ highlight = false } = {}) {
  if (typeof document === "undefined") return false;
  const form = document.getElementById("estimate-form");
  if (!form) {
    const wrap = document.querySelector(".hero-form");
    if (wrap) { wrap.scrollIntoView({ behavior: "smooth", block: "start" }); return true; }
    return false;
  }
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const margin = parseFloat(window.getComputedStyle(form).scrollMarginTop) || 0;
  const top = Math.max(0, form.getBoundingClientRect().top + window.scrollY - margin);
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  const first = Array.from(form.querySelectorAll("input, select, button.isf-opt")).find(
    (el) => el.type !== "hidden" && el.tabIndex !== -1 && el.offsetParent !== null && !el.disabled
  );
  if (first) {
    try { first.focus({ preventScroll: true }); } catch { first.focus(); }
  }
  if (highlight) {
    delete form.dataset.nudge;
    void form.offsetWidth; // restart the animation on a repeat click
    form.dataset.nudge = "1";
    window.setTimeout(() => { delete form.dataset.nudge; }, 1700);
  }
  return true;
}
