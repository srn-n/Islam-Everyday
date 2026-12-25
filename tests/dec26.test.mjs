// 26 Dec 2026 (owner): prayer times against the authorities' printed timetables, place names, matching the phone's theme,
// the explanation of the day's hadith.
import test from "node:test"; import assert from "node:assert/strict"; import { gzipSync } from "node:zlib";
import { read, exists, loadBrowser } from "./helpers.mjs";
const app = read("assets/app.js"), css = read("assets/app.css"), data = read("assets/data.js");
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));
const METHODS = new Function(cut(data, "const METHODS = {", "const EVENTS") + ";return METHODS")();
const { prayerTimes, sunPos } = new Function("METHODS", cut(app, "const rad = d", "function dayTimes(") + ";return { prayerTimes, sunPos }")(METHODS);
const P = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"], hm = t => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };

/* method, place, lat, lng, UTC offset, Asr, [date, Fajr sunrise Dhuhr Asr Maghrib Isha as printed; "-" = not given] */
const PRINTED = [
  ["SGP", "Singapore, MUIS timetable 2019", 1.3521, 103.8198, 8, 1, [["2019-01-01", "5:44 7:08 13:10 16:34 19:10 20:25"], ["2019-02-01", "5:57 7:17 13:20 16:41 19:21 20:33"], ["2019-03-01", "5:57 7:15 13:19 16:31 19:20 20:29"], ["2019-04-01", "5:48 7:05 13:10 16:16 19:13 20:22"], ["2019-05-15", "5:35 6:56 13:03 16:25 19:08 20:20"], ["2019-06-15", "5:36 7:00 13:07 16:32 19:12 20:27"], ["2019-08-01", "5:46 7:06 13:13 16:34 19:17 20:29"], ["2019-09-15", "5:40 6:57 13:01 16:03 19:04 20:13"], ["2019-10-15", "5:31 6:48 12:52 16:06 18:53 20:03"], ["2019-12-15", "5:35 6:59 13:02 16:26 19:02 20:17"]]],
  ["MYS", "Kuala Lumpur, Mufti WP / JAKIM 2024", 3.139, 101.6869, 8, 1, [["2024-01-01", "6:06 7:17 13:19 16:42 19:16 20:31"], ["2024-02-01", "6:18 7:26 13:29 16:51 19:28 20:40"], ["2024-02-28", "6:17 7:24 13:29 16:44 19:29 20:38"]]],
  ["MYS", "Ipoh, Mufti Perak 2026", 4.5975, 101.0901, 8, 1, [["2026-01-01", "6:10 7:21 13:22 16:45 19:17 20:32"]]],
  ["IDN", "Jakarta, Kemenag 2026", -6.1754, 106.8272, 7, 1, [["2026-09-28", "4:25 5:36 11:47 14:54 17:51 18:59"], ["2026-12-01", "4:06 - 11:45 15:10 17:58 19:13"], ["2026-05-01", "4:36 - 11:53 15:14 17:50 19:00"], ["2026-07-31", "4:45 - 12:03 15:24 17:58 19:09"], ["2026-01-31", "4:36 - 12:10 15:29 18:21 19:33"]]],
  ["TUR", "Umraniye, Diyanet 2026", 41.0247, 29.0967, 3, 1, [["2026-12-04", "6:34 8:05 12:59 15:22 17:43 19:09"]]],
  ["TUR", "Ordu, Diyanet 2026", 40.9839, 37.8764, 3, 1, [["2026-08-26", "4:10 5:42 12:35 16:19 19:19 20:45"], ["2026-09-15", "4:35 6:02 12:29 16:00 18:46 20:07"]]],
  ["TUR", "Corum, Diyanet 2026", 40.5506, 34.9556, 3, 1, [["2026-08-26", "4:23 5:54 12:47 16:31 19:30 20:56"]]],
  ["TUR", "Malatya, Diyanet 2026", 38.42, 38.36, 3, 1, [["2026-12-04", "5:53 7:20 12:22 14:52 17:13 18:35"]]],
  ["UAE", "Dubai, IACAD 2026", 25.2048, 55.2708, 4, 1, [["2026-11-02", "5:08 6:23 12:05 15:15 17:41 18:56"], ["2026-02-01", "5:42 6:58 12:35 15:42 18:07 19:23"]]],
  ["MAR", "Casablanca, Habous 2026", 33.5731, -7.5898, 0, 1, [["2026-12-19", "5:55 7:26 12:33 15:08 17:30 -"]]],
  ["MAR", "Rabat, Habous 2026", 34.0209, -6.8416, 1, 1, [["2026-08-02", "4:58 - 13:39 17:17 20:31 21:56"]]],
  ["EGY", "Cairo, Survey Authority", 30.0444, 31.2357, 2, 1, [["2025-12-05", "5:04 6:36 11:46 14:36 16:55 18:17"], ["2026-12-13", "5:09 6:42 11:49 14:38 16:56 18:19"]]],
  ["KAR", "Dhaka, Islamic Foundation, end of sehri and iftar", 23.8103, 90.4125, 6, 2, [["2026-02-19", "5:12 - - - 17:58 -"], ["2027-02-09", "5:18 - - - 17:52 -"]]]
];
test("prayer times: within a minute or two of the printed timetable of each country's own authority", () => {
  const all = [];
  for (const [m, where, la, ln, tz, asr, days] of PRINTED) for (const [dt, line] of days) {
    const o = prayerTimes(...dt.split("-").map(Number), la, ln, tz, m, asr);
    line.split(" ").forEach((x, i) => { if (x === "-") return; const e = Math.round(o[P[i]] * 60) - hm(x); all.push(Math.abs(e)); assert.ok(Math.abs(e) <= 2, `${where} ${dt} ${P[i]}: ${e} min`); });
  }
  assert.ok(all.filter(e => e <= 1).length / all.length > .97, "nearly all within one minute"); // the last ones are zone tables, set for a whole district
});
test("prayer times: Umm al-Qura's Isha is 120 minutes after Maghrib in Ramadan, 90 otherwise", () => {
  const gap = (...d) => { const o = prayerTimes(...d, 21.4225, 39.8262, 3, "UAQ", 1); return Math.round((o.isha - o.maghrib) * 60); };
  assert.equal(gap(2026, 2, 17), 90); assert.equal(gap(2026, 2, 21), 120); assert.equal(gap(2026, 3, 25), 90);
});
test("prayer times: the sun is at its angle at the time given (Fajr, sunrise, Maghrib, Isha), also far north", () => {
  const D = Math.PI / 180;
  for (const [la, ln] of [[-33.87, 151.21], [51.5, -.13], [59.9, 10.75], [23.8, 90.4]]) for (const [mo, d] of [[1, 10], [4, 20], [8, 25], [10, 30]]) {
    const o = prayerTimes(2027, mo, d, la, ln, 0, "MWL", 1); if (Number.isNaN(o.fajr) || Number.isNaN(o.isha)) continue;
    for (const [k, want] of [["fajr", -18], ["sunrise", -.833], ["maghrib", -.833], ["isha", -17]]) {
      const jd = Date.UTC(2027, mo - 1, d) / 864e5 + 2440587.5 + o[k] / 24, s = sunPos(jd), solar = o[k] + ln / 15 + s.eqt - 12;
      const alt = Math.asin(Math.sin(la * D) * Math.sin(s.decl * D) + Math.cos(la * D) * Math.cos(s.decl * D) * Math.cos(solar * 15 * D)) / D;
      assert.ok(Math.abs(alt - want) < .03, `${la} ${mo}/${d} ${k}: ${alt.toFixed(3)}`);
    }
  }
  const j = prayerTimes(2027, 6, 21, 51.5, -.13, 1, "MWL", 1); assert.ok(Number.isNaN(j.fajr) && Number.isNaN(j.isha) && j.maghrib > 21); assert.match(app, /if \(!Number\.isFinite\(h\)\) return "–";/); // never dark: no made-up Fajr
});
test("prayer times: the person's own minutes are clamped, checked on load and applied everywhere through dayTimes", () => {
  assert.match(cut(app, "function dayTimes(", "\n}"), /tm\[k\] \+= st\.tune\[k\] \/ 60/); assert.match(app, /Math\.abs\(st\.tune\[k\]\) <= 60/);
  const T = loadBrowser("assets/tune.js").IE_TUNE; assert.equal(typeof T.open, "function"); assert.match(read("assets/tune.js"), /MAX = 30/);
});
test("place names: the nearest place, on the device; loaded only when the location is used, never precached", () => {
  const PL = loadBrowser("assets/places.js").IE_PLACES;
  for (const [la, ln, en, bn, cc] of [[-33.9202, 151.0754, "Lakemba", "Lakemba", "au"], [23.8069, 90.3687, "Mirpur", "মিরপুর", "bd"], [21.4272, 92.0058, "Cox’s Bazar", "কক্সবাজার", "bd"], [21.4225, 39.8262, "Makkah", "মক্কা", "sa"], [1.436, 103.786, "Woodlands", "Woodlands", "sg"]]) {
    const r = PL.near(la, ln); assert.deepEqual([r.en, r.bn, r.cc], [en, bn, cc]); assert.ok(r.km < 5);
  }
  assert.ok(!read("sw.js").includes("places.js")); assert.ok(!read("assets/boot-load.js").includes("places.js"));
  assert.doesNotMatch(read("assets/places.js"), /fetch\(|XMLHttp|https?:\/\/(?!geonames)/); assert.match(read("assets/legal.js"), /GeoNames/);
});
test("location: exact position first, the rough one only if that fails; it follows quietly and never asks by itself", () => {
  assert.match(app, /enableHighAccuracy: true, timeout: 15000, maximumAge: 3e4/); assert.match(app, /if \(e && e\.code === 1\) throw e; p = await geo\(false\);/);
  assert.match(app, /const ok = NATIVE \? !!\(window\.IEPhone && IEPhone\.located\(\)\)/);
  const J = read("android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/AppearancePlugin.java"); assert.match(J, /checkSelfPermission/); assert.doesNotMatch(J, /requestPermissions/);
});
test("match phone's theme: the app asks the phone itself, at start, on a change and on return", () => {
  const J = read("android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/AppearancePlugin.java"), M = read("android-app/android/app/src/main/java/com/simplymadestudio/islameveryday/MainActivity.java");
  assert.match(J, /addJavascriptInterface\(new Phone\([^"]*\), "IEPhone"\)/); assert.match(J, /@JavascriptInterface\s+public boolean dark\(\)/);
  assert.match(M, /triggerWindowJSEvent\("iephone"\)/); assert.match(app, /addEventListener\("iephone", phoneLook\)/);
  assert.match(read("assets/theme-boot.js"), /IEPhone\.dark\(\)/);
});
test("match phone's theme: the switch goes and the place shows by name; on phones the place is otherwise only its icon", () => {
  assert.match(app, /setA\(r, "data-match", st\.mode === "system" \? "" : null\)/);
  assert.match(css, /html\[data-match\] \.dn\{[^}]*visibility:hidden/); assert.match(css, /@media \(max-width:599px\)[^{]*\{\s*html:not\(\[data-match\]\) \.top \.chip-btn/);
});
test("hadith of the day: every one has HadeethEnc's explanation in both languages, exactly as published", () => {
  const H = loadBrowser("assets/votd-hadith.js").IE_VOTD_HADITH, ids = JSON.parse(read("tools/votd/hadith.json")); assert.equal(ids.length, 105);
  for (const { id } of ids) for (const l of ["en", "bn"]) assert.equal(H.get(+id).ex[l], JSON.parse(read(`tools/votd/hadeethenc/${id}-${l}.json`)).explanation.normalize("NFC").trim(), id + l);
  assert.match(app, /\$\{hadithExpl\(e, x\)\}/); assert.match(data, /vd_h_src:"Arabic text, translation, explanation,/);
});
