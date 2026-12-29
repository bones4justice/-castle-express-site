"use client";

import { useEffect, useState } from "react";
import { responseWindow } from "@/lib/salesHours";

const lines = {
  now: "We usually reply within 20 minutes.",
  this_morning: "We’ll call you this morning.",
  next_business: "We’ll call you the next business morning.",
};

// Never cache a time-sensitive promise in statically generated pages.
// For a receipt, keep the promise made at submission, even if the tab stays open.
// nowLine: a page can swap the in-hours line for its own wording.
export default function ReplyTime({ atSubmission, dot = false, nowLine = null }) {
  const [period, setPeriod] = useState(null);
  useEffect(() => {
    if (atSubmission) return;
    const update = () => setPeriod(responseWindow());
    update();
    const timer = setInterval(update, 60000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [atSubmission]);
  const active = atSubmission || period;
  return <>
    {dot && <span className={active === "now" ? "isf-dot live" : "isf-dot"} aria-hidden="true" />}
    {(active === "now" && nowLine) || lines[active] || "Request an estimate anytime."}
  </>;
}
