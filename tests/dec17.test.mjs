// 17 Dec 2026 (owner and Notion): two-corner card artwork, favourites for hadith and the 99 Names, a softer glass behind
// sheets, a new Farewell Sermon icon, notifications and widgets that open their card, page-opening transitions, and a
// lighter mode for lower-end phones.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), data = read("assets/data.js");
const J = "android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/";

test("art: each card wears a top-right and a different bottom-left motif in the theme's gold", () => {
  const cards = { ".a-times": ["shamsa", "crescent"], ".a-verse": ["lattice8", "medallion"], ".a-track": ["rosette8", "circles"], ".a-extra": ["arches", "vine"],
    ".hero-q.qh": ["rosette12", "vine"], ".hero-q.hh": ["medallion", "arches"], ".hd-intro": ["kufic", "circles"], ".dev-card": ["rosette8", "vine"], ".nm-about": ["rosette12", "lattice8"] };
  for (const [c, [a, b]] of Object.entries(cards)) {
    assert.ok(css.includes(`${c}{--art-a:var(--art-${a});--art-b:var(--art-${b})}`), c);
    assert.notEqual(a, b);
    for (const m of [a, b]) assert.match(css, new RegExp(`--art-${m}:url\\("data:image/svg\\+xml`), m);
  }
  assert.match(css, /::before\{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:var\(--gold\);opacity:var\(--art-o,\.27\);\s*-webkit-mask:var\(--art-a\) right -105px top -105px\/270px 270px no-repeat,var\(--art-b\) left -95px bottom -95px\/230px 230px no-repeat;/);
  assert.match(css, /\.names \.name::before\{[^}]*var\(--art-star8\)/);
  assert.match(css, /@media \(prefers-contrast:more\)\{:is\([^)]*\)::before,:is\([^)]*\)::after,\.names \.name::before\{display:none\}\}/);
  for (const k of ['class="card pad hero-q hh"', 'class="card pad hero-q qh"', 'class="card pad legal dev-card"', 'class="card pad nm-about"']) assert.ok(app.includes(k), k);
  assert.doesNotMatch(read("tools/art/motifs.py"), /hexagram|six-point/i);
});

test("favourites: hearts on hadith, An-Nawawi's Forty and the Names, with a pop, a Saved filter and words in both languages", () => {
  assert.match(app, /fav: \[\], hfav: \[\], nfav: \[\],/);
  assert.match(app, /if \(!Array\.isArray\(st\.hfav\)\) st\.hfav = \[\]; if \(!Array\.isArray\(st\.nfav\)\) st\.nfav = \[\];/);
  assert.match(app, /\$\{favBtn\("hfav", h\.id, st\.hfav\.includes\(h\.id\)/);
  assert.match(app, /\$\{favBtn\("hfav", "nw" \+ n, st\.hfav\.includes\("nw" \+ n\)/);
  assert.match(app, /\$\{favBtn\("nfav", i, st\.nfav\.includes\(i\)/);
  assert.match(app, /\["fav", "♥ " \+ t\("saved"\)/);
  assert.match(app, /data-act="nmfav"/);
  assert.match(css, /\.mini\.fav\.pop::after\{[^}]*animation:fav-ring/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.mini\.fav\.pop::after,\.mini\.fav\.pop::before\{animation:none;display:none\}\}/);
  for (const k of ["fav_add", "fav_saved", "fav_on", "fav_off", "hfav_none", "nfav_none"]) assert.equal((data.match(new RegExp(`\\b${k}:"`, "g")) || []).length, 2, k);
});

test("glass: the page behind a sheet is lightly frosted, not heavily blurred", () => {
  assert.match(css, /\.scrim,\.scrim\.blur\{background:linear-gradient\([^}]*backdrop-filter:blur\(4px\) saturate\(1\.6\) brightness\(1\.03\)\}/);
  assert.match(css, /:root\[data-glass="solid"\] \.scrim\{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba\(5,15,12,\.5\)\}\n\}\n\/\* Favourite hearts/);
});

test("Farewell Sermon icon redrawn: Mount Arafat with a speech bubble", () => {
  assert.match(app, /^  farewell: '<path d="M2 20\.5h20"\/>[^\n]*drawn here: Mount Arafat with a speech bubble/m);
  assert.match(read("tools/icons/build.py"), /"farewell": \("c", '<path d="M2 20\.5h20"\/>/);
});

test("deep links: reminders and widgets open their card", () => {
  for (const [ch, g] of [["pray", "today"], ["forb", "forb"], ["thu", "quran"], ["nafl", "extra"], ["gentle", "today"]]) assert.ok(app.includes(`ch: "${ch}", go: "${g}"`), ch);
  assert.match(app, /extra: \{ go: x\.go \|\| "today" \},/);
  assert.match(app, /addListener\("LocalNotifications", "localNotificationActionPerformed"/);
  assert.match(app, /const GO = \{ today: \["today", null\], times: \["today", "\.a-times"\], votd: \["today", "\.a-verse"\], forb: \["today", "\.a-forb"\], extra: \["today", "\.a-extra"\], quran: \["quran", "\.hero-q"\] \};/);
  const wd = read(J + "WidgetData.java"), wp = read(J + "WidgetsPlugin.java"), ma = read(J + "MainActivity.java");
  assert.match(read(J + "PrayerWidget.java"), /WidgetData\.open\(c, "times"\)/);
  assert.match(read(J + "VerseWidget.java"), /WidgetData\.open\(c, "votd"\)/);
  assert.match(wd, /i\.putExtra\(WidgetsPlugin\.GO, go\);/);
  assert.match(wp, /public void takeGo\(PluginCall call\)/); assert.match(wp, /g\.matches\("\[a-z\]\{1,12\}"\)/);
  assert.match(ma, /protected void onNewIntent\(Intent intent\) \{\s*\/\/[^\n]*\n\s*WidgetsPlugin\.fromIntent\(intent\);\s*super\.onNewIntent\(intent\);/);
  assert.match(css, /\.go-glow\{animation:go-glow 1\.6s ease-out\}/);
});

test("pages within a tab come forward; their data loads on press; lighter mode on smaller phones", () => {
  assert.match(app, /const dir = a === b && la !== lb \? \(lb > la && !back \? "in" : "out"\) :/);
  for (const k of ["in", "out"]) assert.ok(css.includes(`html[data-vt="${k}"]::view-transition-new(root)`), k);
  assert.match(app, /closest\('\[data-act="go"\]\[data-sub\]'\); if \(b\) need\(routeGroup/);
  assert.match(app, /return \(NATIVE \|\| phone\(\)\) && \(\(m && m <= 4\) \|\| \(c && c <= 4\)\);/);
  assert.match(app, /function liquidGlass\(\) \{\n  if \(LITE\) return;/);
  assert.match(css, /html\.lite\{--glass-blur:saturate\(140%\) blur\(10px\)\}/);
});
