// Daily Ayah: the yearly schedule (180 days in Phase 5; 11 Dec 2026: 260 passages and the hadith days).
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadBrowser, quranMeta, read, json, pad } from "./helpers.mjs";

const V = loadBrowser("assets/votd.js").DINSATHI_VOTD;
const META = quranMeta().meta;
const key = (y, m, d) => V.entryFor(y, m, d).id;

// 11 Dec 2026 (owner): a yearly cycle. The 180 Phase 5 passages ("checked") stay, 80 more passages were added
// ("selected") and the rest of the year is hadith ("source", HadeethEnc), in one fixed shuffled order.
const Q = V.SCHEDULE.filter(e => e.k === "q"), HQ = V.SCHEDULE.filter(e => e.k === "h");
test("schedule: one entry per day of the cycle, unique ids, consecutive sequence numbers", () => {
  assert.equal(V.CYCLE, V.SCHEDULE.length);
  assert.equal(Q.length, 260, "260 Qur'an passages");
  assert.equal(V.CYCLE, 365, "a full year: 260 Qur'an + 105 hadith");
  assert.equal(V.SCHEDULE.filter(e => e.k === "h").length, 105, "105 hadith days");
  V.SCHEDULE.forEach((e, i) => {
    assert.equal(e.seq, i + 1, `sequence at ${i}`);
    assert.ok(["q", "h"].includes(e.k), e.id);
    for (const k of ["id", "theme", "review"]) assert.ok(e[k] != null && e[k] !== "", `${e.id}.${k}`);
  });
  for (const e of Q) { assert.match(e.id, /^d\d{3}$/); for (const k of ["s", "surah", "a", "b", "why"]) assert.ok(e[k] != null && e[k] !== "", `${e.id}.${k}`); }
  assert.equal(Q.filter(e => e.review === "checked").length, 180, "the reviewed Phase 5 passages are all still there");
  assert.equal(Q.filter(e => e.review === "selected").length, 80);
  for (const e of HQ) { assert.match(e.id, /^h\d{3}$/); assert.equal(e.review, "source"); assert.ok(Number.isInteger(e.he) && e.he > 0, e.id); }
  assert.equal(new Set(V.SCHEDULE.map(e => e.id)).size, V.CYCLE);
  assert.equal(new Set(HQ.map(e => e.he)).size, HQ.length, "no hadith twice");
});

test("schedule: every reference is a real, valid verse range and no passage repeats or overlaps", () => {
  const used = new Set();
  for (const e of Q) {
    assert.ok(e.s >= 1 && e.s <= 114, `${e.id} surah`);
    assert.equal(e.surah, META[e.s - 1][1], `${e.id} surah name`);
    assert.ok(e.a >= 1 && e.a <= e.b && e.b <= META[e.s - 1][3], `${e.id} range ${e.s}:${e.a}-${e.b}`);
    assert.ok(e.b - e.a < 8, `${e.id} is a short passage`);
    for (let k = e.a; k <= e.b; k++) { const v = e.s + ":" + k; assert.ok(!used.has(v), `${v} appears twice`); used.add(v); }
  }
});

test("schedule: Arabic, English, Bangla and the short tafsir exist for every verse of every entry", () => {
  const cache = {};
  const get = (l, s) => cache[l + s] || (cache[l + s] = json(`data/quran/${l}/${pad(s)}.json`));
  for (const e of Q) for (let k = e.a; k <= e.b; k++) {
    assert.ok(get("ar", e.s)[k - 1].trim(), `ar ${e.s}:${k}`);
    assert.ok(get("en", e.s)[k - 1].trim(), `en ${e.s}:${k}`);
    assert.ok(get("bn", e.s).t[k - 1].trim(), `bn ${e.s}:${k}`);
    assert.ok(get("bnt", e.s)[k - 1].trim(), `bnt ${e.s}:${k}`);
  }
});

test("schedule: every entry has one of the six themes, spread through the year; context notes in both languages", () => {
  assert.equal(V.THEMES.length, 6);
  for (const e of V.SCHEDULE) { const t = V.themeOf(e); assert.ok(t && t.en && t.bn, `${e.id} theme ${e.theme}`); }
  for (let i = 2; i < V.CYCLE; i++) { const a = V.SCHEDULE; assert.ok(!(a[i].theme === a[i - 1].theme && a[i].theme === a[i - 2].theme), `three ${a[i].theme} in a row at ${i + 1}`); }
  for (const t of V.THEMES) assert.ok(Q.filter(e => e.theme === t.id).length >= 40, t.id);
  const withCtx = Q.filter(e => e.ctx);
  assert.ok(withCtx.length >= 50);
  for (const e of withCtx) { assert.ok(e.ctx.en.length > 15 && e.ctx.bn.length > 10, e.id); }
  // passages that address the Prophet directly carry a context note (for example 93:3-5)
  for (const ref of ["93:3", "94:5", "39:53", "21:83", "5:32", "52:48", "68:48", "73:1", "3:43"]) { const [s, a] = ref.split(":").map(Number); assert.ok(Q.find(e => e.s === s && e.a === a).ctx, ref + " has a context note"); }
});

