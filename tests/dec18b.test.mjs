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
  assert.match(css, /:root\[data-motion="off"\] :is\(\.view\.pg-left,\.view\.pg-right,\.view\.pg-in,\.view\.pg-out\)\{animation:none\}/);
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
  assert.match(app, /if \(el\.id === "glass-lv"\) \{ glassSet\(\+el\.value\); save\(\); return; \}/);
  assert.match(app, /<div class="gs-stage" aria-hidden="true">/); assert.match(css, /\.gs-bar\{[^}]*backdrop-filter:blur\(calc\(var\(--v\) \* \.08px\)\)/); assert.match(css, /\.gs-lens\{[^}]*transition:left \.42s/);
  assert.match(data, /gl_liquid:"Liquid"/);
});
