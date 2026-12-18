// 18 Dec 2026, later (owner): page changes glide by themselves (no View Transition pictures, so no square corners
// round the glass bars), a Bubbly motion setting with a wave on More, and the glass as a slider.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), data = read("assets/data.js");

test("page changes: drawn once in place, then glide; the bars stay live glass", () => {
  assert.doesNotMatch(app, /document\.startViewTransition\(/);
  assert.match(app, /const v = \$\("view"\); v\.classList\.remove\(\.\.\.PG\); void v\.offsetWidth; v\.classList\.add\("pg-" \+ dir\);/);
  for (const k of ["pg-l", "pg-r", "pg-in", "pg-out"]) assert.match(css, new RegExp("@keyframes " + k + "\\{from\\{opacity:0;transform:translate3d\\("));
  assert.match(css, /:root\[data-motion="off"\] :is\(\.view\.pg-left,\.view\.pg-right,\.view\.pg-in,\.view\.pg-out,\.pg-ghost\)\{animation:none\}/);
});

test("Bubbly motion: a springier glide and the More sections floating up in a wave", () => {
  assert.match(app, /MOTION = \["off", "subtle", "bubbly", "fade"\]/);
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
  assert.match(css, /\.v-settings \.sc-card\{flex:1 1 calc\(\(100% - 32px\) \/ 5\);min-width:112px\}/);
});
