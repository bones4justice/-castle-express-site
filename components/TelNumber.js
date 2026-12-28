import { COMPANY } from "@/content";

// A hidden copy of our phone number for "Call" buttons whose label does not
// show it ("Call", "Call now").
//
// Why: Google's call tracking looks for the number in the page TEXT, swaps it
// for the visitor's forwarding number, and updates the tel: link around that
// text. A phone link with no number in its text is never touched, so its
// calls ring the real line and are not counted. With this inside the link,
// the button dials the forwarding number like every other one.
//
// Not visible and takes no room (standard screen-reader-only styling, inline
// so it works on pages that do not use globals.css classes). Put it inside
// the <a href="tel:...">, never outside it.
const HIDDEN = {
  position: "absolute", width: 1, height: 1, padding: 0, margin: -1,
  overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0,
};

export default function TelNumber() {
  return <span style={HIDDEN}>{COMPANY.phone}</span>;
}
