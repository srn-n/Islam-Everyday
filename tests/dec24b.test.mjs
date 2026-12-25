// 24 Dec 2026: reminders that came up to half an hour late in Bangladesh, and what else was found on the way.
import test from "node:test"; import assert from "node:assert/strict";
import { read } from "./helpers.mjs";
const app = read("assets/app.js").toString(), data = read("assets/data.js").toString(), J = "android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/";
const put = app.slice(app.indexOf("async function nfPut()"), app.indexOf("/* Android fixes a channel's sound"));

test("reminders: never all cancelled before the new ones are set; the plugin never opens a settings page by itself", () => {
  assert.match(put, /filter\(x => !keep\.has\(x\.id\) && !\(plan\.length && nfRing\.has\(x\.id\)\)\)/, "only what is no longer wanted, and not one that is ringing now");
  assert.match(put, /isExactNotification: ex !== "denied"/, "with true and no permission the plugin opens the phone's settings before it sets anything");
  assert.match(app, /nfQ = nfQ\.then\(\(\) => seq === nfSeq \? nfPut\(\) : 0\)/, "one at a time");
  assert.match(put, /if \(was && was !== ex\) nfDone = null;/, "set again once exact alarms are allowed");
});
test("reminders held back: said on Today, in Settings and when they are switched on, with a button", () => {
  assert.match(app, /if \(nfLate\(\) && !\(Date\.now\(\) - \(st\.nfLateAt \|\| 0\) < 14 \* 864e5\)\)/);
  assert.match(app, /if \(ex === "denied" \|\| held\) \{ nfExact = ex; nfHeld = held; setTimeout\(\(\) => openSheet\(nfLateSheet\(\)/);
  for (const k of ["nf_late_t", "nf_ok", "nf_held", "nf_held_b", "nf_tip"]) assert.equal((data.match(new RegExp("\\b" + k + ":", "g")) || []).length, 2, k);
});
test("without exact alarms a window alarm brings a due reminder along within about ten minutes", () => {
  const p = read(J + "RemindersPlugin.java").toString(); assert.match(p, /setWindow\(AlarmManager\.RTC_WAKEUP, at\.getLong\(i\) \+ 1000, WINDOW, pi\)/); assert.match(p, /isBackgroundRestricted\(\)/);
  assert.match(read(J + "MainActivity.java").toString(), /registerPlugin\(RemindersPlugin\.class\)/);
  assert.match(read("android-app/android/app/src/main/AndroidManifest.xml").toString(), /android:name="\.ReminderNudge"\s*android:exported="false"/);
  assert.doesNotMatch(read("android-app/android/app/src/main/AndroidManifest.xml").toString(), /USE_EXACT_ALARM|IGNORE_BATTERY/, "no permission Play restricts");
});
test("a new start takes the phone's time zone and language; summer days without a dark night keep the sun's reminders", () => {
  assert.match(app, /\} else firstRun\(\);/); assert.match(app, /CITIES\.find\(x => x\.zone === me\)/); assert.match(app, /st\.lang = "bn";/);
  assert.match(app, /if \(!ok && !midOk\(D\)\) continue;/); assert.match(app, /if \(!ok && \(k === "fajr" \|\| k === "isha"\)\) return;/);
});
test("the language is one switch in Settings: English or Bangla", () => {
  assert.match(app, /segb\("setlang", st\.lang, \[\["en", '<span lang="en">English<\/span>'\], \["bn", '<span lang="bn">বাংলা<\/span>'\]\]\)/);
  assert.doesNotMatch(app, /lang-btn/);
});
test("reminders ring on the minute the app shows; My location takes the country's usual calculation", () => {
  assert.match(app, /x\.at = Math\.round\(x\.at \/ 6e4\) \* 6e4;/);
  assert.match(app, /const gpsCalc = cc => \{ const k = COUNTRIES\[cc\];/); assert.match(app, /gpsCalc\(cc \|\| \(near && near\.g\)\)/); // 26 Dec: the country of the nearest place
});
