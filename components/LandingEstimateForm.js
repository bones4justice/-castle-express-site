"use client";
import { responseWindow } from "@/lib/salesHours";
import ReplyTime from "@/components/ReplyTime";
import { trackEstimateStart, trackAcceptedPixels } from "@/lib/estimateTracking";
import { useState, useEffect, useRef } from "react";
import { COMPANY } from "@/content";
import { Check, ArrowRight, Phone } from "@/components/Icons";
import { getSmartMovingAttribution, getAttribution } from "@/lib/utm";
import { readVariantCookie } from "@/lib/lpAbTest";
import { sendGenerateLead } from "@/lib/leadEvents";
import { announceContactStep } from "@/lib/tagsNow";

// Two-step, ad-only estimate form for /free-estimate. Submission is IDENTICAL
// to the sitewide EstimateForm: it POSTs to /api/lead/ (server spam filter ->
// Formspree + SmartMoving) with the same payload shape, so leads land in the
// exact same pipeline. Step 1 asks about the move (size, date, from, to);
// step 2 asks for contact details. NO conversion events fire on the step 1
// advance; Meta Lead / gtag generate_lead / oaiq fire only after the server
// confirms acceptance, same as before.
//
// idPrefix keeps element ids unique when the page renders two instances
// (hero + final CTA).

const SIZES = [
  "Studio / 1 Bedroom",
  "2 Bedrooms",
  "3 Bedrooms",
  "4+ Bedrooms",
  "Office / Commercial",
];

const GOLD = "#F4C430";
const BORDER = "#606673";

