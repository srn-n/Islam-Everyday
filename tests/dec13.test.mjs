// 13 Dec 2026 (owner): the status bar in the chosen theme's colour from the first frame, and quick taps between
// sections never lost.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css");
const J = "android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/";
const main = read(J + "MainActivity.java"), plug = read(J + "AppearancePlugin.java");
const grounds = read("android-app/android/app/src/main/res/values/ground_themes.xml");

test("status bar: one ground style per theme, the same colours as the plugin's table", () => {
  const hex = n => "#" + n.toString(16).slice(2).toUpperCase();
  const lg = plug.match(/LIGHT_GROUND = \{ ([^}]+) \}/)[1].split(",").map(x => parseInt(x.trim()));
  const dg = plug.match(/DARK_GROUND = \{ ([^}]+) \}/)[1].split(",").map(x => parseInt(x.trim()));
  ["Sandstone", "Sage", "Sky"].forEach((n, i) => assert.match(grounds, new RegExp(`name="Ground\\.${n}" parent="">\\s*<item name="android:windowBackground">${hex(lg[i])}<`)));
  ["Jade", "Indigo", "Teal"].forEach((n, i) => assert.match(grounds, new RegExp(`name="Ground\\.${n}" parent="">\\s*<item name="android:windowBackground">${hex(dg[i])}<`)));
  assert.match(plug, /LIGHT_STYLE = \{ R\.style\.Ground_Sandstone, R\.style\.Ground_Sage, R\.style\.Ground_Sky \}/);
  assert.match(plug, /DARK_STYLE = \{ R\.style\.Ground_Jade, R\.style\.Ground_Indigo, R\.style\.Ground_Teal \}/);
});

test("status bar: the ground style goes over every theme set on the activity, and is painted again on changes", () => {
  assert.match(main, /onApplyThemeResource\(Resources\.Theme theme, int resid, boolean first\) \{\s*super\.onApplyThemeResource\(theme, resid, first\);[^]*?try \{ theme\.applyStyle\(AppearancePlugin\.groundStyle\(this\), true\)/);
  assert.match(main, /super\.onCreate\(savedInstanceState\);[^]*?AppearancePlugin\.paint\(this, getBridge\(\)\);/);
  assert.match(main, /onConfigurationChanged\(Configuration newConfig\) \{\s*super\.onConfigurationChanged\(newConfig\);[^]*?AppearancePlugin\.paint\(this, getBridge\(\)\);/);
  const paint = plug.slice(plug.indexOf("static void paint("), plug.indexOf("static void paint(") + 700);
  assert.match(paint, /getTheme\(\)\.applyStyle\(groundStyle\(a\), true\)/);
  assert.match(paint, /getDecorView\(\)\.setBackgroundColor\(g\)/);
  assert.match(plug, /runOnUiThread\(\(\) -> \{[^]*?paint\(getActivity\(\), getBridge\(\)\);/, "a theme chosen in the app repaints it at once");
});

test("tabs: a tap during a slide finishes it and reaches the button under the finger", () => {
  const tt = app.slice(app.indexOf("function tapTarget"), app.indexOf("document.addEventListener(\"pointerdown\", e => { if (vt"));
  assert.match(tt, /e\.target !== r \|\| performance\.now\(\) - vtAt > 1500/, "only for taps that land on the page root right after a slide");
  assert.match(tt, /nav\.tabs \[data-act\], #top \[data-act\]/);
  assert.match(tt, /elementFromPoint\(x, y\)/);
  assert.match(app, /addEventListener\("pointerdown", e => \{ if \(vt && e\.target === document\.documentElement\) \{ try \{ vt\.skipTransition\(\)/);
  assert.match(app, /document\.addEventListener\("click", e => \{\n  const tg = tapTarget\(e\);/);
  assert.match(app, /const b = tg\.closest\("\[data-act\]"\)/);
  assert.match(app, /vtAt = performance\.now\(\);\n  vt = \{ finished: new Promise\(r => \{ pgDone = r; \}\), skipTransition: pgEnd \};/);
  // the decision with a fake page root
  const fn = new Function("performance", "document", "vtAt", tt + "; return tapTarget;");
  const root = { r: 1 }, btn = { getBoundingClientRect: () => ({ width: 90, left: 0, right: 90, top: 760, bottom: 820 }) };
  const doc = { documentElement: root, querySelectorAll: () => [btn], elementFromPoint: () => root };
  const pick = fn({ now: () => 1000 }, doc, 900);
  assert.equal(pick({ target: root, clientX: 40, clientY: 790 }), btn);
  const other = { o: 1 }; assert.equal(pick({ target: other, clientX: 40, clientY: 790 }), other, "normal taps unchanged");
  assert.equal(fn({ now: () => 9000 }, doc, 900)({ target: root, clientX: 40, clientY: 790 }), root, "long after a slide, unchanged");
});

test("tabs: the drop goes on from where it is; a tap while going back is kept; slides a little quicker", () => {
  const src = app.slice(app.indexOf("function dropPath"), app.indexOf("function nav()"));
  const dropPath = new Function(src + "; return dropPath;")();
  const p = dropPath(150, 300, 800);
  assert.equal(p[0].x, 150); assert.ok(p[1].x > 150 + 800 / 60 * .9, "starts with the speed it had"); assert.equal(p.at(-1).x, 300);
  const n = app.slice(app.indexOf("function nav()"), app.indexOf("/* Liquid glass"));
  assert.match(n, /const lp = ind\._path/); assert.match(n, /f = dropPath\(from, i \* 100, v0\)/); assert.match(n, /ind\._path = \{ f, t0: performance\.now\(\) \}/);
  assert.match(app, /backing = 1; setTimeout\(\(\) => \{ if \(!backing\) return; backing = 0; if \(after\) \{ const a = after; after = null; go\(a\); \} \}, 600\);/);
  assert.match(css, /view-transition-old\(root\)\{animation:vt-out \.14s/); assert.match(css, /view-transition-new\(root\)\{animation:vt-in \.34s cubic-bezier\(\.16,1,\.3,1\) \.06s both\}/);
});
