import { BRAND_ICON_SET } from "@/lib/brandIconSet";

const TRUST_3D_ICONS = {
  "bbb-rating": "/images/trust-icon-bbb.webp",
  "google-rating": "/images/trust-icon-google.webp",
  "licensed-insured": "/images/trust-icon-usdot.webp",
  "family-owned": "/images/trust-icon-family.webp",
};

// One official icon per service (lib/brandIconSet.js). Decorative by default:
// the label beside it names the thing. Trust icons render photorealistic 3D
// enamel/metal emblems (BBB, Google, USDOT, Family-Owned); other icons render
// the official SVG outline set.
export default function BrandSetIcon({ name, size = 48, dark = false, ...p }) {
  const imgSrc = TRUST_3D_ICONS[name];
  if (imgSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={imgSrc}
        alt=""
        width={size}
        height={size}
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
      // Never a tap target: inside a button the drawing can be re-created by a
      // re-render between press and release, and the browser then drops the
      // click (seen on the estimate form's first tap). The parent gets the tap.
      style={{ pointerEvents: "none" }}
      {...p}
      dangerouslySetInnerHTML={{ __html: BRAND_ICON_SET[name] || "" }}
    />
  );
}
