// Server component: only the interactive pieces (estimate form, ad offer,
// sticky bar, scroll button) ship as client JS, so the
// big content.js data no longer has to download and run on phones.
import Link from "next/link";
import Image from "next/image";
import { FamilyOwnedBadge, LicensedInsuredBadge } from "@/components/BrandBadges";
import { COMPANY, SERVICES, FAQ, FEATURED_REVIEW } from "@/content";
import { Star, Check, ArrowRight, ChevronRight, Phone, MapPin } from "@/components/Icons";
import BrandSetIcon from "@/components/BrandSetIcon";
import EstimateForm from "@/components/EstimateForm";
import TownsWeServe from "@/components/TownsWeServe";
import AdBoxOffer from "@/components/AdBoxOffer";
import MobileStickyCta from "@/components/MobileStickyCta";
import EstimateScrollButton from "@/components/EstimateScrollButton";
import { HOME_DESIGN } from "@/lib/homeDesign";
import feedingAmericaData from "@/data/feeding-america.json";

// Same count as the Giving Back page: a wreath month sponsors wreaths, not meals.
const GIVING_BACK_TOTAL_MEALS = (feedingAmericaData.months || []).reduce(
  (sum, m) => m.wreaths ? sum : sum + Math.round(((m.donated || 0) + (m.matched || 0)) * (m.mealsPerDollar || feedingAmericaData.mealsPerDollar || 10)),
  0
);

function SectionLabel({ children }) {
  return (
    <div className="section-label">
      <span>{children}</span>
    </div>
  );
}

