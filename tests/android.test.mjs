// Android app and phone navigation (Nov 2026): history, section slides, Back button, opening and closing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read, loadBrowser } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), boot = read("assets/theme-boot.js");

test("switching sections keeps one history entry above Today, and a repeat tap adds nothing", () => {
  assert.match(app, /if \(push && sameRoute\(prev, next\)\)/);
  assert.match(app, /history\.pushState\(Object\.assign\(\{\}, next, \{ _root: 1 \}\), ""\)/);
  assert.match(app, /else history\.replaceState\(/);
  assert.match(app, /if \(push && backing\) \{ after = r; return; \}/, "a tap during a Back waits for it");
  assert.match(app, /delete R\._root;/);
});

test("section slides: phones and the app only, skipped for reduced motion and Motion off, never stacked", () => {
  // 18 Dec 2026: the page glides itself (no View Transition pictures); a new change finishes the last glide first
  assert.match(app, /const canVT = \(\) => !reduce && st\.motion !== "off" && \(NATIVE \|\| phone\(\)\)/);
  assert.match(app, /if \(vt\) pgEnd\(\);\n  pgGhost = st\.motion === "fade" \? null : pgLift\(dir\);\n  render\(true, true\); then && then\(\);/);
  assert.doesNotMatch(app, /document\.startViewTransition\(/);
  assert.match(css, /::view-transition\{pointer-events:none\}/, "taps pass through a slide");
  assert.match(css, /\n#top\{view-transition-name:ie-top\}/); assert.doesNotMatch(css, /html\[data-vt[^\]]*\] (#top|nav|\.)/);
});

test("Android: Back closes a sheet, steps back, returns to Today, then closes the app once", () => {
  for (const s of ['$("sheet").classList.contains("on")) { closeSheet(); return; }', "if (depth > 0) { try { history.back(); return; }", 'if (R.tab !== "today")', 'natQ("App", "minimizeApp")', 'addListener("App", "resume", reopen)', "if (closing) return;"])
    assert.ok(app.includes(s), s);
});

test("Android: the opening plays from its first frame on the theme's own colour (18 Nov 2026)", () => {
  assert.match(boot, /r\.className \+= " native";/);
  assert.doesNotMatch(boot + css + app, /sp-hold|sp-sysbg|--sys-ground/, "no waiting under the launch screen, no easing in from Android's colour");
  assert.match(app, /natQ\("SplashScreen", "hide"/);
  assert.match(css, /html\.native \.sp-logo\{animation:sp-door-in \.7s/, "the doorway comes in on the page");
});

test("Android: share, copy and links go through the app; nothing offered that a web view cannot do", () => {
  assert.match(app, /const SITE = NATIVE \? WEB :/);
  assert.match(app, /nat\("Clipboard", "write"/);
  assert.match(app, /nat\("Filesystem", "writeFile", \{ path: "share\/" \+ name, data, directory: "CACHE"/);
  assert.match(app, /\$\{o\.pdf && !NATIVE \? opt\("shpdf"/);
  assert.match(app, /\(NATIVE \? "" : opt\("shjpg"/);
});

test("safe areas use the app's values when present and the browser's otherwise", () => {
  assert.doesNotMatch(css, /[^(,]env\(safe-area-inset-/);
  assert.match(css, /var\(--safe-area-inset-bottom,env\(safe-area-inset-bottom,0px\)\)/);
});

test("lists that hold long lines shrink to the phone instead of widening the page (320–360px)", () => {
  assert.match(css, /#dua-list\{grid-template-columns:minmax\(0,1fr\)\}/);
  assert.match(css, /\.credits\{display:grid;grid-template-columns:minmax\(0,1fr\)/);
});

test("privacy policy covers the Android app (location, no network, backup, feedback) in both languages", () => {
  const LG = loadBrowser("assets/legal.js").IE_LEGAL;
  const sec = (l, h) => LG.PRIVACY[l].find(([head]) => head === h);
  const en = JSON.stringify(sec("en", "The Android app"));
  const bn = JSON.stringify(sec("bn", "অ্যান্ড্রয়েড অ্যাপ"));
  assert.ok(en && bn, "Android section present in en and bn");
  for (const w of ["location permission", "No network requests", "backup", "Feedback opens your own email app", "Google Play"]) assert.ok(en.includes(w), w);
  for (const w of ["লোকেশনের অনুমতি", "ইন্টারনেটে কিছু যায় না", "ব্যাকআপ", "ইমেইল অ্যাপ", "Google Play"]) assert.ok(bn.includes(w), w);
  assert.equal(LG.PRIVACY.en.length, LG.PRIVACY.bn.length, "same number of sections");
});

test("smooth opening: the splash waits for fonts and the verse, and nothing redraws the whole page under it", () => {
  assert.match(app, /if \(!window\.__spT0\) \{ window\.__spT0 = performance\.now\(\);/, "timed from the first painted frame");
  assert.match(app, /Promise\.all\(\[fr, votdP\]\)/, "waits for fonts and the Verse for today");
  assert.match(app, /document\.querySelector\("#view \.a-verse"\)/, "the verse arriving redraws only its card");
  assert.doesNotMatch(app, /qEnsure\(i\)\.catch\(\(\) => \{\}\)\.then\(\(\) => \{ if \(R\.tab === "today" && !R\.sub\) render\(false\); \}\)/);
  assert.match(app, /if \(!force && arcWait\(\) && !\(reduce \|\| st\.motion === "off"\)\) \{ arcF = f; return; \}/, "the sun arc waits for the door to open, measuring nothing");
  assert.match(app, /setTimeout\(\(\) => animateArc\(f, true\), rise \? 1140 : 0\)/, "and moves once the page has risen");
  assert.doesNotMatch(app.slice(app.indexOf("function animateArc"), app.indexOf("function animateArc") + 2500), /getPointAtLength\(Ln/, "points on the curve are worked out (arcAt), not measured");
  assert.match(app, /if \(!splashUp\(\) && \(now >= snap\.next\.at/, "the minute redraw waits for the splash");
  assert.match(app, /const keep = !anim && performance\.now\(\) < landEnd \? \[\.\.\.v\.classList\]\.filter\(c => c === "door" \|\| c === "enter"\)/, "a redraw during the rise keeps it running");
});

test("faster pages on phones: cached date formatters, lazily measured long lists, fewer blurs", () => {
  assert.doesNotMatch(app.replace(/f = new Intl\.DateTimeFormat\(loc, o\)/, ""), /new Intl\.DateTimeFormat\(/, "every date formatter goes through the cache (DTF)");
  assert.match(app, /function fitCards\(cards, fit\)/);
  assert.match(css, /#dua-list>\.dua:nth-child\(n\+9\),\.hd-list>\.card\.hadith:nth-child\(n\+9\)\{content-visibility:auto;contain-intrinsic-height:auto 360px\}/);
  assert.doesNotMatch(css, /contain-intrinsic-size:auto \d/, "a one-value contain-intrinsic-size would also fix the width");
  assert.match(css, /@media \(pointer:coarse\)\{@supports[^{]*\{\s*\.top \.chip-btn,\.top \.icon-btn,\.seg,\.tnav,\.tpick \.field\{-webkit-backdrop-filter:none;backdrop-filter:none\}/);
});
