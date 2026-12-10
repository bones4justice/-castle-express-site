const CASTLE_POINTS = [
  "Climate-controlled indoor vaults",
  "We never raise your rate, ever",
  "Our crew pads, wraps, and loads for you",
  "24/7 monitored facility in Enfield, CT",
  "First month free with any move",
];

const SELF_STORAGE_POINTS = [
  "Drive-up humidity and temperature swings",
  "Frequent 15 to 30% annual price hikes",
  "Rent a truck and haul everything twice",
  "Public access corridors and padlocks",
  "Admin fees, locks, and deposits upfront",
];

export default function StorageComparison() {
  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      <h2
        style={{
          fontFamily: "var(--font-heading), 'Merriweather', serif",
          fontWeight: 800,
          fontSize: "clamp(24px, 3.6vw, 36px)",
          lineHeight: 1.2,
          textAlign: "center",
          color: "#FFFFFF",
          marginBottom: "32px",
        }}
      >
        <span style={{ color: "#F2B705" }}>Vaulted</span> Climate-Controlled Storage vs. Self-Storage
      </h2>

      <div className="ce-compare-grid">
        {/* Castle Express Column */}
        <div
          style={{
            background: "#131320",
            border: "1px solid rgba(242, 183, 5, 0.45)",
            borderTop: "4px solid #F2B705",
            borderRadius: "12px",
            padding: "28px 28px 24px",
          }}
        >
          <h3
            style={{
              fontFamily: "var(--font-heading), 'Merriweather', serif",
              fontWeight: 800,
              fontSize: "20px",
              lineHeight: 1.3,
              color: "#FFFFFF",
              marginBottom: "20px",
              paddingBottom: "16px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            Castle Express Vaulted Storage
          </h3>

          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column" }}>
            {CASTLE_POINTS.map((point, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "12px 0",
                  borderBottom: i < CASTLE_POINTS.length - 1 ? "1px solid rgba(255,255,255,0.08)" : "none",
                  fontFamily: "var(--font-body), 'Merriweather', serif",
                  fontSize: "15px",
                  lineHeight: 1.55,
                  color: "#F3F4F6",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    background: "rgba(242, 183, 5, 0.16)",
                    color: "#F2B705",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Typical Self-Storage Column */}
        <div
          style={{
            background: "#0E0E13",
            border: "1px solid #262630",
            borderTop: "4px solid #3A3A48",
            borderRadius: "12px",
            padding: "28px 28px 24px",
          }}
        >
          <h3
            style={{
              fontFamily: "var(--font-heading), 'Merriweather', serif",
              fontWeight: 700,
              fontSize: "20px",
              lineHeight: 1.3,
              color: "#B4B7C2",
              marginBottom: "20px",
              paddingBottom: "16px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            Typical Self-Storage Unit
          </h3>

          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column" }}>
            {SELF_STORAGE_POINTS.map((point, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "12px 0",
                  borderBottom: i < SELF_STORAGE_POINTS.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
                  fontFamily: "var(--font-body), 'Merriweather', serif",
                  fontSize: "15px",
                  lineHeight: 1.55,
                  color: "#9CA3AF",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    background: "rgba(239, 68, 68, 0.14)",
                    color: "#F87171",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
