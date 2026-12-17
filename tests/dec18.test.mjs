// 18 Dec 2026 (owner): the website's top edge fades only beside the bar's upper part; every prayer reminder checked
// against its prayer (second opinion sought and agreed); smoother More → Today; push and pop for pages within a tab.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css");
const box = { self: {} }; vm.createContext(box); vm.runInContext(read("assets/heroes.js"), box); vm.runInContext(read("assets/remind.js"), box);
const H = box.self.IE_HEROES, RM = box.self.IE_REMIND;
const refs = L => L.map(x => x.k === "q" ? `Q${x.s}:${x.a}` : x.url);

test("obligatory prayer lists keep to the obligatory prayer (voluntary-prayer texts moved out)", () => {
  const all = Object.entries(H.PRAYER).filter(([k]) => k !== "forenoon").flatMap(([, L]) => refs(L));
  for (const u of ["muslim:725a", "tirmidhi:478", "tirmidhi:428", "bukhari:1183", "Q62:10"]) assert.ok(!all.some(r => r.includes(u)), u);
});

test("additions are in the right lists, with the agreed references", () => {
  const has = (k, u) => assert.ok(refs(H.PRAYER[k]).some(r => r.includes(u)), k + " " + u);
  has("fajr", "Q89:1"); has("fajr", "bukhari:547"); has("fajr", "muslim:656a");
  has("dhuhr", "Q17:78"); has("dhuhr", "bukhari:547");
  has("asr", "Q20:130"); has("asr", "bukhari:550");
  has("maghrib", "bukhari:559"); has("isha", "muslim:612a");
  has("jumuah", "bukhari:934"); has("jumuah", "abudawud:1052"); has("jumuah", "muslim:854a");
  has("forenoon", "Q93:1"); has("forenoon", "muslim:720"); has("forenoon", "Q33:41"); has("forenoon", "muslim:2692"); has("forenoon", "bukhari:6306");
  assert.ok(!refs(H.PRAYER.forenoon).some(r => /bukhari:1178|muslim:748/.test(r)), "the other Duha reports stay with the Duha reminder");
  const n = refs(RM.NIGHT), d = refs(RM.DUHA);
  for (const u of ["Q39:9", "Q3:17", "bukhari:1137", "muslim:757a"]) assert.ok(n.some(r => r.includes(u)), u);
  for (const u of ["bukhari:1176", "tirmidhi:475", "muslim:720"]) assert.ok(d.some(r => r.includes(u)), u);
  // every Qur'an line carries the unchanged Rowwad text; every list long enough for daily variety
  for (const L of [...Object.values(H.PRAYER), RM.NIGHT, RM.DUHA]) { assert.ok(L.length >= 5); for (const x of L) if (x.k === "q") assert.ok(x.en.length && x.ar.length && x.bn.length); }
});

test("pages within a tab push in and pop back without scaling (no blur)", () => {
  assert.match(css, /html\[data-vt="in"\]::view-transition-new\(root\)\{animation:vt-push-n/);
  assert.match(css, /html\[data-vt="out"\]::view-transition-old\(root\)\{animation:vt-pop-o[^}]*z-index:1/);
  assert.match(css, /@keyframes vt-pop-o\{to\{transform:translateX\(100%\)\}\}/);
  assert.doesNotMatch(css, /@keyframes vt-out-n\{from\{opacity:0;transform:scale/);
});

test("Today's sun waits for the slide to finish before gliding", () => {
  assert.match(app, /if \(vt && !force\) \{ const t = vt; t\.finished\.then\(/);
});
