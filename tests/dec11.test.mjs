// 11 Dec 2026 (owner): widget pictures once a day, prayer-time lines reviewed (and the morning hero),
// the Verse for today as a yearly cycle with hadith days, Rowwad 1.0.22.
import test from "node:test";
import assert from "node:assert/strict";
import { read, loadBrowser } from "./helpers.mjs";

const app = read("assets/app.js"), J = "android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/";
const HR = loadBrowser("assets/heroes.js").IE_HEROES, V = loadBrowser("assets/votd.js").DINSATHI_VOTD;
const refs = k => HR.PRAYER[k].map(x => x.k === "q" ? `Q${x.s}:${x.a}` : x.ref.en);

test("widget pictures change once a day, at midnight, by the phone's own date", () => {
  const wd = read(J + "WidgetData.java");
  assert.match(wd, /long i = dayNo\(now\) % list\.length\(\);/);
  assert.match(wd, /c\.add\(java\.util\.Calendar\.DAY_OF_MONTH, 1\);/, "next change: the coming midnight");
  assert.doesNotMatch(wd, /optLong\(2\) <= now\) n\+\+/, "no step at each prayer time");
  assert.match(read(J + "PrayerWidget.java"), /if \(pc > 0 && \(next <= 0 \|\| pc < next\)\) next = pc;/);
});

test("prayer lines (review): Surah Al-Asr is not an Asr-prayer line; Isha has no bedtime hadith", () => {
  assert.ok(!refs("asr").includes("Q103:1"), "103 swears by time, not the Asr prayer");
  assert.ok(!refs("asr").includes("Sahih Muslim 251"));
  assert.ok(refs("asr").includes("Sahih Muslim 608"));
  assert.ok(!refs("isha").includes("Sahih al-Bukhari 247"));
  assert.ok(refs("isha").includes("Sunan Abi Dawud 421"));
  for (const k of ["fajr", "dhuhr", "asr", "maghrib", "isha", "jumuah"]) assert.ok(HR.PRAYER[k].length >= 8, k);
});

test("from sunrise to Dhuhr the Today hero shows the forenoon lines, not the coming Dhuhr's", () => {
  assert.ok(HR.PRAYER.forenoon.length >= 4);
  assert.equal(JSON.stringify(refs("forenoon").slice(0, 2)), JSON.stringify(["Q93:1", "Sahih Muslim 720"]));
  assert.match(app, /x = !cur && nx && nx\.k === "dhuhr" && HR && HR\.PRAYER\.forenoon \? HR\.forPrayer\("forenoon", dayNoD\(nx\.D\)\)/);
});

test("Verse for today: hadith days load their texts on demand; explanations are off the first screen", () => {
  assert.match(app, /votden: \["votd-en"\], votdh: \["votd-hadith"\]/);
  assert.match(app, /if \(e\.k === "h"\) return votdHadith\(e,/);
  assert.match(app, /if \(e\.k === "h"\) await need\("votdh"\); else await qEnsure\(e\.s\);/, "widgets get the hadith text too");
  assert.match(app, /\$\{t\(v\.k === "h" \? "hdotd" : "votd"\)\}/);
  assert.match(read("sw.js"), /"assets\/votd-hadith\.js"/);
  assert.doesNotMatch(read("assets/boot-load.js"), /votd-en/);
  assert.equal(V.SCHEDULE.filter(e => e.k === "q").length, 260);
});

test("Rowwad 1.0.22 everywhere it is copied (Verse for today, heroes, women, share, Ayat al-Kursi)", () => {
  const RW = loadBrowser("assets/en-rwwad.js").IE_RWWAD, D = loadBrowser("assets/data.js").DINSATHI;
  assert.equal(RW.META.version, "1.0.22");
  const ak = D.DUAS.find(d => d.read && d.read[0] === 2 && d.read[1] === 255);
  assert.equal(ak.en, RW.get(2, 255)[0]); assert.equal(ak.fe, RW.get(2, 255)[1]);
  for (const f of ["assets/heroes.js", "assets/women.js", "assets/share.js"]) assert.match(read(f), /1\.0\.22/, f);
});

test("version: versionName is 1.<tens>.<units> of versionCode (owner, 12 Dec 2026: code 10 = 1.1.0); the feedback email reports the same", () => {
  const g = read("android-app/android/app/build.gradle");
  const code = +g.match(/versionCode (\d+)/)[1], name = g.match(/versionName "([^"]+)"/)[1];
  assert.ok(code >= 7, "1.0.3 (code 6) went to Play");
  assert.equal(name, `1.${Math.floor(code / 10)}.${code % 10}`);
  assert.ok(app.includes(`const APPV = "${name}"`));
});

test("UI rework (11 Dec 2026, owner): section icons from Islamicons + Phosphor duotone (MIT), on lit tiles", () => {
  const css = read("assets/app.css");
  for (const [k, n] of [["today", "mosque"], ["quran", "rehal"], ["hadith", "hadith-book"], ["duas", "dua"], ["guide", "prayer-mat"], ["hcal", "hijri-calendar"], ["qibla", "qibla-compass"]])
    assert.ok(app.includes(`  ${k}: '`) && app.includes(`// Islamicons: ${n}`), k);
  assert.match(app, /^  farewell: '<path[^\n]*drawn here: Mount Arafat with a speech bubble/m); // 17 Dec 2026: redrawn
  for (const n of ["squares-four", "gear-six", "envelope-open", "chat-circle-dots", "shield-check", "file-text"]) assert.ok(app.includes(`// Phosphor duotone: ${n}`), n);
  assert.match(read("assets/icons-licenses/Islamicons-MIT.txt"), /MIT License[^]*Nureddin Haji/);
  assert.match(read("assets/icons-licenses/Phosphor-MIT.txt"), /MIT License[^]*Phosphor Icons/);
  assert.match(css, /svg \.ph\{fill:currentColor;stroke:none\}/);
  assert.match(css, /\.menu \.ic\{--tc:/); assert.match(app, /<span class="ic ic-\$\{k\}">/);
  for (const k of ["info", "mail", "calendar"]) assert.ok(new RegExp(`^  ${k}: '<`, "m").test(app), "generic glyph kept: " + k);
});

test("UI rework: liquid glass bars (Chromium refraction map, CSS material elsewhere, solid fallbacks)", () => {
  const css = read("assets/app.css"), g = css.slice(css.indexOf("/* ---------- Liquid glass bars"));
  assert.match(g, /html\.lg-refract:not\(\.landing\):not\(\[data-glass="solid"\]\):not\(\[data-glass="subtle"\]\) nav\.tabs\{-webkit-backdrop-filter:url\(#lg-tabs\)/);
  assert.match(g, /prefers-reduced-transparency:reduce/);
  assert.match(g, /mask-composite/);
  const f = app.slice(app.indexOf("function liquidGlass"), app.indexOf("/* Segmented controls"));
  assert.match(f, /feDisplacementMap in="SourceGraphic" in2="m"/); assert.match(f, /CSS\.supports\("backdrop-filter", "url\(#a\) blur\(1px\)"\)/);
  assert.match(f, /LGL\.sz\[id\] === w \+ "x" \+ h/, "the map is rebuilt only when a bar's size changes");
});
