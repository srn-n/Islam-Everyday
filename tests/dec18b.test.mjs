// 18 Dec 2026, later (owner): page changes glide by themselves (no View Transition pictures, so no square corners
// round the glass bars), a Bubbly motion setting with a wave on More, and the glass as a slider.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), data = read("assets/data.js");

test("page changes: drawn once in place, no page pictures; phones and the app use the website's own animation", () => {
  assert.doesNotMatch(app, /document\.startViewTransition\(/);
  // 24 Dec 2026 (owner): one rule for every screen, and nothing for phones that changes it
  assert.match(css, /\n\.view\.enter>\*\{animation:rise \.5s var\(--ease\) both;animation-delay:calc\(var\(--i,0\)\*45ms\)\}/);
  assert.equal((css.match(/\.view\.enter>\*\{animation:/g) || []).length, 4, "website rule, Fade, off, reduced motion");
  assert.doesNotMatch(css, /pg-left|pg-right|rise-b/); assert.doesNotMatch(app, /pg-left|viaVT/);
});

test("rows of chips leave room for the hover lift and the focus ring", () => {
  assert.match(css, /\n\.chips\{[^}]*overflow-x:auto;[^}]*margin:-5px -16px;padding:5px 16px/);
});

test("Bubbly motion: a springier glide and the More sections floating up in a wave", () => {
  assert.match(app, /MOTION = \["bubbly", "fade"\]/);
  assert.match(app, /st\.motion === "bubbly" && !reduce && R\.tab === "more" && !R\.sub/);
  assert.match(css, /\.card\.menu\.wave>li\{animation:menu-wave/);
  assert.match(data, /mo_bubbly:"Bubbly"/); assert.match(data, /mo_bubbly:"বাবলি"/);
});

test("glass slider: 0 solid to 100 liquid; exact old look at the old steps; the bend follows it", () => {
  assert.match(app, /const GLASS_AT = \{ solid: 0, subtle: 30, balanced: 62, high: 100 \};/);
  assert.match(app, /const glassOf = lv => lv <= 0 \? "solid" : lv < 40 \? "subtle" : lv < 80 \? "balanced" : "high";/);
  assert.match(app, /<input type="range" id="glass-lv" min="0" max="100"/);
  
  assert.match(app, /<div class="gs-stage" aria-hidden="true">/); assert.match(css, /\.gs-bar\{[^}]*backdrop-filter:blur\(calc\(var\(--v\) \* \.08px\)\)/); assert.match(css, /\.gs-mv\{[^}]*transform:translate3d\(calc\(var\(--v\) \* 1%\),0,0\);\n  transition:transform \.42s/); assert.match(app, /glassSet\(\+el\.value, true\); save\(\);/);
  assert.match(data, /gl_liquid:"Liquid"/);
});

test("Settings and About & sources use the full width on wide screens, like every other section", () => {
  assert.doesNotMatch(css, /\.v-settings>\*,\.v-about>\*\{max-width:760px/);
  assert.match(css, /\.gs-track\{position:relative;height:34px;overflow:clip;overflow-clip-margin:12px\}/);
});

test("glass slider: the app's own bars take the new glass on release, not every frame", () => {
  assert.match(app, /if \(!glassDrag\) glassApply\(\);/);
  assert.match(app, /\["pointerup", "pointercancel"\]\.forEach\(k => document\.addEventListener\(k, glassUp, true\)\);/);
});

test("Volume and Arabic text size: expressive split sliders that move in fine steps", () => {
  assert.match(app, /const XS = \{ vol: \{ min: 0, max: 100, step: 1,/);
  assert.match(app, /"ar-size": \{ min: 0\.8, max: 1\.6, step: 0\.01,/);
  assert.match(app, /\$\{xSlider\("vol", t\("vol"\)\)\}/);
  assert.doesNotMatch(app, /step="0\.1"|step="5"/);
  assert.match(css, /\.xs-mv\{[^}]*transform:translate3d\(calc\(var\(--p\) \* 1%\),0,0\)/);
});

test("Settings scenes on wide screens share the rows evenly", () => {
  assert.match(css, /\.v-settings \.sc-grid\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\);gap:8px\}/);
});
