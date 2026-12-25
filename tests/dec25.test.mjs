// 25 Dec 2026: Today's first card has an entrance of its own on phones and in the app (it used to fade in as one dark block).
import test from "node:test"; import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const css = read("assets/app.css").toString(), app = read("assets/app.js").toString();
const blk = css.slice(css.indexOf("/* Today's first card on phones"), css.indexOf("/* Filter rows (All, Saved"));

test("Today's card: phones and the app only; the card rises, the scenery settles, the lines follow in turn", () => {
  assert.match(blk, /@media \(pointer:coarse\)\{\n  \.view\.enter>\.a-hero\{/);
  assert.match(blk, /\.view\.enter \.sky-body>\*\{animation:hero-line/); assert.match(blk, /:is\(\.sky-photo,\.sky-land,\.sky-clouds\)/);
  assert.match(app, /class="sky a-hero"/); assert.match(app, /class="sky-body"/);
});
test("Today's card: only transform and opacity move, it is solid within .15 s and everything is in place within a second", () => {
  for (const [, k] of blk.matchAll(/@keyframes hero-[a-z]+\{(.*)\}/g)) assert.doesNotMatch(k.replace(/opacity:[\d.]+|transform:[^;}]+|from|to|[{};]/g, ""), /\S/);
  const show = +blk.match(/hero-show (\.\d+)s/)[1]; assert.ok(show <= .15);
  const [, d] = blk.match(/hero-line (\.\d+)s/), [, s] = blk.match(/hero-sky (\.\d+)s/); assert.ok(+d + .02 + 6 * .045 < 1 && +s < 1);
});
test("Today's card: Fade has no movement; Motion off and reduced motion have none at all", () => {
  assert.match(blk, /data-motion="fade"\] \.view\.enter :is\(\.a-hero,\.sky-photo,\.sky-land,\.sky-clouds\)\{animation:none\}/);
  assert.match(blk, /data-motion="off"\] \.view\.enter :is\(\.a-hero,\.a-hero \*\)\{animation:none\}/);
  assert.match(blk, /prefers-reduced-motion:reduce\)\{\.view\.enter :is\(\.a-hero,\.a-hero \*\)\{animation:none!important\}\}/);
});

test("bars: clear glass, clearer the further the slider goes; labels keep a halo; the bend never folds over itself", () => {
  const at = k => +css.match(new RegExp(k + "\\{--lg-tint-p:(\\d+)%"))[1];
  const mid = at("  :root"), hi = at(':root\\[data-glass="high"\\]'), lo = at(':root\\[data-glass="subtle"\\]');
  assert.ok(hi < mid && mid < lo && mid <= 15, `${hi} ${mid} ${lo}`);
  assert.match(css, /:is\(nav\.tabs button,\.top \.hdate\)\{text-shadow:/);
  const bend = Function("lv", "more", "return " + app.match(/const lgBend = \(lv, more\) => ([^;]+);/)[1]);
  assert.equal(bend(30, 0), 0); assert.ok(bend(62, 0) > 15);
  for (const [id, more] of [["lg-top", 0], ["lg-tabs", 3]]) { const band = +app.match(new RegExp(`one\\("${id}", document\\.querySelector\\("[^"]+"\\), (\\d+), lgBend`))[1]; assert.ok(bend(100, more) / band <= .9, id); }
});
