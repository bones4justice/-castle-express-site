// Third-party tag loader, inlined in <head> by app/layout.js.
//
// Two jobs:
//
// 1. HOST GATE. Tags load only on the real site. Preview deployments
//    (*.vercel.app) and localhost used to send page views, test leads and
//    A/B events into the production GA4 property (7 of the 23 generate_lead
//    events in the week of Nov 16 2026 came from previews and localhost).
//    On any other host nothing is loaded; window.gtag stays defined as a
//    harmless shim so the forms run unchanged.
//
// 2. LOAD TIMING. On a phone these tags were ~80% of the main-thread
//    blocking during page load (Google tag ~1.7 s, Meta ~1.2 s, Clarity and
//    OpenAI ~0.3 s in a local Lighthouse run). None of them is needed to
//    read the page or start the estimate form, so:
//      - GA4's settings are queued right away and its library (203 KB, the
//        single most expensive script on the page) is fetched in the
//        background, but it is RUN only once the page is usable: just after React has attached ("ce:hydrated",
//        components/HydrationSignal.js), or on the visitor's first action,
//        or GA4_CAP_MS after the page started, whichever comes first. A
//        visitor who leaves inside that window is not counted (Joe accepted
//        this 2026-12-28; it replaces "right away", Joe 2026-11-23). Like
//        the heavy tags below, it never starts while someone is tapping;
//      - Clarity waits for the first tap / key press / scroll, or DEFER_MS
//        after the page finishes loading, whichever comes first;
//      - Meta and OpenAI wait the same way, and then for a pause: they (and
//        Tag Manager, below) never start while someone is tapping or typing.
//        They start once taps and keys have been quiet for TAP_QUIET_MS, or
//        the moment the visitor reaches a form's contact step, or
//        TAP_HOLD_CAP_MS after the first action, whichever comes first (Joe,
//        2026-12-28). Meta loads at page load on a Meta ad click;
//      - Tag Manager waits the same way on a visit WITHOUT ad or campaign
//        tags. On a visit WITH them (gclid, utm_*, fbclid ...) it loads
//        right away, exactly as before, because Google's tags read the
//        click id from the landing URL and a late load could lose it. Do
//        not defer it for ad visits.
//    The dataLayer and the fbq / oaiq / clarity queues are created up front,
//    so an event sent before a tag has loaded is queued, not lost.
//
// GA4 (G-97Z4EHJM63) is loaded here and only here. The GTM container must not
// contain a Google tag for G-97Z4EHJM63 (it was paused Oct 2026); if one is
// added back, every page view will count twice. GTM still owns the Google Ads
// tag, the call tracking, and the generate_lead conversion trigger, which
// reads the gtag() pushes, so the dataLayer shim is defined for every
// visitor, bot or not.
//
// Speed testing a preview: add ?ce_trackers=on to a *.vercel.app or localhost
// URL to load the tags there too. GA4 hits sent that way are marked
// traffic_type=internal. Has no effect on the real site.
//
// Plain ES5 on purpose: it runs before anything else and must never throw.

export const PROD_HOST = "www.castleexpressmoving.com";
export const DEFER_MS = 3500;
// GA4 is never held back longer than this after the page starts loading.
export const GA4_CAP_MS = 4000;
// The heavy tags wait until taps and key presses have paused this long...
export const TAP_QUIET_MS = 2500;
// ...but never longer than this after the visitor's first action.
export const TAP_HOLD_CAP_MS = 12000;

