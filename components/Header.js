"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COMPANY } from "@/content";
import { Phone, Menu, X } from "@/components/Icons";

// Darker gold for header text: #D4A017 on white is 2.3:1, this is 5.4:1.
const GOLD_TEXT = "#8A6112";

const DESKTOP_NAV_ITEMS = [
  { label: "Services", href: "/services/" },
  { label: "Service Areas", href: "/service-areas/" },
  { label: "Reviews", href: "/reviews/" },
  { label: "About", href: "/about/" },
  { label: "Princess Packing™", href: "/princess-packing/", gold: true },
];

const MOBILE_NAV_ITEMS = [
  ...DESKTOP_NAV_ITEMS,
  { label: "Referral Program", href: "/referral/", gold: true },
  { label: "Blog", href: "/blog/" },
  { label: "Contact", href: "/contact/" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Escape closes the compact menu and returns focus to its button.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        document.querySelector(".mobile-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 100,
      background: scrolled ? "rgba(255,255,255,0.97)" : "#fff",
      WebkitBackdropFilter: "blur(10px)",
      backdropFilter: "blur(10px)",
      borderBottom: `1px solid ${scrolled ? "#E5E7EB" : "#F3F4F6"}`,
      transition: "background-color 0.2s ease, border-color 0.2s ease",
    }}>
      <div className="site-header-row" style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="site-logo" src="/images/logo-header-120.webp"
            srcSet="/images/logo-header-120.webp 251w, /images/logo-header-180.webp 377w"
            sizes="(max-width: 768px) 105px, 130px"
            width={251} height={120} alt="Castle Express Moving & Storage" />
        </Link>

        {/* Mobile phone CTA - visible only below desktop nav breakpoint */}
        <a href={COMPANY.phoneLink} className="mobile-phone-cta" aria-label={`Call Castle Express at ${COMPANY.phone}`} style={{
          display: "none", alignItems: "center", gap: 6,
          fontFamily: "var(--font-dm-sans), Arial, sans-serif", fontWeight: 800, fontSize: 15, color: "#1A1A2E",
          textDecoration: "none", padding: "8px 14px", background: "#FFFBF0", borderRadius: 8, marginLeft: "auto", marginRight: 8,
        }}>
          <Phone size={18} /> <span className="mpc-short">Call</span><span className="mpc-long">{COMPANY.phone}</span>
        </a>

        {/* Desktop Nav */}
        <nav style={{ display: "flex", alignItems: "center", gap: 6 }} className="desktop-nav" aria-label="Primary">
          {DESKTOP_NAV_ITEMS.map(item => {
            const base = item.href.replace(/\/$/, "");
            const isActive = pathname === base || pathname.startsWith(base + "/");
            const color = item.gold ? GOLD_TEXT : isActive ? GOLD_TEXT : "#1A1A2E";
            return (
              <Link key={item.href} href={item.href} style={{
                fontFamily: "var(--font-dm-sans), Arial, sans-serif", fontWeight: 700, fontSize: 15,
                color, padding: "8px 12px", borderRadius: 6, textDecoration: "none", transition: "color 0.18s ease", whiteSpace: "nowrap",
              }}>{item.label}</Link>
            );
          })}
          <a href={COMPANY.phoneLink} className="header-phone">
            <span className="header-phone-ico" aria-hidden="true"><Phone size={15} /></span> (888) 553-4503
          </a>
        </nav>

        {/* Mobile toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="mobile-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="mobile-nav" style={{
          display: "none", background: "none", border: "none", cursor: "pointer", color: "#1A1A2E",
          alignItems: "center", justifyContent: "center",
        }}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav id="mobile-nav" className="mobile-nav" style={{ padding: "8px 24px 20px", borderTop: "1px solid #E5E7EB" }}>
          {MOBILE_NAV_ITEMS.map(item => (
            <Link key={item.href} href={item.href} style={{
              display: "block", fontFamily: "var(--font-dm-sans), Arial, sans-serif", fontWeight: 600, fontSize: 16,
              color: pathname.replace(/\/$/, "") === item.href.replace(/\/$/, "") ? GOLD_TEXT : "#1A1A2E",
              padding: "12px 0", borderBottom: "1px solid #E5E7EB", textDecoration: "none",
            }}>{item.label}</Link>
          ))}
          <a href={COMPANY.phoneLink} style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 12,
            fontFamily: "var(--font-dm-sans), Arial, sans-serif", fontWeight: 700, fontSize: 16, color: "#1A1A2E",
            textDecoration: "none", padding: "14px", background: "linear-gradient(135deg, #FCE38A 0%, #F4C430 46%, #D9A11E 100%)", borderRadius: 8,
          }}>
            <Phone size={18} /> Call {COMPANY.phone}
          </a>
        </nav>
      )}
    </header>
  );
}
