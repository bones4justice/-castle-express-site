import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StorageStickyBar from "@/components/StorageStickyBar";
import AttributionCapture from "@/components/AttributionCapture";
import LpAbTracker from "@/components/LpAbTracker";
import ChromeGate from "@/components/ChromeGate";
import HydrationSignal from "@/components/HydrationSignal";
import { COMPANY } from "@/content";
import { movingCompanyJsonLd } from "@/lib/structuredData";
import { HERO_PRELOAD } from "@/lib/heroPreload";
import { TRACKER_LOADER_SCRIPT } from "@/lib/trackerLoaderScript";
import { HYDRATION_GUARD_SCRIPT } from "@/lib/hydrationGuardScript";
import "./globals.css";

const IS_PREVIEW = process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";

// Merriweather, served from app/fonts/ in two pieces instead of Google's one
// 100 KB file per style (see scripts/fonts/subset-merriweather.py):
//   core  every character the site prints, ASCII and the usual punctuation
//   rest  the accented letters and the rest of Google's file, fetched by the
//         browser only on a page that prints one of them
// Same letter shapes and spacing as before. The three weights are declared
// one by one, exactly as next/font/google did, so 300 / 400 / 700 are the
// only weights drawn. The two unicode-range strings must match
// app/fonts/merriweather-ranges.json (scripts/check-font-ranges.js checks).
// The Times New Roman stand-in shown while the font loads is declared in
// globals.css ("Castle Type Fallback"), after both pieces in the font stack.
const merriweather = localFont({
  src: [
    { path: "./fonts/merriweather-core-roman.woff2", weight: "300", style: "normal" },
    { path: "./fonts/merriweather-core-roman.woff2", weight: "400", style: "normal" },
    { path: "./fonts/merriweather-core-roman.woff2", weight: "700", style: "normal" },
    { path: "./fonts/merriweather-core-italic.woff2", weight: "300", style: "italic" },
    { path: "./fonts/merriweather-core-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/merriweather-core-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-castle",
  display: "swap",
  // Let the browser request only the styles in use. Keep the photo first.
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "100%" },
    { prop: "unicode-range", value: "U+0020-007E, U+00A0, U+00A2-00A3, U+00A7, U+00A9, U+00AE, U+00B0-00B2, U+00B7, U+00BC-00BE, U+00D7, U+2013-2014, U+2018-2019, U+201C-201D, U+2022, U+2026, U+2032-2033, U+20AC, U+2122, U+2193, U+2212" },
  ],
});

