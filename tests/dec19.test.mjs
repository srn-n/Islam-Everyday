// 19 Dec 2026 (owner): the bottom bar stays put on every page change, no black flash coming back from the background,
// Today again after 12 minutes away, and page changes that are fast but smooth.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css");

test("nothing can make the page wider than the screen (the bar used to drop and come back)", () => {
  assert.match(css, /\n\.shell\{overflow:clip;overflow-clip-margin:16px\}/);
});

test("the page left behind slides out while the new one slides in", () => {
  assert.match(app, /function pgLift\(dir\) \{/);
  assert.match(app, /if \(pgGhost\) \{ pgGhost\.remove\(\); pgGhost = null; \}/);
  assert.match(css, /\.pg-ghost\.gh-left\{animation:gh-l \.2s/);
  assert.match(css, /\.view\.pg-left\{animation:pg-l \.38s cubic-bezier\(\.2,\.8,\.2,1\) both\}/);
});

test("away: effects off while hidden, restored a moment after return; resume work waits", () => {
  assert.match(css, /html\.away \*,html\.away \*::before,html\.away \*::after\{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;animation-play-state:paused!important\}/);
  assert.match(app, /h\.classList\.add\("away"\)/);
  assert.match(app, /awayT = setTimeout\(\(\) => requestAnimationFrame\(\(\) => \{ h\.classList\.remove\("away"\);/);
});

test("after 12 minutes away the app starts from Today", () => {
  assert.match(app, /const AWAY_MS = 12 \* 60 \* 1000;/);
  assert.match(app, /if \(long && !\(R\.tab === "today" && isRoot\(R\)\)\) backHome\(\);/);
  assert.match(app, /TABS\.includes\(st\.tab\) && !\(st\.awayAt && Date\.now\(\) - st\.awayAt >= 12 \* 60 \* 1000\) \? st\.tab : "today"/);
});

test("Motion: Bubbly (default) and Fade only; Slide → Bubbly, Off → Fade", () => {
  assert.match(app, /MOTION = \["bubbly", "fade"\];/);
  assert.match(app, /if \(!MOTION\.includes\(st\.motion\)\) st\.motion = st\.motion === "off" \? "fade" : "bubbly";/);
  assert.match(css, /:root\[data-motion="fade"\] \.pg-ghost\{animation:gh-fade \.18s/);
});

test("light/dark: a button in the top bar, and 'Match phone's theme' in Settings hides it", () => {
  assert.match(app, /\$\{st\.mode === "system" \? "" : `<button type="button" class="icon-btn mode-btn" data-act="flipmode"/);
  assert.match(app, /case "matchmode": \{ const on = st\.mode !== "system", cur = schemeNow\(\);/); assert.match(app, /flipSw\(b, on, \(\) => \{ st\.mode = on \? "system" : cur; save\(\);/);
  assert.doesNotMatch(app, /segb\("setmode"/);
});
