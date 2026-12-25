// 25 Dec 2026, later (owner): light/dark is quick, the switch stands left of the place in the app, the version only in the app.
import test from "node:test"; import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js").toString(), css = read("assets/app.css").toString();
const flip = app.slice(app.indexOf("function flipLook()"), app.indexOf("function header()"));

test("light/dark: colours change in one go; only Settings is drawn again; no picture of the page is taken", () => {
  assert.equal((flip.match(/render\(/g) || []).length, 1); assert.match(flip, /if \(R\.sub === "settings"\) \{[^}]*render\(false\)/);
  assert.doesNotMatch(app, /startViewTransition/); assert.match(flip, /\.test\(a\.transitionProperty\) && e && !e\.closest\("\.dn"\)\) a\.cancel\(\)/);
});
test("light/dark: the colour-scheme hint is written before the ground is read (one style pass, not two)", () => {
  const a = app.slice(app.indexOf("function applyTheme()"), app.indexOf("// Following the system"));
  assert.ok(a.indexOf("cs.content = sc") > 0 && a.indexOf("cs.content = sc") < a.indexOf("getComputedStyle(r)"));
});
test("light/dark: the sheet of the old ground lets taps through, lies under the bars, only fades, and is quick", () => {
  assert.match(css, /\.dn-v\{position:fixed;inset:0;z-index:18;pointer-events:none;/); assert.match(css, /@keyframes dn-v\{from\{opacity:\.72\}to\{opacity:0\}\}/);
  assert.ok(+css.match(/animation:dn-v (\.\d+)s/)[1] <= .35); assert.match(flip, /if \(moving\(\) && !document\.hidden && r\.getAttribute\("data-theme"\) !== schemeNow\(\)\)/);
});
test("day/night switch: only transform and opacity move, and nothing waits (each repainted the page on every frame)", () => {
  const b = css.slice(css.indexOf(".dn{--dt"), css.indexOf(".dn-v{"));
  assert.doesNotMatch(b, /transition:[^;}]*(background|color)/); assert.doesNotMatch(b, /transition-delay/);
  assert.match(b, /@keyframes dn-tw\{to\{opacity:\.4\}\}/);
});
test("light/dark in the app: Android's own mode follows once the change has played, or when the app is left", () => {
  assert.match(app, /const now = !natMode \|\| st\.mode === "system";/); assert.match(app, /else natT = setTimeout\(natLook, 900\)/);
  assert.match(app, /if \(document\.hidden && natT\) natLook\(\)/);
});
test("top bar: the switch is left of the place in the app, right of it on the website", () => {
  assert.match(app, /\$\{NATIVE \? DN : ""\}<button type="button" class="chip-btn" data-act="loc"/);
  assert.match(app, /data-act="loc"[^\n]*<\/button>\n    \$\{NATIVE \? "" : DN\}/);
});
test("version: shown in the app (More and About), never on the website, its emails included", () => {
  assert.match(app, /\$\{NATIVE && R\.tab === "more" && \(!R\.sub \|\| R\.sub === "about"\) \? `<span class="ver">/); assert.match(app, /NATIVE \? "App version: " \+ APPV : "Website"/);
  assert.equal((app.match(/\bAPPV\b/g) || []).length, 3);
});