const merriweatherRest = localFont({
  src: [
    { path: "./fonts/merriweather-rest-roman.woff2", weight: "300", style: "normal" },
    { path: "./fonts/merriweather-rest-roman.woff2", weight: "400", style: "normal" },
    { path: "./fonts/merriweather-rest-roman.woff2", weight: "700", style: "normal" },
    { path: "./fonts/merriweather-rest-italic.woff2", weight: "300", style: "italic" },
    { path: "./fonts/merriweather-rest-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/merriweather-rest-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-castle-rest",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "100%" },
    { prop: "unicode-range", value: "U+00A1, U+00A4-00A6, U+00A8, U+00AA-00AC, U+00AF, U+00B3-00B6, U+00B8-00BB, U+00BF-00D6, U+00D8-00FF, U+0102, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+2002, U+2009, U+200B, U+201A, U+201E, U+2039-203A, U+2044, U+2191, U+2215" },
  ],
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const SITE_URL = "https://www.castleexpressmoving.com";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CT & Western MA Movers | 4.9★ Rated | Castle Express",
  },
  description: `Family-owned movers in Enfield, CT serving Hartford County & Western MA since 2011. ${COMPANY.reviewCount} Google reviews. Free estimates. Call (888) 553-4503.`,
  // WARNING: this canonical is inherited by ANY page that doesn't set its own
  // `alternates`: a page added without one silently canonicalizes to the
  // homepage (deindexing itself). Every new page must set its own canonical.
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Castle Express Moving & Storage",
    title: "Castle Express Moving & Storage | CT & MA Movers Since 2011",
    description: `Family-owned moving company serving Hartford County, CT and Western MA. Transparent pricing, professional crews, ${COMPANY.reviewCount} Google reviews.`,
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: "Castle Express moving truck at a Connecticut home" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Castle Express Moving & Storage | CT & MA Movers Since 2011",
    description: `Family-owned moving company serving Hartford County, CT and Western MA. Transparent pricing, professional crews, ${COMPANY.reviewCount} Google reviews.`,
    images: ["/images/og-default.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${merriweather.variable} ${merriweatherRest.variable} ${cormorant.variable} ${dmSans.variable}`}>
      <head>
        {/* Keeps outside text edits (Google call tracking) from making React
            rebuild the page. Must stay first. See lib/hydrationGuardScript.js. */}
        <script dangerouslySetInnerHTML={{ __html: HYDRATION_GUARD_SCRIPT }} />
        {/* Preload the responsive photo on the homepage only. */}
        <script dangerouslySetInnerHTML={{ __html: HERO_PRELOAD }} />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        {/* Tag Manager, GA4, Meta, OpenAI and Clarity: production host only,
            and held back until they are needed. See lib/trackerLoaderScript.js. */}
        <script dangerouslySetInnerHTML={{ __html: TRACKER_LOADER_SCRIPT }} />
        <Script id="phone-click-tracking" strategy="afterInteractive">{`
          // The gtag() shim and every tag loader live in
          // lib/trackerLoaderScript.js (inlined in <head> above). This block
          // only wires the phone-link click tracking.
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          document.addEventListener('click', function(e) {
            var link = e.target.closest('a[href^="tel:"]');
            if (link) {
              // Meta "Contact" for the call. Tag Manager sends one too once it
              // has loaded; duplicates are dropped in lib/trackerLoaderScript.js.
              if (typeof window.fbq === 'function') window.fbq('track', 'Contact');

              var el = link.closest('.mobile-sticky-cta') ? 'sticky' : link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : link.closest('.section-dark,.home-hero') ? 'hero' : link.closest('.cta-section,.text-center') ? 'cta' : 'page';
              var lv = (document.cookie.match(/lp_ab=(landing|service)/) || [])[1] || 'not_in_test';
              var gv = (document.cookie.match(/ge_ab=(form|home)/) || [])[1] || 'not_in_test';
              // send_to is required for GA4 (GTM claims untargeted pushes and
              // has no GA4 tag since container v35). Verified live 2026-10-19:
              // GTM's Website Phone Calls tag fires the same wcm pair on this
              // push with or without send_to.
              var cp = { event_category: 'engagement', event_label: el + '_phone', lp_variant: lv, ge_variant: gv, send_to: 'G-97Z4EHJM63' };
              // Homepage redesign marker (lib/homeDesign.js); absent on the old design.
              var hd = document.querySelector('[data-home-design]');
              if (hd) cp.home_design = hd.getAttribute('data-home-design');
              gtag('event', 'click_phone', cp);
              // Desktop fallback: tel: links don't dial on a computer with no calling
              // app, so the click feels dead. Copy the number + confirm so the CTA still
              // does something. Mobile (and desktops with a real dialer) keep dialing,
              // we never preventDefault, this only ADDS a clipboard copy + toast.
              if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                // The number this link dials right now: Google's forwarding number
                // once call tracking has swapped it, otherwise ours.
                var num = '(888) 553-4503';
                var dg = (link.getAttribute('href') || '').replace(/\\D/g, '');
                if (dg.length === 11 && dg.charAt(0) === '1') dg = dg.slice(1);
                if (dg.length === 10) num = '(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6);
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  try { navigator.clipboard.writeText(num); } catch (_) {}
                }
                var t = document.getElementById('phone-copy-toast');
                if (!t) {
                  t = document.createElement('div');
                  t.id = 'phone-copy-toast';
                  t.setAttribute('role', 'status');
                  t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#1A1A2E;color:#fff;font-family:var(--font-heading),sans-serif;font-weight:700;font-size:15px;padding:14px 22px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.25);z-index:9999;opacity:0;transition:opacity 0.2s ease;pointer-events:none;';
                  document.body.appendChild(t);
                }
                t.textContent = 'Number copied - call ' + num;
                requestAnimationFrame(function () { t.style.opacity = '1'; });
                clearTimeout(window.__phoneToast);
                window.__phoneToast = setTimeout(function () { t.style.opacity = '0'; }, 2800);
              }
            }
          });
        `}</Script>
      </head>
      <body>
        <HydrationSignal />
        {!IS_PREVIEW && <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KLR2TQC" height="0" width="0" style={{display:"none",visibility:"hidden"}}></iframe>
        </noscript>}
        {/* No Meta Pixel <noscript> image fallbacks: the JS pixel fires
            PageView, so the noscript images only double-counted PageView on
            normal (JS-on) loads. */}
        {/* Sitewide MovingCompany JSON-LD (subtype of LocalBusiness). One clean
            entity across every page without homepage duplication. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(movingCompanyJsonLd()) }}
        />
        <AttributionCapture />
        <LpAbTracker />
        <ChromeGate><Header /></ChromeGate>
        <main>{children}</main>
        <ChromeGate><Footer /></ChromeGate>
        <StorageStickyBar />
      </body>
    </html>
  );
}