test("hadith days: every hadith entry has its HadeethEnc texts in Arabic, English and Bangla, unchanged", () => {
  const H = loadBrowser("assets/votd-hadith.js").IE_VOTD_HADITH;
  for (const e of HQ) {
    const x = H.get(e.he), f = l => json(`tools/votd/hadeethenc/${e.he}-${l}.json`);
    assert.ok(x, e.id);
    for (const l of ["en", "bn"]) { assert.equal(x[l], f(l).hadeeth.normalize("NFC")); assert.equal(x.att[l], f(l).attribution.normalize("NFC")); assert.equal(x.grade[l], f(l).grade.normalize("NFC")); }
    assert.equal(x.ar, f("ar").hadeeth.normalize("NFC"));
    assert.match(x.grade.en, /^Authentic|^Good/);
  }
});

test("deterministic: the same date gives the same entry on repeated calls, and different days differ", () => {
  for (let i = 0; i < 3; i++) assert.equal(key(2026, 10, 17), key(2026, 10, 17));
  assert.notEqual(key(2026, 10, 17), key(2026, 10, 18));
  assert.equal(V.entryFor(2026, 1, 1).seq, 1, "anchor is Day 1");
});

test("cycle: the last day of the cycle is followed by Day 1; dates before the anchor wrap the same way", () => {
  const C = V.CYCLE, at = n => { const d = new Date(Date.UTC(2026, 0, 1 + n)); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
  assert.equal(V.entryFor(...at(C - 1)).seq, C);
  assert.equal(V.entryFor(...at(C)).seq, 1);
  assert.equal(V.entryFor(2025, 12, 31).seq, C);  // the day before the anchor
  assert.equal(V.entryFor(...at(-C)).seq, 1);
  const seen = new Set(); for (let n = 0; n < C; n++) seen.add(key(...at(n)));
  assert.equal(seen.size, C, "every entry once per cycle: nothing repeats within the year");
});

test("calendar boundaries: month ends, leap days and year ends advance by exactly one entry", () => {
  const next = (y, m, d) => { const u = new Date(Date.UTC(y, m - 1, d + 1)); return [u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate()]; };
  for (const day of [[2028, 2, 28], [2028, 2, 29], [2027, 2, 28], [2026, 12, 31], [2026, 4, 30], [2026, 10, 3]]) {
    const a = V.entryFor(...day).seq, b = V.entryFor(...next(...day)).seq;
    assert.equal(b, a === V.CYCLE ? 1 : a + 1, `after ${day.join("-")}`);
  }
  assert.equal(V.dayNumber(2028, 3, 1) - V.dayNumber(2028, 2, 28), 2, "leap day counted");
});

test("no random choice anywhere in the Daily Ayah path; language does not change the entry", () => {
  const app = read("assets/app.js"), body = app.slice(app.indexOf("function votdBody"), app.indexOf("/* Moon drawn"));
  assert.doesNotMatch(read("assets/votd.js") + body, /Math\.random/);
  assert.match(app, /const vp = votdDay\(s\.c, s\.now\), v = votdPick = votdFor\(vp\.year, vp\.month, vp\.day\)/, "entry depends only on the city's local date (from 00:01)");
  assert.match(app, /const VOTD_LAG = 6e4, votdDay = \(c, now\) => zoneParts\(c\.zone, new Date\(now - VOTD_LAG\)\)/);
  assert.match(app, /function votdFor\(y, m, d\) \{[^]*?IE_VOTD_DAY\.pick\(wd\)[^]*?VOTD\.entryFor\(y, m, d\)/);
  assert.doesNotMatch(body, /slice\(|substr|…|text-overflow/, "whole passage shown");
  assert.match(body, /e\.ctx\[st\.lang\]/, "context note in the current language");
});

test("hadith days: none repeats a hadith from the Hadith page; removed items stay out (11 Dec 2026 review with ChatGPT)", () => {
  const page = read("assets/hadith.js");
  const pageIds = new Set((page.match(/hadeethenc[^"]*?(\d{3,6})/g) || []).map(x => x.match(/(\d{3,6})$/)[1]));
  assert.ok(pageIds.size >= 30, "Hadith page ids found");
  const ids = HQ.map(e => e.he);
  assert.equal(ids.filter(i => pageIds.has(i)).join(" "), "");
  // 3053 (women, easy to misread), 3344 (a Companion's words), 5522 (not a connected Bukhari/Muslim report), 8875, 4953,
  // 3645, 3580, 4244, 65046, 3570: dropped after review.
  for (const i of ["3053", "3344", "5522", "8875", "4953", "3645", "3580", "4244", "65046", "3570"]) assert.ok(!ids.includes(i), i);
});