export const TRACKER_LOADER_SCRIPT = `
(function (w, d) {
  w.dataLayer = w.dataLayer || [];
  function gtag(){w.dataLayer.push(arguments);}
  w.gtag = w.gtag || gtag;

  var host = w.location.hostname;
  var search = w.location.search || '';
  var isProd = host === '${PROD_HOST}';
  var isTestHost = host === 'localhost' || /\\.vercel\\.app$/.test(host);
  var forced = !isProd && isTestHost && /[?&]ce_trackers=on(&|$)/.test(search);
  w.__ceTrackers = isProd ? 'on' : forced ? 'forced' : 'off';
  if (!isProd && !forced) return;

  // Data-center headless browsers (Moses Lake, Ashburn, Singapore, San Jose,
  // Des Moines) were ~200 GA4 "Direct" sessions a week. GA4 is not loaded
  // for them; the other tags load as usual.
  var ua = (w.navigator && w.navigator.userAgent) || '';
  var isBot = (w.navigator && w.navigator.webdriver === true)
    || ua.indexOf('HeadlessChrome') !== -1
    || /bot|crawler|spider|python-requests|curl/i.test(ua);

  var tagged = /[?&](gclid|gbraid|wbraid|fbclid|msclkid|utm_[a-z]+)=/i.test(search);
  var metaClick = /[?&]fbclid=/i.test(search);

  function inject(src) {
    var s = d.createElement('script');
    s.async = true;
    s.src = src;
    (d.head || d.documentElement).appendChild(s);
  }
  function once(fn) {
    var done = false;
    return function () { if (done) return; done = true; try { fn(); } catch (e) {} };
  }

  // Queues first: events sent before a library arrives are kept.
  if (!w.fbq) {
    // Phone taps: Tag Manager's "Pixel Lead" tag sends Meta a Contact on a
    // tel: link click, but only once Tag Manager is loaded, so a first tap
    // on the phone number used to be missed. The site now sends Contact
    // itself on every phone tap (app/layout.js); when Tag Manager's copy
    // arrives as well, the second one inside 2 seconds is dropped here.
    var lastContact = 0;
    var n = w.fbq = function () {
      if (arguments[0] === 'track' && arguments[1] === 'Contact') {
        var now = new Date().getTime();
        if (now - lastContact < 2000) return;
        lastContact = now;
      }
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!w._fbq) w._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    w.fbq('init', '893903650293022');
    w.fbq('track', 'PageView');
  }
  if (!w.oaiq) {
    var q = function () { q.q.push(arguments); };
    q.q = [];
    w.oaiq = q;
    w.oaiq('init', { pixelId: 'CPxY6DboesSjpsV4bFGcp4', debug: false });
  }
  if (!w.clarity) {
    w.clarity = function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
  }

  var loadGtm = once(function () {
    w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    inject('https://www.googletagmanager.com/gtm.js?id=GTM-KLR2TQC');
  });
  // GA4's settings go into the queue now, in the same order as always, so
  // every event sent later lines up behind them. Only the library waits.
  var GA4_SRC = 'https://www.googletagmanager.com/gtag/js?id=G-97Z4EHJM63';
  if (!isBot) {
    gtag('js', new Date());
    if (forced) gtag('config', 'G-97Z4EHJM63', { traffic_type: 'internal' });
    else gtag('config', 'G-97Z4EHJM63');
    // Fetch the library's bytes now, at low priority, WITHOUT running it.
    // Running it is what costs (about a quarter of a second on a mid phone),
    // and that used to happen whenever the download happened to finish,
    // often on a visitor's first taps. With the bytes already here it runs
    // at the moment loadGa4() is called and is over before most first taps.
    try {
      var pre = d.createElement('link');
      pre.rel = 'preload';
      pre.as = 'script';
      pre.href = GA4_SRC;
      pre.setAttribute('fetchpriority', 'low');
      (d.head || d.documentElement).appendChild(pre);
    } catch (e) {}
  }
  var loadGa4 = once(function () {
    if (isBot) return;
    w.__ceGa4At = Math.round(w.performance && w.performance.now ? w.performance.now() : 0);
    inject(GA4_SRC);
  });
  var loadMeta = once(function () { inject('https://connect.facebook.net/en_US/fbevents.js'); });
  var loadOpenAi = once(function () { inject('https://bzrcdn.openai.com/sdk/oaiq.min.js'); });
  var loadClarity = once(function () { inject('https://www.clarity.ms/tag/wcqd0mksz9'); });

  function scheduleIdle(fn, delay) {
    w.setTimeout(function () {
      if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(fn, { timeout: 1000 });
      else fn();
    }, delay);
  }

  // The heavy tags (Tag Manager with the Google libraries it pulls in, Meta,
  // OpenAI), spaced out on idle frames so they do not run in one long burst.
  var loadHeavy = once(function () {
    w.__ceTagsAt = new Date().getTime();
    loadGtm();
    loadGa4();
    scheduleIdle(loadMeta, 800);
    scheduleIdle(loadOpenAi, 2400);
  });
  // Clarity is light, and its recordings are only useful if they start with
  // the visitor's first actions, so it keeps the timing it always had.
  var loadLight = once(function () { scheduleIdle(loadClarity, 1600); });

  function afterLoad(fn) {
    if (d.readyState === 'complete') fn();
    else w.addEventListener('load', fn, { once: true });
  }

  // Never while someone is tapping. The first tap on the estimate form used
  // to start every tag, and their two to three seconds of work then landed on
  // the visitor's next taps. A tag wrapped in whenQuiet() waits until taps
  // and key presses have paused for TAP_QUIET_MS. A scroll is not a tap: a
  // visitor who only scrolls gets the tags as quickly as before.
  var lastTap = 0;
  function noteTap() { lastTap = new Date().getTime(); }
  w.addEventListener('click', noteTap, { capture: true, passive: true });
  w.addEventListener('keydown', noteTap, { capture: true, passive: true });
  function whenQuiet(fn) {
    var timer = 0;
    return function check() {
      var wait = lastTap ? ${TAP_QUIET_MS} - (new Date().getTime() - lastTap) : 0;
      if (wait <= 0) { fn(); return; }
      if (timer) w.clearTimeout(timer);
      timer = w.setTimeout(check, wait);
    };
  }

  // GA4: once React has attached (the page answers taps), then on the next
  // idle moment; never later than GA4_CAP_MS for a visitor who is not
  // tapping. Its library is the most expensive script on the page, so it
  // also waits for a pause in the tapping (Joe, 2026-12-28); for someone who
  // is, the contact step and TAP_HOLD_CAP_MS below are the limits instead.
  var ga4WhenQuiet = whenQuiet(loadGa4);
  function ga4WhenUsable() { scheduleIdle(ga4WhenQuiet, 200); }
  if (w.__ceHydrated) ga4WhenUsable();
  else w.addEventListener('ce:hydrated', ga4WhenUsable, { once: true });
  w.setTimeout(ga4WhenQuiet, ${GA4_CAP_MS});
  if (tagged) {
    loadGtm();
    if (metaClick) afterLoad(loadMeta);
  }

  var heavyWhenQuiet = whenQuiet(loadHeavy);
  // No more waiting: the visitor has reached the contact details (so every
  // tag is in place well before they send the form), or the cap ran out.
  function tagsNow() { loadHeavy(); loadLight(); }
  var start = once(function () {
    loadLight();
    // Yield past the current tap and paint frame, then check for quiet.
    scheduleIdle(heavyWhenQuiet, 250);
    w.setTimeout(tagsNow, ${TAP_HOLD_CAP_MS});
  });

  var events = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
  function onFirstAction() {
    for (var i = 0; i < events.length; i++) w.removeEventListener(events[i], onFirstAction, true);
    start();
  }
  for (var i = 0; i < events.length; i++) w.addEventListener(events[i], onFirstAction, { capture: true, passive: true });
  afterLoad(function () { w.setTimeout(start, ${DEFER_MS}); });

  // The estimate forms announce their contact step (lib/tagsNow.js); any
  // other form counts once a name, phone or email field is entered, or it is sent.
  w.addEventListener('ce:contact-step', tagsNow);
  d.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'INPUT') return;
    var kind = (t.getAttribute('type') || '') + ' ' + (t.getAttribute('name') || '') + ' ' + (t.getAttribute('autocomplete') || '');
    if (/tel|phone|email|(^| )name( |$)/i.test(kind)) tagsNow();
  }, true);
  d.addEventListener('submit', tagsNow, true);
})(window, document);
`;
