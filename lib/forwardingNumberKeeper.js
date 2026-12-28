// Keeps the visitor's call-tracking number on screen as they move around the
// site.
//
// Google's call tracking swaps our phone number for a forwarding number when
// a page loads, then only looks again every five minutes. This site changes
// pages without a full reload, so a visitor who tapped through to a second
// page saw the forwarding number in the header (which stays put) and our real
// number everywhere else on the new page. A call from there rang the real
// line and was never counted.
//
// What this does, in the browser only:
//   1. Watches for the moment a text edit replaces our number with another
//      one (that is Google's swap) and remembers the replacement, and the
//      tel: link Google set alongside it.
//   2. From then on, any content added to the page (a new page, a form step,
//      a thank-you screen) gets the same replacement.
//   3. If Google later hands out a different number, it follows; when Google
//      puts our real number back (its number has expired), it stops.
// It never invents a number: until Google has swapped one in, it does nothing.
// Numbers that are not ours (other organisations in blog posts) never match.
//
// Started by components/HydrationSignal.js just before it announces that
// React has attached, so it also sees the edits the text guard
// (lib/hydrationGuardScript.js) re-applies at that moment.

const digitsOf = (s) => String(s || "").replace(/\D/g, "");

// Same matching rule as Google's script: the number's digits in order, with
// up to three non-digits between them and an optional opening bracket.
export function numberPattern(number) {
  const d = digitsOf(number);
  if (d.length < 7) return null;
  return new RegExp("\\(?" + d.split("").join("[^0-9]{0,3}"), "g");
}

// What a text edit replaced our number with, or null if the edit was not a
// swap of that number. Works on plain strings so it can be tested in Node.
export function replacementIn(before, after, shown) {
  const re = numberPattern(shown);
  if (!re || typeof before !== "string" || typeof after !== "string" || before === after) return null;
  const m = re.exec(before);
  if (!m) return null;
  const head = before.slice(0, m.index);
  const tail = before.slice(m.index + m[0].length);
  if (!after.startsWith(head) || !after.endsWith(tail) || after.length < head.length + tail.length) return null;
  const put = after.slice(head.length, after.length - tail.length);
  // A phone number, and a different one.
  if (digitsOf(put).length < 7 || digitsOf(put) === digitsOf(m[0])) return null;
  return put;
}

// The tel: link for a US number as shown on screen, used only if the link
// Google set could not be read.
export function hrefFor(shown) {
  const d = digitsOf(shown);
  if (d.length === 10) return "tel:+1" + d;
  if (d.length === 11 && d.charAt(0) === "1") return "tel:+" + d;
  return null;
}

export function startForwardingNumberKeeper(realNumber, realHref) {
  if (typeof window === "undefined" || window.__ceFwdKeeper || !window.MutationObserver) return;
  const realRe = numberPattern(realNumber);
  const realDigits = digitsOf(realHref);
  if (!realRe || !realDigits) return;
  const state = { text: null, href: null, applied: 0 };
  window.__ceFwdKeeper = state;

  const isOurs = (a) => a && a.getAttribute && /^tel:/.test(a.getAttribute("href") || "") && digitsOf(a.getAttribute("href")).slice(-10) === realDigits.slice(-10);
  const telAround = (node) => { for (let n = node.parentNode; n && n !== document.body; n = n.parentNode) if (n.nodeName === "A") return n; return null; };

  let observer;
  const quietly = (fn) => { fn(); if (observer) observer.takeRecords(); }; // our own edits are not news

  function apply(root) {
    if (!state.text || !root) return;
    const texts = [];
    if (root.nodeType === 3) texts.push(root);
    else if (root.nodeType === 1 && root.nodeName !== "SCRIPT" && root.nodeName !== "STYLE") {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n);
    }
    for (const t of texts) {
      const p = t.parentNode;
      if (!p || p.nodeName === "SCRIPT" || p.nodeName === "STYLE" || t.data.length < 7) continue;
      realRe.lastIndex = 0;
      if (!realRe.test(t.data)) continue;
      realRe.lastIndex = 0;
      t.data = t.data.replace(realRe, state.text);
      state.applied += 1;
      const a = telAround(t);
      const href = state.href || hrefFor(state.text);
      if (href && isOurs(a)) a.setAttribute("href", href);
    }
  }

  function learn(records) {
    let changed = false;
    for (const r of records) {
      if (r.type === "attributes") {
        const a = r.target;
        const now = a.getAttribute("href") || "";
        if (/^tel:/.test(r.oldValue || "") && /^tel:/.test(now) && digitsOf(r.oldValue).slice(-10) === realDigits.slice(-10) && digitsOf(now).slice(-10) !== realDigits.slice(-10)) {
          if (state.href !== now) { state.href = now; changed = true; }
        }
        continue;
      }
      if (r.type !== "characterData" || r.target.nodeType !== 3) continue;
      const before = r.oldValue;
      const after = r.target.data;
      const swappedIn = replacementIn(before, after, realNumber);
      if (swappedIn) {
        if (state.text !== swappedIn) { state.text = swappedIn; changed = true; }
        // Google sets the link around the text straight after the text itself,
        // so by now that link already dials the forwarding number. (When the
        // swap happened before React attached, this is the only place the
        // link can be read from: nobody was watching when it changed.)
        const a = telAround(r.target);
        const href = a && a.getAttribute("href");
        if (href && /^tel:/.test(href) && !isOurs(a) && state.href !== href) { state.href = href; changed = true; }
        continue;
      }
      if (state.text) {
        const next = replacementIn(before, after, state.text);
        if (next) {
          // Google changed the number it shows: back to ours (expired), or a new one.
          if (digitsOf(next).slice(-10) === realDigits.slice(-10)) { state.text = null; state.href = null; }
          else { state.text = next; state.href = null; changed = true; }
        }
      }
    }
    return changed;
  }

  observer = new MutationObserver((records) => {
    try {
      const learned = learn(records);
      if (!state.text) return;
      if (learned) { quietly(() => apply(document.body)); return; }
      quietly(() => {
        for (const r of records) {
          if (r.type === "childList") r.addedNodes.forEach((n) => apply(n));
          else if (r.type === "characterData") apply(r.target);
        }
      });
    } catch {}
  });
  observer.observe(document.body, {
    subtree: true, childList: true,
    characterData: true, characterDataOldValue: true,
    attributes: true, attributeFilter: ["href"], attributeOldValue: true,
  });
}
