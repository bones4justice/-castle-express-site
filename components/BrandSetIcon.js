import { BRAND_ICON_SET } from "@/lib/brandIconSet";

const REALISTIC_3D_ICONS = {
  "bbb-rating": "/images/trust-icon-bbb.webp",
  "google-rating": "/images/trust-icon-google.webp",
  "licensed-insured": "/images/trust-icon-usdot.webp",
  "family-owned": "/images/trust-icon-family.webp",
  "local-move": "/images/svc-icon-local.webp",
  "long-distance-moving": "/images/svc-icon-long-distance.webp",
  "climate-controlled-storage": "/images/svc-icon-storage.webp",
  "commercial-moving": "/images/svc-icon-commercial.webp",
  "residential-moving": "/images/svc-icon-residential.webp",
  "full-service-packing": "/images/svc-icon-packing.webp",
  "specialty-moving": "/images/svc-icon-specialty.webp",
  "senior-moving": "/images/svc-icon-senior.webp",
  "truck-storage": "/images/svc-icon-truck-storage.webp",
  "free-storage-month": "/images/svc-icon-free-month.webp",
  "princess-packing": "/images/svc-icon-princess.webp",
  "office": "/images/svc-icon-office.webp",
  "house": "/images/svc-icon-local.webp",
  "apartment": "/images/svc-icon-apartment.webp",
  "townhouse": "/images/svc-icon-townhouse.webp",
  "bedroom-count": "/images/svc-icon-bedroom.webp",
  "team-size": "/images/svc-icon-team.webp",
};

// One official icon per service and trust indicator. Renders photorealistic 3D
// studio icons and enamel/metal trust emblems across the site, with the SVG
// outline set preserved as fallback.
export default function BrandSetIcon({ name, size = 48, dark = false, loading = "lazy", ...p }) {
  const imgSrc = REALISTIC_3D_ICONS[name];
  if (imgSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={imgSrc}
        alt=""
        width={size}
        height={size}
        loading={loading}
        decoding="async"
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          display: "block",
          flexShrink: 0,
          pointerEvents: "none",
        }}
        {...p}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke={dark ? "#FFFFFF" : "#141414"}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ pointerEvents: "none" }}
      {...p}
      dangerouslySetInnerHTML={{ __html: BRAND_ICON_SET[name] || "" }}
    />
  );
}
