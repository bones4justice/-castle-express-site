"use client";
import { useEffect } from "react";
import { HYDRATED_EVENT } from "@/lib/hydrationGuardScript";

// Says "React has attached to the page" exactly once. It is the first thing
// in <body> (app/layout.js) so its effect runs before any other component's,
// which is when lib/hydrationGuardScript.js may stop guarding the page text.
// window.__ceHydrated is the same fact for scripts that start later.
export default function HydrationSignal() {
  useEffect(() => {
    if (window.__ceHydrated) return;
    window.__ceHydrated = true;
    try { window.dispatchEvent(new Event(HYDRATED_EVENT)); } catch {}
  }, []);
  return null;
}
