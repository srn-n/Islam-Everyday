// 24 Dec 2026: the day / night switch in the top bar.
import test from "node:test"; import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js").toString(), css = read("assets/app.css").toString(), data = read("assets/data.js").toString();
const dn = app.match(/const DN = ([^]*?)\}\)\(\);/)[1];

test("day/night: a real switch, always in the top bar, named and with its state", () => {
  assert.match(dn, /<button type="button" class="dn" role="switch" data-act="flipmode">/); assert.match(dn, /class="dn-t" aria-hidden="true"/);
  assert.match(app, /setA\(n, "aria-label", t\("md_night"\)\); setA\(n, "aria-checked", String\(schemeNow\(\) === "dark"\)\);/);
  assert.equal((data.match(/md_night:"/g) || []).length, 2); assert.doesNotMatch(app, /mode-btn/);
});
test("day/night: its markup never depends on the theme, so the button stays in the page and turns round half way", () => {
  assert.doesNotMatch(dn, /schemeNow|st\.mode/); assert.match(app, /const DN = /);
  for (const k of ["c", "s", "k"]) assert.match(css, new RegExp('\\.dn\\[aria-checked="true"\\] \\.dn-' + k + "[{ ]"), k);
});
test("day/night: the switch and the page change together (25 Dec 2026), see dec25b", () => {
  assert.match(app, /case "flipmode": st\.mode = schemeNow\(\) === "dark" \? "light" : "dark"; save\(\); dnLive\(\); flipLook\(\); break;/);
  assert.doesNotMatch(app, /dnPage|dn-in"/);
});
test("day/night: rests after a while, and has no movement with reduced motion", () => {
  assert.match(css, /\.dn:not\(\.live\) \.dn-c svg[^{]*\{animation-play-state:paused!important\}/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{\.dn \*\{transition:none!important;animation:none!important\}/);
  assert.match(css, /\.dn\{[^}]*min-height:44px/);
});
test("day/night: drawn like the section icons (25 Dec 2026): a tile, line drawings, no painted sun or moon", () => {
  assert.match(css, /\.dn-k\{[^}]*border-radius:11px;color:var\(--on-accent\)/); assert.match(css, /\.dn-k svg\{[^}]*stroke:currentColor;stroke-width:1\.6/);
  assert.doesNotMatch(css.slice(css.indexOf(".dn{--dt"), css.indexOf("@keyframes dn-tw")), /radial-gradient/);
});
