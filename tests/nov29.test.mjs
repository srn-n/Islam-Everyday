// 29 Nov 2026 (Notion "Optimize the compass"): the Qibla compass reads Android's fused rotation sensor through a
// Compass plugin, measured from TRUE north (magnetic declination at the chosen place), asks for a figure 8 when the
// magnetometer is unreliable, smooths readings, and stops its sensors as soon as the page is left.
import test from "node:test";
import assert from "node:assert/strict";
import { read, loadBrowser } from "./helpers.mjs";

const J = "android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/";
const src = read("assets/qibla.js"), app = read("assets/app.js"), QB = loadBrowser("assets/qibla.js").IE_QIBLA;

test("Compass plugin: rotation-vector sensor, true north via GeomagneticField, accuracy, paused with the app", () => {
  const p = read(J + "CompassPlugin.java");
  assert.match(p, /@CapacitorPlugin\(name = "Compass"\)/);
  assert.match(p, /Sensor\.TYPE_ROTATION_VECTOR/); assert.match(p, /TYPE_GEOMAGNETIC_ROTATION_VECTOR/, "fallback sensor");
  assert.match(p, /new GeomagneticField\(/); assert.match(p, /Math\.toDegrees\(o\[0\]\) \+ decl/, "declination added: true north");
  assert.match(p, /TYPE_MAGNETIC_FIELD\) \{ acc = e\.accuracy/, "magnetometer accuracy reported");
  assert.match(p, /handleOnPause\(\) \{ quiet\(\); \}/); assert.match(p, /handleOnResume\(\) \{ if \(on\) listen\(\); \}/);
  assert.match(p, /remapCoordinateSystem\(rr, SensorManager\.AXIS_X, SensorManager\.AXIS_Z, up\)/, "upright: the back of the phone");
  assert.doesNotMatch(p, /SharedPreferences|HttpURLConnection|ACCESS_FINE_LOCATION/, "nothing stored or sent, no permission");
  assert.match(read(J + "MainActivity.java"), /registerPlugin\(CompassPlugin\.class\)/);
});

test("Qibla page: native heading first, the WebView event only as a fallback, sensors off when the page is left", () => {
  assert.match(src, /A\.nat\("Compass", "start", \{ lat: c\.lat, lng: c\.lng \}\)/);
  assert.match(src, /\.catch\(qbWeb\)/); assert.match(src, /addEventListener\("deviceorientationabsolute", qbEvent, true\)/);
  assert.match(src, /A\.natQ\("Compass", "stop"\)/);
  assert.match(app, /window\.IE_QIBLA\.stop\(\); \/\/ compass off once the page is left/);
  assert.match(app, /native: NATIVE, nat, natQ, natOn:/);
  assert.match(src, /Math\.abs\(off\) <= \(qbHit \? 8 : 5\)/, "no flicker at the edge");
  assert.match(src, /const cal = qbNat && qbAcc <= 1/);
});

test("Qibla: the web heading: top edge at any tilt, the back of the phone when upright", () => {
  const m = src.match(/function tiltHeading\(al, be, ga\) \{[\s\S]*?\n    \}/); const f = new Function(m[0] + "; return tiltHeading;")();
  for (const a of [10, 90, 200, 300]) { assert.ok(Math.abs(f(a, 0, 0) - (360 - a)) < 0.01, String(a)); assert.ok(Math.abs(f(a, 30, -20) - (360 - a)) < 0.01, "tilted " + a); }
  // upright, facing north with the screen towards you (alpha 0, beta 90): the back of the phone faces north
  const u = f(0, 90, 0); assert.ok(u < 0.01 || u > 359.99, "upright " + u);
});

test("Qibla words: calibrate, hold flatter and true north in both languages", () => {
  for (const l of ["en", "bn"]) for (const k of ["qb_calib", "qb_flat", "qb_true"]) assert.ok(QB.I18N[l][k], l + " " + k);
  assert.match(QB.I18N.en.qb_true, /\{d\}.*\{s\}/); assert.match(QB.I18N.bn.qb_true, /\{d\}.*\{s\}/);
});

test("reminders: Isha has only Isha texts; night-prayer texts are in the Tahajjud list (owner, 29 Nov)", () => {
  const H = loadBrowser("assets/heroes.js").IE_HEROES, RM = loadBrowser("assets/remind.js").IE_REMIND;
  const ref = x => x.k === "q" ? `${x.s}:${x.a}` : x.ref.en;
  const isha = H.PRAYER.isha.map(ref), night = RM.NIGHT.map(ref), fajr = H.PRAYER.fajr.map(ref);
  for (const r of ["Sahih Muslim 1163", "17:79", "73:6", "32:16", "76:26"]) { assert.ok(!isha.includes(r), "not Isha: " + r); assert.ok(night.includes(r), "Tahajjud: " + r); }
  assert.ok(!fajr.includes("Sahih al-Bukhari 1142") && night.includes("Sahih al-Bukhari 1142"));
  assert.ok(RM.DUHA.map(ref).includes("Sahih Muslim 720") && RM.pick("DUHA", 5) && RM.pick("NIGHT", -3));
  assert.doesNotMatch(read("index.html") + read("assets/boot-load.js"), /remind\.js/, "not on the first screen");
});

test("Mark as read only orders: items read in the last 3 days go last, nothing moves when tapped", () => {
  const app = read("assets/app.js");
  assert.match(app, /const RD_MS = 3 \* 864e5;/);
  const m = app.match(/const rdOrder = [^\n]+/)[0];
  const st = { rdAt: { "h:a": Date.now() - 1e3, "h:b": Date.now() - 4 * 864e5 } };
  const rdFresh = (k, id) => { const at = st.rdAt[k + ":" + id]; return !!at && Date.now() - at < 3 * 864e5; };
  const rdOrder = new Function("st", "rdFresh", m + "; return rdOrder;")(st, rdFresh);
  const out = rdOrder(["a", "b", "c", "d"], "h", x => x, x => ["a", "b"].includes(x));
  assert.deepEqual(out, ["b", "c", "d", "a"], "a (read today) last; b (read 4 days ago) back in the mix");
  assert.match(app, /b\.outerHTML = rdBtn\(k, key, !was\);/);
});

test("Qur'an study: 70 surahs, all of Juz 28 and 29 in their own group", () => {
  const S = loadBrowser("assets/study.js").IE_STUDY, NT = loadBrowser("assets/study-notes.js").IE_STUDY_NOTES;
  assert.equal(S.SURAHS.length, 70);
  const g = S.SURAHS.filter(x => x.group === "juz2829").map(x => x.n).sort((a, b) => a - b);
  assert.equal(JSON.stringify(g), JSON.stringify(Array.from({ length: 20 }, (_, i) => 58 + i)));
  for (const n of [12, 14, 19, 31, 49, 50, 57]) assert.ok(S.SURAHS.find(x => x.n === n), n);
  for (const x of S.SURAHS) assert.ok(NT.get(x.n), "notes " + x.n);
});

test("version: the name people see goes up with each Play upload, and the feedback email reports the same one", () => {
  const g = read("android-app/android/app/build.gradle"), v = g.match(/versionName "([\d.]+)"/)[1];
  assert.ok(+g.match(/versionCode (\d+)/)[1] >= 4, "code 3 is already on Play (build #28)"); // exact values: the newest dated test
  assert.match(read("assets/app.js"), new RegExp(`const APPV = "${v.replace(/\./g, "\\.")}"`));
});
