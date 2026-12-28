// Tells the tag loader (lib/trackerLoaderScript.js) that the visitor has
// reached a form's contact step. The loader holds the heavy tags back while
// someone is tapping through a form; from this point they must be in place,
// so the lead conversion, Meta Lead and the rest fire the moment the form is
// sent. Safe to call more than once, and on hosts where no tags load.
export function announceContactStep() {
  if (typeof window === "undefined") return;
  try { window.dispatchEvent(new Event("ce:contact-step")); } catch {}
}