export default function LandingEstimateForm({ idPrefix = "le", version = "", eventLabel = "free_estimate_landing" }) {
  const started = useRef(false);
  const [receiptWindow, setReceiptWindow] = useState(null);
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "", phone: "", email: "", moveDate: "",
    moveFrom: "", moveTo: "", moveSize: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const openedAt = useRef(Date.now());
  const quiet = useRef(false); // true when the server discarded the send as spam
  const inFlight = useRef(false); // one submission at a time (double tap / Enter + tap)

  const update = (field) => (e) => {
    trackEstimateStart(started, eventLabel);
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const continueToStep2 = () => {
    if (!formData.moveSize) {
      setError("Please pick a move size so we can estimate accurately.");
      return;
    }
    if (!formData.moveFrom.trim() || !formData.moveTo.trim()) {
      setError("Please tell us where you are moving from and to (town or ZIP).");
      return;
    }
    setError("");
    setStep(2);
    announceContactStep(); // every tag in place before the form can be sent
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 1) return continueToStep2();
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    try {
      const smPayload = {
        FullName: formData.name,
        PhoneNumber: formData.phone,
        Email: formData.email,
        UserOptIn: true,
      };
      if (formData.moveDate) smPayload.MoveDate = formData.moveDate.replace(/-/g, "");
      if (formData.moveSize) smPayload.MoveSize = formData.moveSize;
      if (formData.moveFrom) smPayload.OriginAddressFull = formData.moveFrom;
      if (formData.moveTo) smPayload.DestinationAddressFull = formData.moveTo;
      Object.assign(smPayload, getSmartMovingAttribution());

      // UTM + gclid/fbclid ride along to Formspree as explicit hidden fields
      // (they already reach SmartMoving via getSmartMovingAttribution above).
      const attribution = getAttribution();

      const oaiEventId = crypto.randomUUID();

      // Landing page split test: set by middleware.js for Google Ads traffic
      // only. Goes to Formspree + GA4 so leads can be counted per variant;
      // NOT added to the SmartMoving payload (unknown fields may be rejected).
      const lpVariant = readVariantCookie(document.cookie) || "not_in_test";

      const leadRes = await fetch("/api/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: "estimate",
          hp: honeypot,
          renderedAt: openedAt.current,
          // landing names the page the lead came from: the printed brochure QR
          // page reuses this form, so tag it apart from the /free-estimate ads page.
          formspree: { ...formData, ...attribution, landing: version === "brochure" ? "brochure" : "free-estimate", version, lp_variant: lpVariant },
          smartmoving: smPayload,
          oaiEventId,
          pageUrl: window.location.href,
        }),
      });
      const res = await leadRes.json().catch(() => ({}));
      // Success only when the server confirms acceptance; on failure keep the
      // entered details on screen so the customer can retry.
      if (!leadRes.ok || res.ok !== true) {
        setError(res.error || "Something went wrong sending your request. Please try again, or call us at (888) 553-4503.");
        setLoading(false);
        inFlight.current = false;
        return;
      }
      // Same conversion signals the sitewide form fires - ONLY on a confirmed
      // accepted submit, never on step changes, clicks, page views, or failed sends.
      // res.s = the server quietly discarded this as spam: show the normal
      // thank-you screen but send no conversions.
      quiet.current = Boolean(res.s);
      if (!quiet.current) {
        trackAcceptedPixels(oaiEventId);
        // Once per accepted submission (lib/leadEvents.js). GTM's Ads conversion
        // trigger fires on this same push.
        sendGenerateLead(oaiEventId, {
          event_category: "form",
          // Default "free_estimate_landing"; the /brochure page passes
          // "brochure_landing" so brochure leads are distinguishable from the
          // /free-estimate ads split test in GA4 and the lead pipeline.
          event_label: eventLabel,
          lp_variant: lpVariant,
        });
      }
      setReceiptWindow(responseWindow());
      setSubmitted(true);
    } catch (err) {
      console.error("Lead submission error:", err);
      setError("We could not send your request (connection problem). Please try again, or call us at (888) 553-4503.");
    }
    setLoading(false);
    inFlight.current = false;
  };

  const successTracked = useRef(false);
  useEffect(() => {
    if (!submitted || successTracked.current || quiet.current) return;
    successTracked.current = true;
    try {
      if (typeof window.gtag !== "function") return;
      const lv = readVariantCookie(document.cookie) || "not_in_test";
      window.gtag("event", "form_submission_success", { form_location: version === "brochure" ? "/brochure" : "/free-estimate", lp_variant: lv, send_to: "G-97Z4EHJM63" });
    } catch {}
  }, [submitted, version]);

  const inputStyle = {
    width: "100%", padding: "11px 12px", borderRadius: 6,
    border: `1px solid ${BORDER}`, background: "#FFFFFF",
    color: "#000000", fontFamily: "var(--font-body)", fontSize: 16,
    boxSizing: "border-box",
  };
  const labelStyle = {
    display: "block", fontFamily: "var(--font-heading)", fontSize: 11,
    fontWeight: 700, color: "#000000", marginBottom: 3,
    textTransform: "uppercase", letterSpacing: "0.03em",
  };
  const optionStyle = { background: "#FFFFFF", color: "#000000" };
  const buttonStyle = (disabled) => ({
    width: "100%", marginTop: 14, minHeight: 52,
    background: GOLD, color: "#000000", border: "none", borderRadius: 8,
    fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 17,
    cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.7 : 1,
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
  });

  if (submitted) {
    return (
      <div style={{
        background: "#FFFFFF", borderRadius: 12, padding: "28px 22px",
        border: `1px solid #ebeced`, textAlign: "center",
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%", background: GOLD,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          marginBottom: 14,
        }}>
          <Check size={32} stroke="#000" />
        </div>
        <h2 style={{
          fontFamily: "var(--font-heading)", fontWeight: 700,
          fontSize: 24, color: "#000000", margin: "0 0 8px",
        }}>
          We received your request.
        </h2>
        <p style={{
          fontFamily: "var(--font-body)", fontSize: 15, lineHeight: 1.5,
          color: "#000000", margin: "0 0 20px",
        }}>
          <ReplyTime atSubmission={receiptWindow} /> Our team will review your move with you by phone.
        </p>
        <a href={COMPANY.phoneLink} style={{
          display: "inline-flex", alignItems: "center", gap: 10,
          background: GOLD, color: "#000000", fontFamily: "var(--font-heading)",
          fontWeight: 700, fontSize: 17, padding: "15px 30px", borderRadius: 8,
          textDecoration: "none", minHeight: 48,
        }}>
          <Phone size={18} /> Call now: (888) 553-4503
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{
      background: "#FFFFFF", borderRadius: 12, padding: "18px 16px",
      border: `1px solid #ebeced`, boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
        <h2 style={{
          fontFamily: "var(--font-heading)", fontWeight: 700,
          fontSize: 19, color: "#000000", margin: "0 0 2px",
        }}>Get Your Free Estimate</h2>
        <span style={{
          fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 11,
          color: "#606673", whiteSpace: "nowrap", textTransform: "uppercase",
          letterSpacing: "0.03em",
        }}>Step {step} of 2</span>
      </div>
      <p style={{
        fontFamily: "var(--font-body)", fontSize: 12.5,
        color: "#606673", margin: "0 0 12px",
      }}><ReplyTime /></p>

      {/* Honeypot: hidden from humans, bots auto-fill it. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }}>
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input id={`${idPrefix}-website`} name="website" type="text" tabIndex={-1} autoComplete="off"
          value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      {step === 1 && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <label htmlFor={`${idPrefix}-size`} style={labelStyle}>Move Size</label>
              <select id={`${idPrefix}-size`} name="moveSize" style={{ ...inputStyle, appearance: "auto" }}
                value={formData.moveSize} onChange={update("moveSize")} aria-label="Move Size">
                <option value="" style={optionStyle}>Select size...</option>
                {SIZES.map((s) => <option key={s} value={s} style={optionStyle}>{s}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label htmlFor={`${idPrefix}-date`} style={labelStyle}>Move Date <span style={{ color: "#606673", textTransform: "none" }}>(optional)</span></label>
              <input id={`${idPrefix}-date`} name="moveDate" type="date" style={inputStyle}
                value={formData.moveDate} onChange={update("moveDate")} aria-label="Move Date" />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-from`} style={labelStyle}>Moving From</label>
              <input id={`${idPrefix}-from`} name="moveFrom" style={inputStyle} placeholder="Town or ZIP"
                value={formData.moveFrom} onChange={update("moveFrom")} aria-label="Moving From" />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-to`} style={labelStyle}>Moving To</label>
              <input id={`${idPrefix}-to`} name="moveTo" style={inputStyle} placeholder="Town or ZIP"
                value={formData.moveTo} onChange={update("moveTo")} aria-label="Moving To" />
            </div>
          </div>

          {error && (
            <p role="alert" style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 6, padding: "10px 12px", margin: "12px 0 0 0" }}>
              {error}
            </p>
          )}
          <button type="button" onClick={continueToStep2} style={buttonStyle(false)}>
            Continue <ArrowRight />
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
            <div>
              <label htmlFor={`${idPrefix}-name`} style={labelStyle}>Name</label>
              <input id={`${idPrefix}-name`} name="name" autoComplete="name" style={inputStyle} placeholder="Full name"
                value={formData.name} onChange={update("name")} required aria-label="Name" />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-phone`} style={labelStyle}>Phone</label>
              <input id={`${idPrefix}-phone`} name="phone" autoComplete="tel" type="tel" style={inputStyle} placeholder="(860) 555-0123"
                value={formData.phone} onChange={update("phone")} required aria-label="Phone" />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-email`} style={labelStyle}>Email</label>
              <input id={`${idPrefix}-email`} name="email" autoComplete="email" type="email" style={inputStyle} placeholder="you@email.com"
                value={formData.email} onChange={update("email")} required aria-label="Email" />
            </div>
          </div>

          {error && (
            <p role="alert" style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#DC2626", background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 6, padding: "10px 12px", margin: "12px 0 0 0" }}>
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} style={buttonStyle(loading)}>
            {loading ? "Submitting..." : <>Get My Free Estimate <ArrowRight /></>}
          </button>
          <button type="button" onClick={() => { setError(""); setStep(1); }} style={{
            background: "none", border: "none", width: "100%", marginTop: 8,
            fontFamily: "var(--font-body)", fontSize: 12.5, color: "#606673",
            cursor: "pointer", textDecoration: "underline",
          }}>
            Back to move details
          </button>
        </>
      )}

      <p style={{
        fontFamily: "var(--font-body)", fontSize: 10.5, color: "#606673",
        marginTop: 8, textAlign: "center",
      }}>No obligation. We will get you taken care of.</p>
    </form>
  );
}
