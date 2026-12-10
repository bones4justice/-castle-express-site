const PINK = "#FF4D9D";

const ROOMS = [
  {
    title: "Kitchen & China",
    items: [
      "Dish packs",
      "Individually wrapped glassware",
      "Pantry sorting",
      "Labeled by cabinet",
    ],
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#1A1A2E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="14" r="7" fill="rgba(255,77,157,0.10)" />
        <circle cx="11" cy="14" r="3.5" />
        <path d="M22 7v8a4 4 0 0 1-4 4h0a4 4 0 0 1-4-4V7h8z" fill="#fff" />
        <line x1="22" y1="19" x2="22" y2="26" />
        <line x1="19" y1="26" x2="25" y2="26" />
      </svg>
    ),
  },
  {
    title: "Living Room & Art",
    items: [
      "Mirror cartons",
      "Picture frames",
      "Lamps and electronics",
      "Family heirlooms",
    ],
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#1A1A2E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="6" width="16" height="14" rx="1.5" fill="rgba(255,77,157,0.10)" />
        <path d="M7 17l3.5-4 3 2.5 2-2 2.5 3.5" />
        <path d="M24 12h4l-1.5 6h-1z" />
        <line x1="26" y1="18" x2="26" y2="25" />
        <line x1="23" y1="25" x2="29" y2="25" />
      </svg>
    ),
  },
  {
    title: "Bedrooms & Closets",
    items: [
      "Wardrobe boxes for hanging clothes",
      "Linens and jewelry",
      "Kids' rooms",
      "Careful drawer sorting",
    ],
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#1A1A2E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="6" y="5" width="20" height="22" rx="2" fill="rgba(255,77,157,0.10)" />
        <line x1="16" y1="5" x2="16" y2="27" />
        <line x1="13" y1="15" x2="13" y2="17" />
        <line x1="19" y1="15" x2="19" y2="17" />
        <path d="M9 10h4M19 10h4" />
      </svg>
    ),
  },
  {
    title: "Room-by-Room Labeling",
    items: [
      "Every box labeled by room",
      "Fragile and priority markings",
      "All materials included",
      "Move-day ready for movers",
    ],
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#1A1A2E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 11l11-5 11 5v11l-11 5-11-5V11z" fill="rgba(255,77,157,0.10)" />
        <path d="M5 11l11 5 11-5" />
        <line x1="16" y1="16" x2="16" y2="27" />
        <path d="M10.5 8.5l11 5" />
      </svg>
    ),
  },
];

export default function PrincessPackingGuide() {
  return (
    <section
      aria-label="What we pack for you"
      style={{
        background: "#FAFAF8",
        padding: "72px 24px",
        borderTop: "1px solid #ECE8DF",
        borderBottom: "1px solid #ECE8DF",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", justifyContent: "center", marginBottom: 10 }} aria-hidden="true">
            <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
              <path d="M3 18L7 6l7 6 4-8 4 8 7-6 4 12H3z" fill="#F4C430" stroke="#1A1A2E" strokeWidth="1.5" strokeLinejoin="round" />
              <rect x="4" y="19" width="28" height="3" rx="1.5" fill={PINK} />
            </svg>
          </div>
          <h2
            style={{
              fontFamily: "var(--font-heading)",
              fontWeight: 800,
              fontSize: "clamp(26px, 3.4vw, 38px)",
              lineHeight: 1.15,
              color: "#1A1A2E",
              marginBottom: 10,
            }}
          >
            What We Pack For You
          </h2>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 15.5,
              lineHeight: 1.65,
              color: "#5F6472",
              maxWidth: 520,
              margin: "0 auto",
            }}
          >
            All boxes, paper, tape, and white-glove care included across every room.
          </p>
        </div>

        <div className="pp-room-grid">
          {ROOMS.map((room) => (
            <div
              key={room.title}
              style={{
                background: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderTop: `3px solid ${PINK}`,
                borderRadius: 10,
                padding: "26px 22px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  background: "rgba(255, 77, 157, 0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                {room.icon}
              </div>

              <h3
                style={{
                  fontFamily: "var(--font-heading)",
                  fontWeight: 800,
                  fontSize: 17,
                  lineHeight: 1.3,
                  color: "#1A1A2E",
                  marginBottom: 14,
                }}
              >
                {room.title}
              </h3>

              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: 9,
                }}
              >
                {room.items.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 10,
                      fontFamily: "var(--font-body)",
                      fontSize: 14.5,
                      lineHeight: 1.5,
                      color: "#374151",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: PINK,
                        flexShrink: 0,
                        marginTop: 7,
                      }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