export default function HomePage() {
  // Official brand icon per service (lib/brandIconSet.js), in SERVICES order.
  const serviceIconNames = ["residential-moving", "commercial-moving", "full-service-packing", "climate-controlled-storage"];

  return (
    <div className="castle-home">
      {/* ─── HERO (Nov 2026 redesign + Dec 2026 polish, lib/homeDesign.js) ─── */}
      <section className="home-hero hero-v2" aria-label="Hero" data-home-design={HOME_DESIGN}>
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-label">
              <SectionLabel>Family-owned in Enfield since {COMPANY.founded}</SectionLabel>
            </div>
            <h1 className="hero-h1">
              Trusted <span className="text-gold">CT &amp; MA Movers.</span>{" "}<span className="hero-family">From Our Family to Yours.</span>
            </h1>
            <p className="hero-intro">
              Moving made easier with our own crews across Connecticut and Massachusetts.
              Your hourly estimate is based on your inventory, with no hidden fees or fuel surcharges.
            </p>
            <p className="hv2-promise">Our goal is to keep your final cost within 10% of your estimate.</p>

            <div className="hero-badges">
              {["Licensed & Insured", "A+ BBB Rating"].map(item => (
                <span key={item} className="hv2-badge">{item}</span>
              ))}
              <Link href="/reviews/" className="hv2-badge-link">
                <Star size={14} /> {COMPANY.reviewAvg} on Google
              </Link>
            </div>

            <div className="hero-ctas">
              <EstimateScrollButton className="btn btn-primary hero-cta-estimate">Get My Free Estimate <ArrowRight /></EstimateScrollButton>
              <a href={COMPANY.phoneLink} className="btn hv2-call"><Phone size={18} /> {COMPANY.phone}</a>
            </div>

            <div className="hero-reviews">
              <Link href="/reviews/" aria-label="Read our Google reviews" className="hv2-reviews">
                <span className="hv2-stars">{[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} />)}</span>
                <span className="hv2-reviews-text">{COMPANY.reviewAvg} from {COMPANY.reviewCount} Google reviews</span>
              </Link>
            </div>

            {/* Clean framed driveway truck photo (no foggy mask or overlapping pills).
                The whole photo is a link that scrolls to the estimate form and
                focuses its first field (people were clicking it and nothing happened). */}
            <EstimateScrollButton className="hv2-media" highlight>
              <picture>
                <source media="(max-width: 768px)" srcSet="/images/hero-drive-phone-640.webp 640w, /images/hero-drive-phone-800.webp 800w, /images/hero-drive-phone-956.webp 956w" sizes="calc(100vw - 32px)" width={956} height={600} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-drive-wide-1346.webp"
                  srcSet="/images/hero-drive-wide-800.webp 800w, /images/hero-drive-wide-1346.webp 1346w"
                  sizes="(min-width: 1200px) 760px, (min-width: 769px) 720px, 100vw"
                  width={1346}
                  height={757}
                  alt="Castle Express Moving truck parked in the driveway of a customer's home under a bright morning sky"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              <span className="hv2-media-cta">Get a free estimate</span>
            </EstimateScrollButton>

            <div className="hero-legal">
              <span>USDOT {COMPANY.usdot} · CT Permit {COMPANY.ctPermit} · {COMPANY.mc}</span>
            </div>
          </div>

          <div className="hero-form">
            {/* Google Ads visitors only; renders nothing for everyone else. */}
            <div className="hero-offer"><AdBoxOffer /></div>
            <div className="hv2-card">
              <EstimateForm twoStep design={HOME_DESIGN} />
            </div>
          </div>
        </div>
      </section>
      <MobileStickyCta />

      {/* ─── TRUST BAR ─── */}
      <section className="trust-bar tb-v2" aria-label="Trust indicators">
        {[
          { icon: <BrandSetIcon name="bbb-rating" size={34} />, label: "A+ BBB Rating" },
          { icon: <BrandSetIcon name="google-rating" size={34} />, label: `${COMPANY.reviewAvg}★ on Google (${COMPANY.reviewCount})`, href: "/reviews/" },
          { icon: <BrandSetIcon name="licensed-insured" size={34} />, label: `Licensed & Insured · USDOT ${COMPANY.usdot}` },
          { icon: <BrandSetIcon name="family-owned" size={34} />, label: `Family-Owned Since ${COMPANY.founded}` },
        ].map((item, i) => item.href ? (
          <Link key={i} href={item.href} className="trust-item" style={{ textDecoration: "none", color: "inherit" }}>
            <span style={{ display: "inline-flex", verticalAlign: "middle" }}>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ) : (
          <div key={i} className="trust-item">
            <span style={{ display: "inline-flex", verticalAlign: "middle" }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </section>

      {/* ─── FEATURED GOOGLE REVIEW ─── */}
      <section className="home-quote" aria-label="Customer review">
        <figure className="home-quote-card">
          <div className="home-quote-top">
            <span className="home-quote-stars" role="img" aria-label={`${FEATURED_REVIEW.rating} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map(i => <Star key={i} size={18} />)}
            </span>
            <span className="home-quote-source"><BrandSetIcon name="google-rating" size={24} /> Google review</span>
          </div>
          <blockquote>{FEATURED_REVIEW.text}</blockquote>
          <figcaption>
            <span className="home-quote-name">{FEATURED_REVIEW.author}</span>
            <span className="home-quote-meta">Local move · {FEATURED_REVIEW.date}</span>
            <Link href="/reviews/" className="home-quote-link">Read more reviews <ChevronRight size={16} /></Link>
          </figcaption>
        </figure>
      </section>

      {/* ─── SERVICES ─── */}
      <section className="section svc-v2" aria-label="Services">
        <div className="container">
          <div className="svc-v2-head">
            <SectionLabel>What We Do</SectionLabel>
            <h2 className="svc-v2-title">Full-Service Moving Solutions</h2>
            <p className="svc-v2-intro">
              From packing your first box to placing the last piece of furniture, we handle every detail of your move.
            </p>
          </div>
          <div className="svc-v2-grid">
            {SERVICES.slice(0, 4).map((svc, i) => (
              <Link key={svc.id} href={`/services/${svc.slug}/`} className="svc-v2-card">
                <span className="svc-v2-icon"><BrandSetIcon name={serviceIconNames[i]} size={74} /></span>
                <span className="svc-v2-body">
                  <span className="svc-v2-name">
                    <h3>{svc.title}</h3>
                    {svc.popular && <span className="svc-v2-pill">Most Popular</span>}
                  </span>
                  <p>{svc.shortDesc}</p>
                </span>
              </Link>
            ))}
          </div>
          <div className="svc-v2-more">
            <Link href="/services/" className="btn svc-v2-all">View All Services <ChevronRight /></Link>
          </div>
          <p className="svc-v2-address"><span><MapPin size={20} /> {COMPANY.displayStreet}, {COMPANY.city}, {COMPANY.state} {COMPANY.zip}</span></p>
        </div>
      </section>

      {/* ─── WHY CASTLE (balanced 2-column story + clean hairline stats bar) ─── */}
      <section className="section home-story" aria-label="Why Castle Express">
        <div className="container">
          <div className="grid-2 home-story-grid">
            <div>
              <SectionLabel>Why Castle Express</SectionLabel>
              <h2 className="heading-2">Built on Values, Not Just Trucks</h2>
              <p className="body-md text-gray" style={{ marginBottom: 16 }}>
                Joe Caronna started Castle Express in {COMPANY.founded} with one truck and a commitment to treat every customer like family. Today we operate a fleet of {COMPANY.truckCount} trucks from our {COMPANY.facilitySize} sq ft facility in {COMPANY.city}, {COMPANY.state}.
              </p>
              <p className="body-md text-gray" style={{ marginBottom: 24 }}>
                Our crews walk through your move with you, protect your furniture, and place it where you want it. Between homes? We offer <Link href="/services/storage/" style={{ color: "inherit", textDecoration: "underline" }}>climate-controlled storage in Enfield, CT</Link>.
              </p>
              {[
                { title: "Accurate Estimates", desc: "We review your inventory and aim to keep your final cost within 10% of your estimate." },
                { title: "Family-Owned & Operated", desc: "Not a franchise. Real people who care about your move." },
                { title: "Professional, Vetted Crews", desc: "Respectful movers who handle your belongings like their own." },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 14, marginBottom: 18 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#FFF9EC", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                    <Check />
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 15, color: "#1A1A2E" }}>{item.title}</div>
                    <div className="body-sm text-gray">{item.desc}</div>
                  </div>
                </div>
              ))}
              <Link href="/about/" className="btn btn-ghost">Read Our Story <ArrowRight /></Link>
            </div>

            <div className="home-story-media">
              <div className="home-story-photos">
                <div className="home-story-photo">
                  <Image src="/images/truck-aframe.webp" alt="Castle Express truck at an A-frame home" fill sizes="(max-width: 768px) 50vw, 280px" style={{ objectFit: "cover", objectPosition: "center" }} />
                </div>
                <div className="home-story-photo">
                  <Image src="/images/joe-with-customers-wide.webp" alt="Joe Caronna with happy Castle Express customers" fill sizes="(max-width: 768px) 50vw, 280px" style={{ objectFit: "cover", objectPosition: "center 20%" }} />
                </div>
              </div>

              <div className="story-stats">
                {[
                  { num: "15+", label: "Years in business" },
                  { num: "4.9★", label: "Google rating", href: "/reviews/" },
                  { num: String(COMPANY.truckCount), label: "Trucks in fleet" },
                  { num: `${COMPANY.facilitySize}`, label: "Sq ft facility" },
                ].map((s) => s.href ? (
                  <Link key={s.label} href={s.href} className="story-stat story-stat-link" aria-label="4.9 star Google rating. Read our reviews">
                    <div className="story-stat-num">{s.num}</div>
                    <div className="story-stat-label">{s.label}</div>
                  </Link>
                ) : (
                  <div key={s.label} className="story-stat">
                    <div className="story-stat-num">{s.num}</div>
                    <div className="story-stat-label">{s.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, marginTop: 18, flexWrap: "wrap" }}>
                <FamilyOwnedBadge size={92} />
                <LicensedInsuredBadge size={92} />
              </div>
            </div>
          </div>

          {/* Dedicated full-width Giving Back strip so the story columns stay balanced */}
          <div className="home-impact-bar" aria-labelledby="home-impact-title">
            <div className="home-impact-copy">
              <h2 id="home-impact-title">Every Move Feeds Families</h2>
              <p>
                We give $5 from every completed move to Feeding America and the Enfield Food Shelf. Together with our customers, we&apos;ve provided <strong>{GIVING_BACK_TOTAL_MEALS.toLocaleString("en-US")} meals</strong> so far. We also support <a href="https://www.stjude.org/" target="_blank" rel="noopener noreferrer">St. Jude Children&apos;s Research Hospital</a>.
              </p>
              <Link href="/giving-back/" className="home-impact-link">See Our Impact <ArrowRight size={16} /></Link>
            </div>
            <div className="home-impact-partners">
              <a href="https://www.feedingamerica.org/" target="_blank" rel="noopener noreferrer" aria-label="Feeding America">
                <Image src="/images/feeding-america-logo.png" alt="Feeding America" width={116} height={54} />
              </a>
              <a href="https://www.enfieldfoodshelf.org/" target="_blank" rel="noopener noreferrer" aria-label="Enfield Food Shelf" className="impact-dark-badge">
                <Image src="/images/enfield-food-shelf-logo.png" alt="Enfield Food Shelf" width={50} height={50} />
              </a>
              <a href="https://www.wreathsacrossamerica.org/" target="_blank" rel="noopener noreferrer" aria-label="Wreaths Across America" className="impact-dark-badge impact-wide-badge">
                <Image src="/images/wreaths-across-america-logo.png" alt="Wreaths Across America" width={173} height={42} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TOWNS WE SERVE ─── */}
      <TownsWeServe slugs={[
        "movers-enfield-ct", "movers-windsor-ct", "movers-suffield-ct",
        "movers-hartford-ct", "movers-longmeadow-ma", "movers-springfield-ma",
      ]} />

      {/* ─── UNIQUE CREW & FLEET PHOTO STRIP (zero duplicates from above) ─── */}
      <section className="home-gallery" aria-label="Our crews and fleet in action">
        <div className="home-gallery-strip">
          {[
            { src: "/images/truck-tobacco-barn.jpg", pos: "center", alt: "Castle Express truck at a Connecticut tobacco barn" },
            { src: "/images/truck-loading.webp", pos: "center", alt: "Castle Express truck being loaded with furniture" },
            { src: "/images/packed-truck.webp", pos: "center", alt: "Furniture padded and secured inside a Castle Express truck" },
            { src: "/images/truck-brick-building.webp", pos: "center", alt: "Castle Express truck at a commercial building move" },
            { src: "/images/crew-commercial.webp", pos: "top", alt: "Castle Express crew performing a commercial move" },
            { src: "/images/storage-crates.webp", pos: "center", alt: "Climate-controlled indoor storage crates in Enfield, CT" },
          ].map((img, i) => (
            <div key={i} className="home-gallery-tile">
              <Image src={img.src} alt={img.alt} fill sizes="(max-width: 768px) 33vw, 17vw" style={{ objectFit: "cover", objectPosition: img.pos }} />
            </div>
          ))}
        </div>
        <div className="home-gallery-ig">
          <a href={COMPANY.instagram} target="_blank" rel="noopener noreferrer">
            See more moves on Instagram (@castleexpressmovingandstorage) <ArrowRight size={15} />
          </a>
        </div>
      </section>

      {/* ─── PRINCESS PACKING SHOWCASE (refined rounded dark card) ─── */}
      <section className="section princess-band" aria-label="Princess Packing service">
        <div className="container">
          <div className="princess-card">
            <div className="princess-copy">
              <h2 className="princess-title">
                Princess Packing<span style={{ color: "#F72585" }}>™</span>
              </h2>
              <p className="princess-desc">
                A boutique, white-glove packing service. Your home packed before move day by an experienced professional team. All labor, materials, and supplies included. Limited to one major pack per day.
              </p>
              <div className="princess-tiers">
                {[
                  { num: "$595", label: "Pro (25 boxes)" },
                  { num: "$995", label: "Plus (50 boxes)" },
                  { num: "$1,895", label: "Premium (100 boxes)" },
                ].map((p) => (
                  <div key={p.label} className="princess-tier">
                    <div className="princess-price">{p.num}</div>
                    <div className="princess-tier-label">{p.label}</div>
                  </div>
                ))}
              </div>
              <Link href="/princess-packing/" className="princess-btn">
                View Packages &amp; Book <ArrowRight size={16} />
              </Link>
            </div>

            <Link href="/princess-packing/" aria-label="View Princess Packing packages" className="princess-media">
              <Image src="/images/princess-packing-crew.jpg" alt="Princess Packing crew in pink polos packing kitchen items" fill sizes="(max-width: 768px) 100vw, 480px" style={{ objectFit: "cover", objectPosition: "top" }} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FAQ (native HTML + FAQPage schema) ─── */}
      <section className="section home-faq" aria-label="Frequently asked questions">
        <div className="container-sm">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": FAQ.map(item => ({
                  "@type": "Question",
                  "name": item.q,
                  "acceptedAnswer": { "@type": "Answer", "text": item.a },
                })),
              }),
            }}
          />
          <div className="text-center" style={{ marginBottom: 40 }}>
            <div className="section-label" style={{ justifyContent: "center" }}><span>Common Questions</span></div>
            <h2 className="heading-2">Frequently Asked Questions</h2>
          </div>
          <div className="home-questions">
            {FAQ.map(item => (
              <details key={item.q}>
                <summary>{item.q}<ChevronRight size={18} /></summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="section section-dark text-center" aria-label="Get a free estimate">
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <SectionLabel>Ready to Move?</SectionLabel>
          <h2 className="heading-2 text-white">Let&apos;s Get You Where You&apos;re Going</h2>
          <p className="body-md text-white-muted" style={{ marginBottom: 32 }}>
            Call today for a free, no-obligation estimate. We&apos;ll walk you through every step of your move.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/contact/" className="btn btn-primary">Get Your Free Estimate</Link>
            <a href={COMPANY.phoneLink} className="btn btn-white"><Phone size={18} /> {COMPANY.phone}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
