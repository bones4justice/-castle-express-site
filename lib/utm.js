const STORAGE_KEY = "castle_attribution";

const TRACKED_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_adgroup",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "msclkid",
];

// Collapse a query value to a plain string. Next 14 passes a repeated query
// param (?utm_campaign=a&utm_campaign=b) as an ARRAY, and calling a string
// method on the raw value crashed /free-estimate/ server-side (Oct 2-8 2026).
// String, array, or missing all collapse to a string; the FIRST value wins.
export function first(value) {
  if (Array.isArray(value)) value = value[0];
  return typeof value === "string" ? value : "";
}

// Recover the real param key from the pasted-URL mangling. A Google Ads
// misconfiguration (full landing URL pasted into the ad groups' "Final URL
// suffix") made served clicks arrive with the whole URL glued onto the first
// param key, e.g.
//   "https://www.castleexpressmoving.com/free-estimate/?utm_source" = "google"
// For any key that itself contains a "?utm_" / "?gclid" / "?gbraid" prefix,
// strip everything up to and including the last "?". Plain keys pass through
// untouched, so this keeps working after the Ads account is cleaned up.
function cleanKey(key) {
  if (typeof key !== "string") return "";
  if (key.includes("?utm_") || key.includes("?gclid") || key.includes("?gbraid")) {
    return key.slice(key.lastIndexOf("?") + 1);
  }
  return key;
}

// Pure, window-free parser shared by the browser-side capture below and the
// server-rendered /free-estimate/ page. Accepts a query string ("?a=b" or
// "a=b") or a Next searchParams object (values may be arrays). Returns only
// TRACKED_PARAMS keys; mangled pasted-URL keys are cleaned first; the first
// value wins when a key repeats; empty values are dropped.
export function parseTrackedParams(input, ignoreCase = false) {
  const out = {};
  const add = (rawKey, rawValue) => {
    const key = cleanKey(ignoreCase ? rawKey.toLowerCase() : rawKey);
    if (!TRACKED_PARAMS.includes(key)) return;
    const value = first(rawValue).trim();
    if (!value) return;
    if (!(key in out)) out[key] = value;
  };
  try {
    if (input && typeof input === "object" && !(input instanceof URLSearchParams)) {
      for (const k of Object.keys(input)) add(k, input[k]);
    } else {
      for (const [k, v] of new URLSearchParams(input || "")) add(k, v);
    }
  } catch {}
  return out;
}

// Four /free-estimate/ versions, chosen server-side so the matched message is
// in the first paint (no client flash). Content lives in FreeEstimateLanding's
// VERSIONS map. Channel beats campaign name: Meta/social visitors are not
// actively searching, so they get the friendlier, shorter version even if the
// campaign name says long distance or commercial. Never throws; whatever
// arrives in the query string, the page must render.
export function pickVersion(searchParams) {
  try {
    const p = parseTrackedParams(searchParams);
    const campaign = first(p.utm_campaign).toLowerCase();
    const source = first(p.utm_source).toLowerCase();
    const medium = first(p.utm_medium).toLowerCase();
    if (source === "facebook" || source === "instagram" || medium === "paid_social") return "social";
    if (/long|distance/.test(campaign)) return "longdistance";
    if (/commercial|office/.test(campaign)) return "commercial";
    return "residential";
  } catch {
    return "residential";
  }
}

// Attribution is kept for 30 days in localStorage, so a visitor who clicks an
// ad today and comes back next week (new tab, new session, direct visit)
// still sends their original campaign and click id with the lead. A copy
// goes in sessionStorage as well: it is the fallback when localStorage is
// blocked, and it is what "this visit came from an ad" checks read.
//
// Last ad click wins: landing again with tracked params replaces what was
// stored. A page view with no tracked params never touches it, which is how
// the tags survive moving from the landing page to the page with the form.
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function readStored(storage) {
  try {
    const raw = storage && storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const at = Date.parse(data._captured_at);
    if (Number.isFinite(at) && Date.now() - at > MAX_AGE_MS) {
      try { storage.removeItem(STORAGE_KEY); } catch {}
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function storageOf(name) {
  try {
    return window[name] || null;
  } catch {
    return null; // some browsers throw on access when storage is blocked
  }
}

// A referral is evidence about this visit, not a permanent campaign tag.
// Keep only the external hostname and the first public path. Never copy a
// referring URL, search query, credentials, or fragment into a lead.
const VISIT_KEY = "castle_visit_source";
let visit;
let memoryCampaign;

function referrerHost() {
  try {
    const url = new URL(document.referrer);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    const host = url.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
    const local = (window.location.hostname || "").toLowerCase().replace(/^www\./, "");
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host) || host.length > 120 ||
        host === local || /(^|\.)castleexpressmoving\.com$/.test(host) ||
        host.endsWith(".vercel.app") || host.endsWith(".local")) return "";
    return host;
  } catch { return ""; }
}

function captureVisit(found) {
  const session = storageOf("sessionStorage");
  const host = referrerHost();
  const now = Date.now();
  if (!visit) {
    let previous;
    try { previous = JSON.parse(session?.getItem(VISIT_KEY)); } catch {}
    if (!host && !Object.keys(found).length && previous && now - previous.at < 30 * 60000) {
      visit = previous;
    } else {
      const path = window.location.pathname || "/";
      visit = {
        landing_page: /^\/[a-z0-9/_-]{0,179}$/i.test(path) ? path : "",
        referrer: host,
      };
    }
  }
  visit.at = now;
  try { session?.setItem(VISIT_KEY, JSON.stringify(visit)); } catch {}
}

export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    // Accept mixed-case campaign links without changing middleware test eligibility.
    const found = parseTrackedParams(window.location.search, true);
    captureVisit(found);
    if (!Object.keys(found).length) return;

    found._captured_at = new Date().toISOString();
    found._landing_path = visit.landing_page;
    memoryCampaign = found;
    const json = JSON.stringify(found);
    for (const name of ["localStorage", "sessionStorage"]) {
      try { storageOf(name)?.setItem(STORAGE_KEY, json); } catch {}
    }
  } catch {}
}

