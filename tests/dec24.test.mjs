// 24 Dec 2026 (owner): a widget or reminder tap opens its card at once, and only once; Thursday's reminder opens its
// verse; copying a verse copies its meaning and reference only, with one pop-up; less work in the background.
import { test } from "node:test";
import assert from "node:assert/strict";
import { read, loadBrowser } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css");
const J = "android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/";

test("a tap counts once: an old widget or reminder intent is dropped when Android brings the app back", () => {
  const ma = read(J + "MainActivity.java");
  assert.match(ma, /return saved != null \|\| \(i != null && \(i\.getFlags\(\) & Intent\.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY\) != 0\);/);
  const swap = ma.indexOf("if (replayed(savedInstanceState, getIntent()))");
  assert.ok(swap > 0 && swap < ma.indexOf("super.onCreate(savedInstanceState)"), "before Capacitor passes the intent on");
});

test("the card is in place before it is seen: no waiting for the opening, no scrolling down", () => {
  const f = app.slice(app.indexOf("function openGo("), app.indexOf("/* A page's data starts loading"));
  assert.doesNotMatch(f, /smooth/); assert.doesNotMatch(f, /afterSplash/);
  assert.match(f, /if \(splashUp\(\) && openFast\) openFast\(\);/);
  assert.match(app, /addListener\("Widgets", "go", widgetGo\)/);
  assert.match(read(J + "WidgetsPlugin.java"), /p\.notifyListeners\("go", new JSObject\(\)\)/);
  assert.match(app, /const long = far && performance\.now\(\) - goAt > 3000;/);
});

test("Thursday's reminder carries its verse and opens it in the Qur'an", () => {
  assert.equal((app.match(/ch: "thu", go: "quran", v: nfVerse\(HR\.forWeek\(n\)\)/g) || []).length, 2);
  assert.match(app, /openGo\(\(x && x\.go\) \|\| "today", x && x\.v\)/);
});

test("copying a verse: the meaning and the reference, nothing else; one pop-up from Android 13", () => {
  assert.match(app, /const vCopy = \(txt, ref, by\) => `\$\{String\(txt\)\.trim\(\)\}\\n— \$\{ref\}\$\{by \? ` \(\$\{t\(by\)\}\)` : ""\}`;/);
  assert.match(app, /if \(o\.copy\) return o\.copy;/);
  assert.match(app, /const sysCopy = \(\) => NATIVE && \(sdkInt \? sdkInt >= 33 : \(andVer\(\) \|\| 0\) >= 13\);/);
  assert.match(app, /copyTick\(b\); if \(!sysCopy\(\)\) toast\(/);
  const { I18N } = loadBrowser("assets/data.js").DINSATHI;
  for (const k of ["tr_s_rw", "tr_s_pk", "tr_s_bn"]) assert.ok(I18N.en[k] && I18N.bn[k], k);
});

test("lighter in the background: clocks stop, reminders and widgets are only redone when something changed", () => {
  assert.match(app, /TICKS\.forEach\(o => \{ clearInterval\(o\.id\); o\.id = document\.hidden \? 0 : setInterval\(o\.fn, o\.ms\); \}\)/);
  assert.match(app, /if \(nfSame\(plan\)\) return;/);
  assert.match(app, /if \(k === wgKey\) return;/);
  assert.match(css, /\.sky\.sky-off \*\{animation-play-state:paused!important\}/);
});
