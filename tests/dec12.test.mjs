// 12 Dec 2026 (owner): tab drop centred and moving like water, edge-to-edge top with a floating header and a fade,
// hadith shared as a picture, theme-coloured section tiles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), html = read("index.html"), data = read("assets/data.js");

test("tab drop: centred over the buttons inside the bar's side padding", () => {
  assert.match(css, /nav\.tabs \.in\{padding:4px 6px\}\n[^]*?nav\.tabs \.ind\{left:6px;width:calc\(\(100% - 12px\) \/ 4\)\}/);
});

test("tab drop: a spring path with stretch, squash and a jiggle on arrival", () => {
  const src = app.slice(app.indexOf("function dropPath"), app.indexOf("function nav()"));
  const dropPath = new Function(src + "; return dropPath;")();
  const p = dropPath(0, 300), xs = p.map(z => z.x);
  assert.equal(p.at(-1).x, 300); assert.equal(p.at(-1).sx, 1); assert.equal(p.at(-1).sy, 1);
  assert.ok(Math.max(...xs) > 300 && Math.max(...xs) < 330, "overshoots a little, like water");
  assert.ok(Math.max(...p.map(z => z.sx)) > 1.3 && Math.min(...p.map(z => z.sy)) < .85, "stretches while moving");
  assert.ok(p.some((z, i) => i > 10 && z.sx < .99), "jiggles narrower after arriving");
  assert.ok(p.ms >= 500 && p.ms <= 1000, "settles in under a second: " + p.ms);
  const n = app.slice(app.indexOf("function nav()"), app.indexOf("/* Liquid glass"));
  assert.match(n, /moving\(\) && ind\.firstChild\.animate/, "only when motion is on");
  assert.match(n, /ind\.animate\(f\.map\(z => \(\{ transform: `translateX/); assert.match(n, /pill\.animate\(f\.map\(z => \(\{ transform: `scale\(/);
});

test("top: the page scrolls under the status bar; the header floats 10px below it over a soft fade", () => {
  assert.match(html, /<div class="edge-fade" aria-hidden="true"><\/div><nav class="tabs"/);
  const g = css.slice(css.indexOf("/* ---------- Edge to edge at the top"));
  assert.match(g, /\.top::before\{content:none\}/);
  assert.match(g, /\.top\{top:calc\(var\(--safe-area-inset-top,env\(safe-area-inset-top,0px\)\) \+ 10px\);margin-top:10px\}/);
  assert.match(g, /\.edge-fade\{position:fixed;left:0;right:0;top:0;z-index:19;pointer-events:none/);
  assert.match(g, /mask-image:linear-gradient\(to bottom,#000 0/);
  assert.match(g, /\.reader-head\{top:calc\(var\(--safe-area-inset-top,env\(safe-area-inset-top,0px\)\) \+ 64px\)\}/);
});

test("hadith share as a picture; a long one carries only the translation and says so", () => {
  assert.match(app, /hash: "hadith\/" \+ h\.id, pdf: true, img: true/);
  assert.match(app, /hash: "nawawi\/" \+ r\.n, pdf: true, img: true/);
  const f = app.slice(app.indexOf("function shImgOnly"), app.indexOf("function shareSheet"));
  const bn = () => false, shImgOnly = new Function("bn", f + "; return shImgOnly;")(bn);
  assert.equal(shImgOnly({ kind: "hadith", ar: "ا".repeat(120), body: ["x".repeat(300)], ref: "r" }), false);
  assert.equal(shImgOnly({ kind: "hadith", ar: "ا".repeat(600), body: ["x".repeat(900)], ref: "r" }), true);
  assert.equal(shImgOnly({ kind: "dua", ar: "ا".repeat(900), body: ["x".repeat(900)] }), false, "duas and verses are unchanged");
  assert.match(app, /const pic = shImgOnly\(o\) \? Object\.assign\(\{\}, o, \{ ar: "" \}\) : o;/);
  assert.match(data, /sh_tronly:"\(English only\)"/); assert.match(data, /sh_tronly:"\(শুধু বাংলা\)"/);
});

test("section tiles follow the theme: accent for the faith sections, a quiet ink tile for the app's own pages", () => {
  const g = css.slice(css.indexOf("/* ---------- Section icons"));
  assert.match(g, /\.menu \.ic\{--tc:var\(--accent\);--to:var\(--on-accent\)/);
  assert.match(g, /\.menu :is\(\.ic-dev,\.ic-settings,\.ic-about,\.ic-feedback,\.ic-privacy,\.ic-terms\)\{--tc:color-mix\(in srgb,var\(--ink\) 72%,var\(--surface\)\)/);
  assert.doesNotMatch(g.slice(0, g.indexOf("/* ---------- Liquid glass")), /--tc:#[0-9A-Fa-f]{6}/, "no fixed tile colours");
  assert.match(app, /  names: .<rect x="4\.4" y="4\.4" width="15\.2" height="15\.2" rx="\.8"\/><path d="M12 1\.25 22\.75 12 12 22\.75 1\.25 12Z"\/>., \/\/ drawn here/, "the 99 Names: the Rub el Hizb as two overlapping squares (the Islamicons one read as a gear)");
});
