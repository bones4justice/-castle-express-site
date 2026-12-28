// Text guard, inlined first in <head> by app/layout.js.
//
// Why: if anything edits the page's text BEFORE React has attached to it,
// React finds text it did not expect, throws the whole server-rendered page
// away and builds it again in the browser (React errors #425 -> #418 -> #423).
// That is slow, and it also wipes the edit. The edit that matters here is
// Google's call tracking, which swaps our phone number for a forwarding
// number in every text node that contains it (town pages and blog posts
// included, about 170 places), so marking individual phone numbers would not
// hold.
//
// What it does: until React has attached (components/HydrationSignal.js fires
// "ce:hydrated"), any outside edit to a text node is noted and put back, so
// React finds exactly what the server sent. The moment React has attached,
// the noted edits are applied again and the guard switches itself off. After
// that it does nothing: later edits (Google's refresh, React's own updates)
// are never touched.
//
// It only watches edits to existing text (what Google's script does). Tools
// that replace whole elements, such as browser page translation, are outside
// it. If React never attaches, the edits are applied GIVE_UP_MS after page
// load so a forwarding number is never held back for good.
//
// Plain ES5 on purpose: it runs before anything else and must never throw.

export const HYDRATED_EVENT = "ce:hydrated";
export const GIVE_UP_MS = 10000;

export const HYDRATION_GUARD_SCRIPT = `
(function (w, d) {
  try {
    if (!w.MutationObserver || !d.documentElement) return;
    var held = [];   // [text node, the outside edit, what the server sent]
    var done = false;
    function find(n) { for (var i = 0; i < held.length; i++) if (held[i][0] === n) return held[i]; return null; }
    function note(recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i], n = r.target;
        if (r.type !== 'characterData' || n.nodeType !== 3 || r.oldValue == null) continue;
        var e = find(n);
        if (e) { if (n.data === e[2]) continue; e[1] = n.data; }
        else { if (n.data === r.oldValue) continue; held.push(e = [n, n.data, r.oldValue]); }
        n.data = e[2];
      }
    }
    var mo = new MutationObserver(note);
    function finish() {
      if (done) return;
      done = true;
      try { note(mo.takeRecords()); } catch (x) {}
      mo.disconnect();
      for (var i = 0; i < held.length; i++) {
        var e = held[i];
        if (e[0].parentNode && e[0].data === e[2]) e[0].data = e[1];
      }
      w.__ceTextGuard = { held: held.length };
      held = [];
    }
    mo.observe(d.documentElement, { subtree: true, characterData: true, characterDataOldValue: true });
    w.addEventListener('${HYDRATED_EVENT}', finish);
    w.addEventListener('load', function () { w.setTimeout(finish, ${GIVE_UP_MS}); });
  } catch (x) {}
})(window, document);
`;
