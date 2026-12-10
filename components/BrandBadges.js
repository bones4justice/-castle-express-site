export function FamilyOwnedBadge({ size = 96 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Castle Express Family-Owned Since 2011 in Enfield, CT"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="fo-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE38A" />
          <stop offset="48%" stopColor="#F4C430" />
          <stop offset="100%" stopColor="#D49B1A" />
        </linearGradient>
        <path id="fo-top-arc" d="M 28,80 A 52,52 0 1,1 132,80" />
        <path id="fo-bot-arc" d="M 24,84 A 56,56 0 0,0 136,84" />
      </defs>
      <circle cx="80" cy="80" r="76" fill="#1A1A2E" stroke="url(#fo-gold)" strokeWidth="4" />
      <circle cx="80" cy="80" r="68" fill="none" stroke="url(#fo-gold)" strokeWidth="1.4" strokeOpacity="0.7" />
      <circle cx="80" cy="80" r="44" fill="none" stroke="url(#fo-gold)" strokeWidth="1" strokeOpacity="0.38" />

      {/* Crown */}
      <path
        d="M65 62 L69 49 L75 55 L80 46 L85 55 L91 49 L95 62 Z"
        fill="url(#fo-gold)"
      />
      <rect x="65" y="64" width="30" height="3.5" rx="1.5" fill="url(#fo-gold)" />

      {/* Top curved text */}
      <text
        fill="#FFFFFF"
        fontSize="11.5"
        fontWeight="800"
        letterSpacing="1.6"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        <textPath href="#fo-top-arc" startOffset="50%" textAnchor="middle">
          CASTLE EXPRESS
        </textPath>
      </text>

      {/* Center text */}
      <text
        x="80"
        y="84"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12.5"
        fontWeight="800"
        letterSpacing="0.5"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        FAMILY-OWNED
      </text>
      <text
        x="80"
        y="101"
        textAnchor="middle"
        fill="#FCE38A"
        fontSize="12"
        fontWeight="800"
        letterSpacing="0.8"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        SINCE 2011
      </text>

      {/* Side diamonds */}
      <polygon points="21,80 24,77 27,80 24,83" fill="#F4C430" />
      <polygon points="133,80 136,77 139,80 136,83" fill="#F4C430" />

      {/* Bottom curved text */}
      <text
        fill="#FFFFFF"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1.8"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        <textPath href="#fo-bot-arc" startOffset="50%" textAnchor="middle">
          ENFIELD, CT
        </textPath>
      </text>
    </svg>
  );
}

export function LicensedInsuredBadge({ size = 96 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Licensed and Insured Mover USDOT 2307446 CT Permit C-1768"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="li-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE38A" />
          <stop offset="48%" stopColor="#F4C430" />
          <stop offset="100%" stopColor="#D49B1A" />
        </linearGradient>
      </defs>
      <path
        d="M80 8 L138 26 V78 C138 117 112 141 80 153 C48 141 22 117 22 78 V26 Z"
        fill="#1A1A2E"
        stroke="url(#li-gold)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M80 16 L130 31 V77 C130 111 108 132 80 144 C52 132 30 111 30 77 V31 Z"
        fill="none"
        stroke="url(#li-gold)"
        strokeWidth="1.4"
        strokeOpacity="0.7"
        strokeLinejoin="round"
      />

      {/* Verified badge icon */}
      <circle cx="80" cy="44" r="14" fill="url(#li-gold)" />
      <path
        d="M73.5 44 L78 48.5 L87 39.5"
        fill="none"
        stroke="#1A1A2E"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <text
        x="80"
        y="76"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="14.5"
        fontWeight="800"
        letterSpacing="0.5"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        LICENSED
      </text>
      <text
        x="80"
        y="93"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="14.5"
        fontWeight="800"
        letterSpacing="0.5"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        &amp; INSURED
      </text>

      <line x1="46" y1="101" x2="114" y2="101" stroke="url(#li-gold)" strokeWidth="1.2" strokeOpacity="0.6" />

      <text
        x="80"
        y="114"
        textAnchor="middle"
        fill="#FCE38A"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="0.4"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        USDOT 2307446
      </text>
      <text
        x="80"
        y="126"
        textAnchor="middle"
        fill="#FCE38A"
        fontSize="8.8"
        fontWeight="700"
        letterSpacing="0.3"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        CT PERMIT C-1768
      </text>
    </svg>
  );
}