// The ad offer is session-specific. Do not qualify a referral or a prior visit.
function getSessionAttribution() {
  if (typeof window === "undefined") return {};
  return readStored(storageOf("sessionStorage")) || memoryCampaign || {};
}

export function getAttribution() {
  if (typeof window === "undefined") return {};
  if (!visit) captureAttribution();
  const stored = [readStored(storageOf("localStorage")), getSessionAttribution(), memoryCampaign]
    .filter((a) => a && Date.now() - Date.parse(a._captured_at) <= MAX_AGE_MS)
    .sort((a, b) => Date.parse(b._captured_at) - Date.parse(a._captured_at))[0];
  return {
    ...stored,
    landing_page: visit?.landing_page || "",
    referrer: visit?.referrer || "",
  };
}

// Maps stored attribution onto SmartMoving lead fields.
//
// Critical: with Google Ads auto-tagging ON, paid clicks land with a gclid and
// NO utm_* params, so without this every paid lead would arrive with a blank
// UtmSource. When there is no manual utm_source, we synthesize source/medium
// from whichever click id is present. Manual utm tags always win (they carry
// the real campaign and keyword names). Only ever adds fields that are already
// proven to be accepted by the SmartMoving leads/from-provider API.
export function getSmartMovingAttribution() {
  const a = getAttribution();
  const out = {};

  if (a.utm_source)   out.UtmSource   = a.utm_source;
  if (a.utm_medium)   out.UtmMedium   = a.utm_medium;
  if (a.utm_campaign) out.UtmCampaign = a.utm_campaign;
  if (a.utm_content)  out.UtmContent  = a.utm_content;
  if (a.utm_term)     out.UtmKeyword  = a.utm_term;
  if (a.utm_adgroup)  out.UtmAdGroup  = a.utm_adgroup;

  // Always preserve the raw click id for offline-conversion import.
  const clickId = a.gclid || a.gbraid || a.wbraid || a.fbclid || a.msclkid;
  if (clickId) out.UtmCustomTracking = clickId;

  // A Facebook link click can be unpaid. Only an explicit paid tag
  // identifies paid social. Keep referral evidence separate from manual UTMs.
  if (!out.UtmSource) {
    if (a.gclid || a.gbraid || a.wbraid) {
      out.UtmSource = "google";
      out.UtmMedium = out.UtmMedium || "cpc";
    } else if (a.fbclid) {
      out.UtmSource = "facebook";
      out.UtmMedium = out.UtmMedium || "social";
    } else if (a.msclkid) {
      out.UtmSource = "bing";
      out.UtmMedium = out.UtmMedium || "cpc";
    } else if (a.referrer && !out.UtmMedium) {
      // SmartMoving only exports these standard fields. Mark this explicitly
      // as a browser referral, never organic search, paid traffic or a UTM.
      out.UtmSource = a.referrer;
      out.UtmMedium = "web_referrer";
    }
  }
  return out;
}

// True when this visit came from a Google Ads click: a Google click id
// (gclid / gbraid / wbraid) or manual google + cpc tags, either on the current
// URL or in the attribution captured earlier this session (so the visitor
// keeps qualifying after they click around the site). Drives the
// ads-only homepage box offer (components/AdBoxOffer.js). Never throws.
export function isGoogleAdsVisitor() {
  if (typeof window === "undefined") return false;
  try {
    const qualifies = (a) => {
      if (!a) return false;
      if (a.gclid || a.gbraid || a.wbraid) return true;
      const source = first(a.utm_source).toLowerCase();
      const medium = first(a.utm_medium).toLowerCase();
      return source === "google" && ["cpc", "ppc", "paid", "paidsearch", "paid_search"].includes(medium);
    };
    // Session copy on purpose: the box offer is for someone on an ad visit
    // right now, not for anyone who clicked an ad in the last 30 days.
    return qualifies(parseTrackedParams(window.location.search)) || qualifies(getSessionAttribution());
  } catch {
    return false;
  }
}
