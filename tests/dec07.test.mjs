// 7 Dec 2026 (owner, before the production launch): "Read" on a verse lands on that verse, and The Farewell Sermon in More.
import test from "node:test";
import assert from "node:assert/strict";
import { read, loadBrowser } from "./helpers.mjs";

const app = read("assets/app.js"), css = read("assets/app.css"), sw = read("sw.js"), D = loadBrowser("assets/data.js").DINSATHI.I18N;
const F = loadBrowser("assets/farewell.js").IE_FAREWELL;
const he = (id, l) => JSON.parse(read(`tools/farewell/hadeethenc/${id}-${l}.json`));

test("Read on a verse: the page-change callback keeps the verse instead of jumping back to the top", () => {
  // the reader clears R.ayah while painting, so go() must decide from the target it saved before the paint
  assert.match(app, /const tgt = next\.ayah;[^\n]*\n  paint\(prev, \(\) => \{ if \(!tgt\) window\.scrollTo\(0, 0\); \}\);/);
  assert.doesNotMatch(app, /paint\(prev, \(\) => \{ if \(!R\.ayah\) window\.scrollTo\(0, 0\); \}\);/);
  assert.match(app, /function ayahTo\(a\) \{/);
  assert.match(app, /else \{ ayahTo\(R\.ayah\); el\.classList\.add\("mark"\); \}/);
  assert.match(app, /\[0, 150, 400, 900\]\.forEach\(ms => setTimeout\(fix, ms\)\)/); // corrects if the page above moved
  assert.match(app, /Math\.abs\(scrollY - last\) > 4/); // ...unless the reader has scrolled
});

test("Farewell Sermon: in More after the Qibla compass, its own lazy file, offline", () => {
  assert.match(app, /\["farewell", "farewell", t\("fsm_s"\)\], \["calendar"/);
  assert.match(app, /farewell: \["farewell"\]/);
  assert.match(app, /farewell: "farewell" \}\[r\.sub\]/);
  assert.match(app, /const SUBS = \[[^\]]*"farewell"/);
  assert.match(app, /farewell: vFarewell,/);
  assert.match(app, /farewell: window\.IE_FAREWELL[,}]/);
  assert.match(sw, /"assets\/farewell\.js"/);
  assert.doesNotMatch(read("index.html"), /farewell\.js/, "not on the first screen");
  for (const l of ["en", "bn"]) for (const k of ["fsm_title", "fsm_s"]) assert.ok(D[l][k], `${l}.${k}`);
  for (const l of ["en", "bn"]) for (const k of ["fsm_brief", "fsm_full", "fsm_full_en", "fsm_scholars"]) assert.ok(F.I18N[l][k], `${l}.${k}`);
  assert.match(css, /\.fw-full mark\{/);
  // the page is drawn by the lazy file (tools/farewell/view.js), so the first screen carries none of it
  assert.match(app, /const vFarewell = \(\) => window\.IE_FAREWELL \? window\.IE_FAREWELL\.view\(\{ t, esc, back, bn: bn\(\), lang: st\.lang \}\) : vMore\(\);/);
  assert.doesNotMatch(app, /fsm_brief|fw-pts/);
  const I = Object.assign({}, D.en, F.I18N.en), html = F.view({ t: k => I[k] || k, esc: x => String(x), back: () => "", bn: false, lang: "en" });
  assert.match(html, /<mark>Your lives and your property/);
  assert.match(html, /The Farewell Sermon/); assert.match(html, /an-Nawawi/); assert.match(html, /Ibn Hajar/);
  const Ib = Object.assign({}, D.bn, F.I18N.bn), hb = F.view({ t: k => Ib[k] || k, esc: x => String(x), back: () => "", bn: true, lang: "bn" });
  assert.match(hb, /বিদায় হজের ভাষণ/); assert.match(hb, /পুরো বর্ণনা পড়ুন \(ইংরেজিতে\)/); assert.match(hb, /নিশ্চয় যামানা/);
});

test("Farewell Sermon: narrations are HadeethEnc's published texts, unchanged", () => {
  const a = he(10622, "en");
  assert.equal(F.ARAFAH.text.join(""), a.hadeeth.normalize("NFC")); // split only to highlight, nothing cut
  assert.match(F.ARAFAH.text[1], /^Your lives and your property/);
  assert.match(F.ARAFAH.text[1], /O Allah, bear witness!'$/);
  assert.match(F.ARAFAH.text[1], /Allah’s Book/);
  for (const l of ["en", "bn"]) {
    const n = he(10104, l);
    assert.equal(F.NAHR.text[l], n.hadeeth.normalize("NFC"));
    assert.equal(F.NAHR.att[l], n.attribution.normalize("NFC"));
    assert.equal(F.NAHR.grade[l], n.grade.normalize("NFC"));
  }
  for (const x of [a, he(10104, "en")]) { assert.match(x.attribution, /Muslim|Bukhari/); assert.match(x.grade, /^Authentic/); }
  assert.ok(F.ARAFAH.refs.some(([u]) => u === "https://sunnah.com/muslim:1218a"));
  assert.ok(F.NAHR.refs.some(([u]) => u === "https://sunnah.com/bukhari:4406"));
  assert.match(F.TASHRIQ.ref.en, /Musnad Ahmad 23489/);
  assert.match(F.TASHRIQ.note.en, /our own words/);
});

test("Farewell Sermon: English and Bangla for every summary, two scholars, no Arabic, honest labels", () => {
  const both = o => assert.ok(o && o.en && o.bn && /[ঀ-৿]/.test(o.bn), JSON.stringify(o).slice(0, 80));
  [F.INTRO, F.ARAFAH.title, F.ARAFAH.note, F.NAHR.title, F.NAHR.note, F.TASHRIQ.meaning, F.TASHRIQ.note, F.POPULAR.title, F.POPULAR.body, F.REVIEW].forEach(both);
  F.ARAFAH.points.forEach(both);
  assert.equal(F.SCHOLARS.length, 2);
  assert.match(F.SCHOLARS[0].name.en, /an-Nawawi/); assert.match(F.SCHOLARS[1].name.en, /Ibn Hajar/);
  for (const s of F.SCHOLARS) { both(s.name); both(s.book); assert.ok(s.points.length >= 5); s.points.forEach(both); }
  assert.doesNotMatch(JSON.stringify([F.INTRO, F.ARAFAH.points, F.SCHOLARS, F.POPULAR, F.TASHRIQ]), /[؀-ۿ]/, "no Arabic on this page");
  assert.match(F.REVIEW.en, /Not reviewed by a qualified scholar/);
  assert.match(F.POPULAR.body.en, /Book of Allah/); // Sahih Muslim's wording, kept apart from the Muwatta/Sirah wording
});

test("version: code at least 5 (1.0.2 went to Play); the feedback email reports the version name", () => {
  const g = read("android-app/android/app/build.gradle");
  assert.ok(+g.match(/versionCode (\d+)/)[1] >= 5); // exact values: the newest dated test (dec11)
  assert.match(app, new RegExp(`const APPV = "${g.match(/versionName "([\d.]+)"/)[1].replace(/\./g, "\\.")}"`));
});
