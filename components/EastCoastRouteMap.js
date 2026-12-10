const CORRIDOR_POINTS = [
  "Dedicated truck reserved only for your home",
  "Same Castle Express crew from load to delivery",
  "Never brokered out or warehoused in transit",
];

export default function EastCoastRouteMap() {
  return (
    <div
      style={{
        maxWidth: 1040,
        margin: "0 auto 40px",
        background: "#1A1A2E",
        borderRadius: 16,
        padding: "clamp(28px, 4vw, 48px)",
        boxShadow: "0 14px 36px rgba(26, 26, 46, 0.16)",
        color: "#FFFFFF",
      }}
    >
      <div className="ld-corridor-grid">
        {/* Left Copy */}
        <div>
          <div style={{ width: 48, height: 4, borderRadius: 2, background: "#F2B705", marginBottom: 18 }} />
          <h3
            style={{
              fontFamily: "var(--font-heading)",
              fontWeight: 900,
              fontSize: "clamp(24px, 3vw, 34px)",
              lineHeight: 1.15,
              color: "#FFFFFF",
              marginBottom: 14,
            }}
          >
            From CT &amp; Western MA Across the East Coast
          </h3>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 15,
              lineHeight: 1.65,
              color: "rgba(255,255,255,0.78)",
              marginBottom: 24,
              maxWidth: "46ch",
            }}
          >
            Direct interstate moves dispatched from our Enfield, CT home base straight to your new address across New England, the Mid-Atlantic, the Carolinas, and Florida.
          </p>

          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 28px", display: "flex", flexDirection: "column", gap: 12 }}>
            {CORRIDOR_POINTS.map((pt) => (
              <li
                key={pt}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  fontFamily: "var(--font-body)",
                  fontSize: 14.5,
                  lineHeight: 1.5,
                  color: "#F3F4F6",
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#F2B705"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ flexShrink: 0, marginTop: 2 }}
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "rgba(255,255,255,0.62)",
              paddingTop: 16,
              borderTop: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Castle Express Moving &amp; Storage &middot; USDOT 2307446 &middot;{" "}
            <span style={{ whiteSpace: "nowrap" }}>1-888-553-4503</span>
          </p>
        </div>

        {/* Right Geographically Accurate East Coast SVG Map */}
        <div style={{ width: "100%" }}>
          <svg
            viewBox="0 0 500 440"
            role="img"
            aria-label="East Coast long-distance moving corridors from Enfield, CT to Boston and New England, NYC and New Jersey, Washington DC and Virginia, the Carolinas, and Florida"
            style={{ width: "100%", height: "auto", display: "block" }}
          >
            {/* Clean East Coast States Silhouette */}
            <g transform="translate(-30, 0)">
            <g fill="#2A2D46" stroke="#3F4466" strokeWidth="1.2" strokeLinejoin="round">
              {/* Maine */}
              <path d="M312 24 L334 32 L348 54 L336 72 L322 86 L310 92 L306 72 L304 42 Z" />
              {/* VT & NH */}
              <path d="M282 58 L304 54 L310 92 L292 98 L280 96 Z" />
              {/* Massachusetts & RI */}
              <path d="M276 96 L312 92 L324 104 L314 112 L276 112 Z" />
              {/* Connecticut */}
              <path d="M274 112 L304 112 L304 128 L274 130 Z" />
              {/* New York */}
              <path d="M214 78 L274 62 L280 96 L274 130 L288 134 L276 142 L254 136 L220 132 L206 106 Z" />
              {/* Pennsylvania */}
              <path d="M196 132 L256 136 L262 168 L194 172 Z" />
              {/* New Jersey */}
              <path d="M256 136 L272 140 L274 166 L260 176 L254 164 Z" />
              {/* Maryland & Delaware */}
              <path d="M214 170 L260 168 L266 190 L248 196 L236 184 L214 182 Z" />
              {/* West Virginia */}
              <path d="M180 170 L214 170 L214 192 L194 214 L172 204 Z" />
              {/* Virginia */}
              <path d="M188 214 L214 182 L248 190 L256 218 L178 224 Z" />
              {/* North Carolina */}
              <path d="M168 224 L256 218 L264 242 L238 264 L162 254 Z" />
              {/* South Carolina */}
              <path d="M174 254 L238 264 L222 292 L196 296 L174 274 Z" />
              {/* Georgia */}
              <path d="M148 274 L196 274 L212 308 L206 334 L156 334 L144 298 Z" />
              {/* Florida */}
              <path d="M156 334 L206 334 L232 384 L236 414 L224 422 L212 410 L204 384 L188 356 L152 346 Z" />
            </g>

            {/* Route Arcs in exact Castle Gold #F2B705 */}
            <g fill="none" stroke="#F2B705" strokeWidth="2.4" strokeLinecap="round">
              {/* Enfield CT (288, 114) -> Boston / Northern New England (314, 96) */}
              <path d="M288 114 Q304 102 316 96" />
              {/* Enfield CT -> NYC & New Jersey (264, 148) */}
              <path d="M288 114 Q274 128 264 148" />
              {/* Enfield CT -> Washington DC & Virginia (240, 194) */}
              <path d="M288 114 Q256 144 240 194" />
              {/* Enfield CT -> Carolinas (216, 266) */}
              <path d="M288 114 Q226 176 216 266" />
              {/* Enfield CT -> Florida (218, 376) */}
              <path d="M288 114 Q198 226 218 376" />
            </g>

            {/* Destination Nodes */}
            {[
              { x: 316, y: 96, label: "Boston & New England", lx: 328, ly: 86 },
              { x: 264, y: 148, label: "NYC & New Jersey", lx: 282, ly: 158 },
              { x: 240, y: 194, label: "Washington DC & Virginia", lx: 258, ly: 199 },
              { x: 216, y: 266, label: "Carolinas", lx: 234, ly: 271 },
              { x: 218, y: 376, label: "Florida", lx: 236, ly: 381 },
            ].map((node) => (
              <g key={node.label}>
                <circle cx={node.x} cy={node.y} r="7.5" fill="#F2B705" fillOpacity="0.22" />
                <circle cx={node.x} cy={node.y} r="4.2" fill="#F2B705" stroke="#1A1A2E" strokeWidth="1.2" />
                <text
                  x={node.lx}
                  y={node.ly}
                  fill="#F3F4F6"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="var(--font-dm-sans), Arial, sans-serif"
                >
                  {node.label}
                </text>
              </g>
            ))}

            {/* Home Base Star: Enfield, CT */}
            <g transform="translate(288, 114)">
              <circle r="11" fill="#F2B705" fillOpacity="0.26" />
              <polygon
                points="0,-8 2.3,-2.5 8,-2.5 3.4,1 5.2,6.8 0,3.4 -5.2,6.8 -3.4,1 -8,-2.5 -2.3,-2.5"
                fill="#F2B705"
                stroke="#1A1A2E"
                strokeWidth="0.9"
              />
            </g>
            <rect x="304" y="106" width="166" height="25" rx="5" fill="#F2B705" />
            <text
              x="387"
              y="123"
              textAnchor="middle"
              fill="#1A1A2E"
              fontSize="12"
              fontWeight="800"
              fontFamily="var(--font-dm-sans), Arial, sans-serif"
            >
              Enfield, CT (Home Base)
            </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
