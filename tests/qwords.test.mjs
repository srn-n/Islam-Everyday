// Words of the Qur'an (24 Dec 2026). The rule this page rests on: no meaning is written by the app. Every one stands, letter
// for letter, in the published translation of the verse beside it, and the Arabic word is in that verse.
import test from "node:test"; import assert from "node:assert/strict";
import { read, loadBrowser } from "./helpers.mjs";
const D = loadBrowser("assets/qwords-data.js").IE_QWORDS_DATA, RW = loadBrowser("assets/en-rwwad.js").IE_RWWAD;
const js = read("assets/qwords.js").toString(), app = read("assets/app.js").toString(), sw = read("sw.js").toString();
const strip = t => t.replace(/\s*\[[\d০-৯]+\]/g, "");
const cache = {}, file = (l, s) => cache[l + s] || (cache[l + s] = (j => Array.isArray(j) ? j : j.t)(JSON.parse(read(`data/quran/${l}/${String(s).padStart(3, "0")}.json`).toString())));
const verse = (l, r) => { const [s, a] = r.split(":"); return file(l, +s)[a - 1]; };
const en = r => { const [s, a] = r.split(":"), x = RW.get(+s, +a); return x ? strip(x[0]) : strip(D.X[r] || ""); };
const words = r => D.T[r][0].split(" ").filter(Boolean);

test("every meaning is printed in the published translation of its verse", () => {
  assert.equal(D.W.length, 139); assert.equal(new Set(D.W.map(w => w[0])).size, 139);
  for (const [id, ch, , te, tb, n, m, [er], b, [br]] of D.W) {
    assert.ok(D.CH.includes(ch), id); assert.ok(te && tb && n > 0, id);
    assert.ok(new RegExp("(^|[^A-Za-z])" + m + "(?![A-Za-z])").test(en(er)), `${id}: ${m} in ${er}`);
    assert.ok(strip(verse("bn", br)).normalize("NFC").includes(b.normalize("NFC")), `${id}: ${b} in ${br}`);
  }
});
test("verse texts are the app's own Qur'an data, unchanged", () => { for (const r in D.T) { assert.equal(D.T[r][0], verse("ar", r), r); assert.equal(D.T[r][1], verse("bn", r), r); } });
test("each word's place exists in its verses, and the examples have English text", () => {
  for (const w of D.W) for (const at of [w[2], w[7], w[9], ...w[11]]) for (const k of at.slice(1)) assert.ok(words(at[0])[k - 1], `${w[0]} ${at}`);
  for (const w of D.W) for (const e of w[11]) assert.ok(en(e[0]), `${w[0]} ${e[0]}`);
});
test("the prayer surahs are covered word by word", () => { const ids = new Set(D.W.map(w => w[0]));
  assert.deepEqual(Object.keys(D.VV).sort(), ["1", "112", "113", "114"]);
  for (const s in D.VV) for (const [r, l] of D.VV[s]) { assert.equal(l.length, words(r).length, r); l.forEach(i => assert.ok(ids.has(i), r)); } });
test("it says where it comes from and that no scholar has reviewed it, in both languages", () => {
  for (const x of ["hasn't been reviewed by a scholar", "not tafsir or rulings", "কোনো আলেম এখনো যাচাই করেননি", "Rowwad Translation Center", "Kais Dukes", "corpus.quran.com"]) assert.ok(js.includes(x), x);
  const about = read("assets/legal.js"); assert.ok(about.includes('["Qur\'an words", "139 words') && about.includes('["কুরআনের শব্দ", "বারবার আসা ১৩৯টি')); });
test("no claim of understanding, and no points, timers or streaks", () => { const text = js.slice(js.indexOf("const I18N"), js.indexOf("if (!D) return"));
  assert.doesNotMatch(text, /\bunderstand\b|\bstreak|\bscore|\bpoints\b|\d+ ?%/i); assert.doesNotMatch(js, /setInterval|new Audio|\bfx\(|burst\(/); });
test("both languages have the same strings", () => { const g = { window: { IE_QWORDS_DATA: D } }; new Function("window", js)(g.window); const I = g.window.IE_QWORDS.I18N; assert.deepEqual(Object.keys(I.en).sort(), Object.keys(I.bn).sort()); });
test("it loads on demand, works offline and is reachable", () => {
  assert.match(app, /words: \["qwords-data", "qwords"\]/); assert.ok(sw.includes('"assets/qwords-data.js", "assets/qwords.js"')); assert.doesNotMatch(read("index.html").toString(), /qwords/);
  assert.ok(app.includes('["words_nav", "words", "quran/words"]')); });
test("damaged saved progress is dropped, good progress kept; it runs outside the settings try block", () => {
  const i = app.indexOf("st.qw = st.qw &&"), j = app.indexOf("let saveT = 0"); assert.ok(i > app.indexOf("} catch (e) {}\n// 24 Dec 2026: Qur'an words") && i < j);
  const run = st => { new Function("st", app.slice(i, j))(st); return st; };
  assert.deepEqual(run({ qw: { rabb: [1, 20000], bad: "x", "../x": [1, 1], nur: [9, 1] }, qwN: 7 }), { qw: { rabb: [1, 20000] }, qwN: 5 });
  assert.deepEqual(run({ qw: [], qwN: 3 }), { qw: {}, qwN: 3 }); });
test("small parts joined to a word are named in both languages; the meaning itself stays the published one", () => {
  const keys = new Set(D.W.flatMap(w => w[12])); assert.ok(keys.size >= 10);
  for (const k of keys) assert.equal((js.match(new RegExp("[{ ]" + k + ": \"", "g")) || []).length, 2, k);
  const j = id => D.W.find(w => w[0] === id)[12].join();
  assert.equal(j("qulub"), "our"); assert.equal(j("jannah"), "my"); assert.equal(j("yarzuq"), "wa,him"); assert.equal(j("udu"), "me"); assert.equal(j("ihdina"), "");
  assert.ok(D.W.find(w => w[0] === "nimah")[3].startsWith("bi "), "the sound guide matches the form shown");
});
