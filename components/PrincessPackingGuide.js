const PINK = "#FF4D9D";

const ROOMS = [
  {
    title: "Kitchen & China",
    img: "/images/pp-icon-kitchen.webp",
    imgAlt: "Porcelain plates, wrapped wine glass, and dish-pack box",
    items: [
      "Dish packs",
      "Individually wrapped glassware",
      "Pantry sorting",
      "Labeled by cabinet",
    ],
  },
  {
    title: "Living Room & Art",
    img: "/images/pp-icon-living.webp",
    imgAlt: "Framed artwork, beveled mirror in mirror carton, and ceramic table lamp",
    items: [
      "Mirror cartons",
      "Picture frames",
      "Lamps and electronics",
      "Family heirlooms",
    ],
  },
  {
    title: "Bedrooms & Closets",
    img: "/images/pp-icon-bedrooms.webp",
    imgAlt: "Open wardrobe moving box with hanging clothes and folded linens",
    items: [
      "Wardrobe boxes for hanging clothes",
      "Linens and jewelry",
      "Kids' rooms",
      "Careful drawer sorting",
    ],
  },
  {
    title: "Room-by-Room Labeling",
    img: "/images/pp-icon-labeling.webp",
    imgAlt: "Sealed moving box with room label tag",
    items: [
      "Every box labeled by room",
      "Fragile and priority markings",
      "All materials included",
      "Move-day ready for movers",
    ],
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
                padding: "24px 22px 26px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 124,
                  marginBottom: 14,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={room.img}
                  alt={room.imgAlt}
                  width={120}
                  height={120}
                  loading="lazy"
                  style={{ width: 120, height: 120, objectFit: "contain", display: "block" }}
                />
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
