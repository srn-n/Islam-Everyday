// 14 Dec 2026 (owner): a small pop-up beneath a calendar day to mark "I fasted", "I plan to fast" or a note, each
// shown in its own way on the calendar; and the prayer tracker's boxes drawn with the sign of each prayer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), data = read("assets/data.js");
const fn = n => app.slice(app.indexOf("function " + n), app.indexOf("\n}\n", app.indexOf("function " + n)) + 2);

test("calendar: the day's pop-up has the three choices, beneath the day, closed by the same day, outside or Escape", () => {
  const h = fn("calActHtml");
  assert.match(h, /data-act="calmark" data-v="d"/); assert.match(h, /data-act="calmark" data-v="f"/); assert.match(h, /data-act="calnote"/);
  assert.match(h, /id="ca-note"[^>]*maxlength="140"/);
  assert.match(app, /<div id="cal-act" class="cal-act" role="group" aria-labelledby="ca-h" hidden><\/div>/);
  const sa = fn("showAct"); assert.match(sa, /pop\.style\.top = \(r\.bottom - box\.top \+ 10\) \+ "px"/, "just beneath the day");
  assert.match(app, /if \(calActK === d\.k && !\$\("cal-act"\)\.hidden\) hideAct\(\); else showAct\(b\);/);
  assert.match(app, /if \(!e\.target\.closest\(".cal-act"\) && !e\.target\.closest\(".cal .c\[data-k\]"\)\) hideAct\(\);/);
  assert.match(app, /if \(e\.key === "Escape"\) \{ if \(calActK\) \{ hideAct\(true\); return; \}/);
  assert.doesNotMatch(fn("calDetail"), /fp-check/, "no tick box further down the page any more");
});

test("calendar: kept fasts for today and before, plans for today and after, never on Eid or Tashriq", () => {
  assert.match(app, /const forb = !!\(h && \(\(h\.m === 10 && h\.d === 1\) \|\| \(h\.m === 12 && h\.d >= 10 && h\.d <= 13\)\)\);/);
  const h = fn("calActHtml");
  assert.match(h, /noDone = i\.forb \|\| \(!i\.today && !i\.past\), noPlan = i\.forb \|\| i\.past/);
  const m = fn("calMark");
  assert.match(m, /if \(on\) \{ o\.d = true; delete o\.f; \}/); assert.match(m, /if \(on\) \{ o\.f = true; delete o\.d; \}/);
  assert.match(m, /const keep = new Set\(lastDays\(s, 120\)\)/, "the tracker's voluntary fast follows, while the tracker keeps the day");
  assert.match(app, /if \(k === "fast"\) \{ const o = Object\.assign\(\{\}, st\.fplan\[snap\.key\]\); if \(r\.done\) \{ o\.d = true; delete o\.f; \}/, "and the other way round");
  assert.match(app, /fasted = !!\(\(plan && plan\.d\) \|\| \(st\.xlog\[k\] && st\.xlog\[k\]\.fast\)\)/);
});

test("calendar: each mark its own look, in the theme's colours, with a legend", () => {
  assert.match(app, /const calCls = i => `\$\{i\.fasted \? " fd" : ""\}\$\{i\.planned \? " fp" : ""\}\$\{i\.note \? " fn" : ""\}`;/);
  assert.match(css, /\.cal \.c\.fd:not\(\.today\)\{background:linear-gradient\(180deg,var\(--surface\) 25%,color-mix\(in srgb,var\(--ok\) 22%,var\(--surface\)\) 100%\)/);
  assert.match(css, /\.cal \.c\.fp::before\{[^}]*border:1\.6px dashed var\(--accent\)/);
  assert.match(app, /\$\{i\.note \? '<i class="c-pen" aria-hidden="true"><\/i>' : ""\}<\/button>`;/, "a pen badge for a note");
  assert.match(css, /\.cal \.c-pen\{position:absolute;top:-5px;right:-5px;/);
  // second pass: the kept fast rings the small date with a tick, instead of a corner badge
  // the owner's choice: an eight-point star round the small date, outlined and softly filled, no tick
  assert.match(css, /\.cal \.c\.fd small\{position:relative;isolation:isolate;display:grid;place-items:center;width:30px;height:30px;/);
  assert.match(css, /\.cal \.c\.fd small::after\{z-index:-1;opacity:\.2;-webkit-mask:url\("data:image\/svg\+xml[^"]*rotate\(45 12 12\)/);
  assert.doesNotMatch(css, /\.cal \.c\.fd::before/);
  for (const k of ["lg-fd", "lg-fp", "lg-fn c-pen"]) assert.ok(app.includes(`class="${k}"`), k);
});

test("calendar: words in English and Bangla", () => {
  for (const k of ["ca_done", "ca_plan", "ca_note", "ca_fasted", "ca_close", "ca_ok", "ca_open", "ca_done_on", "ca_done_off", "ca_forb", "ca_future", "ca_past", "fd_month"])
    assert.equal((data.match(new RegExp(`\\b${k}:"`, "g")) || []).length, 2, k);
});

test("tracker: art on the whole tracker card and the extra-worship card; lighter signs in each box", () => {
  assert.match(app, /<i class="fg-c p-\$\{p\}/);
  for (const p of ["fajr", "dhuhr", "asr", "maghrib", "isha"]) assert.match(css, new RegExp(`\\.fg-body \\.fg-c\\.p-${p}::after\\{-webkit-mask:url\\("data:image\\/svg\\+xml`));
  assert.match(css, /\.a-track::before\{[^}]*background:var\(--gold\);opacity:\.13/, "a rosette in the card's top right corner");
  assert.match(css, /\.a-extra::before\{[^}]*background:var\(--gold\);opacity:\.11/, "mihrab arches on the extra-worship card");
  assert.match(css, /\.fg-body \.fg-c\.on::after\{background:var\(--on-accent\);opacity:\.78\}/);
  assert.match(css, /@media \(prefers-contrast:more\)\{\.a-track::before,\.a-track::after,\.a-extra::before,\.a-extra::after\{display:none\}\}/);
  assert.doesNotMatch(css, /\.fg::before/);
});