export function FreeBoxesBadge({ size = 68 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="20 Free Moving Boxes With Your Move"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="fb-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE38A" />
          <stop offset="48%" stopColor="#F4C430" />
          <stop offset="100%" stopColor="#D49B1A" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="74" fill="#1A1A2E" stroke="url(#fb-gold)" strokeWidth="4.5" />
      <circle cx="80" cy="80" r="65" fill="none" stroke="url(#fb-gold)" strokeWidth="1.4" strokeDasharray="4 3" strokeOpacity="0.7" />

      {/* Moving box icon */}
      <g transform="translate(64, 24)" fill="none" stroke="#FCE38A" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="16,2 30,9 30,24 16,31 2,24 2,9" fill="rgba(244,196,48,0.18)" />
        <polyline points="2,9 16,16 30,9" />
        <line x1="16" y1="16" x2="16" y2="31" />
      </g>

      <text
        x="80"
        y="83"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="24"
        fontWeight="900"
        letterSpacing="0.4"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        20 FREE
      </text>

      {/* Satin gold ribbon */}
      <rect x="14" y="92" width="132" height="25" rx="4" fill="url(#fb-gold)" />
      <text
        x="80"
        y="109"
        textAnchor="middle"
        fill="#1A1A2E"
        fontSize="13.5"
        fontWeight="900"
        letterSpacing="0.5"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        MOVING BOXES
      </text>

      <text
        x="80"
        y="134"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="0.8"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        WITH YOUR MOVE
      </text>
    </svg>
  );
}

export function FirstMonthFreeBadge({ size = 112 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="First Month Free Climate-Controlled Storage, No Rate Hikes Ever"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="fm-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE38A" />
          <stop offset="48%" stopColor="#F4C430" />
          <stop offset="100%" stopColor="#D49B1A" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="80" r="76" fill="#1A1A2E" stroke="url(#fm-gold)" strokeWidth="4" />
      <circle cx="80" cy="80" r="67" fill="none" stroke="url(#fm-gold)" strokeWidth="1.5" strokeDasharray="8 5" />
      <circle cx="80" cy="80" r="59" fill="none" stroke="url(#fm-gold)" strokeWidth="1.2" strokeOpacity="0.6" />

      {/* Vault padlock icon */}
      <path
        d="M72 44 V38 A8 8 0 0 1 88 38 V44"
        fill="none"
        stroke="url(#fm-gold)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="68" y="43" width="24" height="17" rx="3.5" fill="url(#fm-gold)" />
      <circle cx="80" cy="51.5" r="2.3" fill="#1A1A2E" />

      <text
        x="80"
        y="78"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13"
        fontWeight="800"
        letterSpacing="0.8"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        FIRST MONTH
      </text>
      <text
        x="80"
        y="101"
        textAnchor="middle"
        fill="url(#fm-gold)"
        fontSize="24"
        fontWeight="900"
        letterSpacing="1"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        FREE
      </text>
      <text
        x="80"
        y="116"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.8"
        fontWeight="700"
        letterSpacing="0.6"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        CLIMATE-CONTROLLED
      </text>
      <text
        x="80"
        y="129"
        textAnchor="middle"
        fill="rgba(255,255,255,0.78)"
        fontSize="8.2"
        fontWeight="700"
        letterSpacing="0.5"
        fontFamily="var(--font-dm-sans), Arial, sans-serif"
      >
        NO RATE HIKES EVER
      </text>
    </svg>
  );
}
