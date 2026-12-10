export function FamilyOwnedBadge({ size = 96 }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/images/badge-family-owned.webp"
      alt="Castle Express Family-Owned Since 2011 in Enfield, CT"
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size, display: "block", flexShrink: 0, objectFit: "contain" }}
    />
  );
}

export function LicensedInsuredBadge({ size = 96 }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/images/badge-licensed-insured.webp"
      alt="Licensed and Insured Mover USDOT 2307446 CT Permit C-1768"
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size, display: "block", flexShrink: 0, objectFit: "contain" }}
    />
  );
}

export function FreeBoxesBadge({ size = 72 }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/images/badge-20-free-boxes.webp"
      alt="20 Free Moving Boxes With Your Move"
      width={size}
      height={size}
      style={{ width: size, height: size, display: "block", flexShrink: 0, objectFit: "contain" }}
    />
  );
}

export function FirstMonthFreeBadge({ size = 116 }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/images/badge-first-month-free.webp"
      alt="First Month Free Climate-Controlled Storage, No Rate Hikes Ever"
      width={size}
      height={size}
      style={{ width: size, height: size, display: "block", flexShrink: 0, objectFit: "contain" }}
    />
  );
}
