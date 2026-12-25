// 17 Dec 2026, second round (owner): two themes chosen by Appearance, the website's top edge that bends round the
// header, a back-to-top arrow on long website pages, the Qur'an list's top card no longer squeezed on a computer, a
// plain General library card, full tiles for the 99 Names, a theme shade on hadith and story cards, calendar artwork,
// a calendar that stays put when a day is tapped, and smoother, cleaner section changes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), data = read("assets/data.js"), boot = read("assets/theme-boot.js");

test("two themes: Sandstone Teal and Kiswah Black, picked by Appearance; the others move to them", () => {
  assert.match(app, /LIGHT_TH = \["sandstone"\], DARK_TH = \["teal"\]/);
  assert.match(app, /darkTheme: "teal"/);
  assert.match(app, /sage: "sandstone", sky: "sandstone"/); assert.match(app, /jade: "teal", indigo: "teal"/);
  assert.match(boot, /sage: "sandstone", sky: "sandstone"/); assert.match(boot, /if \(dt !== "teal"\) dt = "teal"/);
  assert.doesNotMatch(app, /\$\{themeCards\(\)\}/, "no theme picker in Settings");
  assert.match(data, /appearance_h:"System follows your device or browser\. Light is Sandstone Teal, Dark is Kiswah Black\."/);
});

test("switching: the root's attributes are written only when they change, and the header only when it changed", () => {
  assert.match(app, /if \(key === themeKey && r\.getAttribute\("data-theme"\) === sc\) return;/);
  assert.match(app, /if \(h !== headHtml \|\| !el\.firstElementChild\) \{ headHtml = h; el\.innerHTML = h; dnLive\(\); \}/);
});

test("slides: the page's pictures fade out under the header and the tab bar (no square corners)", () => {
  assert.match(app, /function vtBands\(\)/); assert.match(app, /setProperty\("--vt-t", tb \+ "px"\)/);
  assert.match(css, /html\[data-vt\]::view-transition-old\(root\),html\[data-vt\]::view-transition-new\(root\)\{\s*-webkit-mask-image:linear-gradient\(to bottom,transparent 0,transparent calc\(var\(--vt-t,0px\) - 16px\)/);
});

test("website: the top fade stays; the page goes right up and fades only beside the bar's upper part (18 Dec 2026)", () => {
  assert.doesNotMatch(css, /html:not\(\.native\) \.top::before\{content:""/, "no ring cutting the page at the bar's lower ends");
  assert.match(css, /html:not\(\.native\) body::before,html:not\(\.native\) body::after\{content:"";position:fixed;z-index:19;top:0;pointer-events:none;\s*height:calc\(var\(--bar-t,10px\) \+ \(var\(--vt-t,72px\) - var\(--bar-t,10px\)\) \* \.68\)/);
  assert.match(css, /html:not\(\.native\) body::before\{left:0;width:calc\(var\(--bar-l,10px\) \+ 40px\)/);
  assert.match(app, /r\.setProperty\("--bar-l", bl \+ "px"\); r\.setProperty\("--bar-r", br \+ "px"\); r\.setProperty\("--bar-t"/);
});

test("For the believing women: its own rose design (tulips and four-petal lattice); developer message: a full khatam lattice", () => {
  assert.match(css, /\.w-intro::before\{[^}]*background:var\(--pd\)[^}]*var\(--art-tulip\)[^}]*var\(--art-quatrefoil\) center\/30px 30px repeat/);
  assert.match(css, /\.dev-card\.dev-card::before\{[^}]*var\(--art-khatam\) center\/36px 36px repeat/);
});

test("back to top on the long pages, on the website and in the app", () => {
  assert.match(app, /const longPage = \(\) => R\.tab === "hadith" \|\| R\.sub === "names" \|\| R\.sub === "duas" \|\| \(R\.tab === "quran" && !R\.story\);/);
  assert.doesNotMatch(app.slice(app.indexOf("const longPage"), app.indexOf("/* Today on the website at desktop widths")), /NATIVE/);
  assert.match(app, /case "totop":/); assert.match(css, /\.to-top\.on\{opacity:1/);
  assert.match(data, /to_top:"Back to top"/); assert.match(data, /to_top:"ওপরে ফিরে যান"/);
  assert.match(data, /tt_top:"Top"/); assert.match(data, /tt_top:"ওপরে"/);
});

test("calendar: a tapped day opens its pop-up below or above it; the page does not jump", () => {
  assert.match(app, /const flip = !below && above;/);
  assert.match(app, /nb && nb\.offsetParent !== null \? nb\.getBoundingClientRect\(\) : null/);
  assert.match(css, /\.cal-card::before\{[^}]*var\(--art-crescent\)[^}]*var\(--cal-lat\) center top\/34px 34px repeat[^}]*mask-composite:add,add,intersect,add\}/);
  assert.match(css, /\.cal-card::after\{[^}]*inset 0 0 0 8px color-mix\(in srgb,var\(--gold\) 34%,transparent\)/, "a fine gold frame inside the edge");
  assert.match(css, /\.cal-act,\.cal-pop\{background-image:linear-gradient\(158deg/); assert.match(css, /:root\[data-theme="dark"\] :is\(\.cal-act,\.cal-pop\)\{background-image/); assert.doesNotMatch(css, /\.cal-card\{[^}]*overflow:hidden/);
});

test("cards: art cards never shrink; General library card plain; Names tiles and hadith/story shades", () => {
  assert.match(css, /\.hero-q\.qh,\.hero-q\.hh,\.dev-card,\.nm-about,\.cal-card\{flex-shrink:0\}/);
  assert.doesNotMatch(css, /\.hd-intro\{--art/); assert.doesNotMatch(css, /,\.hd-intro[,)]/);
  assert.match(css, /\.names \.name::before\{inset:-18%/);
  assert.match(css, /\.hadith\.card,\.sg-card\.card\{--shade:color-mix\(in srgb,var\(--accent\) 15%,transparent\);background-image:linear-gradient\(158deg,var\(--shade\)/);
});
