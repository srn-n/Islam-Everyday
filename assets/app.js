/* Islam Everyday (project folder: DinSathi-Web) — daily Muslim companion (English / বাংলা). Plain JS, no build step required. */
(() => {
"use strict";
const QM = window.QURAN_META, X = window.DINSATHI;
const { I18N, TL, DUAS, DUA_CATS, CITIES, COUNTRIES, REGIONS, METHODS, EVENTS, HM, CURRENCIES } = X;
const VOTD = window.DINSATHI_VOTD;
const FIX = window.IE_BNFIX || { repair: s => s }, XT = window.IE_XTRACK, GL = window.IE_GLOSS;
const LOC = window.IE_LOCALE, DV = window.IE_DAYVIZ;
// 11 Dec 2026: the English explanations (votd-en) and the daily hadith texts (votd-hadith) load when a card needs them.
let VE = window.IE_VOTD_EN || null;
/* Phone speed (Oct 2026): page data that the Today screen does not need is loaded only when its page opens, so a phone
   downloads about a third of the scripts before the first screen appears. LAZY lists each group's files in load order;
   bindLazy() picks up the globals they define. The service worker still precaches all of them for offline use. */
const LAZY = { remind: ["remind"], names: ["names", "name-stories"], guide: ["names", "guide"], hadith: ["hadith", "nawawi"], study: ["study", "study-notes"], stories: ["stories"], legal: ["legal"], women: ["women"], qibla: ["qibla"], farewell: ["farewell"], votden: ["votd-en"], votdh: ["votd-hadith"], zakat: ["zakat", "zakat-text"], words: ["qwords-data", "qwords"], desk: ["desk-today"], share: ["share", "share-img"] };
let NM, NAMES = [], GD, HD, NW, SD, ST, LG = null, WM = null, HCOLL = {}, NW_N = 0;
const lazyDone = new Set(), lazyP = {}, lazyFiles = new Set();
/* Phones (touch screen) get the on-demand loading; computers with a mouse keep the previous behaviour: everything is
   loaded straight after the first screen, so their pages open with no "Loading…" step. */
const phone = () => { try { return matchMedia("(pointer: coarse)").matches; } catch (e) { return false; } };
function bindLazy() {
  NM = window.DINSATHI_NAMES; NAMES = NM ? NM.names : []; GD = window.IE_GUIDE; HD = window.IE_HADITH; NW = window.IE_NAWAWI;
  VE = window.IE_VOTD_EN || VE; SD = window.IE_STUDY; ST = window.IE_STORIES; LG = window.IE_LEGAL || null; WM = window.IE_WOMEN || null;
  if (window.IE_DESK_TODAY && !DT) todayGrid(); // the desktop Today layout, as soon as its file arrives
  if (GD && GD.I18N && !GD._in) { GD._in = 1; for (const l in GD.I18N) if (I18N[l]) Object.assign(I18N[l], GD.I18N[l]); } // the Prayer guide's words (assets/guide.js)
  if (window.IE_QIBLA && window.IE_QIBLA.I18N && !window.IE_QIBLA._in) { const Q = window.IE_QIBLA; Q._in = 1; for (const l in Q.I18N) if (I18N[l]) Object.assign(I18N[l], Q.I18N[l]); }
  // The For women page's words come with its texts (assets/women.js), so the first screen does not carry them.
  { const Z = window.IE_ZAKAT_TEXT; if (Z && !Z._in) { Z._in = 1; for (const l in Z.I18N) Object.assign(I18N[l], Z.I18N[l]); } }
  { const Q = window.IE_QWORDS; if (Q && !Q._in) { Q._in = 1; for (const l in Q.I18N) Object.assign(I18N[l], Q.I18N[l]); } }
  if (WM && WM.I18N && !WM._in) { WM._in = 1; for (const l in WM.I18N) if (I18N[l]) Object.assign(I18N[l], WM.I18N[l]); }
  HCOLL = Object.assign({}, NW ? NW.COLLECTIONS : {}, HD ? HD.COLLECTIONS : {});
  NW_N = NW ? NW.HADITH.length : 0;
}
bindLazy();
for (const g in LAZY) if ({ names: NM && window.IE_NAME_STORIES, guide: NM && GD, hadith: HD && NW, study: SD, stories: ST, legal: LG, women: WM, qibla: window.IE_QIBLA, remind: window.IE_REMIND, farewell: window.IE_FAREWELL, votden: window.IE_VOTD_EN, votdh: window.IE_VOTD_HADITH, words: window.IE_QWORDS }[g]) lazyDone.add(g); // already on the page
function need(g) {
  if (!g || lazyDone.has(g)) return Promise.resolve();
  if (!lazyP[g]) lazyP[g] = LAZY[g].reduce((p, n) => p.then(() => lazyFiles.has(n) ? 0 : new Promise((ok, no) => {
    const sc = document.createElement("script"); sc.src = "assets/" + n + ".js";
    sc.onload = () => { lazyFiles.add(n); ok(); }; sc.onerror = () => { sc.remove(); no(new Error(n)); }; document.head.appendChild(sc);
  })), Promise.resolve()).then(() => { bindLazy(); lazyDone.add(g); }, e => { delete lazyP[g]; throw e; });
  return lazyP[g];
}
/* Which group a route or a shared link needs (null: nothing extra). */
const routeGroup = r => r.tab === "quran" ? (r.sub === "stories" || r.sub === "words" ? r.sub : (r.sub === "all" || r.surah) ? null : "study")
  : r.tab === "hadith" ? "hadith" : r.tab === "more" ? ({ names: "names", guide: "guide", about: "legal", terms: "legal", privacy: "legal", dev: "legal", women: "women", qibla: "qibla", farewell: "farewell" }[r.sub] || null) : null;
const hashGroup = h => /^story\//.test(h) ? "stories" : /^name\//.test(h) ? "names" : /^(hadith|nawawi)\//.test(h) ? "hadith" : null;
const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"], ROWS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const TABS = ["today", "quran", "hadith", "more"]; // Nov 2026: Hadith is a tab; Duas moved into More
const mq = (() => { try { return matchMedia("(min-width: 1024px)"); } catch (e) { return { matches: false }; } })();
const desk = () => !!mq.matches;
/* Running inside the Android app (Capacitor)? Everything is bundled there, so no service worker is needed. */
const NATIVE = (() => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } })();
/* Android app (Nov 2026): calls into the bundled Capacitor plugins, without a bundler. nat() rejects off the app. */
const nat = (p, m, o) => { try { return NATIVE ? window.Capacitor.nativePromise(p, m, o || {}) : Promise.reject(new Error("web")); } catch (e) { return Promise.reject(e); } };
const natQ = (p, m, o) => { nat(p, m, o).catch(() => {}); };

/* 24 Dec 2026 (lighter in the background): the app's clocks stop while it is not on screen and start again on return.
   Android keeps a page's timers running for a while after the app is left, so these woke the phone every second. */
const TICKS = [];
const tick = (fn, ms) => { const o = { fn, ms, id: 0 }; TICKS.push(o); if (!document.hidden) o.id = setInterval(fn, ms); };
document.addEventListener("visibilitychange", () => TICKS.forEach(o => { clearInterval(o.id); o.id = document.hidden ? 0 : setInterval(o.fn, o.ms); }));

/* ---------------- state ---------------- */
const KEY = "dinsathi.web.v1";
/* Notification sounds (Nov 2026): the phone's own sound, or one of three soft sounds that ship with the app
   (res/raw/ie_drop, ie_ripple, ie_bubble; previews in assets/sounds). */
const NF_SND = ["default", "drop", "ripple", "bubble"]; // Nov 2026: "tap" and "breeze" were replaced
const NF_OLD = ["tap", "breeze"]; // their channels are removed from the phone
const DEF = { lang: "en", loc: "en-IN", mode: "system", lightTheme: "sandstone", darkTheme: "teal", glass: "balanced", motion: "subtle", scene: "landscape", sceneAuto: false, heroKind: "anim", photo: "mosque", city: "syd", gps: null, method: "MWL", asr: 1, hadj: 0, ar: 1, tl: true,
  school: null, vib: "light", snd: true, sndK: "soft", vol: 60, nfSnd: "default", nf: { pray: false, forb: false, thu: false, tahajjud: false, duha: false }, nfAsk: false, nfLateAt: 0, pray: null, log: {}, xlog: {}, women: 0, pd: {}, wnf: true, fplan: {}, gloss: false, last: null, read: [], bm: [], fav: [], hfav: [], nfav: [], tab: "today", hcol: "general", nwread: [], hread: [], dread: [], rdAt: {}, qw: {}, qwN: 5,
  zk: { cur: "AUD", basis: "silver", w: "tola", price: "", v: {} } };
let st = JSON.parse(JSON.stringify(DEF));
/* 24 Dec 2026: a brand-new start (or after "Reset") begins from the phone's own time zone and language: Dhaka's times and
   Bangla for a phone in Bangladesh set to Bangla. It used to be Sydney and English for everyone until they changed it, so
   reminders switched on straight away rang at Sydney's prayer times. */
function firstRun() {
  try {
    const l = (navigator.languages && navigator.languages[0]) || navigator.language || ""; if (/^bn\b/i.test(l)) st.lang = "bn";
    const zone = z => { try { return new Intl.DateTimeFormat("en", { timeZone: z }).resolvedOptions().timeZone; } catch (e) { return z; } };
    const me = Intl.DateTimeFormat().resolvedOptions().timeZone, c = CITIES.find(x => x.zone === me) || (() => { const u = new Map(); return CITIES.find(x => { if (!u.has(x.zone)) u.set(x.zone, zone(x.zone) === zone(me)); return u.get(x.zone); }); })();
    if (c) { st.city = c.id; const k = COUNTRIES[c.g]; if (k && METHODS[k.m]) { st.method = k.m; st.asr = k.a; } }
  } catch (e) {}
}
try {
  const s = JSON.parse(localStorage.getItem(KEY) || "null");
  if (s && typeof s === "object") {
    st = Object.assign(st, s);
    st.zk = Object.assign({}, DEF.zk, s.zk || {});
    st.nf = Object.assign({}, DEF.nf, s.nf && typeof s.nf === "object" ? s.nf : {});
    if (!st.pd || typeof st.pd !== "object" || Array.isArray(st.pd)) st.pd = {};
  } else firstRun();
  if (!["off", "light", "medium", "strong"].includes(st.vib)) st.vib = "light";
  // 17 Dec 2026: favourite hadith (ids, and "nw<n>" for An-Nawawi's Forty) and favourite Names of Allah (their index)
  if (!Array.isArray(st.hfav)) st.hfav = []; if (!Array.isArray(st.nfav)) st.nfav = [];
  st.vol = Math.max(0, Math.min(100, +st.vol || 0));
  delete st["amb"]; delete st["ambK"]; // background sounds were removed (Nov 2026)
  if (st.sndK === "air") st.sndK = "bubble"; // Light air was replaced (Nov 2026)
  if (!["soft", "drop", "bubble"].includes(st.sndK)) st.sndK = "soft";
  st.nfSnd = { tap: "bubble", breeze: "ripple" }[st.nfSnd] || st.nfSnd;
  if (!NF_SND.includes(st.nfSnd)) st.nfSnd = "default";
  st.sceneAuto = !!st.sceneAuto;
  if (st.heroKind !== "photo") st.heroKind = "anim";
  if (!PHOTOS.includes(st.photo)) st.photo = "mosque";
  delete st.wgMode; delete st.wgPic; // 16 Nov 2026: the widget pictures are no longer chosen (see WG_SETS)
  st.xlog = XT.clean(st.xlog);
  if (!st.fplan || typeof st.fplan !== "object" || Array.isArray(st.fplan)) st.fplan = {};
  if (st.hcol !== "nawawi") st.hcol = "general";
  // 18 Nov 2026: hadith (by id) and duas (by position) marked as read; checked again once their data has loaded.
  st.hread = Array.isArray(st.hread) ? [...new Set(st.hread.filter(x => typeof x === "string" && /^[\w-]{1,40}$/.test(x)))] : [];
  st.dread = Array.isArray(st.dread) ? [...new Set(st.dread.filter(n => Number.isInteger(n) && n >= 0 && n < 1000))] : [];
  // 29 Nov 2026: when each was marked ("q:36", "h:<id>", "d:5"), so a fresh mark sits low in the list for three days.
  st.rdAt = st.rdAt && typeof st.rdAt === "object" && !Array.isArray(st.rdAt) ? Object.fromEntries(Object.entries(st.rdAt).filter(([k, v]) => /^[qhd]:[\w-]{1,40}$/.test(k) && Number.isFinite(v)).slice(-600)) : {};
  st.nwread = Array.isArray(st.nwread) ? [...new Set(st.nwread.filter(n => Number.isInteger(n) && n >= 1 && n <= 42))] : [];
} catch (e) {}
// 24 Dec 2026: Qur'an words learned (id → [step, day it comes back]) and how many new ones at a time. On its own, so it runs whatever happens above.
st.qw = st.qw && typeof st.qw === "object" && !Array.isArray(st.qw) ? Object.fromEntries(Object.entries(st.qw).filter(([k, v]) => /^[a-z-]{1,20}$/.test(k) && Array.isArray(v) && Number.isInteger(v[0]) && v[0] >= 0 && v[0] < 5 && Number.isInteger(v[1])).slice(0, 500).map(([k, v]) => [k, [v[0], v[1]]])) : {};
if (![3, 5, 10].includes(st.qwN)) st.qwN = 5;
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }, 120); };

/* ---------------- helpers ---------------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Face 7.1: the honorific ﷺ is set in the Arabic font (span.saw), as elsewhere in the app, so it never falls back to
   a missing glyph inside Latin or Bangla text. */
const sawS = h => String(h).replace(/ﷺ/g, '<span class="saw" lang="ar">ﷺ</span>');
const escS = x => sawS(esc(x));
const bn = () => st.lang === "bn";
/* Interface strings. English has two variants (st.loc, see assets/locale.js): the US one changes a few strings
   and uses US spelling. Bangla has none. Results are cached per variant. */
const tRaw = k => (I18N[st.lang] && I18N[st.lang][k] != null ? I18N[st.lang][k] : (I18N.en[k] != null ? I18N.en[k] : k));
const tCache = {};
const t = k => {
  if (st.lang !== "en") return tRaw(k);
  const v = LOC.variant(st.loc), o = LOC.OVERRIDES[v];
  if (o[k] != null) return o[k];
  const c = tCache[v] || (tCache[v] = {});
  return c[k] != null ? c[k] : (c[k] = LOC.spell(tRaw(k), v));
};
/* Locale for dates and numbers: bn-BD, en-IN or en-US. */
const LT = () => LOC.tag(st.lang, st.loc);
/* The app's own English notes (not religious texts) follow the variant's spelling too. */
const sp = s => (st.lang === "en" ? LOC.spell(s, st.loc) : s);
const num = x => bn() ? String(x).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]) : String(x);
const L = o => (bn() ? o.bn : o.en);
const reduce = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
/* Vibration (Nov 2026): its own setting (off, light, medium, strong), independent of sound and of the phone's sound profile. */
const VIBS = ["off", "light", "medium", "strong"], VIB = { light: [0.6, "LIGHT"], medium: [1, "MEDIUM"], strong: [1.7, "HEAVY"] };
const buzz = p => { const v = VIB[st.vib]; if (!v) return;
  if (NATIVE) { natQ("Haptics", Array.isArray(p) ? "notification" : "impact", Array.isArray(p) ? { type: "SUCCESS" } : { style: v[1] }); return; }
  try { navigator.vibrate && navigator.vibrate(Array.isArray(p) ? p.map(x => Math.round(x * v[0])) : Math.max(4, Math.round(p * v[0]))); } catch (e) {} };
/* Sounds (assets/sound.js): generated on the device, no music or instruments. fx(): the buzz and tick for something completed. */
const SND = window.IE_SOUND || null;
const fx = p => { buzz(p); if (SND) SND.done(); };
let ringer = "normal"; // Android app: the phone's sound profile (normal | vibrate | silent); the app's sounds follow it
function sndApply() { if (!SND) return; SND.setVolume(st.vol); SND.setTouch(st.snd); SND.setKind(st.sndK); }
const sndProfile = () => NATIVE ? t(ringer !== "normal" ? "snd_muted" : "snd_prof_app") : t(SND && SND.supported() ? "snd_prof_web" : "snd_unsup");
const pad2 = n => String(n).padStart(2, "0");

const STAR = (c, R, r) => { let d = ""; for (let k = 0; k < 16; k++) { const a = (k * 22.5 - 90) * Math.PI / 180, q = k % 2 ? r : R; d += (k ? "L" : "M") + (c + q * Math.cos(a)).toFixed(2) + " " + (c + q * Math.sin(a)).toFixed(2); } return d + "Z"; };
const P = {
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  bm: '<path d="M6.5 4h11v16l-5.5-4-5.5 4z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 1.8v2.7M12 19.5v2.7M1.8 12h2.7M19.5 12h2.7"/>',
  aa: '<path d="M3.5 18l4.5-12 4.5 12M5.3 13.5h5.4M14.5 18l3-8 3 8M15.6 15.5h3.8"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  replay: '<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5v3.5h3.5"/>',
  prev: '<path d="M7 6v12M18 6l-8 6 8 6z"/>',
  next: '<path d="M17 6v12M6 6l8 6-8 6z"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8.5 8.5"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  flag: '<path d="M5.5 21V4.5M5.5 5h11l-2 4 2 4h-11"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  bug: '<rect x="7.5" y="7.5" width="9" height="12" rx="4.5"/><path d="M12 7.5V19.5M4 13h3.5M16.5 13H20M5 8l2.7 2M19 8l-2.7 2M5 19l2.7-2M19 19l-2.7-2M9.5 7.5a2.5 2.5 0 0 1 5 0"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.4"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 7l7.5 6 7.5-6"/>',
  // ICONS-START (generated by tools/icons/build.py; do not edit by hand)
  today: '<path d="M1.75 22.25h20.5"/><path d="M1.75 22.25V9.44c0 -1.44 0.82 -2.46 2.05 -3.59c1.23 1.13 2.05 2.15 2.05 3.59V22.25"/><path d="M3.8 5.85V3.8"/><path d="M18.15 22.25V9.44c0 -1.44 0.82 -2.46 2.05 -3.59c1.23 1.13 2.05 2.15 2.05 3.59V22.25"/><path d="M20.2 5.85V3.8"/><path d="M5.85 13.03h12.3"/><path d="M9.44 13.03C7.18 11.49 6.67 9.44 7.29 7.9C8.11 5.75 10.97 4.62 12 2.26c1.02 2.36 3.9 3.48 4.71 5.64c0.61 1.54 0.1 3.59 -2.15 5.12"/><path d="M9.95 22.25v-2.56c0 -1.23 0.82 -2.25 2.05 -3.08c1.23 0.82 2.05 1.84 2.05 3.08V22.25"/>', // Islamicons: mosque
  quran: '<path d="M12 5.34C10.46 3.29 7.9 2.26 4.83 2.26V12c3.08 0 5.64 1.02 7.17 2.56c1.54 -1.54 4.1 -2.56 7.17 -2.56V2.26c-3.08 0 -5.64 1.02 -7.17 3.08Z"/><path d="M12 5.34v9.22"/><path d="M2.26 4.83v8.71L12 17.12l9.74 -3.59V4.83"/><path d="M9.44 18.66L6.36 21.74"/><path d="m14.56 18.66l3.08 3.08"/>', // Islamicons: rehal
  hadith: '<path d="M5.08 1.75H18.92a2.56 2.56 0 0 1 2.56 2.56V19.94a2.31 2.31 0 0 1 -2.31 2.31H5.08a2.56 2.56 0 0 1 -2.56 -2.56V4.31a2.56 2.56 0 0 1 2.56 -2.56Z"/><path d="M2.52 17.64H19.18a2.31 2.31 0 0 1 2.31 2.31"/><path d="M8 4.98V11.13"/><path d="M10.97 11.13V9.28"/><path d="M13.95 11.13V8.98a1.95 1.95 0 0 1 3.9 0V11.13H7.7C6.77 11.13 6.16 11.85 6.16 12.77C6.16 13.69 6.77 14.41 7.7 14.41H17.74"/>', // Islamicons: hadith-book
  more: '<g class="ph" transform="scale(.09375)"><path d="M112,56v48a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h48A8,8,0,0,1,112,56Zm88-8H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V56A8,8,0,0,0,200,48Zm-96,96H56a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,104,144Zm96,0H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,200,144Z" opacity="0.2"/><path d="M200,136H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48ZM104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Z"/></g>', // Phosphor duotone: squares-four
  duas: '<path d="M3.8 7.52V5.34A1.15 1.15 0 0 1 6.11 5.34V3.8A1.15 1.15 0 0 1 8.41 3.8V4.83A1.15 1.15 0 0 1 10.72 4.83V16.87A4.48 4.48 0 0 1 1.75 16.87V10.85A1.02 1.02 0 0 1 3.8 10.85V13.67C5.15 13.67 6.26 15.5 6.26 17"/><path d="M6.11 5.34V9.57"/><path d="M8.41 4.83V9.57"/><path d="M20.2 7.52V5.34A1.15 1.15 0 0 0 17.89 5.34V3.8A1.15 1.15 0 0 0 15.59 3.8V4.83A1.15 1.15 0 0 0 13.28 4.83V16.87A4.48 4.48 0 0 0 22.25 16.87V10.85A1.02 1.02 0 0 0 20.2 10.85V13.67C18.85 13.67 17.74 15.5 17.74 17"/><path d="M17.89 5.34V9.57"/><path d="M15.59 4.83V9.57"/>', // Islamicons: dua
  names: '<rect x="4.4" y="4.4" width="15.2" height="15.2" rx=".8"/><path d="M12 1.25 22.75 12 12 22.75 1.25 12Z"/>', // drawn here: two overlapping squares, the eight-pointed Rub el Hizb star
  words: '<rect x="2.5" y="2.5" width="19" height="19" rx="3.2"/><path d="M6.75 9.5v1.4a3 3 0 0 0 3 3h4.5a3 3 0 0 0 3-3V9.5"/><circle cx="12" cy="17.4" r=".55"/>', // drawn here: the letter ba on a tile
  guide: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8.5 18v-7c0 -1.6 1.6 -2.8 3.5 -5c1.9 2.2 3.5 3.4 3.5 5v7Z"/><path d="M6 1.75V3"/><path d="M9 1.75V3"/><path d="M12 1.75V3"/><path d="M15 1.75V3"/><path d="M18 1.75V3"/><path d="M6 21v1.25"/><path d="M9 21v1.25"/><path d="M12 21v1.25"/><path d="M15 21v1.25"/><path d="M18 21v1.25"/>', // Islamicons: prayer-mat
  women: '<path d="M3.19 17.12C5.03 16.3 5.95 14.97 5.95 12.51V8.11a6.05 6.05 0 0 1 12.1 0v4.41c0 2.46 0.92 3.79 2.77 4.61"/><path d="M3.19 17.12C5.95 18.97 8.82 19.89 12 19.89s6.05 -0.92 8.81 -2.77"/><path d="M3.19 17.12c-0.92 0.41 -1.33 1.23 -1.33 2.46V22.25h20.3v-2.67c0 -1.23 -0.41 -2.05 -1.33 -2.46"/><path d="M7.39 9.54Q12 7.08 16.61 9.54C16.61 13.85 14.66 16.71 12 16.71s-4.61 -2.87 -4.61 -7.17Z"/><path d="M7.39 9.54Q12 3.6 16.61 9.54"/>', // Islamicons: user-hijab
  farewell: '<path d="M2 20.5h20"/><path d="M3.5 20.5l5.25-7.5 3 3.25 2.25-2.5 6.5 6.75"/><path d="M13.25 4.25h6.5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3.5l-2.25 1.75v-1.75h-.75a1.5 1.5 0 0 1-1.5-1.5v-3a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M15.25 6.75h3"/><path d="M8.75 13V8.5"/>', // drawn here: Mount Arafat with a speech bubble, the sermon given there (17 Dec 2026)
  hcal: '<rect x="2.77" y="3.8" width="18.45" height="18.45" rx="2.05"/><path d="M16.1 1.75v4.1"/><path d="M7.9 1.75v4.1"/><path d="M2.77 8.93h18.45"/><path d="M12.89 12.01A3.59 3.59 0 1 0 15.83 16.78A2.87 2.87 0 0 1 12.89 12.01Z" fill="currentColor"/>', // Islamicons: hijri-calendar
  qibla: '<circle cx="12" cy="12" r="10.25"/><path d="M10.46 6.36L12 3.8l1.54 2.56Z"/><path d="M12 19.69V22.25"/><path d="M1.75 12h2.56"/><path d="M19.69 12H22.25"/><path d="M8.08 10.19L12 8.67l3.92 1.52v4.79L12 16.51l-3.92 -1.52Z"/><path d="m8.08 10.19l3.92 1.52l3.92 -1.52"/><path d="M12 11.72V16.51"/>', // Islamicons: qibla-compass
  zakat: '<path d="M2.21 13.54h3.08v8.2H2.21"/><path d="M5.29 20.71h9.74l6.15 -5.12a1.84 1.84 0 0 0 -2.46 -2.77L15.48 15.23"/><path d="M5.29 14.56h2.56c1.23 0 2.05 -0.82 3.59 -0.82h2.05a1.84 1.84 0 0 1 0 3.69H10.41"/><path d="M10.41 5.34h3.08"/><path d="M10.41 5.34L8.87 2.26h6.15L13.49 5.34"/><path d="M10.41 5.34C7.64 7.18 6.31 8.82 6.31 10.26c0 0.82 0.41 1.23 1.23 1.23h8.81c0.82 0 1.23 -0.41 1.23 -1.23c0 -1.44 -1.33 -3.08 -4.1 -4.92"/>', // Islamicons: zakat
  stories: '<path d="M1.75 17.12V3.8a2.05 2.05 0 0 1 2.05 -2.05H17.12"/><rect x="4.83" y="4.83" width="17.43" height="17.43" rx="2.05"/><path d="M10.38 12.49V11.06a3.16 3.16 0 0 1 6.31 0V12.49c0 1.84 -1.26 3.56 -3.16 3.9c-1.89 -0.34 -3.16 -2.07 -3.16 -3.9Z"/><path d="M10.38 12.49c0.34 0.98 0.98 1.49 1.84 1.49c0.52 0 0.86 -0.17 1.32 -0.17s0.8 0.17 1.32 0.17c0.86 0 1.49 -0.52 1.84 -1.49c0 1.84 -1.26 3.56 -3.16 3.9c-1.89 -0.34 -3.16 -2.07 -3.16 -3.9Z" fill="currentColor"/><path d="M6.45 22.21A7.17 7.17 0 0 1 9.35 17.5"/><path d="M20.63 22.21A7.17 7.17 0 0 0 17.72 17.5"/>', // Islamicons: biographies
  msg: '<g class="ph" transform="scale(.09375)"><path d="M224,96l-78.55,56h-34.9L32,96l96-64Z" opacity="0.2"/><path d="M228.44,89.34l-96-64a8,8,0,0,0-8.88,0l-96,64A8,8,0,0,0,24,96V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V96A8,8,0,0,0,228.44,89.34ZM96.72,152,40,192V111.53Zm16.37,8h29.82l56.63,40H56.46Zm46.19-8L216,111.53V192ZM128,41.61l81.91,54.61-67,47.78H113.11l-67-47.78Z"/></g>', // Phosphor duotone: envelope-open
  sun: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55"/></g>',
  moon: '<path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6Z"/>',
  gear: '<g class="ph" transform="scale(.09375)"><path d="M230.1,108.76,198.25,90.62c-.64-1.16-1.31-2.29-2-3.41l-.12-36A104.61,104.61,0,0,0,162,32L130,49.89c-1.34,0-2.69,0-4,0L94,32A104.58,104.58,0,0,0,59.89,51.25l-.16,36c-.7,1.12-1.37,2.26-2,3.41l-31.84,18.1a99.15,99.15,0,0,0,0,38.46l31.85,18.14c.64,1.16,1.31,2.29,2,3.41l.12,36A104.61,104.61,0,0,0,94,224l32-17.87c1.34,0,2.69,0,4,0L162,224a104.58,104.58,0,0,0,34.08-19.25l.16-36c.7-1.12,1.37-2.26,2-3.41l31.84-18.1A99.15,99.15,0,0,0,230.1,108.76ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z" opacity="0.2"/><path d="M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm109.94-52.79a8,8,0,0,0-3.89-5.4l-29.83-17-.12-33.62a8,8,0,0,0-2.83-6.08,111.91,111.91,0,0,0-36.72-20.67,8,8,0,0,0-6.46.59L128,41.85,97.88,25a8,8,0,0,0-6.47-.6A111.92,111.92,0,0,0,54.73,45.15a8,8,0,0,0-2.83,6.07l-.15,33.65-29.83,17a8,8,0,0,0-3.89,5.4,106.47,106.47,0,0,0,0,41.56,8,8,0,0,0,3.89,5.4l29.83,17,.12,33.63a8,8,0,0,0,2.83,6.08,111.91,111.91,0,0,0,36.72,20.67,8,8,0,0,0,6.46-.59L128,214.15,158.12,231a7.91,7.91,0,0,0,3.9,1,8.09,8.09,0,0,0,2.57-.42,112.1,112.1,0,0,0,36.68-20.73,8,8,0,0,0,2.83-6.07l.15-33.65,29.83-17a8,8,0,0,0,3.89-5.4A106.47,106.47,0,0,0,237.94,107.21Zm-15,34.91-28.57,16.25a8,8,0,0,0-3,3c-.58,1-1.19,2.06-1.81,3.06a7.94,7.94,0,0,0-1.22,4.21l-.15,32.25a95.89,95.89,0,0,1-25.37,14.3L134,199.13a8,8,0,0,0-3.91-1h-.19c-1.21,0-2.43,0-3.64,0a8.1,8.1,0,0,0-4.1,1l-28.84,16.1A96,96,0,0,1,67.88,201l-.11-32.2a8,8,0,0,0-1.22-4.22c-.62-1-1.23-2-1.8-3.06a8.09,8.09,0,0,0-3-3.06l-28.6-16.29a90.49,90.49,0,0,1,0-28.26L61.67,97.63a8,8,0,0,0,3-3c.58-1,1.19-2.06,1.81-3.06a7.94,7.94,0,0,0,1.22-4.21l.15-32.25a95.89,95.89,0,0,1,25.37-14.3L122,56.87a8,8,0,0,0,4.1,1c1.21,0,2.43,0,3.64,0a8,8,0,0,0,4.1-1l28.84-16.1A96,96,0,0,1,188.12,55l.11,32.2a8,8,0,0,0,1.22,4.22c.62,1,1.23,2,1.8,3.06a8.09,8.09,0,0,0,3,3.06l28.6,16.29A90.49,90.49,0,0,1,222.9,142.12Z"/></g>', // Phosphor duotone: gear-six
  about: '<path d="M1.75 21.23h20.5"/><path d="M2.77 21.23V6.88a1.02 1.02 0 0 1 1.02 -1.02h2.56a1.02 1.02 0 0 1 1.02 1.02v14.35"/><path d="M7.39 21.23V3.8a1.02 1.02 0 0 1 1.02 -1.02H10.97a1.02 1.02 0 0 1 1.02 1.02v17.43"/><path d="M12 21.23V8.93a1.02 1.02 0 0 1 1.02 -1.02h2.56a1.02 1.02 0 0 1 1.02 1.02v12.3"/><path d="M16.61 21.23V5.85a1.02 1.02 0 0 1 1.02 -1.02H20.2a1.02 1.02 0 0 1 1.02 1.02v15.38"/><path d="M2.77 9.95h4.61"/><path d="M7.39 6.88h4.61"/><path d="M12 12h4.61"/><path d="M16.61 8.93h4.61"/>', // Islamicons: books
  feedback: '<g class="ph" transform="scale(.09375)"><path d="M224,128A96,96,0,0,1,79.93,211.11h0L42.54,223.58a8,8,0,0,1-10.12-10.12l12.47-37.39h0A96,96,0,1,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-4-1.08,7.85,7.85,0,0,0-2.53.42L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Zm12-88a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm-44,0a12,12,0,1,1-12-12A12,12,0,0,1,96,128Zm88,0a12,12,0,1,1-12-12A12,12,0,0,1,184,128Z"/></g>', // Phosphor duotone: chat-circle-dots
  lock: '<g class="ph" transform="scale(.09375)"><path d="M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z" opacity="0.2"/><path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z"/></g>', // Phosphor duotone: shield-check
  doc: '<g class="ph" transform="scale(.09375)"><path d="M208,88H152V32Z" opacity="0.2"/><path d="M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z"/></g>', // Phosphor duotone: file-text
  // ICONS-END
};
const ic = (n, cls) => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ""}>${P[n]}</svg>`;

/* ---------------- theme ---------------- */
/* Appearance (Face 7): the mode (System, Light, Dark) picks the appearance; each remembers its own theme
   (st.lightTheme, st.darkTheme). Older settings (st.theme, st.palette, removed themes and "playful" motion) are migrated
   here without being deleted, by the same rules as assets/theme-boot.js. History: AGENTS.md. */
const MODES = ["system", "light", "dark"], LIGHT_TH = ["sandstone"], DARK_TH = ["teal"]; // 17 Dec 2026 (owner): two themes, Sandstone Teal and Kiswah Black; the appearance picks one; THEME_MOVED maps the removed ones
const GLASS_AT = { solid: 0, subtle: 30, balanced: 62, high: 100 };
const glassOf = lv => lv <= 0 ? "solid" : lv < 40 ? "subtle" : lv < 80 ? "balanced" : "high";
const GLASS = ["subtle", "balanced", "high", "solid"], MOTION = ["bubbly", "fade"]; // 19 Dec 2026 (owner): Bubbly (default) and Fade only; Slide and Off removed. The phone's own "remove animations" still turns motion off.
const SCENES = ["landscape", "sky", "mosque", "dunes", "mountains", "sea", "forest", "fields", "canyon"];
/* Nov 2026 (13th): pictures, as an alternative to the drawn scenes (st.heroKind "photo"). Made for this app in
   Figma (the first seven) and Picsart (the last five, 14 Nov 2026); they show no real place. assets/heroes-img/<k>.webp (1200 px) and <k>-s.webp (720 px). */
const PHOTOS = ["mosque", "dunes", "lake", "paddy", "coast", "pines", "tea", "canyon", "meadow", "mangrove", "village", "falls"]; // the mosque is Friday's picture when it changes daily
/* The pictures behind the Android widgets (assets/widgets-img/<k>.webp, 960 px; made for this app in Picsart,
   tools/widget-pictures.py; other scenes than the hero's). 16 Nov 2026 (owner): nothing to choose any
   more; each kind of widget has its own seven and moves to the next each day at midnight, in this order, so two widgets
   on one home screen never show the same picture. The Verse (large) keeps the first seven (14 Nov). */
const WG_SETS = {
  prayer: ["orchard", "fjord", "oasis", "heather", "terraces", "birch", "lagoon"],
  verse: ["maple", "cliffs", "savanna", "tulips", "river", "bluebell", "starry"],
  large: ["lavender", "bamboo", "glacier", "olive", "aurora", "valley", "blossom"]
};
/* Which one shows: WidgetData.picAt on the phone, one a day (11 Dec 2026: day number from the phone's date, at midnight). */
const wgDayNo = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5);
(() => {
  const old = st.theme, raw = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } })();
  if (!MODES.includes(raw.mode) || !MODES.includes(st.mode)) st.mode = old === "light" || old === "dark" ? old : old === "emerald" ? "light" : old === "indigo" ? "dark" : MODES.includes(raw.mode) ? raw.mode : "system";
  const pal = raw.palette || (old === "emerald" || old === "indigo" ? old : "classic");
  // 11 Dec 2026: Classic Teal and Dusty Rose → Sandstone Teal; Ember → Kiswah Black (warm dark); Violet → Midnight Navy.
  // 17 Dec 2026 (owner: "keep only two themes, one for bright and one for black"): Sage Green and Sky Blue → Sandstone
  // Teal; Midnight Jade and Midnight Navy → Kiswah Black. No theme picker any more: Appearance alone decides.
  const THEME_MOVED = { emerald: "sandstone", classic: "sandstone", rose: "sandstone", sage: "sandstone", sky: "sandstone", plum: "teal", burgundy: "teal", ember: "teal", violet: "teal", jade: "teal", indigo: "teal" };
  const lt0 = THEME_MOVED[raw.lightTheme] || raw.lightTheme, dt0 = THEME_MOVED[raw.darkTheme] || raw.darkTheme;
  st.lightTheme = LIGHT_TH.includes(lt0) ? lt0 : "sandstone"; // every install: Sandstone Teal
  st.darkTheme = DARK_TH.includes(dt0) ? dt0 : "teal"; // and Kiswah Black
  if (!GLASS.includes(st.glass)) st.glass = "balanced";
  // 18 Dec 2026: the glass is a slider now (0 = solid … 100 = most liquid); the four old steps sit at 0, 30, 62, 100.
  if (!(typeof st.glassLv === "number" && st.glassLv >= 0 && st.glassLv <= 100)) st.glassLv = GLASS_AT[st.glass];
  if (!MOTION.includes(st.motion)) st.motion = st.motion === "off" ? "fade" : "bubbly"; // Slide (and the older Playful) → Bubbly, Off → Fade
  if (!SCENES.includes(st.scene)) st.scene = "landscape";
  delete st.theme;
})();
const hostTheme = document.documentElement.getAttribute("data-host-theme");
const darkMq = (() => { try { return matchMedia("(prefers-color-scheme: dark)"); } catch (e) { return { matches: false }; } })();
const schemeNow = () => st.mode === "system" ? (hostTheme ? hostTheme : (darkMq.matches ? "dark" : "light")) : st.mode;
const themeNow = () => schemeNow() === "dark" ? st.darkTheme : st.lightTheme;
let barStyle = "", natMode = "";
// 17 Dec 2026 (owner: "switching is still not smooth"): every page change called this, and setting the root's attributes
// and its --ar-scale property again, even to the same values, made the browser restyle the whole page once more right
// when the slide should start. Now only what really changed is written.
const setA = (r, k, v) => { if (v == null) { if (r.hasAttribute(k)) r.removeAttribute(k); } else if (r.getAttribute(k) !== v) r.setAttribute(k, v); };
let themeKey = "";
function applyTheme() {
  const r = document.documentElement, sc = schemeNow(), th = themeNow(), lg = bn() ? "bn" : LOC.variant(st.loc);
  const key = [sc, th, st.glass, st.motion, lg, st.ar].join("|");
  if (key === themeKey && r.getAttribute("data-theme") === sc) return;
  themeKey = key;
  setA(r, "data-theme", sc);
  setA(r, "data-palette", th !== "classic" && th !== "jade" ? th : null);
  setA(r, "data-glass", st.glass); applyGlass();
  setA(r, "data-motion", st.motion);
  if (r.style.colorScheme !== sc) r.style.colorScheme = sc;
  if (r.lang !== lg) r.lang = lg;
  if (r.style.getPropertyValue("--ar-scale") !== String(st.ar)) r.style.setProperty("--ar-scale", st.ar);
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = getComputedStyle(r).getPropertyValue("--ground").trim() || "#F3EADB";
  const cs = document.querySelector('meta[name="color-scheme"]'); if (cs) cs.content = sc;
  // Android: the launch screen of the next start follows the app's own choice (Appearance plugin): the mode and, since
  // 14 Nov 2026, the light and dark theme, so the app opens on exactly this ground colour with no shift.
  const nk = st.mode + "|" + st.lightTheme + "|" + st.darkTheme;
  if (NATIVE && natMode !== nk) { natMode = nk; natQ("Appearance", "set", { mode: st.mode, light: st.lightTheme, dark: st.darkTheme }); }
  if (NATIVE && barStyle !== sc) { barStyle = sc; natQ("SystemBars", "setStyle", { style: sc === "dark" ? "DARK" : "LIGHT" }); } // status bar icons: light on dark themes
}
// Following the system: redraw when the OS or browser switches between light and dark.
try { darkMq.addEventListener("change", () => { if (st.mode === "system") { applyTheme(); render(false); } }); } catch (e) {}

/* ---------------- location ---------------- */
const city = () => (st.city === "gps" && st.gps) ? st.gps : (CITIES.find(c => c.id === st.city) || CITIES[0]);
const cname = c => c.id === "gps" ? t("myloc") : L(c);

/* ---------------- astronomy ---------------- */
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI, fix = (a, b) => ((a % b) + b) % b;
function julian(y, m, d) { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
function sunPos(jd) {
  const d = jd - 2451545, g = fix(357.529 + 0.98560028 * d, 360), q = fix(280.459 + 0.98564736 * d, 360),
    Lm = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360), e = 23.439 - 0.00000036 * d;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(Lm)), Math.cos(rad(Lm)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(Lm)))), eqt: fix(q / 15 - RA + 12, 24) - 12 };
}
function prayerTimes(y, m, d, lat, lng, tz, method, asrF) {
  const M = METHODS[method] || METHODS.MWL, jd0 = julian(y, m, d) - lng / 360;
  const mid = h => fix(12 - sunPos(jd0 + h / 24).eqt, 24);
  const ang = (a, h, dir) => {
    const s = sunPos(jd0 + h / 24), x = (-Math.sin(rad(a)) - Math.sin(rad(s.decl)) * Math.sin(rad(lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(lat)));
    return mid(h) + dir * deg(Math.acos(Math.max(-1, Math.min(1, x)))) / 15;
  };
  const asrT = h => { const s = sunPos(jd0 + h / 24); return ang(-deg(Math.atan(1 / (asrF + Math.tan(rad(Math.abs(lat - s.decl)))))), h, 1); };
  const adj = h => h + tz - lng / 15;
  const o = { fajr: adj(ang(M.f, 5, -1)), sunrise: adj(ang(0.833, 6, -1)), dhuhr: adj(mid(12)), asr: adj(asrT(13)), maghrib: adj(ang(0.833, 18, 1)) };
  o.isha = M.im ? o.maghrib + M.im / 60 : adj(ang(M.i, 18, 1));
  return o;
}
/* Date formatters are cached (Nov 2026): building an Intl.DateTimeFormat is slow, and the Today page alone asked for
   hundreds per redraw (prayer times for three days, the tracker, Hijri dates), which made switching to it lag on phones. */
const DTFC = new Map();
function DTF(loc, o) { const k = loc + "|" + JSON.stringify(o); let f = DTFC.get(k); if (!f) { f = new Intl.DateTimeFormat(loc, o); DTFC.set(k, f); } return f; }
function zoneParts(zone, date) {
  const p = {};
  const f = DTF("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
  for (const x of f.formatToParts(date)) if (x.type !== "literal") p[x.type] = +x.value;
  return p;
}
function tzOffset(zone, date) { const p = zoneParts(zone, date); return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000) / 36e5; }
const dkey = (y, m, d) => y + "-" + pad2(m) + "-" + pad2(d);
function shiftDay(y, m, d, n) { const u = new Date(Date.UTC(y, m - 1, d + n)); return [u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate()]; }
function dayTimes(c, y, m, d) {
  const tz = tzOffset(c.zone, new Date(Date.UTC(y, m - 1, d, 12) - c.lng / 15 * 36e5));
  const tm = prayerTimes(y, m, d, c.lat, c.lng, tz, st.method, +st.asr), base = Date.UTC(y, m - 1, d) - tz * 36e5;
  return { tm, base, tz, abs: k => base + tm[k] * 36e5 };
}
function snapshot() {
  const c = city(), now = Date.now(), p = zoneParts(c.zone, new Date(now));
  const d0 = dayTimes(c, p.year, p.month, p.day), d1 = dayTimes(c, ...shiftDay(p.year, p.month, p.day, 1)), dm = dayTimes(c, ...shiftDay(p.year, p.month, p.day, -1));
  let next = null;
  for (const k of PRAYERS) if (d0.abs(k) > now) { next = { k, at: d0.abs(k) }; break; }
  if (!next) next = { k: "fajr", at: d1.abs("fajr"), tomorrow: true };
  return { c, p, d0, d1, dm, next, now, nowH: p.hour + p.minute / 60 + p.second / 3600, key: dkey(p.year, p.month, p.day) };
}
function period(s) {
  const n = s.now, a = k => s.d0.abs(k);
  if (n < a("fajr")) return "night"; if (n < a("sunrise")) return "dawn"; if (n < a("dhuhr")) return "morning";
  if (n < a("asr")) return "noon"; if (n < a("maghrib")) return "afternoon"; if (n < a("isha")) return "dusk"; return "night";
}
/* Sky palette for the Today card (Phase 5.3): the prayer periods above, plus "sunrise" (first 30 minutes after sunrise)
   and "golden" (last 40 minutes before sunset), so the colours follow the real light of the selected city. */
function skyPeriod(s) {
  const n = s.now, a = k => s.d0.abs(k), p = period(s);
  if (p === "morning" && n < a("sunrise") + 30 * 6e4) return "sunrise";
  if (p === "afternoon" && n >= a("maghrib") - 40 * 6e4) return "golden";
  return p;
}
function cdLine(s, nx, ok) {
  if (!ok) return `<p class="cd cd-off">${t("cd_off")}</p>`;
  return `<p class="cd" aria-live="off"><span class="lbl">${t("cd_until").replace("{p}", pName(nx.k, isFriD(nx.D)))}</span> <b class="tnum" id="count-next">${countdown(nx.at - s.now)}</b></p>`;
}
/* Live countdown to the next prayer's start (Phase 5.3). It never claims an end time for the current prayer:
   the label names the next prayer. Hours are always shown (01:24:35). */
function countdown(ms) { const s = Math.max(0, Math.floor(ms / 1000)); return num(pad2(Math.floor(s / 3600)) + ":" + pad2(Math.floor(s % 3600 / 60)) + ":" + pad2(s % 60)); }
/* Today's times are usable only if they are finite and in order (high latitudes can break the formulas). */
function timesOk(D) { const tm = D.tm, o = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]; return o.every(k => Number.isFinite(tm[k]) && tm[k] >= 0 && tm[k] <= 24) && o.every((k, i) => !i || tm[k] > tm[o[i - 1]]) && tm.isha - tm.maghrib <= 8; }
/* Times when voluntary (nafl) prayer is avoided (Phase 5.3): Sahih Muslim 831, Sahih al-Bukhari 586 and Ibn Baz's
   fatwa "Awqat an-nahy". Sun times come from the prayer-time formulas; the sources give no minutes ("a spear's length",
   "short"), so 15 and 10 minutes are stated approximations. "After Fajr/Asr" shows only once that prayer is ticked today; nothing shows when times are unreliable. */
const FORB_SOON = 10; // minutes of notice before a sun-based period begins
/* 24 Dec 2026: far from the equator in summer the night never gets dark enough for Fajr and Isha to be worked out, but the
   sun still rises, peaks and sets. Such a day used to get no reminders at all (London: about ten weeks a year); it now
   gets the ones that follow the sun: Dhuhr, Asr, Maghrib, the times to avoid and Duha. */
function midOk(D) { const o = ["sunrise", "dhuhr", "asr", "maghrib"].map(k => D.tm[k]); return o.every((h, i) => Number.isFinite(h) && h >= 0 && h <= 24 && (!i || h > o[i - 1])) && D.tm.maghrib - D.tm.sunrise < 23; }
function forbiddenNow(s) {
  if (!timesOk(s.d0)) return null;
  const n = s.now, A = k => s.d0.abs(k), m = 6e4, done = st.log[s.key] || {};
  const win = [
    { k: "sunrise", from: A("sunrise"), to: A("sunrise") + 15 * m, sun: true },
    { k: "zenith", from: A("dhuhr") - 10 * m, to: A("dhuhr"), sun: true },
    { k: "sunset", from: A("maghrib") - 15 * m, to: A("maghrib"), sun: true },
    { k: "afterfajr", from: A("fajr"), to: A("sunrise"), need: "fajr" },
    { k: "afterasr", from: A("asr"), to: A("maghrib") - 15 * m, need: "asr" }
  ];
  const act = win.find(w => w.sun && n >= w.from && n < w.to) || win.find(w => w.need && done[w.need] && n >= w.from && n < w.to);
  if (act) return Object.assign({ state: "now" }, act);
  const soon = win.find(w => w.sun && n < w.from && w.from - n <= FORB_SOON * m);
  return soon ? Object.assign({ state: "soon" }, soon) : null;
}
function forbiddenLine(s) {
  const f = forbiddenNow(s); if (!f) return "";
  const at = ms => clock(hOf(ms, s.d0));
  const txt = f.state === "soon" ? t("fw_soon_" + f.k).replace("{t}", at(f.from)).replace("{e}", at(f.to))
    : t("fw_" + f.k).replace("{e}", at(f.k === "afterfajr" ? f.to + 15 * 6e4 : f.k === "afterasr" ? s.d0.abs("maghrib") : f.to));
  const why = `<button type="button" class="linkish" data-act="forbinfo">${t("fw_why")}</button>`;
  if (f.state === "soon") return `<p class="forb-warn" id="forb-warn" role="note"><span>${esc(txt)}</span> ${why}</p>`;
  /* Nov 2026 (13th, Notion): while a window is on, the hero says so plainly, with the time left, above the detail. */
  const end = f.k === "afterfajr" ? f.to + 15 * 6e4 : f.k === "afterasr" ? s.d0.abs("maghrib") : f.to;
  return `<div class="forb-warn on" id="forb-warn" role="status" data-end="${end}">
        <p class="fw-h"><span class="fw-dot" aria-hidden="true"></span><b>${t("fw_now_h")}</b><span class="fw-left">${t("fw_left")} <b class="tnum" id="forb-left">${countdown(end - s.now)}</b></span></p>
        <p class="fw-d"><span>${esc(txt)}</span> ${why}</p></div>`;
}
/* Current prayer period and next prayer, from the same schedule the chart uses.
   Periods: Fajr→sunrise, Dhuhr→Asr, Asr→Maghrib, Maghrib→Isha, Isha→next day's Fajr.
   Between sunrise and Dhuhr no obligatory prayer is in progress (cur = null). */
function prayerState(s) {
  const now = s.now, items = [];
  for (const D of [s.dm, s.d0, s.d1]) {
    items.push({ k: "fajr", start: D.abs("fajr"), end: D.abs("sunrise"), D });
    items.push({ k: "dhuhr", start: D.abs("dhuhr"), end: D.abs("asr"), D });
    items.push({ k: "asr", start: D.abs("asr"), end: D.abs("maghrib"), D });
    items.push({ k: "maghrib", start: D.abs("maghrib"), end: D.abs("isha"), D });
  }
  items.push({ k: "isha", start: s.dm.abs("isha"), end: s.d0.abs("fajr"), D: s.dm });
  items.push({ k: "isha", start: s.d0.abs("isha"), end: s.d1.abs("fajr"), D: s.d0 });
  const cur = items.find(x => x.start <= now && now < x.end) || null;
  const nx = items.filter(x => x.start > now).sort((a, b) => a.start - b.start)[0];
  return { cur, next: { k: nx.k, at: nx.start, D: nx.D, tomorrow: nx.D === s.d1 } };
}
/* Hour-of-day for an absolute time, measured from the local midnight of day D. */
const hOf = (ms, D) => (ms - D.base) / 36e5;
function extras(s) {
  const tm = s.d0.tm, h = ms => (ms - s.d0.base) / 36e5;
  const ns = s.d0.abs("maghrib"), night = s.d1.abs("fajr") - ns;
  return { sehri: tm.fajr, iftar: tm.maghrib, ishraq: tm.sunrise + 0.25, duhaEnd: tm.dhuhr - 1 / 6,
    midnight: h(ns + night / 2), tahajjud: h(ns + night * 2 / 3),
    forb: [["fsun", tm.sunrise, tm.sunrise + 0.25], ["fzaw", tm.dhuhr - 1 / 6, tm.dhuhr], ["fset", tm.maghrib - 0.25, tm.maghrib]] };
}
function clock(h) {
  let m = Math.round(h * 60); m = ((m % 1440) + 1440) % 1440;
  const H = Math.floor(m / 60), mm = pad2(m % 60), h12 = H % 12 || 12;
  // Bangla (Nov 2026): the time of day as people say it ("বিকাল ৪:২৩"), not a transliterated "পিএম".
  if (bn()) return bnPart(H) + " " + num(h12 + ":" + mm);
  return num(h12 + ":" + mm) + " " + (H < 12 ? t("am") : t("pm"));
}
const bnPart = H => H >= 4 && H < 6 ? "ভোর" : H >= 6 && H < 12 ? "সকাল" : H >= 12 && H < 15 ? "দুপুর" : H >= 15 && H < 18 ? "বিকাল" : H >= 18 && H < 20 ? "সন্ধ্যা" : "রাত";

/* Friday (Face 7): on a Friday the Dhuhr row is labelled Jumu'ah. It is a display label only: the time is the same
   calculated Dhuhr start, and the tracker still stores it under "dhuhr". D is one day's times (dayTimes); the local
   date's weekday is read at local noon. */
const isFriD = D => !!D && new Date(D.base + D.tz * 36e5 + 432e5).getUTCDay() === 5;
const isFriK = k => { const [y, m, d] = XT.parts(k); return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 5; };
const pName = (k, fri) => k === "dhuhr" && fri ? t("jumuah") : t(k);

/* ---------------- hijri ---------------- */
function hijri(date) {
  const dt = new Date(date.getTime() + st.hadj * 864e5);
  try {
    const f = DTF("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric", timeZone: city().zone });
    const p = {}; for (const x of f.formatToParts(dt)) if (x.type !== "literal") p[x.type] = parseInt(x.value, 10);
    return p.day && p.month ? { d: p.day, m: p.month, y: p.year } : null;
  } catch (e) { return null; }
}
const hText = h => h ? `${num(h.d)} ${HM[st.lang][h.m - 1]} ${num(h.y)} ${t("ah")}` : "";
const localNoon = (y, m, d) => { const c = city(), g = new Date(Date.UTC(y, m - 1, d, 12)); return new Date(g.getTime() - tzOffset(c.zone, g) * 36e5); };
function eventsOn(h) { return h ? EVENTS.filter(e => e.m === h.m && e.d === h.d) : []; }

/* ---------------- tracker ---------------- */
/* For women (16 Nov 2026, Notion): a day marked as a period day (st.pd, kept only on this device). The prayers not
   recorded that day are shown as excused, and the day is passed over by the streak: it does not break it and does
   not add to it. Shown only after the For women page has been confirmed (st.women). */
const womenOn = () => !!st.women;
const isPd = k => womenOn() && !!(st.pd && st.pd[k]);
function streak(s) {
  let n = 0, [y, m, d] = [s.p.year, s.p.month, s.p.day];
  const full = k => { const o = st.log[k] || {}; return PRAYERS.every(p => o[p]); };
  if (!full(s.key)) [y, m, d] = shiftDay(y, m, d, -1);
  for (let i = 0; i < 400; i++) { const k = dkey(y, m, d); if (full(k)) n++; else if (!isPd(k)) break; [y, m, d] = shiftDay(y, m, d, -1); }
  return n;
}
function pruneLog(s) { const keep = new Set(); let [y, m, d] = [s.p.year, s.p.month, s.p.day]; for (let i = 0; i < 120; i++) { keep.add(dkey(y, m, d)); [y, m, d] = shiftDay(y, m, d, -1); } for (const k of Object.keys(st.log)) if (!keep.has(k)) delete st.log[k]; for (const k of Object.keys(st.pd || {})) if (!keep.has(k)) delete st.pd[k]; }

/* Word help for Pickthall's older English (assets/glossary.js). Shown under the English translation only, labelled
   as help and kept outside the translation text. */
const glossLine = text => { if (bn() || !GL) return ""; const g = GL.forText(text); return g.length ? `<p class="gloss"><span class="gl-h">${t("gl_title")}</span> ${g.map(([w, m]) => `<span class="gl"><i>${esc(w)}</i> = ${esc(m)}</span>`).join(" · ")}</p>` : ""; };

/* ---------------- tracker date navigation (Phase 5) ----------------
   Today in the selected city, or any of the 119 days before it (records are kept 120 days, pruneLog); each date has
   its own st.log record. Dates are Y-M-D keys only (XT.shift / XT.clamp), never UTC timestamps; no future dates. */
const KEEP_DAYS = 120;
let tSel = null;                                   // selected date key, or null for today
const trackKey = s => tSel ? XT.clamp(tSel, XT.shift(s.key, -(KEEP_DAYS - 1)), s.key) : s.key;
const longDay = k => { const [y, m, d] = XT.parts(k); return DTF(LT(), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d, 12))); };
function trackDay(s) {
  const k = trackKey(s), min = XT.shift(s.key, -(KEEP_DAYS - 1)), ago = XT.diff(k, s.key), o = st.log[k] || {}, n = PRAYERS.filter(p => o[p]).length, pd = isPd(k);
  const rel = ago === 0 ? t("t_today") : ago === 1 ? t("t_yday") : t("t_past");
  return `<div class="tday${ago ? " past" : ""}">
    <div class="tnav" role="group" aria-label="${esc(t("t_date"))}">
      <button type="button" class="icon-btn" data-act="tday" data-k="prev" aria-label="${esc(t("t_prev"))}"${k === min ? " disabled" : ""}>${ic("back")}</button>
      <p class="tdate" aria-live="polite"><b>${esc(longDay(k))}</b><span class="badge ${ago ? "past" : "cur"}">${rel}</span></p>
      <button type="button" class="icon-btn" data-act="tday" data-k="next" aria-label="${esc(t("t_next"))}"${ago === 0 ? " disabled" : ""}>${ic("chev")}</button>
    </div>
    <div class="tpick"><button type="button" class="field tpick-btn" data-act="tcal" aria-haspopup="dialog" aria-label="${esc(t("t_pick") + ": " + longDay(k))}">${ic("calendar")}<span>${t("t_pick")}</span></button>${ago ? `<button type="button" class="linkish" data-act="tday" data-k="today">${t("t_back")}</button>` : ""}</div>
    <ul class="tlist">${PRAYERS.map(p => { const ex = pd && !o[p]; return `<li><span>${pName(p, isFriK(k))}${ex ? ` <small class="pd-tag">${t("pd_ex")}</small>` : ""}</span><button type="button" class="tick${justTicked === p ? " just" : ""}${ex ? " ex" : ""}" data-act="trk" data-k="${p}" aria-pressed="${!!o[p]}" aria-label="${esc(t("markp"))}: ${esc(pName(p, isFriK(k)))}, ${esc(longDay(k))}${ex ? ", " + esc(t("pd_ex")) : ""}"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></i></button></li>`; }).join("")}</ul>
    ${womenOn() ? `<div class="pd-row"><button type="button" class="pd-btn" data-act="pd" aria-pressed="${pd}">${ic("women")}<span>${t("pd_btn")}</span></button><p class="note">${t(pd ? "pd_on" : "pd_hint")}</p></div>` : ""}
    <p class="note" aria-live="polite">${n ? (bn() ? `${num(5)} ওয়াক্তের মধ্যে ${num(n)} ${t("t_count")}` : `${n} ${t("of")} 5 ${t("t_count")}`) : t("t_empty")}</p>
    <p class="note tkeep">${t("t_keep")}</p>
  </div>`;
}

/* 17 Nov 2026 (owner, Notion: "fix the calendar to match the theme, even on the web"; "start from Monday, end on
   Sunday"): the tracker's date picker is the app's own month grid in a centred card, in the theme's colours, the week
   from Monday to Sunday, the same on the website and in the Android app (it used to be the browser's or Android's own
   calendar, in their colours and with their first day). Only the kept days (today and the 119 before it) can be picked. */
let tCalM = null;                                  // [year, month] the picker shows
function tCalHtml() {
  const s = snap || snapshot(), sel = trackKey(s), min = XT.shift(s.key, -(KEEP_DAYS - 1));
  if (!tCalM) { const [yy, mm] = XT.parts(sel); tCalM = [yy, mm]; }
  const [y, m] = tCalM, first = new Date(Date.UTC(y, m - 1, 1)), dim = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = (first.getUTCDay() + 6) % 7; // Monday first
  const loc = calLoc(), wdf = (k, f) => DTF(loc, { weekday: f, timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + k))); // 1 Jan 2024 was a Monday
  const [minY, minM] = XT.parts(min), [maxY, maxM] = XT.parts(s.key), canPrev = y * 12 + m > minY * 12 + minM, canNext = y * 12 + m < maxY * 12 + maxM;
  let cells = '<span class="dp-c pad" aria-hidden="true"></span>'.repeat(lead);
  for (let d = 1; d <= dim; d++) {
    const k = dkey(y, m, d), off = k < min || k > s.key, o = st.log[k] || {}, n = PRAYERS.filter(p => o[p]).length;
    cells += `<button type="button" class="dp-c${k === s.key ? " today" : ""}${n === 5 ? " full" : n ? " some" : ""}" data-act="tcalday" data-k="${k}" aria-pressed="${k === sel}"${k === s.key ? ' aria-current="date"' : ""}${off ? " disabled" : ""} aria-label="${esc(longDay(k))}${off ? "" : ", " + esc(`${num(n)}/${num(5)}`)}">${num(d)}</button>`;
  }
  return `<div class="dpick"><h3 class="dp-h">${t("t_pick")}</h3>
    <div class="cal-head"><button type="button" class="icon-btn" data-act="tcalm" data-d="-1" aria-label="${esc(t("prevm"))}"${canPrev ? "" : " disabled"}>${ic("back")}</button><div class="t" aria-live="polite"><b>${esc(DTF(loc, { month: "long", year: "numeric", timeZone: "UTC" }).format(first))}</b></div><button type="button" class="icon-btn" data-act="tcalm" data-d="1" aria-label="${esc(t("nextm"))}"${canNext ? "" : " disabled"}>${ic("chev")}</button></div>
    <div class="dp-grid" role="group">${Array.from({ length: 7 }, (_, k) => `<span class="dp-wd${k === 4 ? " fri" : ""}" aria-hidden="true" title="${esc(wdf(k, "long"))}">${wdf(k, "narrow")}</span>`).join("")}${cells}</div>
    <div class="row dp-acts"><button type="button" class="btn ghost sm" data-act="tcalday" data-k="${s.key}">${t("t_today")}</button><p class="note">${t("t_keep")}</p></div></div>`;
}

/* Prayer tracker history (Face 7.1): a 7-day × 5-prayer grid. The cells are information only (filled square =
   recorded, hollow = not recorded); the one control for each prayer is the list below. The day headings are date
   pickers for that list (data-act="tsel"), labelled as such, and show today and the selected day by frame and text. */
function fardGraph(s) {
  const tk = trackKey(s), days = lastDays(s, 7).reverse(), fmt = DTF(LT(), { weekday: "short", timeZone: "UTC" });
  const dnum = k => num(XT.parts(k)[2]);
  const head = days.map(k => { const [yy, mm, dd] = XT.parts(k), isT = k === s.key, sel = k === tk, o = st.log[k] || {}, c = PRAYERS.filter(p => o[p]).length;
    return `<button type="button" class="fg-day${isT ? " today" : ""}${sel ? " sel" : ""}" data-act="tsel" data-k="${k}" aria-pressed="${sel}" aria-label="${esc(t("fg_pick").replace("{d}", longDay(k)))}, ${esc(`${num(c)}/${num(5)}`)}"><span class="fg-wd">${esc(fmt.format(new Date(Date.UTC(yy, mm - 1, dd, 12))))}</span><b>${dnum(k)}</b>${isT ? `<small class="sr">${t("t_today")}</small><i class="fg-tbar" aria-hidden="true"></i>` : ""}</button>`; }).join("");
  const rows = PRAYERS.map(p => `<span class="fg-p">${t(p)}</span>${days.map(k => { const on = !!(st.log[k] || {})[p]; return `<i class="fg-c p-${p}${on ? " on" : isPd(k) ? " ex" : ""}${k === tk ? " sel" : ""}${k === s.key ? " today" : ""}"></i>`; }).join("")}`).join("");
  const tot = days.map(k => { const o = st.log[k] || {}; return `<span class="fg-n${k === tk ? " sel" : ""}">${num(PRAYERS.filter(p => o[p]).length)}</span>`; }).join("");
  const sr = days.map(k => { const o = st.log[k] || {}, got = PRAYERS.filter(p => o[p]); return `${longDay(k)}: ${t("fg_sr").replace("{n}", num(got.length))}${got.length ? " (" + got.map(p => t(p)).join(", ") + ")" : ""}${isPd(k) ? ", " + t("pd_btn") : ""}`; }).join(". ");
  return `<figure class="fg" aria-labelledby="fg-h">
    <figcaption class="fg-top"><span class="wt-h" id="fg-h">${t("fg_h")}</span><span class="fg-key" aria-hidden="true"><span><i class="fg-c on"></i>${t("fg_on")}</span><span><i class="fg-c"></i>${t("fg_off")}</span>${womenOn() && days.some(isPd) ? `<span><i class="fg-c ex"></i>${t("pd_ex_key")}</span>` : ""}<span><i class="fg-tbar"></i>${t("t_today")}</span></span></figcaption>
    <div class="fg-grid"><span class="fg-corner" aria-hidden="true"></span>${head}<div class="fg-body" aria-hidden="true">${rows}<span class="fg-p fg-tl">${t("fg_total")}</span>${tot}</div></div>
    <p class="sr">${esc(sr)}.</p>
    <p class="note fg-hint">${t("fg_hint")}</p>
  </figure>`;
}

/* ---------------- extra worship (kept apart from the fard log; see assets/xtrack.js) ---------------- */
const lastDays = (s, n) => { const out = []; let [y, m, d] = [s.p.year, s.p.month, s.p.day]; for (let i = 0; i < n; i++) { out.push(dkey(y, m, d)); [y, m, d] = shiftDay(y, m, d, -1); } return out; };
/* Witr is labelled as in the Prayer guide: wajib in the Hanafi school, a confirmed sunnah for the majority. */
const witrKind = () => t(st.school === "hanafi" ? "x_witr_hanafi" : st.school === "shafii" ? "x_witr_shafii" : "x_witr_any");
const xCount = (k, s) => k === "fast" ? t("x_fast_s").replace("{n}", num(XT.count(st.xlog, lastDays(s, 30), "fast"))) : t("x_week").replace("{n}", num(XT.count(st.xlog, lastDays(s, 7), k)));
/* Face 7.1: each practice has its own small history strip, drawn from its own records only: the last 7 days for the
   voluntary prayers, the last 30 days for voluntary fasting. Oldest on the left, today on the right (outlined).
   There is no combined score, and nothing here touches the five-prayer count or streak. */
const xStrip = (k, s) => { const days = lastDays(s, k === "fast" ? 30 : 7).reverse();
  return `<span class="xs${k === "fast" ? " x30" : ""}" role="img" aria-label="${esc(t(k === "fast" ? "x_fast" : "x_" + k))}: ${esc(xCount(k, s))}">${days.map(d => `<i class="${(st.xlog[d] || {})[k] ? "on" : ""}${d === s.key ? " today" : ""}"></i>`).join("")}</span>`; };
function xRow(k, s) {
  const on = !!(st.xlog[s.key] || {})[k], label = t(k === "fast" ? "x_fast" : "x_" + k);
  const kind = k === "witr" ? witrKind() : k === "fast" ? t("x_fast_k") : t("x_" + k + "_s");
  return `<li class="x-${k}"><span class="nm"><b>${label}</b><small>${esc(kind)}</small><span class="xh">${xStrip(k, s)}<small class="xc">${xCount(k, s)}</small></span></span><button type="button" class="tick xtick" data-act="xw" data-k="${k}" aria-pressed="${on}" aria-label="${esc(t("markx"))}: ${esc(label)}"><i><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></i></button></li>`;
}
/* Extra worship (Face 7.1: its own card again, separate from the Prayer tracker; still stored apart in xlog). */
function vExtra(s) {
  // Fasts are recorded per civil date, so the Hijri date of that day's daytime decides the notes below.
  const h = hijri(localNoon(s.p.year, s.p.month, s.p.day));
  const note = !h ? "" : h.m === 9 ? t("x_ramadan") : (h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13) ? t("x_nofast") : "";
  return `<section class="card pad a-extra" aria-labelledby="xw-h">
    <div class="row wt-head"><div class="grow"><h3 class="sec-title" id="xw-h">${t("extra")}</h3><p class="note">${t("extra_n")}</p></div><span class="badge cur">${t("t_today")}</span></div>
    ${trackKey(s) !== s.key ? `<p class="note xw-note" role="note">${t("x_today_only")}</p>` : ""}
    <div class="xw-groups">
      <div class="xw-grp" role="group" aria-labelledby="xwg-p"><p class="wt-h" id="xwg-p">${t("x_prayers")}</p>
        <ul class="xw">${["tahajjud", "duha", "rawatib", "witr"].map(k => xRow(k, s)).join("")}</ul>
        ${st.school ? "" : `<p class="note"><button type="button" class="linkish" data-act="go" data-tab="more" data-sub="guide">${t("x_school")}</button></p>`}</div>
      <div class="xw-grp" role="group" aria-labelledby="xwg-f"><p class="wt-h" id="xwg-f">${t("x_fasting")}</p>
        <ul class="xw">${xRow("fast", s)}</ul>
        ${note ? `<p class="note xw-note">${note}</p>` : ""}</div>
    </div>
    <p class="note xs-key"><span class="xs" aria-hidden="true"><i class="on"></i></span> ${t("xs_on")} <span class="xs" aria-hidden="true"><i></i></span> ${t("xs_off")} · ${t("xs_sep")}</p>
  </section>`;
}

/* ---------------- routing ---------------- */
// A start after 12 minutes or more away (the app was closed by the phone meanwhile) opens on Today too (19 Dec 2026).
let R = { tab: TABS.includes(st.tab) && !(st.awayAt && Date.now() - st.awayAt >= 12 * 60 * 1000) ? st.tab : "today", sub: null, surah: 0, ayah: 0 };
/* Face 7: zakat removed from the UI (route, nav, More, About). st.zk and assets/zakat.js are kept untouched; old #more/zakat links fall back to More. */
const SUBS = ["duas", "names", "guide", "farewell", "calendar", "dev", "settings", "about", "terms", "privacy", "feedback"];
/* Links from before Nov 2026: #duas now lives under More, #more/hadith is the Hadith tab. */
const oldHash = h => h === "duas" ? "more/duas" : h === "more/hadith" ? "hadith" : h;
const hashSub = h => SUBS.includes(h) ? h : (h.startsWith("more/") && SUBS.includes(h.slice(5)) ? h.slice(5) : null);
const qSub = h => (h.match(/^(?:quran\/)?(stories|words)$/) || [])[1];
const h0 = oldHash((location.hash || "").slice(1)), d0 = deepParse(h0); // Face 7.3: a shared link to one item
if (d0) R = Object.assign({ sub: null, surah: 0, ayah: 0, study: 0, story: null }, d0.r);
else if (TABS.includes(h0)) R.tab = h0;
else if (h0 === "quran/all") R = { tab: "quran", sub: "all", surah: 0, ayah: 0 }; // Face 7: link to the full list of 114 surahs
else if (qSub(h0)) R = { tab: "quran", sub: qSub(h0), surah: 0, ayah: 0 }; // Face 7.1; words, 24 Dec 2026
else if (hashSub(h0)) R = { tab: "more", sub: hashSub(h0), surah: 0, ayah: 0 };
else if (h0.startsWith("more/")) R = { tab: "more", sub: null, surah: 0, ayah: 0 }; // unknown or removed page (e.g. more/zakat) → More
let depth = 0;
/* Nov 2026 (Android app): history that behaves like a phone app's bottom bar. Switching between the four sections keeps
   one entry above Today instead of one per tap, so Back from any section returns to Today and a second Back leaves.
   Tapping the page you are already on adds nothing. While a Back is in flight, a new tap waits for it instead of racing it. */
const RK = ["tab", "sub", "surah", "ayah", "study", "story"];
const isRoot = x => !x.sub && !x.surah && !x.study && !x.story;
const sameRoute = (a, b) => RK.every(k => (a[k] || 0) === (b[k] || 0));
let backing = 0, after = null;
function go(r, push = true) {
  const prev = R, next = Object.assign({ tab: R.tab, sub: null, surah: 0, ayah: 0, study: 0, story: null }, r);
  if (push && backing) { after = r; return; }
  if (push && sameRoute(prev, next)) { if (!R.ayah) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); return; }
  if (push && isRoot(prev) && isRoot(next)) {
    const hs = history.state;
    if (next.tab === "today" && hs && hs._root && depth > 0) { // back to the Today entry this section was opened from
      // 13 Dec 2026: a tap made while going back waits in "after"; if Back never answers, it is not lost.
      backing = 1; setTimeout(() => { if (!backing) return; backing = 0; if (after) { const a = after; after = null; go(a); } }, 600);
      try { history.back(); return; } catch (e) { backing = 0; }
    }
    push = false;
    try { if (prev.tab === "today" && next.tab !== "today") { history.pushState(Object.assign({}, next, { _root: 1 }), ""); depth++; }
      else history.replaceState(Object.assign({}, next, hs && hs._root && next.tab !== "today" ? { _root: 1 } : {}), ""); } catch (e) {}
  }
  R = next; st.tab = R.tab; save();
  if (push) { try { history.pushState(R, ""); depth++; } catch (e) {} }
  const tgt = next.ayah; // 7 Dec: read before paint; the reader clears R.ayah, which sent "Read" back to the top
  paint(() => { if (!tgt) window.scrollTo(0, 0); });
}
/* The opening is still on screen (it stays in the page, hidden, for a moment after it has faded: see boot). */
let landEnd = 0; // when the page has finished rising after the opening (see boot)
const splashUp = () => { const s = $("splash"); return !!s && !s.classList.contains("gone"); };
/* Page changes, the same on phones, in the app and on a computer. 24 Dec 2026 (owner: "the exact animation on the
   website"): the page left behind goes and the new page's cards rise into place one after another (.view.enter in
   app.css). Phones used to move the whole page as one block instead, which read as a blink. The header and the tab bar
   are never touched, and nothing covers the page, so a tap during it simply lands. */
let enT = 0;
function paint(then) { render(true); dnLive(); then && then(); }
/* A route for a typed or linked hash (#stories, #more/guide, …), or null. */
const hashRoute = x => { const h = oldHash(x); return TABS.includes(h) ? { tab: h } : h === "quran/all" ? { tab: "quran", sub: "all" } : qSub(h) ? { tab: "quran", sub: qSub(h) }
  : hashSub(h) ? { tab: "more", sub: hashSub(h) } : h.startsWith("more/") ? { tab: "more" } : null; };
/* A shared link to an item whose page data is not loaded yet: load it, then handle the link again. */
const deepWait = hh => { const g = hashGroup(hh); if (!g || lazyDone.has(g)) return false;
  need(g).then(() => { if ((location.hash || "").slice(1) === hh) dispatchEvent(new HashChangeEvent("hashchange")); }, () => toast(t("pgfail"))); return true; };
addEventListener("hashchange", () => {
  const hh0 = (location.hash || "").slice(1); if (deepWait(hh0)) return;
  const hh = hh0, dd = deepParse(hh);
  if (dd) { if ($("sheet").classList.contains("on")) closeSheet(); deepPre(dd); go(dd.r, false); try { history.replaceState(R, ""); } catch (e) {} deepPost(dd); return; }
  const r = hashRoute(hh);
  // Face 7.1 fix: record the route on this history entry, so Back from a page opened after a link returns here.
  if (r) { go(r, false); try { history.replaceState(R, ""); } catch (e) {} }
});
addEventListener("popstate", e => { depth = Math.max(0, depth - 1);
  const wasBacking = backing; backing = 0;
  if (e.state && e.state.tab) { R = Object.assign({}, e.state); delete R._root; st.tab = R.tab; save();
    paint();
    if (wasBacking && after) { const a = after; after = null; go(a); } else after = null;
    return; }
  // An entry without app state (for example one created by a link to #stories): route from its hash.
  const hh = (location.hash || "").slice(1); if (deepWait(hh)) return;
  const dd = deepParse(hh);
  if (dd) { deepPre(dd); go(dd.r, false); deepPost(dd); return; }
  const r = hashRoute(hh); go(r || { tab: "today" }, false); });
try { history.replaceState(R, ""); } catch (e) {}

/* ---------------- shell ---------------- */
let headHtml = "";
/* Day / night switch (25 Dec 2026, owner: "like our section icons"): a section tile with a line-drawn sun or moon, clouds by
   day, stars by night (app.css, .dn). The markup never changes, so CSS alone turns it round, also half way. Only whole boxes
   move: they stay smooth while the page is redrawn. dnLive: clouds and stars rest after 20 seconds (battery). */
const DN = (() => { const g = d => `<svg viewBox="0 0 24 24">${d}</svg>`, c = g('<path d="M5.4 18.6h13a4.1 4.1 0 0 0 .6-8.15 6.1 6.1 0 0 0-11.6-1.1A4.7 4.7 0 0 0 5.4 18.6Z"/>'), z = g('<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2Z"/>');
  return `<button type="button" class="dn" role="switch" data-act="flipmode"><span class="dn-t" aria-hidden="true"><span class="dn-c">${c + c}</span><span class="dn-s">${z + z + z}<i></i><i></i></span><span class="dn-k">${g('<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.4 5.4l1.4 1.4M17.2 17.2l1.4 1.4M5.4 18.6l1.4-1.4M17.2 6.8l1.4-1.4"/>') + g('<path d="M20.4 14.2A8.8 8.8 0 1 1 9.8 3.6a7 7 0 0 0 10.6 10.6Z"/>')}</span></span></button>`; })();
let dnT = 0;
const dnLive = () => { const n = document.querySelector(".dn"); if (!n) return; n.classList.add("live"); clearTimeout(dnT); dnT = setTimeout(() => n.classList.remove("live"), 2e4); };
/* The page follows two or three frames later: the switch is already sliding by then (on the graphics chip, so redrawing the
   page does not hold it up), and several quick taps redraw the page once. */
let dnP = 0, dnE = 0;
function dnPage() {
  const y = scrollY, v = $("view");
  if (moving() && document.documentElement.getAttribute("data-theme") !== schemeNow()) { const b = document.body; b.classList.remove("dn-in"); void v.offsetWidth; b.classList.add("dn-in"); clearTimeout(dnE); dnE = setTimeout(() => b.classList.remove("dn-in"), 700); }
  render(false); scrollTo(0, y);
}
function header() {
  const c = city();
  // 17 Dec 2026: written only when it changed (the date, the place, the language), not on every page change
  const h = `
    <button type="button" class="brand" data-act="home" aria-label="${esc(t("brand"))}">${LOGO}<b>${t("brand")}</b></button>
    <span class="hdate">${esc(dateLine())}</span>
    <button type="button" class="chip-btn" data-act="loc" aria-label="${esc(cname(c) + ", " + t("chooseloc"))}">${ic("pin")}<span>${esc(cname(c))}</span></button>
    ${DN}
    <button type="button" class="icon-btn" data-act="go" data-tab="more" data-sub="settings" aria-label="${esc(t("settings"))}">${ic("gear")}</button>`;
  const el = $("top"); if (h !== headHtml || !el.firstElementChild) { headHtml = h; el.innerHTML = h; dnLive(); }
  const n = el.querySelector(".dn"); if (n) { setA(n, "aria-label", t("md_night")); setA(n, "aria-checked", String(schemeNow() === "dark")); }
}
/* Tab bar (Nov 2026): built once and then only updated, so the pill really slides from one section to the next (it used
   to be rebuilt on every page change and simply reappeared in its new place). On the way it stretches a little and
   settles with a spring; the new icon pops. Rebuilt only when the language changes. */
const moving = () => !reduce && st.motion !== "off";
let navLang = "";
/* The tab drop's path (12 Dec 2026): a damped spring (stiffness 300, damping 21: about 6% overshoot and one small
   rebound) sampled at 60 fps from one tab's position to another's (in % of a tab's width). The drop's shape follows
   its speed: up to 42% wider and 22% flatter at full speed. When it first reaches the tab it jiggles like water — a
   wobble of width against height (12%, five times a second) that dies away in about half a second. */
function dropPath(from, to, v0 = 0) {
  const k = 300, c = 21, dt = 1 / 60, out = []; let x = from, v = v0, ta = -1;
  const vmax = Math.abs(to - from) * Math.sqrt(k) * .6 || 1, side = Math.sign(to - from);
  for (let n = 0; n < 110; n++) {
    const s = Math.min(.42, Math.abs(v) / vmax * .42), dir = Math.sign(v) * side, tt = n * dt;
    if (ta < 0 && (x - to) * side >= 0) ta = tt;
    const w = ta < 0 ? 0 : .12 * Math.exp(-(tt - ta) * 7) * Math.sin((tt - ta) * Math.PI * 2 * 5);
    out.push({ x, sx: 1 + (dir >= 0 ? s : -s * .5) + w, sy: 1 - (dir >= 0 ? s * .52 : -s * .35) - w * .8 });
    if (ta >= 0 && tt - ta > .55 && Math.abs(x - to) < .25 && Math.abs(v) < 4) break;
    v += (-k * (x - to) - c * v) * dt; x += v * dt;
  }
  out.push({ x: to, sx: 1, sy: 1 });
  return Object.assign(out, { ms: Math.round((out.length - 1) * dt * 1000) });
}
function nav() {
  const box = $("tabs"), i = TABS.indexOf(R.tab);
  if (navLang !== st.lang || !box.querySelector(".ind")) { navLang = st.lang;
    box.innerHTML = `<span class="ind" aria-hidden="true"><i></i></span>` + TABS.map(id => `<button type="button" data-act="tab" data-tab="${id}">${ic(id)}<span>${t(id === "quran" ? "study_nav" : id)}</span></button>`).join(""); }
  const ind = box.querySelector(".ind"), was = ind.dataset.i == null ? -1 : +ind.dataset.i;
  ind.style.transform = `translateX(${Math.max(0, i) * 100}%)`; ind.dataset.i = i;
  box.querySelectorAll("button").forEach(b => { if (b.dataset.tab === R.tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (was >= 0 && i >= 0 && was !== i && moving() && ind.firstChild.animate) {
    /* 12 Dec 2026 (owner: "bouncy like a water drop, jiggling"): the marker travels on a spring and the drop inside
       deforms with its speed — stretched along the way it moves, squashed as it brakes — then wobbles to rest as the
       spring overshoots and settles. Worked out once per tap (dropPath), played as two linear keyframe animations. */
    // 13 Dec 2026: a tap while the drop is still on its way sends it on from where it is, at the speed it has, instead
    // of jumping back to the last tab first.
    let from = was * 100, v0 = 0;
    const lp = ind._path, el = lp ? (performance.now() - lp.t0) / 1000 * 60 : 1e9;
    if (lp && el < lp.f.length - 1) { const n = Math.floor(el), a0 = lp.f[n], a1 = lp.f[n + 1]; from = a0.x + (a1.x - a0.x) * (el - n); v0 = (a1.x - a0.x) * 60; }
    const pill = ind.firstChild, ico = box.querySelector(`button[data-tab="${R.tab}"] svg`), f = dropPath(from, i * 100, v0);
    ind.getAnimations().forEach(x => x.cancel()); pill.getAnimations().forEach(x => x.cancel());
    ind._path = { f, t0: performance.now() };
    ind.animate(f.map(z => ({ transform: `translateX(${z.x.toFixed(2)}%)` })), { duration: f.ms, easing: "linear" });
    pill.animate(f.map(z => ({ transform: `scale(${z.sx.toFixed(3)},${z.sy.toFixed(3)})` })), { duration: f.ms, easing: "linear" });
    if (ico) { ico.getAnimations().forEach(x => x.cancel()); ico.animate([{ transform: "scale(.78)" }, { transform: "translateY(-3px) scale(1.18)", offset: 0.45 }, { transform: "translateY(-1px) scale(1.08)" }], { duration: 520, easing: "cubic-bezier(.3,1.4,.5,1)" }); }
  }
}
/* Liquid glass (11 Dec 2026, owner): a lens map for each bar so the content behind bends at the curved rim, like
   looking through water. Chromium only (backdrop-filter: url(#…) — Android WebView, Chrome, Edge); elsewhere the CSS
   material stays without the bending. The map is drawn once per bar size: red/green hold the x/y shift (128 = none);
   inside a band along the rim the shift grows towards the edge (a squared curve, like a thick glass edge) and points
   inward, so the edge magnifies what is under it. Cheap: one small canvas per resize, no work while scrolling. */
/* How far the rim bends the page behind it, in px (25 Dec 2026). The rim is wide and the bend stays gentler than the rim is
   wide, so the page swells there like under a drop of water; any stronger and it folds over itself into streaks. */
const lgBend = (lv, more) => lv < 40 ? 0 : Math.round(9 + lv * .16) + more;
const LGL = { on: false, sz: {} };
function lgMap(w, h, r, band) {
  const k = 2, W = Math.max(2, Math.round(w / k)), H = Math.max(2, Math.round(h / k)), c = document.createElement("canvas");
  c.width = W; c.height = H; const x = c.getContext("2d"), im = x.createImageData(W, H), d = im.data;
  const R = Math.min(r, w / 2, h / 2) / k, B = band / k, hx = W / 2 - R, hy = H / 2 - R;
  // Signed distance to the rounded rectangle (negative inside); its gradient is the outward normal.
  const sd = (px, py) => { const qx = Math.abs(px - W / 2) - hx, qy = Math.abs(py - H / 2) - hy;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const px = i + .5, py = j + .5, dist = -sd(px, py), o = (j * W + i) * 4;
    let nx = 0, ny = 0, t = 0;
    if (dist < B) { nx = sd(px + .5, py) - sd(px - .5, py); ny = sd(px, py + .5) - sd(px, py - .5); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; t = (1 - Math.max(0, dist) / B) ** 2; }
    d[o] = 128 - nx * t * 127; d[o + 1] = 128 - ny * t * 127; d[o + 2] = 128; d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c.toDataURL();
}
/* 17 Dec 2026 (Notion: "optimize for lower-end devices; on mid-range phones section switching is not as smooth").
   A phone that reports 4 GB of memory or less (Android rounds 6 GB down to 4) or 4 cores or fewer gets html.lite: the
   bars keep their frosted glass but skip the refraction filter, which is redrawn on every frame of a scroll, and blurs
   are lighter. Everything else looks the same. */
const LITE = (() => { try { const m = navigator.deviceMemory, c = navigator.hardwareConcurrency; return (NATIVE || phone()) && ((m && m <= 4) || (c && c <= 4)); } catch (e) { return false; } })();
document.documentElement.classList.toggle("lite", LITE);
function liquidGlass() {
  if (LITE) return;
  const ua = navigator.userAgent, chromium = /Chrome\/|Chromium\//.test(ua) && !/Firefox\/|FxiOS|CriOS|EdgiOS/.test(ua) && !/iP(hone|ad|od)/.test(ua);
  if (!chromium || !window.CSS || !CSS.supports("backdrop-filter", "url(#a) blur(1px)")) return;
  let svg = document.getElementById("lg-defs");
  if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "lg-defs"; svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; document.body.appendChild(svg); }
  const one = (id, el, band, scale) => {
    if (!el) return; const b = el.getBoundingClientRect(), w = Math.round(b.width), h = Math.round(b.height);
    if (!w || !h || LGL.sz[id] === w + "x" + h) return; LGL.sz[id] = w + "x" + h;
    const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, f = svg.querySelector("#" + id) || svg.appendChild(document.createElementNS(svg.namespaceURI, "filter"));
    f.id = id; f.setAttribute("x", "0"); f.setAttribute("y", "0"); f.setAttribute("width", w); f.setAttribute("height", h);
    f.setAttribute("filterUnits", "userSpaceOnUse"); f.setAttribute("color-interpolation-filters", "sRGB");
    f.innerHTML = `<feImage href="${lgMap(w, h, r, band)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` +
      `<feDisplacementMap in="SourceGraphic" in2="m" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>`;
  };
  // the bend follows the glass slider (lgBend)
  one("lg-top", document.querySelector(".top"), 28, lgBend(st.glassLv, 0)); one("lg-tabs", document.querySelector("nav.tabs"), 32, lgBend(st.glassLv, 3));
  if (!LGL.on) { LGL.on = true; document.documentElement.classList.add("lg-refract"); addEventListener("resize", () => requestAnimationFrame(liquidGlass), { passive: true }); }
}
/* Glass slider (18 Dec 2026, owner: "make the glass a slider, and let the slider itself show how liquid the glass is").
   0 is solid; sliding right makes the header, tab bar and floating controls clearer, more see-through and, past about
   two fifths, bend the page behind them like water. Between the four old steps the look is mixed smoothly; at the
   steps themselves (0, 30, 62, 100) it is exactly the old look. The slider's own bead is a drop of the same glass over
   a striped track, so you see its blur and clearness change as you slide. */
let glassK = "";
function applyGlass() {
  const r = document.documentElement, lv = Math.round(st.glassLv), k = String(lv); if (k === glassK) return; glassK = k;
  const st0 = r.style, L = lv / 100, exact = lv in { 0: 1, 30: 1, 62: 1, 100: 1 };
  if (exact) { r.removeAttribute("data-glk"); for (const p of ["--lg-tint-p", "--lg-blur", "--lg-sat", "--gl-a", "--gl-b", "--gl-top", "--gl-blur", "--gl-sat"]) st0.removeProperty(p); }
  else {
    st0.setProperty("--lg-tint-p", (3 + 92 * (1 - L) ** 2.4).toFixed(1) + "%"); st0.setProperty("--lg-blur", (1 + 14 * (1 - L) ** 2.4).toFixed(1) + "px"); st0.setProperty("--lg-sat", Math.round(125 + 30 * L) + "%");
    st0.setProperty("--gl-a", (102 - 48 * L).toFixed(1) + "%"); st0.setProperty("--gl-b", (100 - 28 * L).toFixed(1) + "%"); st0.setProperty("--gl-top", (101 - 57 * L).toFixed(1) + "%");
    st0.setProperty("--gl-blur", (4 + 18 * L).toFixed(1) + "px"); st0.setProperty("--gl-sat", Math.round(120 + 60 * L) + "%"); r.setAttribute("data-glk", "");
  }
  // how far the glass bends the page behind it grows with the slider
  const sc = lgBend(lv, 0), sc2 = lgBend(lv, 3);
  const a = document.querySelector("#lg-top feDisplacementMap"), b = document.querySelector("#lg-tabs feDisplacementMap");
  if (a) a.setAttribute("scale", sc); if (b) b.setAttribute("scale", sc ? sc2 : 0);
}
function glassSlider() {
  // 18 Dec 2026 (owner's pick): a live preview (a mini top bar over colour, wearing the glass as it is set) above a thin
  // rail whose handle is a clear glass lens that magnifies the rail and glides with a little spring.
  const lv = Math.round(st.glassLv), g = glassOf(lv);
  return `<div class="gslide" id="gslide" style="--v:${lv}">
    <div class="gs-stage" aria-hidden="true"><i class="gs-blob gb1"></i><i class="gs-blob gb2"></i><i class="gs-blob gb3"></i><span class="gs-ln"></span><span class="gs-ln short"></span>
      <div class="gs-bar"><i class="gs-ic"></i><s></s><u></u><u></u></div></div>
    <div class="gs-track"><span class="gs-rail"></span><span class="gs-fill"></span><span class="gs-mv"><span class="gs-lens"><i></i></span></span><input type="range" id="glass-lv" min="0" max="100" step="1" value="${lv}" aria-label="${esc(t("glass"))}" aria-valuetext="${esc(t("gl_" + g))}"></div>
    <div class="gs-ends"><span>${t("gl_solid")}</span><b id="gs-now">${t("gl_" + g)}</b><span>${t("gl_liquid")}</span></div></div>`;
}
/* Volume and Arabic text size (18 Dec 2026, owner's pick "expressive split"): a thick bar split by a thin upright
   handle, the value shown beside the label. The range moves in fine steps so it glides with the finger; the bars are
   clipped and the handle is moved by transform, so a drag repaints only this row. */
const XS = { vol: { min: 0, max: 100, step: 1, get: () => st.vol, txt: v => num(Math.round(v)) + "%" },
  "ar-size": { min: 0.8, max: 1.6, step: 0.01, get: () => st.ar, txt: v => num(Math.round(v * 100)) + "%" } };
const xsP = (id, v) => { const c = XS[id]; return ((v - c.min) / (c.max - c.min) * 100).toFixed(2); };
function xSlider(id, label, help, preview) {
  const c = XS[id], v = c.get();
  return `<li class="set-block xs-row"><div class="xs-head"><span class="lb">${label}${help ? `<small>${help}</small>` : ""}</span><b class="xs-val" id="${id}-val">${c.txt(v)}</b></div>${preview || ""}
    <div class="xsl" style="--p:${xsP(id, v)}"><span class="xs-l"></span><span class="xs-r"></span><span class="xs-mv"><i class="xs-h"></i></span><input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${v}" aria-label="${esc(label)}" aria-valuetext="${c.txt(v)}"></div></li>`;
}
let xsRaf = 0, xsNext = null;
function xsInput(el) {
  const id = el.id, c = XS[id], v = +el.value, w = el.parentElement, o = $(id + "-val");
  if (w) w.style.setProperty("--p", xsP(id, v)); if (o) o.textContent = c.txt(v); el.setAttribute("aria-valuetext", c.txt(v));
  if (id === "vol") { st.vol = Math.round(v); if (SND) SND.setVolume(st.vol); return; }
  xsNext = Math.round(v * 100) / 100; if (xsRaf) return;
  xsRaf = requestAnimationFrame(() => { xsRaf = 0; st.ar = xsNext; document.documentElement.style.setProperty("--ar-scale", st.ar); });
}
// While the finger is on the slider only the slider and its preview move every frame (they run on transform and one
// small glass layer); the app's own bars, whose glass is costly to redraw, take the new glass when the finger lifts.
let glassRaf = 0, glassNext = 0, glassAt = 0, glassT = 0, glassDrag = false;
function glassApply() { clearTimeout(glassT); glassT = 0; glassAt = performance.now(); const g = glassOf(st.glassLv);
  applyGlass(); if (document.documentElement.getAttribute("data-glass") !== g) { document.documentElement.setAttribute("data-glass", g); themeKey = ""; } }
function glassSet(lv, end) {
  glassNext = Math.max(0, Math.min(100, Math.round(lv)));
  const w = $("gslide"); if (w) w.style.setProperty("--v", glassNext);
  if (end) { st.glassLv = glassNext; st.glass = glassOf(glassNext); glassApply(); }
  if (glassRaf) return;
  glassRaf = requestAnimationFrame(() => { glassRaf = 0; const lv2 = glassNext, g = glassOf(lv2);
    st.glassLv = lv2; st.glass = g;
    if (!glassDrag) glassApply();
    const n = $("gs-now"), i = $("glass-lv"); if (n && n.textContent !== t("gl_" + g)) { n.textContent = t("gl_" + g); if (i) i.setAttribute("aria-valuetext", t("gl_" + g)); } });
}
document.addEventListener("pointerdown", e => { if (e.target && e.target.id === "glass-lv") { glassDrag = true; const w = $("gslide"); if (w) w.classList.add("drag"); } }, true);
const glassUp = () => { if (!glassDrag) return; glassDrag = false; const w = $("gslide"); if (w) w.classList.remove("drag"); glassApply(); };
["pointerup", "pointercancel"].forEach(k => document.addEventListener(k, glassUp, true));
/* Segmented controls (Settings, Hadith collections, Qur'an study/stories): one pill slides under the chosen option,
   also when the choice redraws the page (its last place is remembered for a moment and it springs from there). */
const SEGP = new Map();
const segKey = sg => [...sg.querySelectorAll(":scope>button")].map(b => b.dataset.act + ":" + (b.dataset.k || "")).join("|");
function segMark(sg) { const b = sg.querySelector(':scope>button[aria-pressed="true"]'); if (b) SEGP.set(segKey(sg), { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, t: performance.now() }); }
function segThumbs() {
  document.querySelectorAll(".seg").forEach(sg => {
    const b = sg.querySelector(':scope>button[aria-pressed="true"]'); let th = sg.querySelector(":scope>.seg-th");
    if (!b) { if (th) th.remove(); sg.classList.remove("has-th"); return; }
    if (!th) { th = document.createElement("i"); th.className = "seg-th"; th.setAttribute("aria-hidden", "true"); sg.prepend(th); }
    sg.classList.add("has-th"); // (again after an in-place redraw that changed the segment's own class)
    const k = segKey(sg), x = b.offsetLeft, y = b.offsetTop, w = b.offsetWidth, h = b.offsetHeight, prev = SEGP.get(k);
    th.style.width = w + "px"; th.style.height = h + "px"; th.style.transform = `translate(${x}px,${y}px)`;
    if (prev && performance.now() - prev.t < 1500 && (prev.x !== x || prev.y !== y) && moving() && th.animate) {
      th.getAnimations().forEach(a => a.cancel());
      th.animate([{ transform: `translate(${prev.x}px,${prev.y}px)`, width: prev.w + "px", height: prev.h + "px" }, { transform: `translate(${x}px,${y}px)`, width: w + "px", height: h + "px" }], { duration: 480, easing: "cubic-bezier(.3,1.3,.5,1)" });
    }
    SEGP.set(k, { x, y, w, h, t: 0 });
  });
}
/* A filter chip that becomes the chosen one gives a small springy pop. */
function popChosen(a, k) {
  if (!moving() || k == null) return;
  const el = [...document.querySelectorAll(`[data-act="${a}"]`)].find(x => x.dataset.k === k && x.getAttribute("aria-pressed") === "true");
  if (el && el.animate) el.animate([{ transform: "scale(.9)" }, { transform: "scale(1.06)", offset: 0.5 }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,1.4,.5,1)" });
}
let post = [], heroAnim = false;
const underSplash = () => { const sp = $("splash"); return !!sp && !sp.classList.contains("out") && (NATIVE || phone()) && !reduce && st.motion !== "off"; };
/* In-place redraw (14 Nov 2026): only the parts and attributes whose markup changed between `prev` and `next` are
   touched on `live`, so what scripts set later stays and unchanged pictures never reload; a part whose shape differs
   is drawn again. */
let todayTpl = null;
function patchKids(live, prev, next) {
  const L = [...live.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains("seg-th"))), P = [...prev.childNodes], N = [...next.childNodes];
  if (L.length !== P.length) { live.replaceChildren(...N.map(n => n.cloneNode(true))); if (live.classList && live.classList.contains("has-th")) live.classList.remove("has-th"); return; }
  const k = Math.max(P.length, N.length);
  for (let i = 0; i < k; i++) {
    const l = L[i], p = P[i], n = N[i];
    if (!n) { l.remove(); continue; }
    if (!p) { live.appendChild(n.cloneNode(true)); continue; }
    if (p.isEqualNode(n)) continue;
    if (p.nodeType === 3 && n.nodeType === 3 && l.nodeType === 3) { l.data = n.data; continue; }
    if (p.nodeType !== 1 || n.nodeType !== 1 || l.nodeType !== 1 || p.nodeName !== n.nodeName || l.nodeName !== n.nodeName) { l.replaceWith(n.cloneNode(true)); continue; }
    for (const a of p.attributes) if (!n.hasAttribute(a.name)) l.removeAttribute(a.name);
    for (const a of n.attributes) if (p.getAttribute(a.name) !== a.value) l.setAttribute(a.name, a.value);
    patchKids(l, p, n);
  }
}
function render(anim) {
  // A redraw of the same page (for example the Today page each minute) puts keyboard focus back on the same control.
  const fa = !anim && document.activeElement, fd = fa && $("view").contains(fa) && fa.dataset && fa.dataset.act ? fa.dataset : null;
  applyTheme(); header(); nav(); liquidGlass(); side(); widgetSync();
  const v = $("view"); post = []; heroAnim = !!anim;
  if (window.IE_QIBLA && window.IE_QIBLA.stop && !(R.tab === "more" && R.sub === "qibla")) window.IE_QIBLA.stop(); // compass off once the page is left
  // 16 Nov 2026: a quiet redraw while the page is still rising after the opening keeps the rise running.
  const keep = !anim && performance.now() < landEnd ? [...v.classList].filter(c => c === "door" || c === "enter").map(c => " " + c).join("") : "";
  v.className = "view v-" + (R.tab === "more" ? (R.sub || "more") : R.tab) + keep;
  let f;
  if (R.tab === "today") f = vToday;
  // Face 7: the Qur'an tab opens the curated study library; the full reader (all 114 surahs) is R.sub === "all".
  else if (R.tab === "quran" && R.sub === "words") f = () => window.IE_QWORDS ? window.IE_QWORDS.view(qwCtx()) : ""; // 24 Dec 2026
  else if (R.tab === "quran" && R.sub === "stories") f = R.story ? vStory : vStories; // Face 7.1 Qur'an Stories
  else if (R.tab === "quran") f = R.sub === "all" || R.surah ? (desk() ? vQuranDesk : (R.surah ? vReader : vQuran)) : (desk() ? vStudyDesk : (R.study ? vStudyDetail : vStudy));
  else if (R.tab === "hadith") f = vHadith;
  else f = { duas: vDuas, dev: vDev, guide: vGuide, women: vWomen, qibla: () => NATIVE ? vQibla() : vMore(), farewell: vFarewell, names: vNames, calendar: vCalendar, settings: vSettings, about: vAbout, terms: () => vLegal("terms"), privacy: () => vLegal("privacy"), feedback: vFeedback }[R.sub] || vMore;
  const g = routeGroup(R);
  if (g && !lazyDone.has(g)) { // page data not loaded yet: show a short loading state, then draw the page
    v.dataset.pg = ""; todayTpl = null;
    v.innerHTML = `<div class="lazy-wait" role="status"><svg class="mini-door" viewBox="96 76 320 348" aria-hidden="true"><defs><clipPath id="md-clip"><path d="M150 392V248A140 140 0 0 1 256 112.2A140 140 0 0 1 362 248V392Z"/></clipPath></defs><g clip-path="url(#md-clip)"><circle class="md-sun" cx="256" cy="392" r="84"/></g><path class="md-arch" d="M150 392V248A140 140 0 0 1 256 112.2A140 140 0 0 1 362 248V392M118 393H394"/></svg>${esc(t("pgloading"))}</div>`;
    need(g).then(() => { if (routeGroup(R) === g) render(anim); },
      () => { if (routeGroup(R) === g) v.innerHTML = `<div class="lazy-wait" role="alert"><p>${esc(t("pgfail"))}</p><button type="button" class="btn soft" data-act="lazyretry">${esc(t("retry"))}</button></div>`; });
    return;
  }
  // 14 Nov 2026: a quiet redraw of Today (coming back to the app, each minute, a reminder done) changes only what is
  // different; rebuilding the whole page made the picture and the sky blink once or twice when the app came back.
  const html = f() + siteFoot(), tpl = document.createElement("template"); tpl.innerHTML = html;
  if (!anim && R.tab === "today" && todayTpl && v.dataset.pg === "today") { patchKids(v, todayTpl.content, tpl.content); todayTpl = tpl; }
  else { v.innerHTML = html; todayTpl = R.tab === "today" ? tpl : null; v.dataset.pg = R.tab === "today" ? "today" : ""; }
  // Nov 2026: behind the splash (phones and the app) the page waits, hidden and still, and rises only as the door opens.
  // It used to play its rise unseen, then show fully as the splash faded, blink out and rise again.
  const held = anim && underSplash();
  v.classList.toggle("hold", held);
  // the page waits under the opening fully drawn but see-through, the bars in their landing look (app.css "landing")
  if (held) document.documentElement.classList.add("landing", "land-pre");
  if (anim && !reduce && !held) { v.classList.remove("enter"); [...v.children].forEach((el, i) => el.style.setProperty("--i", Math.min(i, 8))); void v.offsetWidth; v.classList.add("enter");
    // once settled, the cards let go of their animation layers (phones and the app)
    clearTimeout(enT); if (NATIVE || phone()) enT = setTimeout(() => v.classList.remove("enter"), 1500); }
  else v.classList.remove("enter");
  post.forEach(fn => fn());
  // 18 Dec 2026 (owner): with Motion set to Bubbly, the More page's sections float up in a wave as it opens, each a
  // beat after the one before, and settle with a little wobble.
  if (anim && st.motion === "bubbly" && !reduce && R.tab === "more" && !R.sub) { const m = v.querySelector(".card.menu"); if (m) { [...m.children].forEach((li, i) => li.style.setProperty("--w", i)); m.classList.add("wave"); setTimeout(() => m.classList.remove("wave"), 1400); } }
  segThumbs();
  fitClamps();
  todayGrid(); skyWatch();
  toTop(null);
  if (!vtBandK) requestAnimationFrame(vtBands);
  if (fd) { const el = [...v.querySelectorAll("[data-act]")].find(x => x.dataset.act === fd.act && x.dataset.k === fd.k && x.dataset.i === fd.i && x.dataset.s === fd.s); if (el) el.focus({ preventScroll: true }); }
}
/* 17 Dec 2026 (owner: "going back to a section I had scrolled, square corners flash at the top and bottom for a
   second"). During a slide the header and the tab bar are pictures, and a picture cannot blur what is behind it, so the
   sliding page showed sharp through and around the two glass bars: the square corners of the cards under them. The
   page's pictures are now faded out where the bars sit (app.css: --vt-t, --vt-b), so only the plain ground shows
   behind the bars until the slide ends. The two heights change only with the window, so they are set then, not on
   every page change (a property on the root restyles the whole page). */
/* 24 Dec 2026: the stars and the pulsing dot in Today's sky rest while the sky is scrolled out of sight. */
let skyIO = null, skyEl = null;
function skyWatch() {
  const el = R.tab === "today" ? document.querySelector("#view .sky") : null; if (el === skyEl || !window.IntersectionObserver) return;
  if (!skyIO) skyIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("sky-off", !e.isIntersecting)));
  if (skyEl) skyIO.unobserve(skyEl); skyEl = el; if (el) skyIO.observe(el);
}
let vtBandK = "";
function vtBands() {
  const tp = $("top"), nb = document.querySelector("nav.tabs"); if (!tp) return;
  const sticky = parseFloat(getComputedStyle(tp).top) || 0, tb = Math.round(sticky + tp.offsetHeight);
  const nr = nb && nb.offsetParent !== null ? nb.getBoundingClientRect() : null, bb = nr && nr.height ? Math.max(0, Math.round(innerHeight - nr.top)) : 0;
  const q = tp.getBoundingClientRect(), bl = Math.round(q.left), br = Math.round(innerWidth - q.right); // the room either side of the header (website side fades)
  const k = tb + "|" + bb + "|" + bl + "|" + br + "|" + Math.round(sticky); if (k === vtBandK) return; vtBandK = k;
  const r = document.documentElement.style; r.setProperty("--vt-t", tb + "px"); r.setProperty("--vt-b", bb + "px"); r.setProperty("--bar-l", bl + "px"); r.setProperty("--bar-r", br + "px"); r.setProperty("--bar-t", Math.round(sticky) + "px");
}
addEventListener("resize", () => requestAnimationFrame(vtBands), { passive: true });
/* Back to top on the long pages, website and app (redrawn 25 Dec 2026). It comes up out of the tab bar about a screen and a half
   down the page (or the scrolling list column on a wide screen); turning back up opens its name beside the arrow (.up). */
const longPage = () => R.tab === "hadith" || R.sub === "names" || R.sub === "duas" || (R.tab === "quran" && !R.story);
let ttEl = null, ttSc = null, ttOn = false, ttRaf = 0, ttY = 0;
function toTop(sc) {
  if (!ttEl) { ttEl = document.createElement("button"); ttEl.type = "button"; ttEl.className = "to-top"; ttEl.dataset.act = "totop"; document.body.appendChild(ttEl); ttOn = true; }
  if (ttEl.dataset.l !== st.lang) { ttEl.dataset.l = st.lang; ttEl.innerHTML = `<i class="tt-i"><svg viewBox="0 0 24 24"><path d="M12 19.5V5M5.8 11.2 12 5l6.2 6.2"/></svg></i><span class="tt-l"><b>${t("tt_top")}</b></span>`; ttEl.setAttribute("aria-label", t("to_top")); }
  if (sc === null) ttSc = null; // a new page: the window is the scroller until a list column scrolls
  const y = sc ? sc.scrollTop : scrollY, on = longPage() && y > Math.max(900, innerHeight * 1.5);
  if (sc !== undefined && sc && on) ttSc = sc;
  if (Math.abs(y - ttY) > 8) { ttEl.classList.toggle("up", on && y < ttY); ttY = y; }
  if (on === ttOn) return;
  ttOn = on; if (on) ttEl.classList.remove("fly"); ttEl.classList.toggle("on", on); ttEl.tabIndex = on ? 0 : -1; ttEl.setAttribute("aria-hidden", on ? "false" : "true");
}
document.addEventListener("scroll", e => {
  if (ttRaf) return;
  const tg = e.target, sc = tg && tg.nodeType === 1 && tg !== document.documentElement && tg !== document.body ? (tg.closest && tg.closest("#view") ? tg : undefined) : 0;
  if (sc === undefined) return; // a scrolling box outside the page (a sheet, the side menu)
  ttRaf = requestAnimationFrame(() => { ttRaf = 0; toTop(sc || (ttSc && ttSc.isConnected && ttSc.scrollTop > 0 ? ttSc : 0)); });
}, { capture: true, passive: true });
/* Today on the website at desktop widths (19 Nov 2026, Notion: uneven gaps between the boxes): three columns that each
   stack their own boxes, worked out in assets/desk-today.js (LAZY.desk, loaded on computers only, never in the app). */
let DT = null;
const todayGrid = () => { const f = window.IE_DESK_TODAY; if (!f) return; (DT || (DT = f({ $, NATIVE, route: () => R })))(); };
const back = (label) => `<button type="button" class="icon-btn" data-act="back" aria-label="${esc(label || t("back"))}">${ic("back")}</button>`;

/* ---------------- toast / burst / sheet ---------------- */
let toastT = 0;
function toast(msg) { const el = $("toast"); el.textContent = msg; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2200); }
function burst(x, y) {
  if (reduce) return;
  const b = document.createElement("div"); b.className = "burst"; b.style.left = x + "px"; b.style.top = y + "px";
  for (let k = 0; k < 14; k++) { const i = document.createElement("i"); i.style.setProperty("--a", (k * 360 / 14) + "deg"); i.style.setProperty("--c", k % 2 ? "var(--accent)" : "var(--gold)"); b.appendChild(i); }
  document.body.appendChild(b); setTimeout(() => b.remove(), 900);
}
/* Bottom sheet / dialog. Focus moves into it, Tab is kept inside, and focus returns to the opener on close. */
let sheetReturn = null;
function openSheet(html, returnTo, kind) {
  const sh = $("sheet"), wasOpen = sh.classList.contains("on");
  sh.classList.toggle("pop", kind === "pop"); $("scrim").classList.toggle("blur", kind === "pop"); // a centred card over the blurred page
  if (!wasOpen) sheetReturn = returnTo || document.activeElement;
  sh.innerHTML = `<div class="grab"></div><button type="button" class="icon-btn sheet-x" data-act="closesheet" aria-label="${esc(t("close"))}">${ic("x")}</button>` + html;
  const h = sh.querySelector("h2, h3"); if (h) { h.id = h.id || "sheet-title"; sh.setAttribute("aria-labelledby", h.id); } else sh.removeAttribute("aria-labelledby");
  sh.inert = false; sh.classList.add("on"); $("scrim").classList.add("on"); sh.setAttribute("aria-hidden", "false");
  $("view").setAttribute("aria-hidden", "true");
  const f = sh.querySelector("[data-autofocus]") || sh.querySelector(".sheet-x");
  setTimeout(() => { if (sh.classList.contains("on") && !sh.contains(document.activeElement)) f.focus({ preventScroll: true }); }, 30);
  sh.scrollTop = 0;
}
function closeSheet() {
  const sh = $("sheet"); if (!sh.classList.contains("on")) return;
  sh.classList.remove("on"); $("scrim").classList.remove("on"); sh.setAttribute("aria-hidden", "true"); sh.inert = true; /* a closed sheet keeps its content in the DOM: make it unreachable by Tab */ $("view").removeAttribute("aria-hidden");
  const r = sheetReturn; sheetReturn = null;
  if (r && document.contains(r) && r.focus) r.focus({ preventScroll: true });
}
function trapSheet(e) {
  const sh = $("sheet"); if (!sh.classList.contains("on")) return;
  const f = [...sh.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!f.length) return; const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (document.activeElement === first || !sh.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (document.activeElement === last || !sh.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
}
/* 24 Dec 2026 (owner: "two copy pop-ups at the bottom"). From Android 13 the phone itself shows a pop-up for every copy
   and an app cannot turn it off, so there the app shows no pop-up of its own: the button pressed turns into a tick for a
   moment. Older Android versions and the website keep the app's pop-up as well as the tick. */
let sdkInt = 0; // the phone's Android API level, told by the app's Widgets plugin
const sysCopy = () => NATIVE && (sdkInt ? sdkInt >= 33 : (andVer() || 0) >= 13);
function copyTick(b) {
  if (!b || !b.isConnected || b.classList.contains("did")) return;
  const g = b.querySelector("svg"), l = b.querySelector("span"), was = l && l.textContent; if (!g) return;
  const w = document.createElement("template"); w.innerHTML = ic("check"); const n = w.content.firstElementChild;
  g.replaceWith(n); if (l) l.textContent = t("copied"); b.classList.add("did"); buzz(10);
  setTimeout(() => { if (n.isConnected) n.replaceWith(g); if (l) l.textContent = was; b.classList.remove("did"); }, 1600);
}
function copyText(txt, ok, b) {
  const yes = () => { copyTick(b); if (!sysCopy()) toast(t(ok || "copied")); }, no = () => toast(t("copyfail"));
  if (NATIVE) { nat("Clipboard", "write", { string: txt }).then(yes, no); return; }
  try { navigator.clipboard.writeText(txt).then(yes, no); } catch (e) { no(); }
}

/* ---------------- hero landscape ---------------- */
const SCENE = (() => {
  const W = 800, H = 400;
  function ridge(seed, base, amp, rough) {
    let sd = seed; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const n = 65, y = new Array(n).fill(base);
    y[0] = base + (rnd() - 0.5) * amp; y[n - 1] = base + (rnd() - 0.5) * amp;
    for (let step = n - 1, a = amp; step > 1; step /= 2, a *= rough)
      for (let i = step / 2; i < n; i += step) y[i] = (y[i - step / 2] + y[i + step / 2]) / 2 + (rnd() - 0.5) * a;
    const at = x => { const f = x / W * (n - 1), i = Math.min(n - 2, Math.floor(f)); return y[i] + (y[i + 1] - y[i]) * (f - i); };
    let d = `M0 ${H}`; y.forEach((v, i) => { d += `L${(i * W / (n - 1)).toFixed(1)} ${v.toFixed(1)}`; });
    return { d: d + `L${W} ${H}Z`, at };
  }
  const far = ridge(7, 262, 110, 0.56), mid = ridge(23, 300, 80, 0.52), near = ridge(41, 352, 34, 0.5);
  // small mosque on the near ridge: two domes, a minaret, finials
  const mx = 468, g = near.at(mx + 22) + 2;
  const mosque = `M${mx} ${g}V${g - 14}H${mx + 44}V${g}Z` +
    `M${mx + 8} ${g - 14}a14 14 0 0 1 28 0Z` + `M${mx + 21} ${g - 28}h2v-6h-2Z` +
    `M${mx + 50} ${g}V${g - 40}h5V${g}Z` + `M${mx + 49} ${g - 40}h7l-3.5 -7Z` +
    `M${mx - 12} ${g}V${g - 8}H${mx}V${g}Z` + `M${mx - 10} ${g - 8}a4 4 0 0 1 8 0Z`;
  // Face 7 "Mosque silhouette" scene: one larger, restrained building on a flat ground, kept to the right so the text
  // on the left stays clear. Arched door and windows are cut out (even-odd fill).
  const G = 362, cx = 652;
  const big = `M${cx - 78} ${G}V${G - 34}H${cx + 78}V${G}Z` +
    `M${cx - 40} ${G - 34}a40 40 0 0 1 80 0Z` + `M${cx - 6} ${G - 34}v-2h12v2Z` + `M${cx - 1.2} ${G - 74}h2.4v-12h-2.4Z` + `M${cx} ${G - 90}a4 4 0 1 1 0.01 0Z` +
    `M${cx - 70} ${G - 34}a13 13 0 0 1 26 0Z` + `M${cx + 44} ${G - 34}a13 13 0 0 1 26 0Z` +
    `M${cx - 104} ${G}V${G - 96}h12V${G}Z` + `M${cx - 106} ${G - 96}h16l-8 -18Z` + `M${cx - 104} ${G - 70}h12v3h-12Z` +
    `M${cx + 92} ${G}V${G - 96}h12V${G}Z` + `M${cx + 90} ${G - 96}h16l-8 -18Z` + `M${cx + 92} ${G - 70}h12v3h-12Z` +
    `M${cx - 9} ${G}v-14a9 9 0 0 1 18 0v14Z` + `M${cx - 52} ${G - 8}v-12a5 5 0 0 1 10 0v12Z` + `M${cx + 42} ${G - 8}v-12a5 5 0 0 1 10 0v12Z`;
  const dunes = ridge(59, 344, 18, 0.45);
  /* Nov 2026: six more scenes. Same layers and time-of-day colours as the others (far --m1, middle --m2, near --m3,
     water reflects the low sky); the features sit to the right so the text on the left stays clear. */
  const f = n => n.toFixed(1);
  const smooth = (pts, base) => { let d = `M0 ${H}L${f(pts[0][0])} ${f(pts[0][1])}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += `Q${f(x0 + (x1 - x0) * 0.5)} ${f(y0)} ${f((x0 + x1) / 2)} ${f((y0 + y1) / 2)}T${f(x1)} ${f(y1)}`; } return d + `L${W} ${H}Z`; };
  // a palm: a leaning trunk and seven drooping fronds
  const palm = (x, g, h, lean) => { const tx = x + lean, ty = g - h; let d = `M${f(x - 3)} ${g}Q${f(x + lean * 0.3)} ${f(g - h * 0.55)} ${f(tx - 1.6)} ${f(ty)}L${f(tx + 1.6)} ${f(ty)}Q${f(x + lean * 0.3 + 4)} ${f(g - h * 0.55)} ${f(x + 3)} ${g}Z`;
    for (const [a, L] of [[-150, 34], [-118, 38], [-80, 36], [-40, 38], [-12, 34], [-178, 26], [20, 26]]) { const r = a * Math.PI / 180, ex = tx + Math.cos(r) * L, ey = ty + Math.sin(r) * L * 0.55 + L * 0.42, mx = tx + Math.cos(r) * L * 0.5, my = ty + Math.sin(r) * L * 0.5 - 6;
      d += `M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my - 3)} ${f(ex)} ${f(ey)}Q${f(mx)} ${f(my + 4)} ${f(tx)} ${f(ty + 2)}Z`; }
    return d; };
  // a pine: three stacked triangles on a short trunk
  const pine = (x, g, h) => { const w = h * 0.36; return `M${f(x - 1.5)} ${g}v${f(-h * 0.14)}h3v${f(h * 0.14)}Z` + [0, 0.28, 0.52].map((k, i) => { const top = g - h + h * k, bw = w * (1 - i * 0.18); return `M${f(x)} ${f(top)}L${f(x + bw)} ${f(top + h * 0.48)}L${f(x - bw)} ${f(top + h * 0.48)}Z`; }).join(""); };
  const dunesF = smooth([[0, 300], [140, 284], [300, 304], [470, 276], [640, 298], [800, 280]]), dunesM = smooth([[0, 336], [180, 318], [380, 340], [560, 312], [720, 334], [800, 326]]), dunesN = smooth([[0, 372], [200, 362], [420, 378], [620, 354], [800, 368]]);
  const crest = `M560 312Q610 330 660 326M470 276Q520 296 560 296`;
  const pk = ridge(91, 238, 160, 0.62), pk2 = ridge(17, 286, 70, 0.55), lake = 326;
  const sea = 300, cliff = `M${W} ${H}V246L776 250L752 262L742 280L724 290L716 312L700 326L690 348L676 360L664 376L650 ${H}Z`, rocks = `M610 372a12 6 0 0 1 24 0ZM640 380a7 4 0 0 1 14 0Z`;
  const fh1 = ridge(33, 296, 40, 0.5), fh2 = ridge(71, 330, 30, 0.5);
  const pines = (rd, from, to, step, g0, h0, seed) => { let s = seed, d = ""; for (let x = from; x < to; x += step) { s = (s * 16807) % 2147483647; const r = s / 2147483647; d += pine(x + r * step * 0.4, rd.at(x) + 3, h0 + r * h0 * 0.5); } return d; };
  const forest = { far: fh1.d, farTrees: pines(fh1, 0, 800, 14, 0, 26, 3), mid: fh2.d, midTrees: pines(fh2, 380, 800, 20, 0, 44, 9), nearTrees: pine(700, 404, 120) + pine(746, 404, 150) + pine(780, 404, 104) };
  const terr = [318, 336, 352, 366, 380, 392].map((y, i) => `M0 ${y + 4}Q200 ${y - 6 + i} 400 ${y + 2}T800 ${y - 2}`).join("");
  const fields = { far: smooth([[0, 306], [260, 300], [520, 308], [800, 298]]), bund: terr, palms: palm(600, 330, 74, 8) + palm(646, 336, 92, -10) + palm(700, 334, 66, 6) + palm(744, 338, 84, -6), hut: `M520 334h34v-12h-34ZM514 322l23 -14 23 14Z` };
  const mesa = (x, w, top, g) => `M${x} ${g}L${x + 6} ${top + 8}L${x + 14} ${top}H${x + w - 14}L${x + w - 6} ${top + 10}L${x + w} ${g}Z`;
  const canyon = { far: mesa(420, 160, 236, 400) + mesa(640, 120, 262, 400), mid: mesa(520, 210, 280, 400) + mesa(330, 120, 300, 400), near: smooth([[0, 360], [300, 354], [560, 366], [800, 352]]) + `M700 ${H}V318L712 306H760L772 318V${H}Z` };
  return { far: far.d, mid: mid.d, near: near.d, mosque, big, dunes: dunes.d, G,
    dunesF, dunesM, dunesN, crest, oasis: palm(640, 318, 60, 6) + palm(676, 322, 76, -8) + palm(706, 320, 52, 4),
    peaks: pk.d, peaks2: pk2.d, lake, sea, cliff, rocks, forest, fields, canyon };
})();
/* Prayer scene (st.scene): landscape (default), sky, mosque, dunes, mountains, sea, forest, fields, canyon, all in the
   same time-of-day colours and scrim; st.sceneAuto changes it daily (the mosque on Fridays). */
/* Motion advice (Nov 2026): Android 12 and newer handle the slide smoothly; older phones get the lighter fade.
   Read from the browser's user agent ("Android 11"); null off Android. */
const andVer = () => { const m = /Android (\d+)/.exec(navigator.userAgent || ""); return m ? +m[1] : null; };
const moRec = () => { const v = andVer(); return v == null ? null : v >= 12 ? "bubbly" : "fade"; };
const sceneToday = () => { const ph = st.heroKind === "photo", list = ph ? PHOTOS : SCENES;
  if (!st.sceneAuto) return ph ? (PHOTOS.includes(st.photo) ? st.photo : "mosque") : SCENES.includes(st.scene) ? st.scene : "landscape";
  const s = snap || snapshot(); if (isFriD(s.d0)) return "mosque"; // both lists have the mosque, for Fridays
  const pool = list.filter(k => k !== "mosque"), n = Math.floor(Date.UTC(s.p.year, s.p.month - 1, s.p.day) / 864e5); return pool[n % pool.length]; };
function heroScene() {
  const sc = sceneToday();
  if (st.heroKind === "photo") return `<img class="sky-photo" src="assets/heroes-img/${sc}-s.webp" srcset="assets/heroes-img/${sc}-s.webp 720w, assets/heroes-img/${sc}.webp 1200w" sizes="(min-width:1024px) 60vw, 100vw" alt="" decoding="async"><div class="sky-tint" aria-hidden="true"></div>`;
  const clouds = `<svg class="sky-clouds" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <defs><filter id="cl-f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0055 0.018" numOctaves="4" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.9 0 0 0 -0.78" result="a"/><feFlood class="cl-flood" result="c"/><feComposite in="c" in2="a" operator="in"/><feGaussianBlur stdDeviation="1.2"/></filter>
    <linearGradient id="cl-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".75" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="cl-m"><rect width="800" height="300" fill="url(#cl-g)"/></mask></defs>
    <g mask="url(#cl-m)"><rect class="cloud" width="800" height="300" filter="url(#cl-f)"/></g>
  </svg>`;
  const hz = `<defs><linearGradient id="hz-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="hz0"/><stop offset="1" class="hz1"/></linearGradient></defs>`;
  if (sc === "sky") return clouds + `<svg class="sky-land" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${hz}
    <rect y="250" width="800" height="150" fill="url(#hz-g)"/><path class="hl-mid sc-low" d="M0 372 Q400 360 800 372V400H0Z"/><path class="sc-hzn" d="M0 372.5 Q400 360.5 800 372.5"/></svg>`;
  const land = (body, align) => clouds + `<svg class="sky-land" viewBox="0 0 800 400" preserveAspectRatio="${align || "xMaxYMax"} slice" aria-hidden="true" focusable="false">${hz}
    <defs><linearGradient id="wt-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="wt0"/><stop offset="1" class="wt1"/></linearGradient></defs>${body}</svg>`;
  const S = SCENE;
  if (sc === "dunes") return land(`<rect y="220" width="800" height="180" fill="url(#hz-g)"/><path class="hl-far" d="${S.dunesF}"/><path class="hl-mid" d="${S.dunesM}"/><path class="sc-crest" d="${S.crest}"/><path class="hl-mid" d="${S.oasis}"/><path class="hl-near" d="${S.dunesN}"/>`);
  if (sc === "mountains") return land(`<path class="hl-far" d="${S.peaks}"/><rect y="220" width="800" height="180" fill="url(#hz-g)"/><path class="hl-mid" d="${S.peaks2}"/><rect class="sc-water" y="${S.lake}" width="800" height="${400 - S.lake}" fill="url(#wt-g)"/><g class="sc-mirror"><path class="hl-mid" d="${S.peaks2}" transform="translate(0 ${2 * S.lake}) scale(1 -1)"/></g><path class="sc-glint" d="M520 344h120M560 356h70M500 368h90"/><path class="hl-near" d="M0 400V388Q200 380 420 392T800 384V400Z"/>`);
  if (sc === "sea") return land(`<rect y="220" width="800" height="180" fill="url(#hz-g)"/><rect class="sc-water" y="${S.sea}" width="800" height="${400 - S.sea}" fill="url(#wt-g)"/><path class="sc-hzn" d="M0 ${S.sea}.5H800"/><path class="sc-glint" d="M330 314h140M360 328h90M300 344h170M350 362h110"/><path class="hl-mid sc-wave" d="M0 384Q40 378 80 384T160 384T240 384T320 384T400 384T480 384T560 384V400H0Z"/><path class="hl-near" d="${S.cliff}"/><path class="hl-near" d="${S.rocks}"/>`);
  if (sc === "forest") return land(`<rect y="220" width="800" height="180" fill="url(#hz-g)"/><path class="hl-far" d="${S.forest.far}"/><path class="hl-far" d="${S.forest.farTrees}"/><path class="hl-mid" d="${S.forest.mid}"/><path class="hl-mid" d="${S.forest.midTrees}"/><path class="hl-near" d="M0 400V390Q300 382 800 388V400Z"/><path class="hl-near" d="${S.forest.nearTrees}"/>`);
  if (sc === "fields") return land(`<rect y="220" width="800" height="180" fill="url(#hz-g)"/><path class="hl-far" d="${S.fields.far}"/><rect class="sc-water sc-paddy" y="312" width="800" height="88" fill="url(#wt-g)"/><path class="sc-bund" d="${S.fields.bund}"/><path class="hl-mid" d="${S.fields.hut}"/><path class="hl-near" d="${S.fields.palms}"/><path class="hl-near" d="M0 400V392Q400 386 800 394V400Z"/>`);
  if (sc === "canyon") return land(`<rect y="220" width="800" height="180" fill="url(#hz-g)"/><path class="hl-far" d="${S.canyon.far}"/><path class="hl-mid" d="${S.canyon.mid}"/><path class="hl-near" d="${S.canyon.near}"/>`);
  if (sc === "mosque") return clouds + `<svg class="sky-land" viewBox="0 0 800 400" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">${hz}
    <rect y="240" width="800" height="160" fill="url(#hz-g)"/><path class="hl-far sc-dune" d="${SCENE.dunes}"/><path class="hl-near" fill-rule="evenodd" d="${SCENE.big}"/><rect class="hl-near" y="${SCENE.G - 1}" width="800" height="${401 - SCENE.G}"/></svg>`;
  return clouds + `
  <svg class="sky-land" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <defs><linearGradient id="hz-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="hz0"/><stop offset="1" class="hz1"/></linearGradient>
    <filter id="gr-f"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
    <path class="hl-far" d="${SCENE.far}"/><rect y="220" width="800" height="180" fill="url(#hz-g)"/>
    <path class="hl-mid" d="${SCENE.mid}"/><path class="hl-near" d="${SCENE.near}"/><path class="hl-near" d="${SCENE.mosque}"/>
    <rect class="grain" width="800" height="400" filter="url(#gr-f)"/>
  </svg>`;
}

/* ---------------- TODAY ---------------- */
/* Hero lines (Nov 2026): a verse or hadith for the current prayer (assets/heroes.js), a different one each day; on
   Fridays the Dhuhr slot shows the Jumu'ah list. Qur'an text is the app's own translation, unchanged; hadiths are
   given as their meaning and say so. The same line is used for that prayer's reminder. */
const HR = window.IE_HEROES || null;
const dayNoD = D => Math.floor((D.base + D.tz * 36e5 + 432e5) / 864e5);
const heroFor = (k, D) => HR ? HR.forPrayer(k === "dhuhr" && isFriD(D) ? "jumuah" : k, dayNoD(D)) : null;
const heroRef = x => x.k === "q" ? `${sname(x.s)} ${num(x.s)}:${num(x.a)}${x.b > x.a ? "–" + num(x.b) : ""}` : (x.ref[st.lang] || x.ref.en);
// 14 Nov 2026: hero verses in English are Rowwad's plain modern English (enSrc "rw"); its footnote markers are left
// out here (the notes are not shown with the hero), as on the widget. Bangla keeps its markers.
const heroTr = x => st.lang === "en" && x.enSrc === "rw" ? x.en.map(v => v.replace(/\s*\[\d+\]/g, "")) : x[st.lang];
const heroPlain = x => x.k === "q" ? "“" + heroTr(x).join(" ") + "”" : x[st.lang];
const heroNote = x => heroPlain(x) + " — " + heroRef(x);
const heroHtml = x => x.k === "q" ? "“" + heroTr(x).map(v => esc(v).replace(/\s*\[([০-৯\d]+)\]/g, '<sup class="fnm">$1</sup>')).join(" ") + "”" : escS(x[st.lang]);
const heroRefEl = x => x.k === "q" ? `<button type="button" class="linkish" data-act="surah" data-s="${x.s}" data-a="${x.a}">${esc(heroRef(x))}</button>`
  : `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(heroRef(x))}</a>`;
function skyQuote(cur, nx) {
  // 11 Dec 2026: from sunrise to Dhuhr no prayer is current; show the forenoon lines, not the coming Dhuhr's
  const p = cur || nx, x = !cur && nx && nx.k === "dhuhr" && HR && HR.PRAYER.forenoon ? HR.forPrayer("forenoon", dayNoD(nx.D)) : p && heroFor(p.k, p.D); if (!x) return "";
  return `<figure class="sky-quote" id="sky-quote"><blockquote lang="${st.lang}">${heroHtml(x)}</blockquote><figcaption>${heroRefEl(x)}${x.k === "h" ? ` <span class="hq-m">· ${t("hq_meaning")}</span>` : ""}<button type="button" class="hq-i" data-act="heroinfo" aria-label="${esc(t("hq_about"))}">${ic("info")}</button></figcaption></figure>`;
}
function hadithHero() {
  const x = HR && HR.HADITH_HERO; if (!x) return "";
  return `<section class="card pad hero-q hh" aria-label="${esc(t("hh_eyebrow"))}"><p class="eyebrow">${t("hh_eyebrow")}</p><blockquote lang="${st.lang}">${heroHtml(x)}</blockquote><p class="hero-ref">${heroRefEl(x)} · ${t("hq_sahih")}</p><p class="note">${t("hq_hnote")}</p></section>`;
}
function quranHero() {
  if (!HR) return ""; const s = snap || snapshot(), x = HR.forWeek(HR.dayNo(s.p.year, s.p.month, s.p.day));
  return `<section class="card pad hero-q qh" aria-label="${esc(t("qh_eyebrow"))}"><p class="eyebrow">${t("qh_eyebrow")}</p>${x.k === "q" ? `<p class="ar hero-ar" lang="ar" dir="rtl">${x.ar.join(" ")}</p>` : ""}<blockquote lang="${st.lang}">${heroHtml(x)}</blockquote><p class="hero-ref">${heroRefEl(x)}${x.k === "h" ? ` · ${t("hq_meaning")}` : ""}</p><p class="note">${t("qh_note")}</p></section>`;
}
/* Reminders card on Today (phones and the app): shown until answered once; Settings has the full controls. */
function nfCard() {
  // 24 Dec 2026: reminders are on, but the phone is holding them back; "Not now" hides it for two weeks
  if (nfLate() && !(Date.now() - (st.nfLateAt || 0) < 14 * 864e5)) { const [m, a, l] = nfFix();
    return `<section class="card pad nf-card" aria-labelledby="nf-h"><span class="nf-ic" aria-hidden="true">${ic("bell")}</span><div class="grow"><h3 class="sec-title" id="nf-h">${t("nf_late_t")}</h3><p class="note">${t(m)}</p>
    <div class="nf-acts"><button type="button" class="btn sm" data-act="${a}">${t(l)}</button><button type="button" class="btn ghost sm" data-act="nflatelater">${t("nf_later")}</button></div></div></section>`; }
  if (st.nfAsk || nfAny() || desk() || !nfCan()) return "";
  return `<section class="card pad nf-card" aria-labelledby="nf-h"><span class="nf-ic" aria-hidden="true">${ic("bell")}</span><div class="grow"><h3 class="sec-title" id="nf-h">${t("nf_card_t")}</h3><p class="note">${t("nf_card_b")}${NATIVE ? "" : " " + t("nf_web")}</p>
    <div class="nf-acts"><button type="button" class="btn sm" data-act="nfon">${t("nf_on")}</button><button type="button" class="btn ghost sm" data-act="nflater">${t("nf_later")}</button></div></div></section>`;
}
let snap = null;
function vToday() {
  const s = snap = snapshot(), tm = s.d0.tm, ex = extras(s), done = st.log[s.key] || {};
  const per = skyPeriod(s), n = PRAYERS.filter(k => done[k]).length, ok = timesOk(s.d0), fri = isFriD(s.d0);
  const ps = s.ps = prayerState(s), cur = ps.cur, nx = ps.next;
  const hj = hijriNow(s);
  const greg = DTF(LT(), { timeZone: s.c.zone, weekday: "long", day: "numeric", month: "long" }).format(new Date(s.now));
  // sun / moon position along the arc
  let f;
  if (s.now >= s.d0.abs("sunrise") && s.now < s.d0.abs("maghrib")) f = (s.now - s.d0.abs("sunrise")) / (s.d0.abs("maghrib") - s.d0.abs("sunrise"));
  else { const a = s.now < s.d0.abs("fajr") || s.now < s.d0.abs("sunrise") ? s.dm.abs("maghrib") : s.d0.abs("maghrib"), b = s.now < s.d0.abs("sunrise") ? s.d0.abs("sunrise") : s.d1.abs("sunrise"); f = (s.now - a) / (b - a); }
  f = Math.max(0, Math.min(1, f));
  const stars = (per === "night" || per === "dusk" || per === "dawn") ? `<div class="stars" aria-hidden="true">${[[12, 18], [24, 9], [38, 22], [55, 12], [70, 26], [83, 10], [91, 30], [64, 6], [47, 33], [30, 38], [8, 40], [76, 40]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${(i * 0.37).toFixed(2)}s"></i>`).join("")}</div>` : "";
  const ARC = "M178 150 Q262 -24 340 150";
  // At night the orb is the moon, drawn with its phase for the Hijri day (mirrored in the southern hemisphere).
  const moonUp = per === "night" || per === "dusk" || per === "dawn";
  post.push(() => animateArc(f));
  let [y, m, d] = [s.p.year, s.p.month, s.p.day];
  const nowStr = ex.forb.find(w => s.nowH >= w[1] && s.nowH < w[2]);
  const ev = (() => { for (let i = 0; i < 400; i++) { const [a1, b1, c1] = shiftDay(y, m, d, i); const h = hijri(localNoon(a1, b1, c1)); const e = eventsOn(h).filter(x => !x.minor); if (e.length) return { e: e[0], i }; } return null; })();
  const vp = votdDay(s.c, s.now), v = votdPick = votdFor(vp.year, vp.month, vp.day);
  return `
  <section class="sky a-hero" data-p="${per}" data-scene="${sceneToday()}" data-kind="${st.heroKind === "photo" ? "photo" : "anim"}" aria-label="${esc(t("curp"))}">
    ${heroScene()}
    ${stars}
    <svg class="arc" viewBox="0 0 340 160" aria-hidden="true"><defs><radialGradient id="glow-g"><stop offset="0" class="gl0"/><stop offset="1" class="gl1"/></radialGradient></defs><path class="horizon" d="M0 150H340" stroke-width="1" fill="none"/><path id="arcpath" class="track" d="${ARC}" fill="none" stroke-width="1.5"/><path id="trail" class="trail" d="${ARC}" pathLength="100" stroke-dasharray="0 100" fill="none" stroke-width="2" stroke-linecap="round"/><circle id="glow" cx="178" cy="150" r="58" fill="url(#glow-g)"/><circle id="orb" class="orb${moonUp ? " hide" : ""}" cx="178" cy="150" r="9"/>${moonUp ? `<g id="moonG" class="moong" transform="translate(178 150)">${moonPhase(hj ? hj.d : 1, s.c.lat, 9)}</g>` : ""}</svg>
    <div class="sky-scrim" aria-hidden="true"></div>
    <div class="sky-body">
      <p class="eyebrow">${t("curp")}</p>
      ${cur ? `<h1 id="cur-name">${pName(cur.k, isFriD(cur.D))}</h1>
      <p class="at" id="cur-start"><span class="lbl">${t("began")}</span> <b class="tnum">${clock(hOf(cur.start, cur.D))}</b>${cur.D === s.dm ? ` <span class="rel">${t("yday")}</span>` : ""}</p>
      ${cdLine(s, nx, ok)}`
      : `<h1 class="h1-sm" id="cur-name">${t("nocur")}</h1>
      <p class="at" id="cur-start">${t("fajrended").replace("{t}", clock(tm.sunrise))}</p>
      ${cdLine(s, nx, ok)}`}
      ${forbiddenLine(s)}
      <div class="next-pill" id="next-pill">
        <span class="np-l"><span class="np-k">${t("next")}</span><b>${pName(nx.k, isFriD(nx.D))}</b></span>
        <span class="np-r"><span class="np-k">${t("startsat")}</span><b class="tnum">${clock(hOf(nx.at, nx.D))}</b><span class="np-day">${nx.tomorrow ? t("tomorrow_c") : t("t_today")}</span></span>
      </div>
      <p class="dates">${esc(greg)}<br>${esc(hText(hj))}</p>
      ${skyQuote(cur, nx)}
    </div>
  </section>

  ${nfCard()}

  <section class="card a-times">
    <div class="row pad" style="padding-bottom:0"><h3 class="grow">${t("ptimes")}</h3><span class="note">${esc(L(METHODS[st.method]).short)}${+st.asr === 2 ? " · " + t("hanafi") : ""}</span></div>
    ${dayViz(s)}
    <ol class="times">${ROWS.map(k => { const isC = cur && cur.k === k, isN = nx.k === k; let when = "", hrs = tm[k];
      if (isC && cur.D === s.dm) { hrs = hOf(cur.start, s.dm); when = t("yday"); }
      else if (isN && nx.tomorrow) { hrs = hOf(nx.at, s.d1); when = t("tomorrow"); }
      // Face 7.1: the rows are information only (name, time, current/next). Completion lives in the Prayer tracker alone.
      return `<li class="${k === "sunrise" ? "minor" : ""}${isC ? " is-cur" : ""}${isN ? " is-next" : ""}"${isC ? ' aria-current="time"' : ""}><span class="nm">${pName(k, fri)}${isC ? `<span class="badge cur">${t("curb")}</span>` : ""}${isN ? `<span class="badge nxt">${t("nextb")}</span>` : ""}</span><span class="tm">${clock(hrs)}${when ? `<small class="when">${when}</small>` : ""}</span></li>`; }).join("")}</ol>
    ${fri ? `<p class="note jum-note" role="note">${t("jum_note")}</p>` : ""}
    <p class="adhan-note">${t("adhannote")}</p>
    <p class="note times-foot">${t("pm_hint")} <button type="button" class="linkish" data-act="jumpto" data-to="trk-h">${t("pm_go")}</button></p>
  </section>

  <section class="card verse a-verse" aria-labelledby="votd-h">
    <h3 class="sec-title" id="votd-h">${t(v.k === "h" ? "hdotd" : "votd")}</h3>
    ${votdBody(v)}
  </section>

  <section class="card pad a-track" aria-labelledby="trk-h">
    <div class="row wt-head"><div class="grow"><h3 class="sec-title" id="trk-h">${t("wtracker")}</h3><p class="note">${bn() ? `${num(5)} ওয়াক্তের মধ্যে ${num(n)} ${t("prayedtoday")}` : `${n} ${t("of")} 5 ${t("prayedtoday")}`}${isPd(s.key) ? ` <span class="badge pd">${t("pd_btn")}</span>` : ""}</p></div>
    <div class="streak"><strong>${num(streak(s))}</strong><span class="note">${t("daystreak")}</span></div></div>
    ${fardGraph(s)}
    <div class="trk-share"><button type="button" class="btn ghost sm" data-act="trkshare">${ic("share")}<span>${t("t_share")}</span></button></div>
    ${trackDay(s)}
  </section>

  ${vExtra(s)}

  <section class="card pad a-forb">
    <h3 class="sec-title">${t("forbidden")}${nowStr ? ` <span class="badge now">${t("now")}</span>` : ""}</h3>
    <ul class="list-kv forb" style="margin-top:6px">${ex.forb.map(w => `<li${w === nowStr ? ' class="warn" aria-current="time"' : ""}><span>${t(w[0])}${w === nowStr ? `<span class="sr"> (${t("nowwin")})</span>` : ""}</span><span class="v">${clock(w[1])} – ${clock(w[2])}</span></li>`).join("")}</ul>
    <h3 class="sec-title" style="margin-top:18px">${t("optional")}</h3>
    <ul class="list-kv" style="margin-top:6px">
      <li><span>${t("ishraq")}</span><span class="v">${clock(ex.ishraq)} – ${clock(ex.duhaEnd)}</span></li>
      <li><span>${t("midnight")}</span><span class="v">${clock(ex.midnight)}</span></li>
      <li><span>${t("tahajjud")}</span><span class="v">${t("from")} ${clock(ex.tahajjud)}</span></li>
    </ul>
    <p class="note" style="margin-top:8px">${t("approx")} <button type="button" class="linkish" data-act="forbinfo">${t("fw_why")}</button></p>
  </section>

  <button type="button" class="hcal a-tiles" data-act="go" data-tab="more" data-sub="calendar" aria-label="${esc(t("calendar") + ": " + hText(hj))}">
    ${moonSvg(hj ? hj.d : 1, s.c.lat)}
    <span class="hc-main"><span class="hc-title">${t("calendar")}</span>
      <span class="hc-day">${hj ? `<b>${num(hj.d)}</b> ${HM[st.lang][hj.m - 1]}` : ""}</span>
      <span class="hc-sub">${hj ? num(hj.y) + " " + t("ah") + " · " : ""}${esc(greg)}</span></span>
    ${ic("chev", "hc-chev")}
    ${ev ? `<span class="hc-ev"><i aria-hidden="true"></i>${esc(L(ev.e))} · ${ev.i ? t("inn").replace("{n}", num(ev.i)) : t("todayl")}</span>` : ""}
  </button>

  <section class="card pad a-fast">
    <h3 class="sec-title">${t("fasting")}</h3>
    <div class="duo" style="margin-top:10px"><div class="kv"><span class="note">${t("sehri")}</span><span class="v">${clock(ex.sehri)}</span></div><div class="kv"><span class="note">${t("iftar")}</span><span class="v">${clock(ex.iftar)}</span></div></div>
  </section>`;
}
/* Prayer-day chart (Phase 5.2): the sun's altitude through the city's local day, computed from the same solar
   position as the prayer times, with the horizon, sunrise and sunset (marked as events, not prayers), the five
   prayer start times and the current time. The text schedule directly below it is the full, accessible version;
   the chart repeats it in its label. Where the sun does not rise or set, or twilight does not end (high latitudes),
   or the times are not in order, the chart is replaced by a note. */
function sunAlt(s, h) {
  const c = s.c, D = s.d0, ut = h - D.tz, jd = julian(s.p.year, s.p.month, s.p.day) + ut / 24, sp = sunPos(jd);
  const H = rad(15 * (ut + c.lng / 15 + sp.eqt - 12));
  return deg(Math.asin(Math.sin(rad(c.lat)) * Math.sin(rad(sp.decl)) + Math.cos(rad(c.lat)) * Math.cos(rad(sp.decl)) * Math.cos(H)));
}
function dayViz(s) {
  const tm = s.d0.tm, order = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"], fri = isFriD(s.d0), pn = k => pName(k, fri);
  const pts = []; for (let i = 0; i <= 96; i++) { const h = i / 4; pts.push([h, sunAlt(s, h)]); }
  const hi = Math.max(...pts.map(p => p[1])), lo = Math.min(...pts.map(p => p[1]));
  const okTimes = order.every(k => Number.isFinite(tm[k]) && tm[k] >= 0 && tm[k] <= 24) && order.every((k, i) => !i || tm[k] > tm[order[i - 1]]);
  const polar = hi < -0.833 || lo > -0.833 || !okTimes || (tm.isha - tm.maghrib) > 8;
  const sched = `${t("sunrise")} ${clock(tm.sunrise)}, ${t("sunset")} ${clock(tm.maghrib)}. ${PRAYERS.map(k => `${pn(k)} ${clock(tm[k])}`).join(", ")}`;
  if (polar) return `<p class="viz-polar note" role="note">${t("viz_polar")}</p>`;
  const W = 300, X0 = 8, X1 = 292, Y0 = 34, Y1 = 124, top = Math.max(hi, 20), bot = Math.min(lo, -20);
  const x = h => X0 + (X1 - X0) * h / 24, y = a => Y0 + (Y1 - Y0) * (top - a) / (top - bot), yH = y(0);
  const path = pts.map((p, i) => (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1)).join("");
  // Prayer labels: one row, in time order, each placed as close as possible to its own time (assets/dayviz.js);
  // a leader line joins the label to its dot when the label had to move.
  const fs = bn() ? 11.5 : 10.5, wants = PRAYERS.map(k => ({ k, x: x(tm[k]), w: DV.textW(pn(k), fs) }));
  const lx = DV.layoutLabels(wants, X0, X1, 4), lab = wants.map((o, i) => ({ k: o.k, cx: o.x, lx: lx[i] }));
  const nowX = x(s.nowH), nowA = sunAlt(s, s.nowH);
  const LY = 16;
  const marks = lab.map(o => { const cy = y(sunAlt(s, tm[o.k])); return `<g class="pr${(s.ps && s.ps.cur && s.ps.cur.k === o.k && s.ps.cur.D === s.d0) ? " cur" : ""}" data-k="${o.k}"><path class="lead" d="M${o.lx.toFixed(1)} ${LY + 4}L${o.lx.toFixed(1)} ${LY + 9}L${o.cx.toFixed(1)} ${Y0 - 2}L${o.cx.toFixed(1)} ${(cy - 4).toFixed(1)}"/><circle cx="${o.cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.6"/><text x="${o.lx.toFixed(1)}" y="${LY}" text-anchor="middle">${esc(pn(o.k))}</text></g>`; }).join("");
  const evs = [["sunrise", tm.sunrise], ["sunset", tm.maghrib]].map(([k, h]) => ({ k, x: x(h), w: DV.textW(t(k), fs - 1) })), elx = DV.layoutLabels(evs, X0, X1, 6);
  const ev = evs.map((o, i) => `<g class="evm" data-k="${o.k}"><path d="M${o.x.toFixed(1)} ${(yH - 4).toFixed(1)}l4 4l-4 4l-4 -4z"/><text x="${elx[i].toFixed(1)}" y="${(Y1 + 13).toFixed(1)}" text-anchor="middle">${esc(t(o.k))}</text></g>`).join("");
  const ticks = [6, 12, 18].map(h => `<line class="tl" x1="${x(h).toFixed(1)}" x2="${x(h).toFixed(1)}" y1="${Y1}" y2="${Y1 + 3}"/><text class="tk" x="${x(h).toFixed(1)}" y="${(Y1 + 27).toFixed(1)}" text-anchor="middle">${clock(h)}</text>`).join("");
  return `<figure class="dayviz">
    <svg viewBox="0 0 ${W} ${Y1 + 32}" role="img" aria-labelledby="viz-cap">
      <rect class="sky-day" x="${X0}" y="${Y0}" width="${X1 - X0}" height="${(yH - Y0).toFixed(1)}" rx="6"/>
      <rect class="sky-night" x="${X0}" y="${yH.toFixed(1)}" width="${X1 - X0}" height="${(Y1 - yH).toFixed(1)}" rx="6"/>
      <line class="horizon" x1="${X0}" x2="${X1}" y1="${yH.toFixed(1)}" y2="${yH.toFixed(1)}"/>
      <path class="sunpath" d="${path}" pathLength="100"/>
      ${ev}${marks}
      <line class="now" x1="${nowX.toFixed(1)}" x2="${nowX.toFixed(1)}" y1="${Y0}" y2="${Y1}"/>
      <circle class="sun${nowA < -0.833 ? " below" : ""}" cx="${nowX.toFixed(1)}" cy="${y(nowA).toFixed(1)}" r="5.5"/>
      ${ticks}
    </svg>
    <figcaption id="viz-cap" class="sr">${esc(t("viz_cap"))} ${esc(sched)}. ${esc(t("viz_now"))} ${clock(s.nowH)}.</figcaption>
    <p class="viz-key note" aria-hidden="true"><span><i class="k-pr"></i>${t("viz_k_pr")}</span><span><i class="k-ev"></i>${t("viz_k_ev")}</span><span><i class="k-sun"></i>${t("viz_k_sun")}</span></p>
  </figure>`;
}
/* The Hijri day begins at maghrib, so after maghrib the Today page and menus show the next Hijri date. */
function hijriNow(s) { return hijri(new Date(s.now + (s.now >= s.d0.abs("maghrib") ? 864e5 : 0))); }
/* 18 Nov 2026 (Notion): the Verse for today changes every day at 00:01, in the app and the widgets alike, so the
   verse's day is the date one minute ago (WidgetData.VERSE_LAG on the phone). */
const VOTD_LAG = 6e4, votdDay = (c, now) => zoneParts(c.zone, new Date(now - VOTD_LAG));
let votdPick = null, votdP = null; // votdP: the verse file arriving (the app's splash waits for it)
// Face 7: Thursday/Friday may use a reviewed day entry (assets/votd-day.js); otherwise the normal schedule.
function votdFor(y, m, d) {
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(), dayV = window.IE_VOTD_DAY ? window.IE_VOTD_DAY.pick(wd) : null;
  return dayV ? Object.assign({ day: wd }, dayV) : VOTD.entryFor(y, m, d);
}
/* The verse as plain text for places that cannot show the card (the Android widgets): the same translation the card
   shows (Rowwad in English, the Bangla translation in Bangla), word for word; only the footnote marks are left out,
   since the notes themselves are not shown there. */
function votdPlain(e) {
  if (e.k === "h") { const x = window.IE_VOTD_HADITH && IE_VOTD_HADITH.get(e.he); return x ? { t: unPUA(x[st.lang] || x.en), r: x.att[st.lang] || x.att.en } : null; }
  const i = e.s, ks = []; for (let k = e.a; k <= e.b; k++) ks.push(k);
  const RW = window.IE_RWWAD, rw = !bn() && RW && ks.every(k => RW.get(i, k)) ? ks.map(k => RW.get(i, k)[0]) : null, tr = QS[st.lang + ":" + i];
  if (!rw && !tr) return null;
  const txt = (rw || ks.map(k => tr.t[k - 1])).map(x => String(x).replace(/\s*\[[\d০-৯]+\]/g, "")).join(" ");
  const range = e.b > e.a ? `${num(e.a)}–${num(e.b)}` : num(e.a);
  return { t: txt, r: `${sname(i)} · ${num(i)}:${range}` };
}
const COUNTS = QM.meta.map(m => m[3]);
/* Verse for today: whole ayah (never truncated) in Arabic and the selected translation. */
/* Only the verse card is redrawn when a file it waits for arrives: a whole-page redraw landed on the opening animation. */
function votdRedraw(e) {
  if (R.tab !== "today" || R.sub) return; const c = document.querySelector("#view .a-verse"); if (!c) { render(false); return; }
  c.innerHTML = `<h3 class="sec-title" id="votd-h">${t(e.k === "h" ? "hdotd" : "votd")}</h3>${votdBody(e)}`; fitClamps();
}
/* 11 Dec 2026 (owner): about a hundred days of the year are a hadith instead of a verse. The texts are HadeethEnc's,
   unchanged (assets/votd-hadith.js, loaded when such a day comes up), with its attribution and grade. */
function votdHadith(e, head) {
  const x = window.IE_VOTD_HADITH && IE_VOTD_HADITH.get(e.he), L = o => o[st.lang] || o.en;
  if (!x) { votdP = need("votdh").then(() => votdRedraw(e), () => {}); return `${head}<p class="note" aria-busy="true">${t("loading")}</p>`; }
  return `${head}
    <p class="ar verse-ar" lang="ar" dir="rtl">${esc(unPUA(x.ar))}</p>
    <p class="verse-tr" lang="${st.lang}">${escS(unPUA(L(x)))}</p>
    <p class="note">${esc(L(x.att))} · ${esc(L(x.grade))} · <a href="${x.url}" target="_blank" rel="noopener noreferrer">HadeethEnc.com</a></p>
    <p class="note">${t("vd_h_src")}</p>
    ${shActs("vhadith", e.id, L(x.att))}`;
}
function votdBody(e) {
  // e: one entry of the yearly schedule (assets/votd.js). Verse texts come from the Qur'an data files for its verses.
  if (e.k === "h") return votdHadith(e, `<p class="votd-day">${t("vd_day").replace("{n}", num(e.seq)).replace("{t}", num(VOTD.CYCLE))} · ${esc(VOTD.themeOf(e)[st.lang])}</p>`);
  const i = e.s, ks = []; for (let k = e.a; k <= e.b; k++) ks.push(k);
  const th = VOTD.themeOf(e), range = e.b > e.a ? `${num(e.a)}–${num(e.b)}` : num(e.a);
  const head = e.day != null ? `<p class="votd-day">${t(e.day === 5 ? "vd_fri" : "vd_thu")} · ${esc(th[st.lang])}</p><p class="note votd-daynote">${t("vd_daynote")}</p>`
    : `<p class="votd-day">${t("vd_day").replace("{n}", num(e.seq)).replace("{t}", num(VOTD.CYCLE))} · ${esc(th[st.lang])}</p>`;
  const ref = `<span class="verse-ref">${esc(sname(i))} · ${num(i)}:${range}</span>`;
  const foot = `<div class="verse-foot">${ref}<button type="button" class="btn soft" data-act="surah" data-s="${i}" data-a="${e.a}">${t("readsurah")}</button></div>`;
  if (!qReady(i)) {
    if (qFailed(i)) return `${head}<p class="note">${t("fail")}</p><div><button type="button" class="btn" data-act="retry">${t("retry")}</button></div>${foot}`;
    // Only the verse card is redrawn when the file arrives: a whole-page redraw here landed on the opening animation.
    votdP = qEnsure(i).catch(() => {}).then(() => { if (R.tab !== "today" || R.sub) return; const c = document.querySelector("#view .a-verse");
      if (!c || !qReady(i)) { render(false); return; } votdRedraw(e); });
    return `${head}<p class="note" aria-busy="true">${t("loading")}</p>${foot}`;
  }
  const tr = QS[st.lang + ":" + i], ar = QS["ar:" + i], many = ks.length > 1;
  const arN = k => String(k).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  const arText = ks.map(k => ar[k - 1] + (many ? ` <span class="ayah-n">﴿${arN(k)}﴾</span>` : "")).join(" ");
  // Face 7.1: in English the Verse for today uses the Rowwad Translation Center's plain modern English (QuranEnc,
  // assets/en-rwwad.js), shown exactly as published with its own footnotes; the reader keeps Pickthall.
  const RW = window.IE_RWWAD, rw = !bn() && RW && ks.every(k => RW.get(i, k)) ? ks.map(k => RW.get(i, k)) : null;
  const fnSup = x => esc(x).replace(/\[(\d+)\]/g, '<sup class="rw-fn">[$1]</sup>');
  const trText = rw ? rw.map(([x], j) => (many ? `<sup class="vn">${num(ks[j])}</sup>` : "") + fnSup(x)).join(" ")
    : ks.map(k => (many ? `<sup class="vn">${num(k)}</sup>` : "") + esc(tr.t[k - 1])).join(" ");
  const rwNotes = rw ? rw.map(([, f], j) => f ? (many ? `<b>${num(i)}:${num(ks[j])}</b><br>` : "") + esc(f).replace(/\n\s*/g, "<br>") : "").filter(Boolean) : [];
  // Short tafsir: the publisher sometimes explains a group of verses together, so identical texts are shown once.
  const tfs = []; if (bn() && QS["bnt:" + i]) ks.forEach(k => { const x = QS["bnt:" + i][k - 1]; if (x && !tfs.includes(x)) tfs.push(x); });
  const fns = tr.f ? ks.map(k => tr.f[k - 1] ? (many ? `<b>${num(i)}:${num(k)}</b><br>` : "") + richText(tr.f[k - 1]) : "").filter(Boolean) : [];
  return `${head}
    <p class="ar verse-ar" lang="ar" dir="rtl">${arText}</p>
    <p class="verse-tr" lang="${st.lang}">${trText}</p>
    ${rw ? `<p class="note rw-src">${t("rw_src").replace("{v}", esc(RW.META.version))}</p>${rwNotes.length ? `<details class="fn rw-notes"><summary>${t("rw_notes")}</summary><div lang="en">${rwNotes.join("<br><br>")}</div></details>` : ""}` : glossLine(ks.map(k => tr.t[k - 1]).join(" "))}
    ${tfs.length ? `<aside class="tafsir" lang="bn" aria-label="${esc(t("tafsir"))}"><p class="tf-h"><b>${t("tafsir")}</b> <span>${t("tf_label")}</span></p>${tfs.map(x => `<p>${esc(FIX.repair(x))}</p>`).join("")}</aside>` : ""}
    ${votdExpl(e, many)}
    ${e.ctx ? `<p class="votd-ctx"><b>${t("vd_ctx")}</b> ${esc(e.ctx[st.lang]).replace(/ﷺ/g, '<span class="saw" lang="ar">ﷺ</span>')}</p>` : ""}
    ${fns.length ? `<details class="fn"><summary>${t("footnotes")}</summary><div lang="bn">${fns.join("<br><br>")}</div></details>` : ""}
    ${shActs("verse", `${i}:${e.a}-${e.b}`, `${sname(i)} ${num(i)}:${range}`)}
    ${foot}`;
}
/* English explanation (Phase 5.2): Al-Mukhtasar, English edition, from assets/votd-en.js, shown unchanged under its
   own heading so it is never mistaken for the translation. Long explanations open in place with "Read more". */
let vxOpen = null;
function votdExpl(e, many) {
  if (bn()) return "";
  if (!VE) { need("votden").then(() => { if (VE && VE.forPassage(e.s, e.a, e.b).length) votdRedraw(e); }, () => {}); return ""; }
  const ex = VE.forPassage(e.s, e.a, e.b); if (!ex.length) return "";
  const open = vxOpen === e.id, fl = VE.flagsFor(e.s, e.a, e.b);
  const vr = v => v.length > 1 ? `${e.s}:${v[0]}–${v[v.length - 1]}` : `${e.s}:${v[0]}`;
  return `<aside class="tafsir en-ex clamp${open ? " open" : ""}" lang="en" aria-labelledby="vx-h">
    <p class="tf-h" id="vx-h"><b>${t("vd_expl")}</b> <span>${t("vd_expl_label")}</span></p>
    <div class="clamp-body" id="vx-body">${ex.map(x => `<p>${many || x.verses.length > 1 ? `<b class="ex-v">${vr(x.verses)}</b> ` : ""}${esc(x.text)}</p>`).join("")}</div>
    <button type="button" class="linkish clamp-more" data-act="vxmore" data-id="${e.id}" aria-expanded="${open}" aria-controls="vx-body">${t(open ? "readless" : "readmore")}</button>
    ${fl.map(f => `<p class="ex-flag" role="note"><b>${t("vd_flag")}</b> ${esc(sp(f.en))}</p>`).join("")}
    <p class="ex-src">${t("vd_expl_src")}</p>
  </aside>`;
}
/* Generic "Read more": a .clamp box shows a preview of its .clamp-body; when the content (nearly) fits, it is shown whole
   and the button is hidden. Used by the verse explanation and the Hadith cards. Re-run after any change. */
/* Measuring a card lays it out. On a phone the long lists (Duas, Hadith) skip laying out cards far below the screen
   (content-visibility in app.css), so the first cards are measured now and the rest just before they scroll into
   view; measuring them all at once made opening those pages lag. Desktop measures everything at once. */
let fitIO = null; const fitQ = new WeakMap();
function fitCards(cards, fit) {
  if (!phone() || !window.IntersectionObserver) { cards.forEach(fit); return; }
  if (!fitIO) fitIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const f = fitQ.get(e.target); fitIO.unobserve(e.target); fitQ.delete(e.target); if (f && e.target.isConnected) f(e.target); }), { rootMargin: "50% 0px" });
  // The first 3 cards (what can be on screen when a page opens, never skipped: app.css) are measured now, so none on
  // screen changes after it is shown; the rest when they come within half a screen. (19 Dec 2026: 3, was 8: measuring
  // eight long Arabic cards was most of the first frame of a page change to Hadith or Duas.)
  [...cards].forEach((c, i) => { if (i < 3) { fitQ.delete(c); fitIO.unobserve(c); fit(c); } else { fitQ.set(c, fit); fitIO.unobserve(c); fitIO.observe(c); } });
}
/* 18 Nov 2026 (owner): a closed hadith or dua shows the start of the Arabic and then the start of the meaning (each cut
   to a few lines, app.css), so someone who does not read Arabic knows what it is before opening it. It counts as
   fitting (shown whole, no "Read more") when nothing in it is cut. */
const cutOff = c => [...c.querySelectorAll(".pv")].some(p => p.scrollHeight > p.clientHeight + 2);
const fitClamp = c => {
  if (c.classList.contains("open")) return;
  c.classList.remove("fits");
  if (c.classList.contains("hd-main")) { if (!cutOff(c)) c.classList.add("fits"); return; }
  const b = c.querySelector(".clamp-body");
  if (b && b.scrollHeight <= b.clientHeight + 48) c.classList.add("fits");
};
function fitClamps() { fitCards(document.querySelectorAll(".clamp"), fitClamp); }
function toggleClamp(b, open) {
  const c = b.closest(".clamp"); c.classList.toggle("open", open);
  b.setAttribute("aria-expanded", open); b.textContent = t(open ? "readless" : "readmore");
  if (!open) { fitClamps(); const r = c.getBoundingClientRect(); if (r.top < 0) c.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" }); }
}
/* Moon disc of radius R centred on 0,0 with the lit part for the Hijri day (same geometry as moonSvg). */
function moonPhase(day, lat, R) {
  const p = Math.min(0.999, Math.max(0, (day - 1) / 29.53)), k = Math.cos(2 * Math.PI * p), rx = (R * Math.abs(k)).toFixed(2), wax = p < 0.5, gib = k < 0;
  const d = wax ? `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${rx} ${R} 0 0 ${gib ? 1 : 0} 0 ${-R}Z` : `M0 ${-R}A${R} ${R} 0 0 0 0 ${R}A${rx} ${R} 0 0 ${gib ? 0 : 1} 0 ${-R}Z`;
  return `<circle class="mn-dark" r="${R}"/><path class="mn-lit" d="${d}"${lat < 0 ? ' transform="scale(-1 1)"' : ""}/>`;
}
/* Moon drawn for the Hijri day; the lit side is mirrored for the southern hemisphere. */
function moonSvg(day, lat) {
  const R = 26, c = 32, p = Math.min(0.999, Math.max(0, (day - 1) / 29.53)), k = Math.cos(2 * Math.PI * p);
  const rx = (R * Math.abs(k)).toFixed(2), wax = p < 0.5, gib = k < 0;
  const d = wax ? `M${c} ${c - R}A${R} ${R} 0 0 1 ${c} ${c + R}A${rx} ${R} 0 0 ${gib ? 1 : 0} ${c} ${c - R}Z`
                : `M${c} ${c - R}A${R} ${R} 0 0 0 ${c} ${c + R}A${rx} ${R} 0 0 ${gib ? 0 : 1} ${c} ${c - R}Z`;
  return `<svg class="hc-moon" viewBox="0 0 64 64" aria-hidden="true"><circle class="mn-glow" cx="${c}" cy="${c}" r="31"/><circle class="mn-dark" cx="${c}" cy="${c}" r="${R}"/><path class="mn-lit" d="${d}"${lat < 0 ? ` transform="matrix(-1 0 0 1 ${2 * c} 0)"` : ""}/></svg>`;
}
let justTicked = null;
let arcF = null;
const arcWait = () => { const sp = $("splash"); return !!sp && !sp.classList.contains("out") && (NATIVE || phone()); };
/* A point at a share x (0–1) of the length of a quadratic curve "M x y Q x y x y", from a table of lengths built once
   per curve. Null for any other path (then the browser measures it). */
const arcTabs = {};
function arcAt(d) {
  if (arcTabs[d] !== undefined) return arcTabs[d];
  const n = String(d || "").match(/^M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*Q\s*(-?[\d.]+)[ ,](-?[\d.]+)\s+(-?[\d.]+)[ ,](-?[\d.]+)\s*$/);
  if (!n) return (arcTabs[d] = null);
  const [x0, y0, x1, y1, x2, y2] = n.slice(1).map(Number), B = t => { const u = 1 - t; return { x: u * u * x0 + 2 * u * t * x1 + t * t * x2, y: u * u * y0 + 2 * u * t * y1 + t * t * y2 }; };
  const K = 240, L = [0]; let prev = B(0);
  for (let i = 1; i <= K; i++) { const q = B(i / K); L.push(L[i - 1] + Math.hypot(q.x - prev.x, q.y - prev.y)); prev = q; }
  return (arcTabs[d] = x => { const want = Math.max(0, Math.min(1, x)) * L[K]; let lo = 0, hi = K;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < want) lo = m; else hi = m; }
    const seg = L[hi] - L[lo] || 1, t = (lo + (want - L[lo]) / seg) / K; return B(t); });
}
function animateArc(f, force) {
  const p = $("arcpath"), o = $("orb"), tr = $("trail"); if (!p || !p.getTotalLength) return;
  // 18 Nov 2026 (Notion: the opening still froze at the hand-over): behind the splash nothing is measured at all, and
  // the point on the curve is worked out here (arcAt) instead of asking the browser (getPointAtLength forced a layout
  // each time: about a tenth of a second on a phone while the page rose).
  if (!force && arcWait() && !(reduce || st.motion === "off")) { arcF = f; return; }
  const at0 = arcAt(p.getAttribute("d"));
  const gl = $("glow");
  const mg = $("moonG");
  const setPt = x => at0 ? at0(x) : p.getPointAtLength(p.getTotalLength() * x);
  const setP = x => { const pt = setPt(x); o.setAttribute("cx", pt.x.toFixed(1)); o.setAttribute("cy", pt.y.toFixed(1)); if (mg) mg.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`); if (gl) { gl.setAttribute("cx", pt.x.toFixed(1)); gl.setAttribute("cy", pt.y.toFixed(1)); } tr.setAttribute("stroke-dasharray", `${(x * 100).toFixed(2)} 100`); };
  if (reduce || st.motion === "off") { setP(f); return; }
  if (!heroAnim && !force) { setP(f); return; }
  // The path is sampled once, so each frame only moves the dot (getPointAtLength on every frame forced a layout each time).
  const N = 90, pts = []; for (let j = 0; j <= N; j++) { const q = setPt(f * j / N); pts.push([q.x, q.y]); }
  const at = x => { const u = Math.max(0, Math.min(N, x * N)), j = Math.min(N - 1, Math.floor(u)), r = u - j, a = pts[j], c = pts[j + 1]; return [a[0] + (c[0] - a[0]) * r, a[1] + (c[1] - a[1]) * r]; };
  const put = x => { const [px, py] = at(x), sx = px.toFixed(1), sy = py.toFixed(1); o.setAttribute("cx", sx); o.setAttribute("cy", sy); if (mg) mg.setAttribute("transform", `translate(${sx} ${sy})`); if (gl) { gl.setAttribute("cx", sx); gl.setAttribute("cy", sy); } tr.setAttribute("stroke-dasharray", `${(x * f * 100).toFixed(2)} 100`); };
  const t0 = performance.now(), D = 1500;
  const step = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); if (k < 1) { put(e); requestAnimationFrame(step); } else setP(f); };
  requestAnimationFrame(step);
}
/* The verse's day turning (00:01) on any page: Today is drawn again when it is open, and the widgets get the new
   data either way (they also change on their own at that minute). */
let votdK = "";
tick(() => {
  if (!document.hidden && !splashUp()) { const vp = votdDay(city(), Date.now()), k = vp.year + "-" + vp.month + "-" + vp.day, was = votdK; votdK = k;
    if (was && k !== was) { widgetSync(); if (R.tab === "today") { render(false); return; } } }
  if (R.tab !== "today" || !snap || document.hidden) return;
  const now = Date.now();
  const ps = snap.ps, cur = ps && ps.cur;
  // The minute redraw waits while the splash is up (it would land on the opening animation); the countdown still ticks.
  if (!splashUp() && (now >= snap.next.at || (ps && now >= ps.next.at) || (cur && now >= cur.end) || zoneParts(snap.c.zone, new Date(now)).minute !== snap.p.minute)) { render(false); return; }
  const c = $("count-next"); if (c && ps) c.textContent = countdown(ps.next.at - now);
  const fl = $("forb-left"), fw = $("forb-warn"); if (fl && fw) { const e = +fw.dataset.end; if (now >= e) { render(false); return; } fl.textContent = countdown(e - now); }
}, 1000);
/* 19 Dec 2026 (owner).
   Coming back from the background: Android may drop the app's drawn screen while it is away, and drawing it again with
   the glass (blur and bend) and the soft blurred shapes took about a second on the phone, shown as the ground colour (near
   black in dark). While away, html.away turns those effects off and stops animations, so the screen comes back as plain
   frosted colour at once; the effects return a moment later. The page's own updates on return wait for that too.
   After 12 minutes or more away the app starts again from Today, at the top (a widget or notification still opens its
   card: that runs after this). */
const AWAY_MS = 12 * 60 * 1000;
let awayAt = 0, awayT = 0, goAt = -1e9; // goAt: when a widget or reminder last opened a card (openGo)
function backHome() {
  if ($("sheet") && $("sheet").classList.contains("on")) closeSheet();
  R = { tab: "today", sub: null, surah: 0, ayah: 0, study: 0, story: null }; st.tab = "today"; save();
  depth = 0; try { history.replaceState(R, ""); } catch (e) {}
  render(false); window.scrollTo(0, 0);
}
document.addEventListener("visibilitychange", () => {
  const h = document.documentElement;
  if (document.hidden) { clearTimeout(awayT); awayAt = Date.now(); st.awayAt = awayAt; save(); h.classList.add("away"); return; }
  const far = awayAt && Date.now() - awayAt >= AWAY_MS; awayAt = 0;
  clearTimeout(awayT);
  awayT = setTimeout(() => requestAnimationFrame(() => { h.classList.remove("away");
    const long = far && performance.now() - goAt > 3000; // opened by a widget or a reminder: it stays on that card
    if (long && !(R.tab === "today" && isRoot(R))) backHome(); else if (long) { render(false); window.scrollTo(0, 0); } else if (R.tab === "today") render(false); }), 260);
});

/* ---------------- QURAN ---------------- */
let qQuery = "", qFilter = "all";
/* Qur'an text and translations live in data/quran/{ar,en,bn}/NNN.json and are fetched per surah on demand
   (the service worker keeps every fetched surah for offline use). Nothing is fetched from outside this site. */
const QS = {}, QP = {}, QERR = {};
const qpad = i => String(i).padStart(3, "0");
function qLoad(lang, i) {
  const k = lang + ":" + i;
  if (QS[k]) return Promise.resolve(QS[k]);
  if (QP[k]) return QP[k];
  delete QERR[k];
  return (QP[k] = fetch(`data/quran/${lang}/${qpad(i)}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => (QS[k] = lang === "bn" ? j : lang === "en" ? { t: j, f: null } : j))
    .catch(e => { QERR[k] = true; throw e; })
    .finally(() => { delete QP[k]; }));
}
/* In Bangla the short tafsir (data/quran/bnt) is loaded too; if it fails, the verse still shows without it. */
const qReady = i => QS["ar:" + i] && QS[st.lang + ":" + i] && (!bn() || QS["bnt:" + i] || QERR["bnt:" + i]);
const qFailed = i => QERR["ar:" + i] || QERR[st.lang + ":" + i];
const qEnsure = i => Promise.all([qLoad("ar", i), qLoad(st.lang, i), bn() ? qLoad("bnt", i).catch(() => null) : null]);
/* Short explanation of one ayah, shown apart from the translation and labelled as not being the Qur'an text.
   The text is shown as published; FIX.repair only restores old font-encoding characters (see assets/bnfix.js). */
const tafsir = (i, k) => {
  const x = bn() && QS["bnt:" + i] && QS["bnt:" + i][k];
  return x ? `<aside class="tafsir" lang="bn" aria-label="${esc(t("tafsir"))} ${num(i)}:${num(k + 1)}"><p class="tf-h"><b>${t("tafsir")}</b> <span>${t("tf_label")}</span></p><p>${esc(FIX.repair(x))}</p></aside>` : "";
};
/* Bangla footnotes are published with <b> only; everything is escaped, then <b> is restored. */
const richText = s => esc(s || "").replace(/&lt;(\/?)b&gt;/g, "<$1b>").replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
const trCredit = () => bn() ? "অনুবাদ: ড. আবু বকর মুহাম্মাদ যাকারিয়া, সংস্করণ ১.১.১, QuranEnc.com" : "Translation: Marmaduke Pickthall (1930), public domain; text via Tanzil";
const sname = i => bn() ? QM.meta[i - 1][2] : QM.meta[i - 1][1];
function listRows() {
  const q = qQuery.trim().toLowerCase(), out = [];
  QM.meta.forEach((m, ix) => {
    const i = ix + 1;
    if (qFilter === "read" && !st.read.includes(i)) return;
    if (q && !(m[1].toLowerCase().includes(q) || m[2].includes(qQuery.trim()) || String(i) === q || num(i) === qQuery.trim() || m[0].includes(qQuery.trim()))) return;
    out.push(`<li><button type="button" class="rowlink" data-act="surah" data-s="${i}"${R.surah === i ? ' aria-current="true"' : ""}><span class="no"><span>${num(i)}</span></span><span class="nm">${esc(sname(i))}<small>${num(m[3])} ${t("verses")} · ${t(m[4])}${st.read.includes(i) ? ` · <span class="done">✓ ${t("readmark")}</span>` : ""}</small></span><span class="an" lang="ar">${m[0]}</span></button></li>`);
  });
  return out.join("") || `<li class="note" style="padding:16px 0">${t("none")}</li>`;
}
function ring(val, max) {
  const C = 2 * Math.PI * 26, frac = max ? val / max : 0;
  post.push(() => { const r = $("ringfg"); if (r) requestAnimationFrame(() => r.setAttribute("stroke-dashoffset", (C * (1 - frac)).toFixed(2))); });
  return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="26" fill="none" stroke-width="6"/><circle id="ringfg" class="fg" cx="32" cy="32" r="26" fill="none" stroke-width="6" stroke-linecap="round" transform="rotate(-90 32 32)" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(reduce ? C * (1 - frac) : C).toFixed(2)}"/><text x="32" y="36.5" text-anchor="middle">${num(Math.round(frac * 100))}%</text></svg>`;
}
function vQuran() {
  const last = st.last && st.last.s ? st.last : null;
  const bms = st.bm.slice(-6).reverse();
  return `
  <div class="page-head">${desk() ? "" : back(t("study_nav"))}<h2>${t("allsurahs")}</h2></div>
  ${desk() ? `<button type="button" class="btn ghost sm st-backlib" data-act="go" data-tab="quran">${ic("back")} ${t("st_lib")}</button>` : ""}
  <section class="card pad row">${ring(st.read.length, 114)}<div class="grow"><b>${bn() ? `${num(114)}টির মধ্যে ${num(st.read.length)}টি সূরা পড়া হয়েছে` : `${st.read.length} of 114 surahs read`}</b><p class="note">${t("khatmnote")}</p></div></section>
  ${!NATIVE && offlineStale() ? `<p class="note card pad" role="note">${t("q_resave")} <button type="button" class="linkish" data-act="go" data-tab="more" data-sub="settings">${t("settings")}</button></p>` : ""}
  ${last ? `<button type="button" class="card pad row" style="text-align:left;width:100%" data-act="surah" data-s="${last.s}" data-a="${last.a}"><span class="grow"><span class="eyebrow">${t("cont")}</span><br><b>${esc(sname(last.s))}</b> <span class="note">${num(last.s)}:${num(last.a)}</span></span>${ic("chev", "chev")}</button>` : ""}
  ${bms.length ? `<section><p class="eyebrow" style="margin-bottom:8px">${t("bookmarks")}</p><div class="chips">${bms.map(b => { const [s1, a1] = b.split(":"); return `<button type="button" class="chip" data-act="surah" data-s="${s1}" data-a="${a1}">${esc(sname(+s1))} ${num(s1)}:${num(a1)}</button>`; }).join("")}</div></section>` : ""}
  <div class="search">${ic("search")}<input id="q-search" class="field" type="search" inputmode="search" autocomplete="off" placeholder="${esc(t("search"))}" aria-label="${esc(t("search"))}" value="${esc(qQuery)}"></div>
  <div class="chips">${[["all", t("all")], ["read", t("readmark")]].map(([k, l]) => `<button type="button" class="chip" data-act="qf" data-k="${k}" aria-pressed="${qFilter === k}">${l}</button>`).join("")}</div>
  <ul id="surah-list">${listRows()}</ul>`;
}
let obs = null;
/* 7 Dec: jump to a verse under the header, then re-check as the page settles (not once the reader scrolls). */
function ayahTo(a) {
  const pos = () => { const el = $("a-" + a); return el ? Math.max(0, el.getBoundingClientRect().top + scrollY - 130) : -1; };
  let last = pos(); if (last < 0) return; scrollTo(0, last); last = scrollY;
  const fix = () => { if (Math.abs(scrollY - last) > 4 || !R.surah) return; const w = pos(); if (w >= 0 && Math.abs(w - scrollY) > 4) scrollTo(0, w); last = scrollY; };
  [0, 150, 400, 900].forEach(ms => setTimeout(fix, ms)); document.fonts && document.fonts.ready.then(fix);
}
function vReader() {
  const i = R.surah, m = QM.meta[i - 1], tl = TL[i] && TL[i][st.lang], isRead = st.read.includes(i);
  let body;
  if (!qReady(i) && qFailed(i)) body = `<p class="note">${t("fail")}</p><div><button type="button" class="btn" data-act="retry">${t("retry")}</button></div>`;
  else if (!qReady(i)) { body = `<p class="note">${t("loading")}</p>`; qEnsure(i).catch(() => {}).then(() => { if (R.tab === "quran" && R.surah === i) render(false); }); }
  else {
    const ar = QS["ar:" + i], tr = QS[st.lang + ":" + i];
    body = (i !== 1 && i !== 9 ? `<p class="ar bismillah" lang="ar">${QM.starter[1][0]}</p>` : "") +
      `<ol>${ar.map((a, k) => { const id = i + ":" + (k + 1), on = st.bm.includes(id), fn = tr.f && tr.f[k]; return `<li class="ayah" id="a-${k + 1}" data-a="${k + 1}"><div class="ayah-bar"><span class="n">${num(i)}:${num(k + 1)}</span><button type="button" class="mini" data-act="bm" data-id="${id}" aria-pressed="${on}" aria-label="${esc(t("bookmark"))} ${num(i)}:${num(k + 1)}">${ic("bm")}</button><button type="button" class="mini" data-act="copyayah" data-k="${k}" aria-label="${esc(t("copy"))} ${num(i)}:${num(k + 1)}">${ic("copy")}</button></div><p class="ar" lang="ar">${a}</p>${st.tl && tl ? `<p class="tl">${esc(tl[k])}</p>` : ""}<p class="tr" lang="${st.lang}">${esc(tr.t[k])}</p>${st.gloss ? glossLine(tr.t[k]) : ""}${tafsir(i, k)}${fn ? `<details class="fn"><summary>${t("footnotes")}</summary><div lang="bn">${richText(fn)}</div></details>` : ""}</li>`; }).join("")}</ol>
      <p class="note credit">${esc(trCredit())}${bn() && QS["bnt:" + i] ? " · " + esc(t("tf_credit")) : ""} · <button type="button" class="linkish" data-act="go" data-tab="more" data-sub="about">${t("sources")}</button></p>
      <div class="row" style="gap:10px;padding-block:8px 4px"><button type="button" class="btn grow${isRead ? " soft" : ""}" data-act="markread">${isRead ? "✓ " + t("readmark") : t("markread")}</button>${i < 114 ? `<button type="button" class="btn ghost" data-act="surah" data-s="${i + 1}">${t("next2")} ${ic("chev")}</button>` : ""}</div>`;
    post.push(() => {
      if (R.ayah) { const el = $("a-" + R.ayah); if (el) { if (R.keepOff != null) { const a = R.ayah; holdPos(() => $("a-" + a), R.keepOff); } else { ayahTo(R.ayah); el.classList.add("mark"); } } R.ayah = 0; R.keepOff = null; }
      if ("IntersectionObserver" in window) {
        if (obs) obs.disconnect();
        obs = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { st.last = { s: i, a: +e.target.dataset.a }; save(); } }, { rootMargin: "-35% 0px -60% 0px" });
        document.querySelectorAll(".ayah").forEach(el => obs.observe(el));
      }
    });
  }
  return `
  <div class="reader-head">${desk() ? "" : back(t("allsurahs"))}<div class="grow"><b>${esc(sname(i))}</b> <span class="an" lang="ar" style="font-family:var(--arabic);color:var(--accent)">${m[0]}</span><br><small class="note">${num(m[3])} ${t("verses")} · ${t(m[4])}</small></div><button type="button" class="icon-btn" data-act="aa" aria-label="${esc(t("textsettings"))}">${ic("aa")}</button></div>
  ${body}`;
}
function aaSheet() {
  openSheet(`<h3>${t("textsettings")}</h3><ul class="set" style="margin-top:6px">
    ${xSlider("ar-size", t("arsize"), t("arsizeh"))}
    <li><span class="lb">${t("showtl")}<small>${t("showtlh")}</small></span><button type="button" class="switch" role="switch" data-act="tl" aria-checked="${st.tl}" aria-label="${esc(t("showtl"))}"></button></li>
    <li><span class="lb">${t("gl_set")}<small>${t("gl_seth")}</small></span><button type="button" class="switch" role="switch" data-act="gloss" aria-checked="${st.gloss}" aria-label="${esc(t("gl_set"))}"></button></li></ul>
    <p class="ar" lang="ar" style="margin-top:8px">${QM.starter[112][0]}</p>`);
}

/* ---------------- QUR'AN STUDY (Face 7) ----------------
   A curated learning collection (assets/study.js): Juz 'Amma, Juz 28–29 and other widely studied surahs. The notes are
   draft editorial study aids, labelled as such; the Qur'an text itself is read in the full reader, which keeps the
   existing progress (st.read), last position (st.last) and bookmarks (st.bm) unchanged. */
let stQuery = "", stGroup = "all", stTheme = "all";
const stName = n => sname(n);
const stThemeName = id => { const x = SD.THEMES.find(z => z[0] === id); return x ? (bn() ? x[2] : x[1]) : id; };
const stList = () => { const q = stQuery.trim().toLowerCase(), qa = stQuery.trim(); return SD.SURAHS.filter(x => (stGroup === "all" || x.group === stGroup) && (stTheme === "all" || x.themes.includes(stTheme)) &&
  (!q || [QM.meta[x.n - 1][1], QM.meta[x.n - 1][2], x.meaning, String(x.n), num(x.n)].join(" ").toLowerCase().includes(q) || QM.meta[x.n - 1][0].includes(qa))); };
function studyRows(sel) {
  const l = stList();
  const row = x => { const m = QM.meta[x.n - 1], done = st.read.includes(x.n); return `<li class="st-li"><button type="button" class="rowlink" data-act="study" data-s="${x.n}"${sel === x.n ? ' aria-current="true"' : ""}><span class="no"><span>${num(x.n)}</span></span><span class="nm">${esc(stName(x.n))}<small>${num(m[3])} ${t("verses")} · ${t(m[4])}${st.read.includes(x.n) ? ` · <span class="done">✓ ${t("readmark")}</span>` : ""}</small>${window.IE_STUDY_NOTES && IE_STUDY_NOTES.get(x.n) ? `<small class="st-short">${esc(IE_STUDY_NOTES.get(x.n).short[st.lang] || IE_STUDY_NOTES.get(x.n).short.en)}</small>` : ""}<small class="st-th">${x.themes.map(stThemeName).map(esc).join(" · ")}</small></span><span class="an" lang="ar">${m[0]}</span></button>${rdBtn("q", x.n, done)}</li>`; };
  // 18 Nov 2026: a new order at each opening (not while searching); the surahs marked as read in a section under the list
  return l.length ? rdOrder(stQuery.trim() ? l : shuffled(l, "study"), "q", x => x.n, x => st.read.includes(x.n)).map(row).join("")
    : `<li class="note" style="padding:16px 0">${t("none")}</li>`;
}
function studyList(sel) {
  const last = st.last && st.last.s ? st.last : null, bms = st.bm.slice(-6).reverse();
  const g = [["all", t("all") + " (" + num(SD.SURAHS.length) + ")"]].concat(SD.GROUPS.map(x => [x[0], (bn() ? x[2] : x[1]) + " (" + num(SD.SURAHS.filter(s => s.group === x[0]).length) + ")"]));
  return `<div class="page-head"><h2>${t("study_nav")}</h2></div>
  ${quranSwitch("study")}
  ${quranHero()}
  <section class="card pad st-intro"><p><b>${t("st_title")}</b></p><p class="note">${t("st_intro")}</p><p class="note st-draft" role="note">${t("st_draft")}</p></section>
  <div class="st-actions">
    ${last ? `<button type="button" class="card pad row st-cont" data-act="surah" data-s="${last.s}" data-a="${last.a}"><span class="grow"><span class="eyebrow">${t("cont")}</span><br><b>${esc(sname(last.s))}</b> <span class="note">${num(last.s)}:${num(last.a)}</span></span>${ic("chev", "chev")}</button>` : ""}
    <button type="button" class="btn ghost st-all" data-act="go" data-tab="quran" data-sub="all">${ic("quran")} ${t("st_all")}</button>
  </div>
  ${bms.length ? `<section><p class="eyebrow" style="margin-bottom:8px">${t("bookmarks")}</p><div class="chips">${bms.map(b => { const [s1, a1] = b.split(":"); return `<button type="button" class="chip" data-act="surah" data-s="${s1}" data-a="${a1}">${esc(sname(+s1))} ${num(s1)}:${num(a1)}</button>`; }).join("")}</div></section>` : ""}
  <div class="search">${ic("search")}<input id="st-search" class="field" type="search" inputmode="search" autocomplete="off" placeholder="${esc(t("st_search"))}" aria-label="${esc(t("st_search"))}" aria-controls="study-list" value="${esc(stQuery)}"></div>
  <div class="chips" role="group" aria-label="${esc(t("st_coll"))}">${g.map(([k, l]) => `<button type="button" class="chip" data-act="stg" data-k="${k}" aria-pressed="${stGroup === k}">${esc(l)}</button>`).join("")}</div>
  <div class="chips st-themes" role="group" aria-label="${esc(t("st_themes"))}">${[["all", t("st_anytheme")]].concat(SD.THEMES.map(x => [x[0], bn() ? x[2] : x[1]])).map(([k, l]) => `<button type="button" class="chip" data-act="stt" data-k="${k}" aria-pressed="${stTheme === k}">${esc(l)}</button>`).join("")}</div>
  <p class="note" id="study-count" aria-live="polite">${t("st_count").replace("{n}", num(stList().length))}</p>
  <ul id="study-list">${studyRows(sel)}</ul>`;
}
function refreshStudy() {
  document.querySelectorAll('[data-act="stg"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.k === stGroup));
  document.querySelectorAll('[data-act="stt"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.k === stTheme));
  const l = $("study-list"); if (l) l.innerHTML = studyRows(R.study || (desk() ? stDeskSel() : 0));
  const c = $("study-count"); if (c) c.textContent = t("st_count").replace("{n}", num(stList().length));
}
/* ---------------- Qur'an Stories (Face 7.1) ----------------
   A separate section next to Qur'an study (assets/stories.js). Every part of a story is labelled by source type, Qur'an
   references open the reader, hadith references link to sunnah.com with their grading, and each story says what the
   sources do not tell us. All of it is a draft awaiting qualified review, and says so. */
let sgGroup = "all", sgQuery = "";
const quranSwitch = cur => `<div class="seg q-switch" role="group" aria-label="${esc(t("q_switch"))}">${[["study", t("study_nav"), "quran", ""], ["stories", t("stories_nav"), "quran", "stories"], ["words", t("words_nav"), "quran", "words"]].map(([k, l, tab, sub]) => `<button type="button" data-act="go" data-tab="${tab}"${sub ? ` data-sub="${sub}"` : ""} aria-pressed="${cur === k}">${l}</button>`).join("")}</div>`;
/* Words of the Qur'an (24 Dec 2026): the page is assets/qwords.js; this is what it may use. R.story holds the open word. */
const goR = (r, push) => { go(r, push); if (push === false) try { history.replaceState(R, ""); } catch (e) {} };
const qwCtx = () => ({ $, t, esc, num, ic, st, save, go: goR, render, back, sname, lang: st.lang, item: R.story, tabs: quranSwitch, home: () => { if (depth > 0) try { history.back(); return; } catch (e) {} goR({ tab: "quran", sub: "words" }, false); } });
const srcLabel = k => `<span class="sk sk-${k}">${t("sk_" + k)}</span>`;
function storyList() {
  if (!ST) return "";
  const L2 = o => o[st.lang] || o.en, q = sgQuery.trim().toLowerCase();
  const l = ST.STORIES.filter(x => (sgGroup === "all" || x.group === sgGroup) && (!q || (x.title.en + " " + x.title.bn + " " + x.short.en + " " + x.short.bn).toLowerCase().includes(q)));
  return l.length ? l.map(x => `<li><button type="button" class="card sg-card" data-act="story" data-k="${x.id}"><span class="sg-kinds">${[...new Set(x.parts.map(p => p.kind))].map(srcLabel).join("")}</span><b class="sg-t">${escS(L2(x.title))}</b><span class="sg-s">${escS(L2(x.short))}</span><span class="sg-go">${t("sg_read")} ${ic("chev", "chev")}</span></button></li>`).join("")
    : `<li class="note" style="padding:16px 0">${t("none")}</li>`;
}
function refreshStories() { const el = $("sg-list"); if (el) el.innerHTML = storyList(); document.querySelectorAll('[data-act="sgrp"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.k === sgGroup)); const c = $("sg-count"); if (c) c.textContent = t("sg_count").replace("{n}", num(document.querySelectorAll("#sg-list .sg-card").length)); }
function vStories() {
  if (!ST) return `<p class="note">${t("none")}</p>`;
  const g = [["all", t("all") + " (" + num(ST.STORIES.length) + ")"]].concat(ST.GROUPS.map(x => [x[0], (bn() ? x[2] : x[1]) + " (" + num(ST.STORIES.filter(s => s.group === x[0]).length) + ")"]));
  post.push(() => refreshStories());
  return `<div class="page-head"><h2>${t("stories_nav")}</h2></div>
  ${quranSwitch("stories")}
  <section class="card pad st-intro"><p><b>${t("sg_title")}</b></p><p class="note">${sawS(t("sg_intro"))}</p>
    <ul class="sg-legend">${[["quran", "sg_lq"], ["hadith", "sg_lh"], ["tafsir", "sg_lt"]].map(([k, l]) => `<li>${srcLabel(k)} <span>${t(l)}</span></li>`).join("")}</ul>
    <p class="note st-draft" role="note">${t("sg_draft")}</p></section>
  <div class="sg-tools"><div class="search">${ic("search")}<input id="sg-search" class="field" type="search" inputmode="search" autocomplete="off" placeholder="${esc(t("sg_search"))}" aria-label="${esc(t("sg_search"))}" aria-controls="sg-list" value="${esc(sgQuery)}"></div>
  <div class="chips sg-chips" role="group" aria-label="${esc(t("st_coll"))}">${g.map(([k, l]) => `<button type="button" class="chip" data-act="sgrp" data-k="${k}" aria-pressed="${sgGroup === k}">${escS(l)}</button>`).join("")}</div>
  <p class="note" id="sg-count" aria-live="polite"></p></div>
  <ul class="sg-list" id="sg-list">${storyList()}</ul>`;
}
function vStory() {
  const x = ST && ST.get(R.story); if (!x) return vStories();
  const L2 = o => o[st.lang] || o.en;
  const qref = r => { const m = String(r).match(/^(\d+):(\d+)/); return m ? `<button type="button" class="st-ref" data-act="surah" data-s="${m[1]}" data-a="${m[2]}" aria-label="${esc(t("st_open").replace("{r}", r))}">${esc(num(r))}</button>` : esc(r); };
  const hl = x.hadith || [];
  const href = r => { const h = hl.find(z => z.label === r); return h ? `<a class="st-ref" href="${h.url}" target="_blank" rel="noopener noreferrer">${esc(h.label)}</a> <span class="note sg-grade">${t("sg_grade")}: ${esc(h.grade)}</span>` : esc(r); };
  return `<div class="page-head">${back()}<h2>${escS(L2(x.title))}</h2></div>
  <article class="card pad sg-detail" aria-labelledby="sg-h">
    <h3 class="sr" id="sg-h">${escS(L2(x.title))}</h3>
    <p class="sg-lead">${escS(L2(x.short))}</p>
    ${shActs("story", x.id, L2(x.title))}
    <p class="st-draft" role="note">${t("sg_draftnote")}</p>
    ${x.story && x.story.en && x.story.en[0] ? `<section class="sg-story" aria-labelledby="sg-st-h"><h3 class="sg-sec" id="sg-st-h">${t("sg_story")}</h3><p class="note">${t("sg_story_n")} <button type="button" class="linkish" data-act="sgjump">${t("sg_jump")}</button></p>
      <div class="sg-prose">${(x.story[st.lang] && x.story[st.lang][0] ? x.story[st.lang] : x.story.en).map(p => `<p>${escS(p)}</p>`).join("")}</div></section>` : ""}
    <section class="sg-refsec" aria-labelledby="sg-ref-h"><h3 class="sg-sec" id="sg-ref-h" tabindex="-1">${t("sg_refs")}</h3><p class="note">${t("sg_refs_n")}</p>
    ${x.parts.map(p => `<section class="sg-part sg-${p.kind}"><p class="sg-ph">${srcLabel(p.kind)} <span class="sg-refs">${p.refs.map(p.kind === "hadith" ? href : qref).join(" ")}</span></p><p>${escS(L2(p.text))}</p></section>`).join("")}
    <section class="sg-unknown"><h4 class="st-sub">${t("sg_unknown")}</h4><p>${escS(L2(x.unknown))}</p></section></section>
    <section><h4 class="st-sub">${t("sg_why")}</h4><p>${escS(L2(x.why))}</p><p class="note">${t("sg_why_n")}</p></section>
    <section class="st-example"><h4 class="st-sub">${t("sg_ex")}</h4><p class="st-exlab">${t("sg_ex_n")}</p><p>${escS(L2(x.example))}</p></section>
    <details class="fn st-src"><summary>${t("st_src")}</summary><div><p>${t("sg_src1")}</p><p>${t("st_src3")}</p><p>${t("st_src4")}</p></div></details>
  </article>`;
}

function studyDetail(n) {
  const x = SD.SURAHS.find(z => z.n === n); if (!x) return `<p class="note">${t("none")}</p>`;
  const m = QM.meta[n - 1], L2 = o => o[st.lang] || o.en, isRead = st.read.includes(n), bmc = st.bm.filter(b => +b.split(":")[0] === n).length;
  const N = window.IE_STUDY_NOTES ? window.IE_STUDY_NOTES.get(n) : null;
  // Verse references open the full reader at that verse; they are links to the text, never the text itself.
  const refBtn = r => { const mm = String(r).match(/^(\d+):(\d+)/); return mm ? `<button type="button" class="st-ref" data-act="surah" data-s="${mm[1]}" data-a="${mm[2]}" aria-label="${esc(t("st_open").replace("{r}", r))}">${esc(num(r))}</button>` : esc(r); };
  const srcTag = k => `<span class="st-srctag st-src-${k}">${t(k === "t" ? "st_src_t" : "st_src_q")}</span>`;
  return `<article class="card pad st-detail" aria-labelledby="st-h-${n}">
    <header class="st-head"><span class="st-no" aria-hidden="true">${num(n)}</span><div class="grow"><h3 id="st-h-${n}" class="st-name" tabindex="-1">${esc(stName(n))} <span class="an" lang="ar">${m[0]}</span></h3>
      <p class="note">${st.lang === "en" ? `“${esc(x.meaning)}” · ` : ""}${t("surah")} ${num(n)} · ${num(m[3])} ${t("verses")} · <span class="badge st-type">${t(x.type)}</span>${isRead ? ` · <span class="done">✓ ${t("readmark")}</span>` : ""}</p></div></header>
    <p class="st-draft" role="note">${t("st_draftnote")}</p>
    <section><h4 class="st-sub">${t("st_ov")}</h4><p>${escS(L2(N ? N.ov : x.ov))}</p>
      <ul class="st-chips" aria-label="${esc(t("st_learn"))}">${x.themes.map(k => `<li>${esc(stThemeName(k))}</li>`).join("")}</ul></section>
    ${N ? `<section><h4 class="st-sub">${t("st_flow")}</h4><p class="note">${t("st_flow_n")}</p>
      <ol class="st-flow">${N.flow.map(([a, b2, d]) => `<li>${refBtn(a === b2 ? `${n}:${a}` : `${n}:${a}–${b2}`)}<span>${escS(L2(d))}</span></li>`).join("")}</ol></section>
    <section><h4 class="st-sub">${t("st_concepts")}</h4><dl class="st-concepts">${N.concepts.map(c => `<div><dt>${escS(L2(c.term))}</dt><dd>${escS(L2(c.text))}<span class="st-cmeta">${srcTag(c.src)} ${String(c.ref).split(/[;,]\s*/).map(refBtn).join(" ")}</span></dd></div>`).join("")}</dl></section>
    <section><h4 class="st-sub">${t("st_take")}</h4><ul class="st-learn">${L2(N.take).map(z => `<li>${esc(z)}</li>`).join("")}</ul></section>
    <section class="st-example" aria-labelledby="st-ex-${n}"><h4 class="st-sub" id="st-ex-${n}">${t("st_ex")}</h4><p class="st-exlab">${t("st_ex_n")}</p><p>${escS(L2(N.example))}</p></section>` : ""}
    <section class="st-reflect"><h4 class="st-sub">${t("st_reflect")}</h4><p>${escS(L2(x.reflect))}</p><p class="note">${t("st_reflect_n")}</p></section>
    <section><h4 class="st-sub">${t("st_ctx")}</h4><p class="note">${esc(SD.context(x, st.lang))}</p></section>
    <div class="st-go"><button type="button" class="btn" data-act="surah" data-s="${n}" data-a="0">${t("st_read")}</button>${bmc ? `<span class="note">${t("st_bms").replace("{n}", num(bmc))}</span>` : ""}</div>
    <details class="fn st-src"><summary>${t("st_src")}</summary><div>
      <p>${t("st_src1")} <a href="${SD.SOURCE.classification.url}" target="_blank" rel="noopener noreferrer">Tanzil Quran Metadata 1.0</a> (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>).</p>
      <p>${t("st_src2")}</p>
      <p>${t("st_src3")}</p>
      <p>${t("st_src4")}</p>
    </div></details>
  </article>`;
}
function vStudy() { return studyList(0); }
function vStudyDetail() {
  return `<div class="page-head">${back(t("st_lib"))}<h2>${esc(stName(R.study))}</h2></div>${studyDetail(R.study)}`;
}
const stDeskSel = () => R.study || (st.last && SD.SURAHS.some(z => z.n === st.last.s) ? st.last.s : 1);
function vStudyDesk() {
  const n = stDeskSel();
  return `<div class="split"><aside class="pane-list" id="pane-list" aria-label="${esc(t("study_nav"))}">${studyList(n)}</aside><section class="pane-read" id="read-pane">${studyDetail(n)}</section></div>`;
}
function openStudyDesk(n) {
  R = Object.assign({}, R, { study: n });
  try { history.pushState(R, ""); depth++; } catch (e) {}
  const p = $("read-pane"); if (!p) { render(false); return; }
  p.innerHTML = studyDetail(n);
  if (!reduce) { p.classList.remove("enter-pane"); void p.offsetWidth; p.classList.add("enter-pane"); }
  document.querySelectorAll("#study-list .rowlink").forEach(b => { if (+b.dataset.s === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  const h = $("st-h-" + n); if (h) h.focus({ preventScroll: true });
  const top = p.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
}

/* ---------------- A new order at each opening, and "Mark as read" (18 Nov 2026) ----------------
   Qur'an study, Hadith and Duas: a new order per opening (steady while open); a read item moves to a "Read" section.
   State: st.read (surahs, shared with the reader), st.hread (hadith ids), st.dread (dua indexes). */
const OPEN_SEED = (Math.random() * 4294967296) >>> 0;
function shuffled(arr, salt) {
  let a = (OPEN_SEED ^ [...salt].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)) >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t2 = Math.imul(a ^ (a >>> 15), 1 | a); t2 = (t2 + Math.imul(t2 ^ (t2 >>> 7), 61 | t2)) ^ t2; return ((t2 ^ (t2 >>> 14)) >>> 0) / 4294967296; };
  const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o;
}
const rdBtn = (k, id, done) => k === "q"
  // a surah row is narrow: a round check button, its words for screen readers and as a tooltip
  ? `<button type="button" class="rd-btn rd-ic${done ? " soft" : ""}" data-act="rdmark" data-k="q" data-id="${id}" aria-pressed="${done}" aria-label="${esc(t(done ? "rd_undo" : "rd_mark") + ": " + stName(id))}" title="${esc(t(done ? "rd_undo" : "rd_mark"))}"><svg viewBox="0 0 24 24" aria-hidden="true">${done ? '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 0 1 0 10h-2"/>' : '<path d="M5 12.5l4.5 4.5L19 7.5"/>'}</svg></button>`
  : `<button type="button" class="btn ghost sm rd-btn${done ? " soft" : ""}" data-act="rdmark" data-k="${k}" data-id="${id}" aria-pressed="${done}">${done ? t("rd_undo") : t("rd_mark")}</button>`;
/* 29 Nov 2026 (owner): "read" only guides the order. Nothing moves when it is tapped; at the next opening the items
   marked in the last three days come last (so never in the top three while others are left), and after three days
   they are shuffled in with the rest again. */
const RD_MS = 3 * 864e5;
const rdFresh = (k, id) => { const at = st.rdAt[k + ":" + id]; return !!at && Date.now() - at < RD_MS; };
const rdOrder = (list, k, idOf, isRead) => list.filter(x => !(isRead(x) && rdFresh(k, idOf(x)))).concat(list.filter(x => isRead(x) && rdFresh(k, idOf(x))));

/* ---------------- DUAS ---------------- */
let dQuery = "", dCat = "all";
/* Dua cards show an equal-height preview. A dua that does not fit gets a "Read more" button that opens the
   whole card in place (no inner scrolling). Which duas are open is kept while the list is filtered. */
const dOpen = new Set();
function duaList() {
  const q = dQuery.trim().toLowerCase();
  // Core remembrance (Face 7) is listed first; each dua keeps its position in DUAS, which is what favourites store.
  const list = DUAS.map((d, i) => [d, i]).filter(([d, i]) => (dCat === "all" || (dCat === "fav" ? st.fav.includes(i) : d.c === dCat)) &&
    (!q || [d.te, d.tb, d.en, d.bn, d.tl, d.bt].join(" ").toLowerCase().includes(q))).sort((x, y) => (y[0].c === "core") - (x[0].c === "core"));
  if (!list.length) return `<p class="note">${dCat === "fav" ? t("nofav") : t("none")}</p>`;
  const card = ([d, i]) => { const fav = st.fav.includes(i), open = dOpen.has(i), done = st.dread.includes(i); return `<article class="card dua${open ? " open" : ""}${done ? " is-read" : ""}" data-i="${i}"><div class="dua-head"><h3>${esc(bn() ? d.tb : d.te)}${d.k ? `<span class="badge dk dk-${d.k}">${t(d.k === "quran" ? "dk_quran" : "dk_decl")}</span>` : ""}</h3><button type="button" class="mini" data-act="fav" data-i="${i}" aria-pressed="${fav}" aria-label="${esc(t("save"))}">${ic("heart")}</button><button type="button" class="mini" data-act="copydua" data-i="${i}" aria-label="${esc(t("sh_copyof").replace("{t}", bn() ? d.tb : d.te))}">${ic("copy")}</button><button type="button" class="mini" data-act="share" data-k="dua" data-key="${i}" aria-haspopup="dialog" aria-label="${esc(t("sh_shareof").replace("{t}", bn() ? d.tb : d.te))}">${ic("share")}</button></div><div class="dua-body" id="dua-b-${i}"><p class="ar pv" lang="ar">${d.ar}</p>${st.tl ? `<p class="tl">${esc(bn() ? d.bt : d.tl)}</p>` : ""}<p class="pv">${esc(bn() ? d.bn : d.en)}</p></div><button type="button" class="linkish dua-more" data-act="duamore" data-i="${i}" aria-expanded="${open}" aria-controls="dua-b-${i}">${t(open ? "readless" : "readmore")}</button><p class="ref">${esc(bn() ? d.rb : d.re)}</p>${duaExtra(d)}<div class="rd-foot">${rdBtn("d", i, done)}</div></article>`; };
  // core remembrance first, then the rest in this opening's order; the read ones under them
  const order = q ? list : list.filter(([d]) => d.c === "core").concat(shuffled(list.filter(([d]) => d.c !== "core"), "dua"));
  return rdOrder(order, "d", ([, i]) => i, ([, i]) => st.dread.includes(i)).map(card).join("");
}
/* Face 7 core remembrance: a short sourced note, links to the sources, and (for a Qur'an verse) the way to read it in
   the reader with the translator's notes; marked as not yet reviewed by a qualified scholar. */
const duaExtra = d => !d.k ? "" : `<div class="dua-x">${d.fe && !bn() ? `<details class="fn rw-notes"><summary>${t("rw_notes")}</summary><div lang="en">${esc(d.fe).replace(/\n\s*/g, "<br>")}</div></details>` : ""}${d.ne ? `<p class="note">${esc(bn() ? d.nb : d.ne)}</p>` : ""}<p class="note">${(d.links || []).map(([e, b2, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(bn() ? b2 : e)}</a>`).join(" · ")}${d.read ? ` · <button type="button" class="linkish" data-act="surah" data-s="${d.read[0]}" data-a="${d.read[1]}">${t("dk_read")}</button>` : ""}</p><p class="note dua-rev">${t("dk_review")}</p></div>`;
/* Marks cards whose content (nearly) fits the preview, so they show in full with no "Read more" button. Re-run after any change. */
const fitDua = c => {
  if (c.classList.contains("open")) return;
  c.classList.remove("fits");
  if (c.querySelector(".pv")) { if (!cutOff(c)) c.classList.add("fits"); return; }
  const b = c.querySelector(".dua-body");
  // A dua that is only a couple of lines longer than the preview is shown whole rather than hidden behind a button.
  if (b && b.scrollHeight <= b.clientHeight + 64) c.classList.add("fits");
};
function fitDuas() { fitCards(document.querySelectorAll("#dua-list .dua"), fitDua); }
function vDuas() {
  post.push(fitDuas);
  return `
  <div class="page-head">${back()}<h2>${t("duas")}</h2></div>
  <div class="search">${ic("search")}<input id="d-search" class="field" type="search" autocomplete="off" placeholder="${esc(t("dsearch"))}" aria-label="${esc(t("dsearch"))}" value="${esc(dQuery)}"></div>
  <div class="chips">${[["all", t("all")], ["fav", "♥ " + t("saved")]].concat(DUA_CATS.map(c => [c[0], bn() ? c[2] : c[1]])).map(([k, l]) => `<button type="button" class="chip" data-act="dcat" data-k="${k}" aria-pressed="${dCat === k}">${esc(l)}</button>`).join("")}</div>
  <div id="dua-list" style="display:grid;gap:12px">${duaList()}</div>`;
}

/* ---------------- HADITH (Phase 5) ----------------
   Each narration is one record in assets/hadith.js with the categories it belongs to; filtering never copies it.
   The Arabic, translation, attribution and grade are shown exactly as HadeethEnc.com publishes them. */
let hCat = "all";
/* Hadith cards share one shell with the Dua cards: a preview of the Arabic and translation, opened in place with
   "Read more" (the whole text is always in the page; nothing is cut). Which cards are open survives filtering
   and language switching. */
const hOpen = new Set();
const hRef = x => `${HCOLL[x.c][st.lang]} ${num(x.label || x.n)}`;
/* Bangla translations quote some Arabic phrases inline; mark those runs as Arabic so they render right to left. */
const arRuns = s => esc(s).replace(/([؀-ۿ][؀-ۿً-ٰٟ\s،؛:\-]*[؀-ۿً-ٰٟ])/g, '<span class="ar-in" lang="ar" dir="rtl">$1</span>');
function hadithList() {
  const list = HD.HADITH.filter(h => hCat === "all" || (hCat === "fav" ? st.hfav.includes(h.id) : h.cats.includes(hCat)));
  if (!list.length && hCat === "fav") return `<p class="note hd-none">${t("hfav_none")}</p>`;
  const card = h => {
    const done = st.hread.includes(h.id);
    const tr = h[st.lang], refs = h.refs.filter(x => x.wording !== "similar"), sim = h.refs.filter(x => x.wording === "similar");
    const open = hOpen.has(h.id), cats = h.cats.map(c => HD.CATEGORIES.find(x => x[0] === c)).filter(Boolean);
    return `<article class="card hadith${done ? " is-read" : ""}" id="hd-${h.id}" aria-labelledby="hd-h-${h.id}">
      <div class="hd-head"><h3 id="hd-h-${h.id}" class="hd-title">${esc(hRef(refs[0] || h.refs[0]))}</h3><span class="hd-cat">${cats.map(c => esc(bn() ? c[2] : c[1])).join(" · ")}</span></div>
      <div class="hd-main clamp${open ? " open" : ""}">
        <div class="clamp-body" id="hd-b-${h.id}">
          <p class="ar hd-ar pv" lang="ar" dir="rtl">${esc(h.ar).replace(/\n/g, "<br>")}</p>
          <p class="hd-tr pv" lang="${st.lang}">${(bn() ? arRuns(tr) : esc(tr)).replace(/\n/g, "<br>")}</p>
        </div>
        <button type="button" class="linkish clamp-more" data-act="hdmore" data-id="${h.id}" aria-expanded="${open}" aria-controls="hd-b-${h.id}">${t(open ? "readless" : "readmore")}</button>
      </div>
      <p class="hd-ref">${refs.map(x => `<a href="${x.url}" target="_blank" rel="noopener noreferrer">${esc(hRef(x))}</a>`).join(" · ")} <span class="badge cur">${esc(h.grade.he[st.lang])}</span></p>
      <div class="act-row">${shActs("hadith", h.id, hRef(refs[0] || h.refs[0]))}<span class="act-end">${favBtn("hfav", h.id, st.hfav.includes(h.id), hRef(refs[0] || h.refs[0]))}${rdBtn("h", h.id, done)}</span></div>
      <details class="fn"><summary>${t("hd_src")}</summary><div>
        <p><b>${t("hd_narr")}:</b> ${esc(h.narrator[st.lang])}</p>
        <p><b>${t("hd_grade")}:</b> ${esc(h.grade.collection[st.lang])}. HadeethEnc: ${esc(h.attribution[st.lang])}, ${esc(h.grade.he[st.lang])}</p>
        ${sim.length ? `<p><b>${t("hd_similar")}:</b> ${sim.map(x => `<a href="${x.url}" target="_blank" rel="noopener noreferrer">${esc(hRef(x))}</a>`).join(", ")}</p>` : ""}
        ${h.note ? `<p class="hd-note"><b>${t("hd_note")}:</b> ${esc(h.note[st.lang])}</p>` : ""}
        <p><b>${t("hd_trans")}:</b> <a href="${h.source[st.lang]}" target="_blank" rel="noopener noreferrer">HadeethEnc.com</a> (${t("hd_expl")})</p>
      </div></details>
    </article>`;
  };
  if (!list.length) return `<p class="note">${t("none")}</p>`;
  return rdOrder(shuffled(list, "hadith"), "h", h => h.id, h => st.hread.includes(h.id)).map(card).join("");
}
/* An-Nawawi's Forty (Phase 5.3): a separate collection in assets/nawawi.js, numbered 1–42 as an-Nawawi numbered it.
   Numbers 15 and 36 are the same HadeethEnc entries as two general records, so their text is read from there. */
const unPUA = s => String(s).replace(/[\uE000-\uF8FF]/g, ""); // a private-use glyph in one HadeethEnc text; removed on display only
function nwRec(r) {
  if (!r.shared) return r;
  const g = HD.HADITH.find(h => h.id === r.shared);
  return Object.assign({}, r, { ar: g.ar, en: g.en, bn: g.bn, attribution: g.attribution, grade: g.grade.he, source: g.source });
}
const nwProg = () => t("nw_prog").replace("{k}", num(st.nwread.length)).replace("{n}", num(NW_N));
function nawawiList() {
  return NW.HADITH.map(r0 => {
    const r = nwRec(r0), n = r.n, id = "nw" + n, tr = r[st.lang], open = hOpen.has(id), done = st.nwread.includes(n);
    return `<article class="card hadith nw" id="nw-${n}" aria-labelledby="nw-h-${n}">
      <div class="hd-head"><span class="nw-no" aria-hidden="true">${num(n)}</span><h3 id="nw-h-${n}" class="hd-title" tabindex="-1">${esc(t("nw_no").replace("{n}", num(n)).replace("{t}", num(NW_N)))}</h3>
        <span class="nw-gr ${r.cls}">${t(r.cls === "hasan" ? "nw_hasan" : "nw_sahih")}</span>${r.flag ? `<span class="nw-flag">${t("nw_flag")}</span>` : ""}</div>
      <div class="hd-main clamp${open ? " open" : ""}">
        <div class="clamp-body" id="hd-b-${id}">
          <p class="ar hd-ar pv" lang="ar" dir="rtl">${esc(unPUA(r.ar)).replace(/\n/g, "<br>")}</p>
          <p class="hd-tr pv" lang="${st.lang}">${(bn() ? arRuns(tr) : esc(tr)).replace(/\n/g, "<br>")}</p>
        </div>
        <button type="button" class="linkish clamp-more" data-act="hdmore" data-id="${id}" aria-expanded="${open}" aria-controls="hd-b-${id}">${t(open ? "readless" : "readmore")}</button>
      </div>
      <p class="hd-ref"><a href="${r.link}" target="_blank" rel="noopener noreferrer">${esc(hRef({ c: "nawawi40", n: String(n) }))}</a>${r.refs.length ? " · " + r.refs.map(x => `<a href="${x.url}" target="_blank" rel="noopener noreferrer">${esc(hRef(x))}</a>`).join(" · ") : ""} <span class="badge cur">${esc(r.grade[st.lang])}</span></p>
      ${r.note ? `<p class="hd-note nw-note">${esc(r.note[st.lang])}</p>` : ""}
      ${shActs("nawawi", n, t("nw_no").replace("{n}", num(n)).replace("{t}", num(NW_N)))}
      <details class="fn"><summary>${t("hd_src")}</summary><div>
        <p><b>${t("nw_takhrij")}:</b> ${esc(r.attribution[st.lang])}</p>
        <p><b>${t("hd_grade")}:</b> HadeethEnc: ${esc(r.grade[st.lang])}${r.refs.filter(x => x.grade).map(x => ` · ${esc(hRef(x))}: ${esc(x.grade)} (sunnah.com)`).join("")}</p>
        ${r.flag ? `<p class="nw-flagtext">${esc(NW.FLAGS[r.flag][st.lang])}</p>` : ""}
        <p><b>${t("nw_refs")}:</b> ${r.refs.length ? r.refs.map(x => `<a href="${x.url}" target="_blank" rel="noopener noreferrer">${esc(hRef(x))}</a>`).join(", ") : t("nw_refs_none")}</p>
        ${r.also.length || r.shared ? `<p><b>${t("nw_also")}:</b> ${[r.shared].concat(r.also).filter(Boolean).map(x => `<button type="button" class="linkish" data-act="hgo" data-id="${x}">${esc(hRef(HD.HADITH.find(h => h.id === x).refs[0]))}</button>`).join(", ")}</p>` : ""}
        <p><b>${t("hd_trans")}:</b> <a href="${r.source[st.lang]}" target="_blank" rel="noopener noreferrer">HadeethEnc.com</a> (${t("hd_expl")})</p>
      </div></details>
      <div class="nw-foot">${favBtn("hfav", "nw" + n, st.hfav.includes("nw" + n), t("nw_no").replace("{n}", num(n)).replace("{t}", num(NW_N)))}<button type="button" class="btn ghost sm nw-mark${done ? " soft" : ""}" data-act="nwread" data-n="${n}" aria-pressed="${done}">${done ? "✓ " + t("nw_done") : t("nw_mark")}</button>
        <span class="nw-nav">${n > 1 ? `<button type="button" class="linkish" data-act="nwgo" data-n="${n - 1}" aria-label="${esc(t("nw_no").replace("{n}", num(n - 1)).replace("{t}", num(NW_N)))}">← ${num(n - 1)}</button>` : ""}${n < NW_N ? `<button type="button" class="linkish" data-act="nwgo" data-n="${n + 1}" aria-label="${esc(t("nw_no").replace("{n}", num(n + 1)).replace("{t}", num(NW_N)))}">${num(n + 1)} →</button>` : ""}</span></div>
    </article>`;
  }).join("");
}
function vHadith() {
  const nw = NW && st.hcol === "nawawi";
  const sel = `<div class="seg hd-col" role="group" aria-label="${esc(t("hc_label"))}">${[["general", t("hc_gen").replace("{n}", num(HD.HADITH.length))], ["nawawi", t("hc_nw").replace("{n}", num(NW_N))]].filter(([k]) => k === "general" || NW).map(([k, l]) => `<button type="button" data-act="hcol" data-k="${k}" aria-pressed="${st.hcol === k}">${esc(l)}</button>`).join("")}</div>`;
  if (nw) return `<div class="page-head"><h2>${t("hadith")}</h2></div>
  ${hadithHero()}
  ${sel}
  <section class="card pad hd-intro nw-intro"><h3 class="sec-title">${t("nw_title")}</h3><p>${t("nw_intro")}</p>
    <div class="nw-prog"><span id="nw-prog" aria-live="polite">${nwProg()}</span><span class="bar" aria-hidden="true"><i id="nw-bar" style="width:${(st.nwread.length / NW_N * 100).toFixed(1)}%"></i></span></div>
    <nav class="nw-jump" aria-label="${esc(t("nw_jump"))}">${NW.HADITH.map(r => `<button type="button" data-act="nwgo" data-n="${r.n}" class="${st.nwread.includes(r.n) ? "done" : ""}${r.flag ? " fl" : ""}" aria-label="${esc(t("nw_no").replace("{n}", num(r.n)).replace("{t}", num(NW_N)))}${st.nwread.includes(r.n) ? ", " + esc(t("nw_done")) : ""}">${num(r.n)}</button>`).join("")}</nav>
    <p class="note">${t("nw_review")}</p></section>
  <div id="hadith-list" class="hd-list">${nawawiList()}</div>`;
  const counts = Object.fromEntries(HD.CATEGORIES.map(c => [c[0], HD.HADITH.filter(h => h.cats.includes(c[0])).length]));
  return `<div class="page-head"><h2>${t("hadith")}</h2></div>
  ${hadithHero()}
  ${NW ? sel : ""}
  <section class="card pad hd-intro"><p>${t("hd_intro")}</p><p class="note">${t("hd_review")}</p></section>
  <div class="chips hd-cats" role="group" aria-label="${esc(t("hd_cats"))}">${[["all", t("all") + " (" + num(HD.HADITH.length) + ")"], ["fav", "♥ " + t("saved") + " (" + num(st.hfav.filter(x => !/^nw/.test(x)).length) + ")"]].concat(HD.CATEGORIES.map(c => [c[0], (bn() ? c[2] : c[1]) + " (" + num(counts[c[0]]) + ")"])).map(([k, l]) => `<button type="button" class="chip" data-act="hcat" data-k="${k}" aria-pressed="${hCat === k}">${esc(l)}</button>`).join("")}</div>
  <div id="hadith-list" class="hd-list">${hadithList()}</div>`;
}
function nwGo(n) {
  const el = $("nw-" + n); if (!el) return;
  scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 84), behavior: reduce ? "auto" : "smooth" });
  const h = $("nw-h-" + n); if (h) h.focus({ preventScroll: true });
}

/* ---------------- MORE + sub pages ---------------- */
function vMore() {
  const s = snap || snapshot(), hj = hijriNow(s);
  // Nov 2026 order: Duas, 99 Names, Prayer guide, Calendar, Developer message, then the rest as before.
  const items = [["duas", "duas", t("duas_s")], ["names", "names", t("names_s")], ["guide", "guide", t("guide_s")], ["women", "women", t("women_s")], ...(NATIVE ? [["qibla", "qibla", t("qb_s")]] : []), ["farewell", "farewell", t("fsm_s")], ["calendar", "hcal", hText(hj)], ["dev", "msg", t("dev_s")], ["settings", "gear", t("settings_s")], ["about", "about", t("about_s")], ["feedback", "feedback", t("feedback_s")], ["privacy", "lock", t("privacy_s")], ["terms", "doc", t("terms_s")]];
  return `<div class="page-head"><h2>${t("more")}</h2></div>${installCard()}
  <ul class="card menu">${items.map(([k, icn, sub]) => `<li><button type="button" data-act="go" data-tab="more" data-sub="${k}"><span class="ic ic-${k}">${ic(icn)}</span><span class="grow"><b>${t(k === "names" ? "names99" : k === "qibla" ? "qb_title" : k === "farewell" ? "fsm_title" : k)}</b><small>${esc(sub)}</small></span>${ic("chev", "chev")}</button></li>`).join("")}</ul>`;
}
/* For women (16 Nov 2026, Notion). Shown only here in More (not in Settings). Confirming turns on the period-day option
   in the prayer tracker and the gentle reminders on those days; it then shows a verse on the worth of women (3:195),
   which is not one of the reminder verses. Texts: assets/women.js (published sources, unchanged). */
const wTr = x => (x[st.lang] || x.en).map(v => String(v).replace(/\s*\[[\d০-৯]+\]/g, "")).join(" ");
const wRef = x => x.k === "q" ? `${sname(x.s)} · ${num(x.s)}:${x.b > x.a ? num(x.a) + "–" + num(x.b) : num(x.a)}`
  : `${(x.att && (x.att[st.lang] || x.att.en)) || ""} · ${(x.grade && (x.grade[st.lang] || x.grade.en)) || ""}`;
const wNote = x => x.k === "q" ? `“${wTr(x)}” — ${wRef(x)}` : `${x[st.lang] || x.en} — ${wRef(x)}`;
function vWomen() {
  const on = womenOn(), w = WM && WM.WELCOME, many = w && w.b > w.a;
  const arN = k => String(k).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
  const verse = w ? `<section class="card verse w-verse" aria-labelledby="w-vh"><h3 class="sec-title" id="w-vh">${t("w_welcome")}</h3>
    <p class="ar verse-ar" lang="ar" dir="rtl">${w.ar.map((x, j) => esc(x) + (many ? ` <span class="ayah-n">﴿${arN(w.a + j)}﴾</span>` : "")).join(" ")}</p>
    <p class="verse-tr" lang="${st.lang}">${esc(wTr(w))}</p>
    <div class="verse-foot"><span class="verse-ref">${esc(wRef(w))}</span><button type="button" class="btn soft" data-act="surah" data-s="${w.s}" data-a="${w.a}">${t("readsurah")}</button></div></section>` : "";
  return `<div class="page-head">${back()}<h2>${t("women")}</h2></div>
  <section class="card pad w-intro">
    <p>${t("w_intro")}</p>
    <ul class="w-list"><li>${t("w_l1")}</li><li>${t("w_l2")}</li><li>${t("w_l3")}</li></ul>
    <p class="note">${t("w_private")}</p>
    ${on ? "" : `<div class="row"><button type="button" class="btn" data-act="wconfirm">${ic("women")}<span>${t("w_confirm")}</span></button></div><p class="note">${t("w_confirm_n")}</p>`}
  </section>
  ${on ? `${verse}
  <ul class="card set">
    <li><span class="lb">${t("w_nf")}<small>${t(st.nf.pray ? "w_nf_h" : "w_nf_off")}</small></span><button type="button" class="switch" role="switch" data-act="wnf" aria-checked="${st.wnf !== false}" aria-label="${esc(t("w_nf"))}"></button></li>
  </ul>
  <section class="card pad">
    <p class="note">${t("w_fiqh")}</p>
    <p class="note">${t("w_src")}</p>
    <div class="row w-acts"><button type="button" class="btn ghost" data-act="wclear">${t("w_clear")}</button><button type="button" class="btn ghost" data-act="woff">${t("w_off")}</button></div>
  </section>` : ""}`;
}
/* Qibla compass (18 Nov 2026, Notion): Android app only, in More. The page, its compass and its words are in
   assets/qibla.js, loaded when the page is opened, so the first screen does not carry them. */
let QB = null;
const vQibla = () => (QB || (QB = window.IE_QIBLA({ t, num, esc, city, cname, back, buzz, reduce, post: fn => post.push(fn), route: () => R, $, native: NATIVE, nat, natQ, natOn: (p, e, f) => window.Capacitor.addListener(p, e, f) }))).page();
/* Share the prayer tracker as an image (16 Nov 2026, Notion): the last seven days, the streak, and a line at the
   bottom for Simply Made Studio (simplymadestudio.net). Period days show only as "Excused", never named. */
async function trkShare() {
  const s = snap || snapshot(); toast(t("sh_making"));
  let blob = null; try { blob = await (await shareImg()).trkImage(s); } catch (e) {}
  if (!blob) { toast(t("sh_fail")); return; }
  const name = "islam-everyday-prayers-" + s.key + ".jpg", title = t("tsh_title");
  if (NATIVE) { try { await natShareFile(blob, name, title); } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast(t("sh_fail")); } return; }
  if (canFiles()) { try { await navigator.share({ files: [new File([blob], name, { type: "image/jpeg" })], title }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000); toast(t("sh_saved"));
}
/* Developer message (19 Nov 2026): the owner's note, kept in assets/legal.js (LG.DEV) so it loads with that page. */
// 7 Dec: The Farewell Sermon, drawn by its lazy file
const vFarewell = () => window.IE_FAREWELL ? window.IE_FAREWELL.view({ t, esc, back, bn: bn(), lang: st.lang }) : vMore();
function vDev() {
  const d = LG && LG.DEV && LG.DEV[st.lang === "bn" ? "bn" : "en"];
  return `<div class="page-head">${back()}<h2>${t("dev")}</h2></div>${d ? `<section class="card pad legal dev-card"><h3 class="sec-title">${esc(d.title)}</h3>
  ${d.p.map(p => `<p>${esc(p)}</p>`).join("")}<p class="note">${esc(d.sign)}</p>
  <p><button type="button" class="btn" data-act="go" data-tab="more" data-sub="feedback">${t("feedback")}</button></p></section>` : ""}`;
}
/* Install as an app (Oct 2026). Chrome/Edge/Samsung Internet: our own button opens the browser's install dialog.
   iPhone/iPad Safari has no install API, so it gets the two-step instruction instead. Hidden once installed. */
let installEvt = null;
const standalone = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
const iosLike = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (R.tab === "more" && !R.sub) render(false); });
addEventListener("appinstalled", () => { installEvt = null; toast(t("inst_done")); if (R.tab === "more" && !R.sub) render(false); });
function installCard() {
  if (NATIVE || standalone() || !phone()) return ""; // phones only
  const ios = !installEvt && iosLike();
  if (!installEvt && !ios) return "";
  return `<section class="card pad install"><img src="icons/icon-192.png" alt="" width="44" height="44"><span class="grow"><b>${t("inst_t")}</b><small>${t(ios ? "inst_ios" : "inst_s")}</small></span>${ios ? "" : `<button type="button" class="btn" data-act="install">${t("inst_btn")}</button>`}</section>`;
}
let nQuery = "", nFavOnly = false;
const nameMatch = (x, q) => !q || [x.tl, x.bt, x.en, x.bn, x.ar, x.id, String(x.n), num(x.n)].concat(skel(x.ar)).join(" ").toLowerCase().includes(q);
const skel = s => String(s).replace(/[ً-ٰٟـ]/g, "").replace(/[آأإٱ]/g, "ا");
function namesList() {
  const q = skel(nQuery.trim().toLowerCase());
  const l = NAMES.map((x, i) => [x, i]).filter(([x, i]) => nameMatch(x, q) && (!nFavOnly || st.nfav.includes(i)));
  $("names-count") && ($("names-count").textContent = countText(l.length));
  if (!l.length && nFavOnly && !q) return `<p class="note nm-none">${t("nfav_none")}</p>`;
  return l.length ? l.map(([x, i]) => `<button type="button" class="card name" data-act="name" data-i="${i}" aria-haspopup="dialog" aria-label="${esc(`${num(x.n)}. ${bn() ? x.bt : x.tl}: ${bn() ? x.bn : x.en}${st.nfav.includes(i) ? ", " + t("fav_saved") : ""}`)}"><span class="i">${num(x.n)}</span>${st.nfav.includes(i) ? `<span class="nm-heart" aria-hidden="true">${ic("heart")}</span>` : ""}<span class="ar" lang="ar">${x.ar}</span><b>${esc(bn() ? x.bt : x.tl)}</b><small>${esc(bn() ? x.bn : x.en)}</small>${x.status === "none" ? `<span class="pill muted">${t("noexpl")}</span>` : ""}</button>`).join("") : `<p class="note">${t("none")}</p>`;
}
const countText = k => bn() ? `${num(99)}টির মধ্যে ${num(k)}টি নাম` : `${k} of 99 names`;
function vNames() {
  return `<div class="page-head">${back()}<h2>${t("names99")}</h2></div>
  <div class="search">${ic("search")}<input id="n-search" class="field" type="search" autocomplete="off" placeholder="${esc(t("nsearch"))}" aria-label="${esc(t("nsearch"))}" aria-controls="names-list" value="${esc(nQuery)}"></div>
  <div class="chips nm-chips" role="group" aria-label="${esc(t("names99"))}">${[[0, t("all")], [1, "♥ " + t("saved") + " (" + num(st.nfav.length) + ")"]].map(([k, l]) => `<button type="button" class="chip" data-act="nmfav" data-k="${k}" aria-pressed="${!!k === nFavOnly}">${l}</button>`).join("")}</div>
  <p class="note" id="names-count" aria-live="polite">${countText(NAMES.filter((x, i) => nameMatch(x, skel(nQuery.trim().toLowerCase())) && (!nFavOnly || st.nfav.includes(i))).length)}</p>
  <div class="names" id="names-list">${namesList()}</div>
  <section class="card pad nm-about"><h3 class="sec-title">${t("aboutlist")}</h3><p style="margin-top:6px">${esc(L(NM.meta.collection.note))}</p><p style="margin-top:8px">${esc(L(NM.meta.reviewText))}</p>${citeList(NM.meta.collection.note.src.concat(NM.meta.collection.hadith).concat(NM.meta.collection.quran.map(x => "quran:" + x.ref)))}</section>`;
}
/* A citation id is "work:locator". Returns {label, url, title}. */
function cite(id) {
  const k = id.indexOf(":"), w = k < 0 ? id : id.slice(0, k), loc = k < 0 ? "" : id.slice(k + 1), W = NM.works[w];
  if (!W) return { label: id, url: "", title: id };
  const [s1, a1] = loc.split(":");
  const url = W.url.replace("{s}", s1).replace("{a}", a1).replace("{n}", loc);
  const short = { quran: bn() ? "কুরআন" : "Qur'an", saadi: bn() ? "তাফসিরে সাদি" : "Tafsir al-Sa'di", ibnkathir: bn() ? "তাফসিরে ইবনে কাসির" : "Tafsir Ibn Kathir", bukhari: bn() ? "বুখারি" : "al-Bukhari", muslim: bn() ? "মুসলিম" : "Muslim", tirmidhi: bn() ? "তিরমিযি" : "at-Tirmidhi", abudawud: bn() ? "আবু দাউদ" : "Abu Dawud", ibnmajah: bn() ? "ইবনে মাজাহ" : "Ibn Majah", jamil2021: "Wan Jamil et al. 2021" }[w] || w;
  return { label: short + (loc ? " " + num(loc) : ""), url, title: W.title };
}
function citeList(ids) {
  const u = [...new Set(ids)];
  return u.length ? `<ol class="cites">${u.map(id => { const c = cite(id), h = NM.hadith[id]; return `<li><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)} ${ic("ext", "ext")}<span class="sr"> (${t("opensnew")})</span></a><small>${esc(c.title)}${h ? ` · ${esc(L(h))}${h.grade ? ` <i>(${esc(h.grade)})</i>` : ""}` : ""}</small></li>`; }).join("")}</ol>` : "";
}
function nameSheet(i, opener) {
  const x = NAMES[i]; if (!x) return;
  const form = f => ({ name: t("f_name"), verb: t("f_verb"), related: t("f_related") }[f]);
  const ev = x.quran.map(v => { const [s1, a1] = v.ref.split(":").map(Number), tr = QS[st.lang + ":" + s1], arr = QS["ar:" + s1];
    return `<li><div class="ev-head"><button type="button" class="linkish" data-act="surah" data-s="${s1}" data-a="${a1}">${esc(sname(s1))} ${num(s1)}:${num(a1)}</button><span class="pill">${form(v.form)}</span></div>
      ${arr ? `<p class="ar" lang="ar" dir="rtl">${arr[a1 - 1]}</p>` : `<p class="ar" lang="ar" dir="rtl">${esc(v.match)} …</p>`}
      ${tr ? `<p class="tr" lang="${st.lang}">${esc(tr.t[a1 - 1])}</p>` : `<p class="note">${t("loading")}</p>`}</li>`; }).join("");
  const missing = [...new Set(x.quran.map(v => +v.ref.split(":")[0]))].filter(s1 => !(QS["ar:" + s1] && QS[st.lang + ":" + s1]));
  if (missing.length) Promise.all(missing.map(s1 => qEnsure(s1).catch(() => {}))).then(() => { if ($("sheet").classList.contains("on") && $("sheet").dataset.name === x.id) nameSheet(i); });
  const had = x.hadith.map(id => { const c = cite(id), h = NM.hadith[id]; return `<li><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)} ${ic("ext", "ext")}<span class="sr"> (${t("opensnew")})</span></a>${h ? `<p>${esc(L(h))} <small class="note">(${esc(h.grade)})</small></p>` : ""}</li>`; }).join("");
  const allSrc = x.quran.map(v => "quran:" + v.ref).concat(x.hadith, x.expl.src, x.note ? x.note.src : []);
  openSheet(`<div class="name-sheet" lang="${st.lang}">
    <p class="eyebrow">${t("names99")} · ${num(x.n)}</p>
    <h3 class="ns-title">${esc(bn() ? x.bt : x.tl)}</h3>
    <p class="ar ns-ar" lang="ar" dir="rtl">${x.ar}</p>
    <dl class="ns-mean"><div><dt>English</dt><dd lang="en">${esc(x.en)}</dd></div><div><dt>বাংলা</dt><dd lang="bn">${esc(x.bn)}</dd></div></dl>
    <div class="ns-acts">${shActs("name", i, bn() ? x.bt : x.tl)}${favBtn("nfav", i, st.nfav.includes(i), bn() ? x.bt : x.tl)}</div>
    <section aria-labelledby="ns-ev"><h4 id="ns-ev">${t("evidence")}</h4>
      ${ev ? `<ul class="ev">${ev}</ul>` : ""}${had ? `<ul class="ev had">${had}</ul>` : ""}${!ev && !had ? `<p class="note">${t("noevidence")}</p>` : ""}</section>
    <section aria-labelledby="ns-ex"><h4 id="ns-ex">${t(x.status === "commentary" ? "explanation" : "explanation2")}</h4><p>${esc(L(x.expl))}</p>
      <p class="ns-status note"><span>${t("basedon")}: ${x.expl.src.map(id => { const c = cite(id); return `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)}</a>`; }).join("; ")}.</span> <span>${t("rv_" + x.status)}</span></p></section>
    ${x.note ? `<section aria-labelledby="ns-nt"><h4 id="ns-nt">${t("scholarnote")}</h4><p>${esc(L(x.note))}</p></section>` : ""}
    <section class="refl" aria-labelledby="ns-rf"><h4 id="ns-rf">${t("reflection")}</h4><p class="note">${t("reflectionh")}</p><p>${esc(L(x.refl))}</p></section>
    ${(() => { const ns = window.IE_NAME_STORIES && IE_NAME_STORIES.get(x.id); if (!ns) return ""; const ps = (ns[st.lang] && ns[st.lang].length ? ns[st.lang] : ns.en);
      return `<section class="ns-story" aria-labelledby="ns-sy"><h4 id="ns-sy">${t("ns_story")}</h4><p class="note">${t("ns_story_n")}</p><div class="ns-prose">${ps.map(p => `<p>${esc(p)}</p>`).join("")}</div></section>`; })()}
    <section aria-labelledby="ns-src"><h4 id="ns-src">${t("sources")}</h4>${citeList(allSrc)}</section>
    <div class="row ns-nav"><button type="button" class="btn ghost" data-act="name" data-i="${(i + 98) % 99}">${ic("back")} ${t("prevname")}</button><button type="button" class="btn ghost" data-act="name" data-i="${(i + 1) % 99}">${t("nextname")} ${ic("chev")}</button></div>
  </div>`, opener);
  $("sheet").dataset.name = x.id;
}

/* ---------------- Copy & share (Face 7.3) ----------------
   Duas, the 99 Names, hadith (both collections) and Qur'an Stories can be copied and shared. Copy puts the Arabic (where there is
   Arabic), the meaning in the reader's language and the reference on the clipboard; for a verse, the meaning and reference only. Share offers a website link, and an image (JPG)
   for a dua or a Name, or a PDF (the browser's print window) for a hadith or a story. Images and PDFs are made on the device. */
// Links point at the website this page was opened from; the installed app (or a page opened from a file) has no web address, so it offers no link.
const WEB = "https://islam-everyday.vercel.app/"; // the app's links open the item on the website
const SITE = NATIVE ? WEB : /^https?:$/.test(location.protocol) ? location.href.split("#")[0] : "";
const shUrl = h => SITE ? SITE + "#" + h : "";
const L3 = o => o ? (o[st.lang] || o.en || "") : "";
function shItem(kind, key) {
  if (kind === "dua") { const d = DUAS[+key]; if (!d) return null;
    return { kind, title: bn() ? d.tb : d.te, ar: d.ar, tl: bn() ? d.bt : d.tl, body: [bn() ? d.bn : d.en], ref: bn() ? d.rb : d.re, hash: "dua/" + (+key), img: true }; }
  if (kind === "name") { const x = NAMES[+key]; if (!x) return null;
    return { kind, title: `${num(x.n)}. ${bn() ? x.bt : x.tl}`, ar: x.ar, mean: bn() ? x.bn : x.en, body: [L(x.expl)], ref: t("basedon") + ": " + x.expl.src.map(id => cite(id).label).join("; "), hash: "name/" + x.n, img: true }; }
  if (kind === "hadith") { const h = HD.HADITH.find(z => z.id === key); if (!h) return null; const refs = h.refs.filter(x => x.wording !== "similar");
    return { kind, title: hRef(refs[0] || h.refs[0]), ar: h.ar, body: [h[st.lang]], ref: (refs.length ? refs : h.refs).map(hRef).join(" · ") + " · " + h.grade.he[st.lang], hash: "hadith/" + h.id, pdf: true, img: true }; }
  if (kind === "nawawi") { const r0 = NW && NW.HADITH.find(z => z.n === +key); if (!r0) return null; const r = nwRec(r0);
    return { kind, title: t("nw_title") + " · " + t("nw_no").replace("{n}", num(r.n)).replace("{t}", num(NW_N)), ar: unPUA(r.ar), body: [r[st.lang]], ref: [hRef({ c: "nawawi40", n: String(r.n) })].concat(r.refs.map(hRef)).join(" · ") + " · " + r.grade[st.lang], hash: "nawawi/" + r.n, pdf: true, img: true }; }
  if (kind === "vhadith") { const e = VOTD.SCHEDULE.find(z => z.id === key), x = e && window.IE_VOTD_HADITH && IE_VOTD_HADITH.get(e.he); if (!x) return null; const L = o => o[st.lang] || o.en;
    return { kind, copy: vCopy(unPUA(L(x)), L(x.att) + " · " + L(x.grade)), title: t("hdotd") + " · " + L(x.att), ar: unPUA(x.ar), body: [unPUA(L(x))], ref: L(x.att) + " · " + L(x.grade) + " · HadeethEnc.com", hash: "today", img: true }; }
  if (kind === "verse") { const m = String(key).match(/^(\d+):(\d+)-(\d+)$/); if (!m) return null; const i = +m[1], a = +m[2], b2 = +m[3];
    if (!qReady(i)) return null; const ks = []; for (let k = a; k <= b2; k++) ks.push(k); const many = ks.length > 1;
    const RW = window.IE_RWWAD, rw = !bn() && RW && ks.every(k => RW.get(i, k)), tr = QS[st.lang + ":" + i], ar = QS["ar:" + i];
    const arN = k => String(k).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
    const trTxt = ks.map(k => (many ? `(${num(k)}) ` : "") + (rw ? RW.get(i, k)[0] : tr.t[k - 1]).replace(/\s*\[[\d০-৯]+\]/g, "").replace(/ {2,}/g, " ")).join(" ");
    let ex = [], exH = "";
    if (bn()) { if (QS["bnt:" + i]) ks.forEach(k => { const z = QS["bnt:" + i][k - 1]; if (z && !ex.includes(z)) ex.push(z); }); ex = ex.map(z => FIX.repair(z)); exH = t("tafsir") + " · " + t("tf_label"); }
    else if (VE) { ex = VE.forPassage(i, a, b2).map(z => z.text); exH = t("vd_expl") + " · " + t("vd_expl_label"); }
    const where = `${sname(i)} ${num(i)}:${many ? num(a) + "–" + num(b2) : num(a)}`;
    return { kind, copy: vCopy(trTxt, where, bn() ? "tr_s_bn" : rw ? "tr_s_rw" : "tr_s_pk"), title: t("votd") + " · " + where, ar: ks.map(k => ar[k - 1] + (many ? ` ﴿${arN(k)}﴾` : "")).join(" "), body: [trTxt],
      ref: where + " · " + t(bn() ? "sh_tr_bn" : rw ? "sh_tr_rw" : "sh_tr_pk"), extra: ex.length ? exH + "\n" + ex.join("\n\n") : "", hash: `verse/${i}:${a}-${b2}`, img: true }; }
  if (kind === "story") { const x = ST && ST.get(key); if (!x) return null;
    const sp = x.story && x.story.en ? (x.story[st.lang] && x.story[st.lang][0] ? x.story[st.lang] : x.story.en) : [];
    const hl = x.hadith || [], plab = p => (p.kind === "hadith" ? p.refs.map(r => { const h = hl.find(z => z.label === r); return h ? `${h.label} (${t("sg_grade")}: ${h.grade})` : r; }) : p.refs.map(r => (bn() ? "কুরআন " : "Qur'an ") + num(r))).join(", ");
    return { kind, title: L3(x.title), lead: L3(x.short), body: sp, parts: x.parts.map(p => ({ h: t("sk_" + p.kind) + " · " + plab(p), p: L3(p.text) })), unknown: L3(x.unknown),
      ref: t("sg_refs") + ": " + x.parts.map(plab).join("; "), hash: "story/" + x.id, pdf: true }; }
  return null;
}
/* 24 Dec 2026 (owner): copying a verse, or today's hadith, copies only its meaning in the app's language and the
   reference; no Arabic and no explanation. The translator's name stays, as the publishers ask. */
const vCopy = (txt, ref, by) => `${String(txt).trim()}\n— ${ref}${by ? ` (${t(by)})` : ""}`;
function shText(o) {
  if (o.copy) return o.copy;
  const out = [o.title];
  if (o.ar) out.push("", o.ar);
  if (o.tl) out.push(o.tl);
  if (o.mean) out.push(o.mean);
  if (o.lead) out.push("", o.lead);
  if (o.body.length) out.push("", o.body.join("\n\n"));
  if (o.ref) out.push("", "— " + o.ref);
  if (o.extra) out.push("", o.extra);
  return out.join("\n");
}
/* 17 Dec 2026 (Notion: "a love icon next to Mark as read, with a small popping animation"; owner: the same for the 99
   Names). The heart pops and sends out a small ring when it is turned on. */
const favBtn = (act, key, on, label) => `<button type="button" class="mini fav" data-act="${act}" data-key="${esc(String(key))}" aria-pressed="${on}" aria-label="${esc(t("fav_add").replace("{t}", label))}" title="${esc(t(on ? "fav_saved" : "save"))}">${ic("heart")}</button>`;
function favPop(b, on) {
  b.setAttribute("aria-pressed", on); b.title = t(on ? "fav_saved" : "save");
  if (!on || reduce) return; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); buzz(12);
  b.animate && b.animate([{ transform: "scale(1)" }, { transform: "scale(1.32)" }, { transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)" });
  setTimeout(() => b.classList.remove("pop"), 600);
}
const shActs = (kind, key, label) => `<div class="sh-acts"><button type="button" class="btn ghost sm" data-act="shcopyitem" data-k="${kind}" data-key="${esc(key)}" aria-label="${esc(t("sh_copyof").replace("{t}", label))}">${ic("copy")}<span>${t("copy")}</span></button><button type="button" class="btn ghost sm" data-act="share" data-k="${kind}" data-key="${esc(key)}" aria-haspopup="dialog" aria-label="${esc(t("sh_shareof").replace("{t}", label))}">${ic("share")}<span>${t("share")}</span></button></div>`;
const canFiles = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "a.jpg", { type: "image/jpeg" })] })); } catch (e) { return false; } };
let shCur = null;
/* Hadith as a picture (12 Dec 2026, owner): a hadith shares as an image like a verse or a dua. When the Arabic and
   the translation together would make a picture taller than a phone screen (about 2.2 times its width), the picture
   carries the translation in the app's language only, and the sheet says so ("Share as image (English only)").
   The estimate follows share-img.js: Arabic at 60px wraps about 34 letters a line on 129px lines; English text at
   34px about 50 characters (Bangla 40) on 52px lines; the header, title, reference and footer take about 520px. */
function shImgOnly(o) {
  if (!o || !o.ar || !/^(hadith|nawawi|vhadith)$/.test(o.kind)) return false;
  const body = o.body.join(" "), per = bn() ? 40 : 50;
  const h = 520 + Math.ceil(o.ar.length / 34) * 129 + Math.ceil(body.length / per) * 52 + Math.ceil(String(o.ref || "").length / 60) * 42;
  return h > 1080 * 2.2;
}
function shareSheet(kind, key, opener) {
  const o = shItem(kind, key); if (!o) return; shCur = { kind, key };
  const opt = (act, icn, label) => `<button type="button" class="opt" data-act="${act}">${ic(icn)}<span>${esc(label)}</span></button>`;
  openSheet(`<div class="sh-sheet"><p class="eyebrow">${t("sh_" + (kind === "nawawi" ? "hadith" : kind))}</p><h3 class="sh-h">${t("sh_title")}</h3><p class="sh-t">${esc(o.title)}</p>
    <div class="sh-opts">${o.img ? (NATIVE ? "" : opt("shjpg", "image", t("sh_jpg") + (shImgOnly(o) ? " " + t("sh_tronly") : ""))) + (NATIVE || canFiles() ? opt("shjpgshare", "share", t("sh_jpgshare") + (shImgOnly(o) ? " " + t("sh_tronly") : "")) : "") : ""}${o.pdf && !NATIVE ? opt("shpdf", "doc", t("sh_pdf")) : ""}${SITE ? opt("shlink", "link", t("sh_link")) + (NATIVE || navigator.share ? opt("shnative", "share", t("sh_native")) : "") : ""}${opt("shcopy", "copy", t("sh_text"))}<a class="opt" href="${esc(fbMail("mistake", fbItem(kind, o)))}" data-fb="item">${ic("flag")}<span>${esc(t("fb_mistake"))}</span></a></div>
    ${o.pdf && !NATIVE ? `<p class="note">${t("sh_pdf_n")}</p>` : ""}<p class="note">${t(NATIVE ? "sh_note_nat" : SITE ? "sh_note" : "sh_note_app")}</p>
    ${kind === "name" ? `<div class="row"><button type="button" class="btn ghost" data-act="name" data-i="${+key}">${ic("back")} ${t("sh_backname")}</button></div>` : ""}</div>`, opener);
  delete $("sheet").dataset.name; // a Name sheet still loading its verses must not redraw over this one
}
/* The shared pictures (shImage, trkImage) are drawn by assets/share-img.js, loaded with the "share" group when one is
   made (17 Nov 2026: kept off the first screen). */
let SI = null;
const shareImg = () => need("share").then(() => SI || (SI = window.IE_SHARE_IMG({ t, num, XT, DTF, LT, lastDays, streak, isPd, PRAYERS, wTr, wRef, SITE, shUrl, NATIVE, phone, log: () => st.log })));
async function shJpg(share) {
  const o = shCur && shItem(shCur.kind, shCur.key); if (!o) return;
  toast(t("sh_making"));
  const pic = shImgOnly(o) ? Object.assign({}, o, { ar: "" }) : o; // a long hadith: the translation only (shImgOnly)
  let blob = null; try { blob = await (await shareImg()).shImage(pic); } catch (e) {}
  if (!blob) { toast(t("sh_fail")); return; }
  const name = "islam-everyday-" + o.hash.replace("/", "-") + ".jpg";
  if (share && NATIVE) { try { await natShareFile(blob, name, o.title); } catch (e) { if (!/cancel/i.test(String(e && e.message))) toast(t("sh_fail")); } return; }
  if (share) { try { await navigator.share({ files: [new File([blob], name, { type: "image/jpeg" })], title: o.title }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000); toast(t("sh_saved"));
}
async function natShareFile(blob, name, title) {
  const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.onerror = rej; fr.readAsDataURL(blob); });
  const w = await nat("Filesystem", "writeFile", { path: "share/" + name, data, directory: "CACHE", recursive: true });
  await nat("Share", "share", { title, files: [w.uri], dialogTitle: t("sh_title") });
}
/* The PDF: the item is laid out in a print-only area and the browser's print window opens, where "Save as PDF" is a printer. */
function shPdf() {
  const o = shCur && shItem(shCur.kind, shCur.key); if (!o) return;
  let pa = $("print-area"); if (!pa) { pa = document.createElement("div"); pa.id = "print-area"; document.body.appendChild(pa); }
  pa.setAttribute("lang", st.lang);
  pa.innerHTML = `<header class="pr-head"><b>Islam Everyday</b><span>${t("sh_" + (o.kind === "nawawi" ? "hadith" : o.kind))}</span></header><h1>${escS(o.title)}</h1>
    ${o.lead ? `<p class="pr-lead">${escS(o.lead)}</p>` : ""}${o.ar ? `<p class="pr-ar" lang="ar" dir="rtl">${esc(o.ar).replace(/\n/g, "<br>")}</p>` : ""}${o.tl ? `<p class="pr-tl">${esc(o.tl)}</p>` : ""}${o.mean ? `<p class="pr-mean">${esc(o.mean)}</p>` : ""}
    ${o.kind === "story" && o.body.length ? `<h2>${t("sg_story")}</h2>` : ""}${o.body.map(p => `<p>${(o.kind === "story" ? escS(p) : (bn() ? arRuns(p) : esc(p))).replace(/\n/g, "<br>")}</p>`).join("")}
    ${o.parts ? `<h2>${t("sg_refs")}</h2>${o.parts.map(p => `<h3>${escS(p.h)}</h3><p>${escS(p.p)}</p>`).join("")}${o.unknown ? `<h3>${t("sg_unknown")}</h3><p>${escS(o.unknown)}</p>` : ""}` : `<p class="pr-ref">${escS(o.ref)}</p>`}
    <footer class="pr-foot">${SITE ? esc(shUrl(o.hash)) : "Islam Everyday"}</footer>`;
  closeSheet();
  const t0 = document.title; document.title = "Islam Everyday - " + o.title.replace(/[\\/:*?"<>|]/g, " ");
  const done = () => { document.body.classList.remove("printing"); document.title = t0; removeEventListener("afterprint", done); };
  document.body.classList.add("printing"); addEventListener("afterprint", done);
  setTimeout(() => { try { window.print(); } catch (e) { done(); } }, 380);
}
function shNative() {
  const o = shCur && shItem(shCur.kind, shCur.key); if (!o || !SITE) return;
  if (NATIVE) { natQ("Share", "share", { title: o.title, text: o.title, url: shUrl(o.hash), dialogTitle: t("sh_title") }); return; }
  try { navigator.share({ title: o.title, text: o.title, url: shUrl(o.hash) }).catch(() => {}); } catch (e) {}
}
function shLink(b) {
  const o = shCur && shItem(shCur.kind, shCur.key); if (!o || !SITE) return;
  copyText(shUrl(o.hash), "sh_linkok", b);
}
/* Deep links: #dua/<index>, #name/<1–99>, #hadith/<id>, #nawawi/<1–42>, #story/<id>. */
function deepParse(h) {
  let m;
  { const g = hashGroup(h); if (g && !lazyDone.has(g)) return null; } // its data is not loaded yet (see deepWait)
  if ((m = h.match(/^story\/([\w-]+)$/)) && window.IE_STORIES && IE_STORIES.get(m[1])) return { kind: "story", key: m[1], r: { tab: "quran", sub: "stories", story: m[1] } };
  if ((m = h.match(/^verse\/(\d+):(\d+)-(\d+)$/)) && QM.meta[+m[1] - 1] && +m[2] >= 1 && +m[2] <= +m[3] && +m[3] <= QM.meta[+m[1] - 1][3]) return { kind: "verse", key: m[1] + ":" + m[2] + "-" + m[3], r: { tab: "quran", sub: "all", surah: +m[1], ayah: +m[2] } };
  if ((m = h.match(/^dua\/(\d+)$/)) && DUAS[+m[1]]) return { kind: "dua", key: +m[1], r: { tab: "more", sub: "duas" } };
  if ((m = h.match(/^name\/(\d+)$/)) && +m[1] >= 1 && NAMES[+m[1] - 1]) return { kind: "name", key: +m[1] - 1, r: { tab: "more", sub: "names" } };
  if ((m = h.match(/^hadith\/(\w+)$/)) && HD.HADITH.some(z => z.id === m[1])) return { kind: "hadith", key: m[1], r: { tab: "hadith" } };
  if ((m = h.match(/^nawawi\/(\d+)$/)) && NW && NW.HADITH.some(z => z.n === +m[1])) return { kind: "nawawi", key: +m[1], r: { tab: "hadith" } };
  return null;
}
function deepPre(d) {
  if (d.kind === "dua") { dQuery = ""; dCat = "all"; }
  else if (d.kind === "hadith") { st.hcol = "general"; hCat = "all"; save(); }
  else if (d.kind === "nawawi") { st.hcol = "nawawi"; save(); }
}
function deepPost(d) {
  setTimeout(() => {
    if (d.kind === "name") { nameSheet(d.key); return; }
    if (d.kind === "nawawi") { nwGo(d.key); return; }
    const el = d.kind === "dua" ? document.querySelector(`#dua-list .dua[data-i="${d.key}"]`) : d.kind === "hadith" ? $("hd-" + d.key) : null;
    const h = el && el.querySelector("h3");
    if (el) { scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - 84)); el.classList.add("sh-hit"); setTimeout(() => el.classList.remove("sh-hit"), 2400); }
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }, 60);
}

/* ---------------- Prayer guide ---------------- */
const KINDS = ["fard", "wajib", "sm", "sg", "nafl", "witr"];
const school = () => st.school === "hanafi" || st.school === "shafii" ? st.school : (+st.asr === 2 ? "hanafi" : "shafii");
function gCite(id) {
  const r = GD.refs[id], m = /^(bukhari|muslim|tirmidhi|abudawud):(.+)$/.exec(id);
  const lab = m ? cite(id).label : { badat: "Badat (Hanafi)", shafiifiqh: "Shafiifiqh (Shafi'i)", islamweb84719: "IslamWeb 84719", deoband12335: "Darul Uloom Deoband 12335", birmingham: "Darul Ifta Birmingham", islamqa36793: "IslamQA 36793" }[id] || id;
  return { label: lab, url: r.url, desc: L(r), grade: r.grade };
}
function gSources(ids) {
  return `<ol class="cites">${[...new Set(ids)].map(id => { const c = gCite(id); return `<li><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)} ${ic("ext", "ext")}<span class="sr"> (${t("opensnew")})</span></a><small>${esc(c.desc)}${c.grade ? ` <i>(${esc(c.grade)})</i>` : ""}</small></li>`; }).join("")}</ol>`;
}
const unit = x => `<span class="u u-${x.kind}"><b>${num(x.n)}</b> ${t("k_" + x.kind)}</span>`;
const unitS = x => `<span class="u u-${x.kind}" title="${esc(t("k_" + x.kind))}"><b>${num(x.n)}</b>${t("k_" + x.kind + "_s")}<span class="sr"> (${esc(t("k_" + x.kind))})</span></span>`;
const GDET = {};
function vGuide() {
  const sc = school();
  const cell = (p, w) => { const xs = p[sc].filter(x => x.when === w); return xs.length ? xs.map(unitS).join("") : `<span class="u-none" aria-label="${esc(t("g_none"))}">—</span>`; };
  const rows = GD.prayers.map(p => `<tr><th scope="row">${t(p.k)}</th><td>${cell(p, "before")}</td><td>${cell(p, "fard")}</td><td>${cell(p, "after")}${p[sc].some(x => x.when === "witr") ? `<div class="then">${t("g_then")} ${p[sc].filter(x => x.when === "witr").map(unitS).join("")}</div>` : ""}</td></tr>`).join("");
  /* Nov 2026: a detail opens as a pop-up over the blurred page instead of pushing the list down. */
  const pop = (key, head, sub, body) => { GDET[key] = `<h3>${head}</h3><div class="g-body g-pop">${body}</div>`;
    return `<button type="button" class="card g-det g-btn" data-act="gdet" data-k="${key}" aria-haspopup="dialog"><b>${head}</b>${sub ? `<span class="seq">${sub}</span>` : ""}</button>`; };
  const detail = p => pop("p-" + p.k, t(p.k), p[sc].map(x => `${num(x.n)}${t("k_" + x.kind + "_s")}`).join(" → "),
    `<ol class="g-order">${p[sc].map(x => `<li>${unit(x)} <span class="note">${t("w_" + x.when)}</span></li>`).join("")}</ol>
    <p>${esc(L(p.note))}</p>
    <p class="note g-status">${t("basedon")}: ${[...new Set(p.src)].map(id => { const c = gCite(id); return `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)}</a>`; }).join("; ")}. ${t("g_unreviewed")}</p>`);
  return `<div class="page-head">${back()}<h2>${t("guide")}</h2></div>
  <section class="card pad g-intro"><p>${t("g_intro")}</p>
    <div class="g-school"><p class="note" id="g-sch-l">${t("g_school")}</p><div class="seg" role="group" aria-labelledby="g-sch-l">${[["hanafi", t("hanafi_s")], ["shafii", t("shafii_s")]].map(([k, l]) => `<button type="button" data-act="school" data-k="${k}" aria-pressed="${sc === k}">${l}</button>`).join("")}</div></div>
    <p class="note">${t("g_schoolh")}</p></section>
  <div class="g-col g-col-a">
  <section class="card pad g-sumc">
    <h3 class="sec-title" id="g-sum">${t("g_summary")} · ${t(sc === "hanafi" ? "hanafi_s" : "shafii_s")}</h3>
    <div class="g-legend" aria-hidden="true">${KINDS.filter(k => GD.prayers.some(p => p[sc].some(x => x.kind === k))).map(k => `<span class="u u-${k}">${t("k_" + k)}</span>`).join("")}</div>
    <div class="g-wrap"><table class="g-table" aria-labelledby="g-sum"><thead><tr><th scope="col">${t("g_prayer")}</th><th scope="col">${t("w_before")}</th><th scope="col">${t("w_fard")}</th><th scope="col">${t("w_after")}</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="note" style="margin-top:10px">${t("g_tablenote")}</p>
  </section>
  <section class="g-list g-terms"><h3 class="sec-title">${t("g_terms")}</h3>${GD.terms.map((x, i) => pop("t-" + i, esc(L(x)[0]), "", `<p>${esc(L(x)[1])}</p>${x.src.length ? `<p class="note g-status">${t("basedon")}: ${x.src.map(id => { const c = gCite(id); return `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)}</a>`; }).join("; ")}.</p>` : ""}`)).join("")}</section>
</div>
  <div class="g-col g-col-b">
  <section class="g-list g-detc"><h3 class="sec-title">${t("g_details")}</h3>${GD.prayers.map(detail).join("")}</section>
  <section class="card pad g-othc"><h3 class="sec-title">${t("g_schools")}</h3>
    <p style="margin-top:6px">${esc(L(GD.notes.maliki))}</p><p class="note g-status">${t("basedon")}: ${GD.notes.maliki.src.map(id => esc(gCite(id).label)).join("; ")}.</p>
    <p style="margin-top:10px">${esc(L(GD.notes.hanbali))}</p><p class="note g-status">${t("basedon")}: ${GD.notes.hanbali.src.map(id => esc(gCite(id).label)).join("; ")}.</p>
    <p style="margin-top:10px">${esc(L(GD.notes.scope))}</p></section></div>
  <section class="card pad g-srcc"><h3 class="sec-title">${t("sources")}</h3>${gSources(GD.prayers.flatMap(p => p.src).concat(GD.terms.flatMap(x => x.src), GD.notes.maliki.src))}
    <p class="note" style="margin-top:10px">${esc(L(GD.notes.review))}</p></section>`;
}

let calM = null, calSel = null;
/* Hijri calendar (Phase 5.2). Every square is a button: hover (mouse) or keyboard focus shows a short popover,
   selecting a day shows its details below the month, arrow keys move between days (across months), Page Up /
   Page Down change month, Home / End go to the first / last day. Touch selects without a popover.
   All Hijri dates are calculated (Umm al-Qura via Intl, plus the user's adjustment); none is a sighting report. */
const calLoc = () => LT();
function calInfo(y, m, d, s) {
  const h = hijri(localNoon(y, m, d)), k = dkey(y, m, d), evs = eventsOn(h);
  const wh = !!(h && h.d >= 13 && h.d <= 15), tash = !!(h && h.m === 12 && h.d >= 11 && h.d <= 13);
  // 14 Dec 2026: no fasting on Eid al-Fitr (1 Shawwal), Eid al-Adha (10 Dhul Hijjah) or the days of Tashriq (11–13).
  const forb = !!(h && ((h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13)));
  const plan = st.fplan[k] || null, fasted = !!((plan && plan.d) || (st.xlog[k] && st.xlog[k].fast));
  return { y, m, d, k, h, evs, major: evs.filter(e => !e.minor), wh, tash, forb, ram: !!(h && h.m === 9), today: k === s.key, past: k < s.key, plan, fasted, planned: !fasted && !!(plan && plan.f), note: (plan && plan.n) || "" };
}
/* 14 Dec 2026 (owner: "when someone clicks a date, a small pop-up just beneath it, not the whole screen, with I have
   fasted, I want to fast, and a note; each marked in its own colour on the calendar"). Fasts kept are saved with the
   day (st.fplan[k].d) and, for the 120 days the tracker keeps, also as that day's voluntary fast in the tracker, so
   the two always agree. A plan (f) is for today and the days ahead; a kept fast (d) for today and the days before. */
const calCls = i => `${i.fasted ? " fd" : ""}${i.planned ? " fp" : ""}${i.note ? " fn" : ""}`;
function calActHtml(i) {
  const noDone = i.forb || (!i.today && !i.past), noPlan = i.forb || i.past;
  const why = i.forb ? t("ca_forb") : !i.today && !i.past ? t("ca_future") : i.past ? t("ca_past") : "";
  const df = DTF(calLoc(), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(i.y, i.m - 1, i.d, 12)));
  return `<span class="ca-arrow" aria-hidden="true"></span>
    <div class="ca-head"><p id="ca-h"><b>${esc(df)}</b><small>${esc(hLong(i.h))}</small></p><button type="button" class="ca-x" data-act="calx" aria-label="${esc(t("ca_close"))}">${ic("x")}</button></div>
    <div class="ca-btns">
      <button type="button" class="ca-b ca-d" data-act="calmark" data-v="d" data-k="${i.k}" aria-pressed="${i.fasted}"${noDone ? " disabled" : ""}><i aria-hidden="true"></i><span>${t("ca_done")}</span></button>
      <button type="button" class="ca-b ca-f" data-act="calmark" data-v="f" data-k="${i.k}" aria-pressed="${i.planned}"${noPlan ? " disabled" : ""}><i aria-hidden="true"></i><span>${t("ca_plan")}</span></button>
      <button type="button" class="ca-b ca-n" data-act="calnote" data-k="${i.k}" aria-expanded="${!!i.note}" aria-controls="ca-nw"><i aria-hidden="true"></i><span>${t("ca_note")}</span></button>
    </div>
    <div class="ca-nw" id="ca-nw"${i.note ? "" : " hidden"}><input type="text" id="ca-note" class="field" data-k="${i.k}" maxlength="140" autocomplete="off" placeholder="${esc(t("fp_note"))}" aria-label="${esc(t("fp_note"))}" value="${esc(i.note)}"><button type="button" class="btn sm" data-act="calx">${t("ca_ok")}</button></div>
    ${why ? `<p class="ca-why">${why}</p>` : ""}`;
}
let calActK = null;
function showAct(cell) {
  const pop = $("cal-act"); if (!pop || !cell) return;
  const [y, m, d] = XT.parts(cell.dataset.k), i = calInfo(y, m, d, snap || snapshot());
  hidePop(); calActK = i.k; pop.innerHTML = calActHtml(i); pop.hidden = false;
  const card = cell.closest(".cal-card"), box = card.getBoundingClientRect(), r = cell.getBoundingClientRect(), pw = pop.offsetWidth;
  const cx = r.left - box.left + r.width / 2; let left = cx - pw / 2; left = Math.max(8, Math.min(left, box.width - pw - 8));
  pop.style.left = left + "px"; pop.style.setProperty("--ax", (cx - left) + "px");
  cell.setAttribute("aria-expanded", "true");
  // 17 Dec 2026 (owner: "on the website, tapping a date makes the page jump"): the page stays where it is. The pop-up
  // opens below the day, or above it when there is no room below; only if it fits neither way does the page move, and
  // then just enough. (The jump came from the tab bar: hidden on a wide screen, its top read as 0, so the page was
  // always scrolled.) The bottom limit is the tab bar only when it is on screen, otherwise the window's edge.
  const nb = document.querySelector("nav.tabs"), nr = nb && nb.offsetParent !== null ? nb.getBoundingClientRect() : null;
  const lim = (nr && nr.height && nr.top > 0 ? nr.top : innerHeight) - 12, tb = $("top"), up0 = (tb ? tb.getBoundingClientRect().bottom : 0) + 8;
  const ph = pop.offsetHeight, below = r.bottom + 10 + ph <= lim, above = r.top - 10 - ph >= up0;
  const flip = !below && above;
  pop.classList.toggle("up", flip);
  pop.style.top = (flip ? r.top - box.top - 10 - ph : r.bottom - box.top + 10) + "px";
  if (!below && !above) requestAnimationFrame(() => { const q = pop.getBoundingClientRect(); if (q.bottom > lim) scrollBy({ top: Math.min(q.bottom - lim, q.top - up0), behavior: moving() ? "smooth" : "auto" }); });
}
function hideAct(focus) {
  const pop = $("cal-act"); if (!pop || pop.hidden) return; pop.hidden = true;
  const c = calActK && document.querySelector(`.cal .c[data-k="${calActK}"]`); if (c) { c.removeAttribute("aria-expanded"); if (focus) c.focus({ preventScroll: true }); }
  calActK = null;
}
/* After a mark: the day's cell, the open pop-up, the details and the lists, redrawn in place. */
function calRefresh(k) {
  const [y, m, d] = XT.parts(k), s = snap || snapshot(), i = calInfo(y, m, d, s), c = document.querySelector(`.cal .c[data-k="${k}"]`);
  if (c) { c.classList.toggle("fd", i.fasted); c.classList.toggle("fp", i.planned); c.classList.toggle("fn", !!i.note);
    const pen = c.querySelector(".c-pen"); if (i.note && !pen) c.insertAdjacentHTML("beforeend", '<i class="c-pen" aria-hidden="true"></i>'); else if (!i.note && pen) pen.remove(); }
  const pop = $("cal-act"); if (pop && !pop.hidden && calActK === k) for (const b of pop.querySelectorAll("[data-act=calmark]")) b.setAttribute("aria-pressed", b.dataset.v === "d" ? i.fasted : i.planned);
  const det = $("cal-detail"); if (det && calSel === k) det.innerHTML = calDetail(i);
  const cf = $("cp-fasts"); if (cf) cf.innerHTML = calFasts(s);
}
function calMark(k, v) {
  const s = snap || snapshot(), o = Object.assign({}, st.fplan[k]), [y, m, d] = XT.parts(k), i = calInfo(y, m, d, s);
  let on;
  if (v === "d") {
    on = !i.fasted; if (on) { o.d = true; delete o.f; } else delete o.d;
    // The tracker's voluntary fast for the same day, while the tracker keeps it (today and the 119 days before).
    const keep = new Set(lastDays(s, 120));
    if (keep.has(k)) { const x = Object.assign({}, st.xlog[k]); if (on) x.fast = true; else delete x.fast; const lg = Object.assign({}, st.xlog); if (Object.keys(x).length) lg[k] = x; else delete lg[k]; st.xlog = XT.prune(lg, keep); }
  } else { on = !i.planned; if (on) { o.f = true; delete o.d; } else delete o.f; }
  if (o.f || o.d || o.n) st.fplan[k] = o; else delete st.fplan[k];
  save(); calRefresh(k); toast(t(v === "d" ? (on ? "ca_done_on" : "ca_done_off") : (on ? "fp_on" : "fp_off")));
}
const calLong = i => DTF(calLoc(), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(i.y, i.m - 1, i.d, 12)));
const hLong = h => h ? `${num(h.d)} ${HM[st.lang][h.m - 1]} ${num(h.y)} ${t("ah")}` : "";
function calMethod() {
  const a = st.hadj;
  return t("cal_method").replace("{adj}", a ? t("cal_adj").replace("{n}", num((a > 0 ? "+" : "−") + Math.abs(a))) : t("cal_noadj"));
}
function calPopHtml(i) {
  return `<b>${esc(calLong(i))}</b><span>${esc(hLong(i.h))}</span>${i.today ? `<span class="pp">${t("t_today")}</span>` : ""}${i.wh ? `<span class="pp wh">${t("wd_badge")}</span>` : ""}${i.major.map(e => `<span class="pp ev">${esc(L(e))}</span>`).join("")}${i.fasted ? `<span class="pp fd">${t("ca_fasted")}</span>` : i.planned ? `<span class="pp fp">${t("fp_planned")}</span>` : ""}<small>${t("cal_calc")}</small>`;
}
function calDetail(i) {
  const p = i.plan || {};
  return `<h3 class="sec-title" id="cal-dt">${esc(calLong(i))}</h3>
    <p class="cd-h">${esc(hLong(i.h))} <span class="badge past">${t("cal_calc")}</span></p>
    <ul class="cd-tags">${i.today ? `<li class="td">${t("t_today")}</li>` : ""}${i.wh ? `<li class="wh">${t("wd_badge")} (${num(i.h.d)})</li>` : ""}${i.evs.map(e => `<li class="ev">${esc(L(e))}</li>`).join("")}</ul>
    ${i.wh && i.tash ? `<p class="cd-warn" role="note">${t("wd_tash")}</p>` : i.wh && i.ram ? `<p class="note">${t("wd_ram")}</p>` : i.wh ? `<p class="note">${t("wd_day")} <button type="button" class="linkish" data-act="jumpto" data-to="wd-h">${t("wd_more")}</button></p>` : ""}
    <p class="note">${t("cal_eve")}</p>
    <div class="fplan">
      ${i.fasted || i.planned ? `<p class="fp-st ${i.fasted ? "fd" : "fp"}"><i aria-hidden="true"></i>${t(i.fasted ? "ca_fasted" : "fp_planned")}</p>` : ""}
      ${p.n ? `<p class="fp-nt"><b>${t("ca_note")}:</b> ${esc(p.n)}</p>` : ""}
      <button type="button" class="btn ghost sm fp-open" data-act="calopen" data-k="${i.k}">${t("ca_open")}</button>
      <p class="note">${t("fp_h")}</p>
    </div>`;
}
/* Fasting planner list: the next few days the user has marked (today onwards), from the notes saved on this device. */
function calFasts(s) {
  const df = o => DTF(calLoc(), Object.assign({ timeZone: "UTC" }, o));
  const fps = Object.keys(st.fplan).filter(k => /^\d{4}-\d\d-\d\d$/.test(k) && k >= s.key && st.fplan[k] && st.fplan[k].f).sort().slice(0, 4)
    .map(k => { const [a1, b1, c1] = XT.parts(k); return { k, n: st.fplan[k].n || "", g: new Date(Date.UTC(a1, b1 - 1, c1, 12)) }; });
  return fps.length ? `<ul class="cp-fasts">${fps.map(x => `<li><button type="button" class="chip" data-act="calgo" data-k="${x.k}">${esc(df({ weekday: "short", day: "numeric", month: "short" }).format(x.g))}${x.n ? ` · <span class="cp-n">${esc(x.n)}</span>` : ""}</button></li>`).join("")}</ul>` : `<p class="note">${t("fp_none")}</p>`;
}
function vCalendar() {
  const s = snap || snapshot();
  if (!calM) calM = [s.p.year, s.p.month];
  const [y, m] = calM, first = new Date(Date.UTC(y, m - 1, 1)), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (!calSel || !calSel.startsWith(y + "-" + pad2(m) + "-")) calSel = (y === s.p.year && m === s.p.month) ? s.key : dkey(y, m, 1);
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const loc = calLoc();
  const title = DTF(loc, { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  const wdf = (k, f) => DTF(loc, { weekday: f, timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + k)));
  const head = Array.from({ length: 7 }, (_, k) => `<span class="wd${k === 4 ? " fri" : ""}" aria-hidden="true" title="${esc(wdf(k, "long"))}">${wdf(k, "short")}</span>`).join("");
  let cells = '<span class="c pad" aria-hidden="true"></span>'.repeat(lead);
  const hms = new Set(); let sel = null;
  for (let d = 1; d <= dim; d++) {
    const i = calInfo(y, m, d, s); if (i.h) hms.add(i.h.m + "/" + i.h.y);
    if (i.k === calSel) sel = i;
    const label = `${calLong(i)}, ${hLong(i.h)}${i.today ? ", " + t("todayl") : ""}${i.wh ? ", " + t("wd_badge") : ""}${i.evs.length ? ", " + i.evs.map(L).join(", ") : ""}${i.fasted ? ", " + t("ca_fasted") : i.planned ? ", " + t("fp_planned") : ""}${i.note ? ", " + t("ca_note") + ": " + i.note : ""}`;
    cells += `<button type="button" class="c${i.today ? " today" : ""}${i.major.length ? " ev" : ""}${i.wh ? " wh" : ""}${i.h && i.h.d === 1 ? " h1" : ""}${calCls(i)}" data-act="calday" data-k="${i.k}" aria-label="${esc(label)}" aria-pressed="${i.k === calSel}"${i.today ? ' aria-current="date"' : ""} tabindex="${i.k === calSel ? 0 : -1}"><b aria-hidden="true">${num(d)}</b><small aria-hidden="true">${i.h ? (i.h.d === 1 ? esc(HM[st.lang][i.h.m - 1].split(/[\s']/)[0]) : num(i.h.d)) : ""}</small>${i.note ? '<i class="c-pen" aria-hidden="true"></i>' : ""}</button>`;
  }
  const hm = [...hms].map(k => { const [mm, yy] = k.split("/"); return `<span class="nowrap-m">${esc(HM[st.lang][mm - 1])} ${num(yy)}</span>`; }).join(" – "); // each month name stays on one line
  const up = []; let [a, b, c] = [s.p.year, s.p.month, s.p.day];
  for (let i = 0; i < 400 && up.length < 4; i++) { const [a1, b1, c1] = shiftDay(a, b, c, i), h = hijri(localNoon(a1, b1, c1)); for (const e of eventsOn(h)) if (!e.minor) up.push({ e, i, h, g: new Date(Date.UTC(a1, b1 - 1, c1, 12)) }); }
  // Next White Days: the next run of Hijri 13–15 that has not finished yet.
  const wd = []; for (let i = 0; i < 60 && wd.length < 3; i++) { const [a1, b1, c1] = shiftDay(a, b, c, i), h = hijri(localNoon(a1, b1, c1)); if (h && h.d >= 13 && h.d <= 15 && (!wd.length || wd[wd.length - 1].h.m === h.m)) wd.push({ g: new Date(Date.UTC(a1, b1 - 1, c1, 12)), h, k: dkey(a1, b1, c1), y: a1, m: b1, d: c1 }); else if (wd.length) break; }
  const df = o => DTF(loc, Object.assign({ timeZone: "UTC" }, o));
  return `<div class="page-head">${back()}<h2>${t("calendar")}</h2></div>
  <section class="card pad cal-card" aria-labelledby="cal-title">
    <div class="cal-head"><button type="button" class="icon-btn" data-act="cal" data-d="-1" aria-label="${esc(t("prevm"))}">${ic("back")}</button><div class="t" aria-live="polite"><b id="cal-title">${esc(title)}</b><small>${hm}</small></div><button type="button" class="icon-btn" data-act="cal" data-d="1" aria-label="${esc(t("nextm"))}">${ic("chev")}</button></div>
    <div class="cal-tools"><button type="button" class="btn ghost sm" data-act="caltoday">${t("cal_today")}</button><p class="note cal-hint">${t("cal_hint")}</p></div>
    <div class="cal" role="group" aria-labelledby="cal-title" aria-describedby="cal-method">${head}${cells}</div>
    <div id="cal-pop" class="cal-pop" role="tooltip" hidden></div>
    <div id="cal-act" class="cal-act" role="group" aria-labelledby="ca-h" hidden></div>
    <p class="cal-legend"><span><i class="lg-td" aria-hidden="true"></i>${t("t_today")}</span><span><i class="lg-sel" aria-hidden="true"></i>${t("cal_sel")}</span><span><i class="lg-wh" aria-hidden="true"></i>${t("whitedays")}</span><span><i class="lg-ev" aria-hidden="true"></i>${t("events")}</span><span><i class="lg-fd" aria-hidden="true"></i>${t("ca_fasted")}</span><span><i class="lg-fp" aria-hidden="true"></i>${t("fp_planned")}</span><span><i class="lg-fn c-pen" aria-hidden="true"></i>${t("ca_note")}</span></p>
    <p class="note" id="cal-method">${calMethod()}</p>
  </section>
  <div class="cal-side">
  <section class="card pad cal-detail" id="cal-detail" aria-live="polite" aria-labelledby="cal-dt">${sel ? calDetail(sel) : ""}</section>
  <section class="card pad cal-plan" aria-labelledby="up-h">
    <h3 class="sec-title" id="up-h">${t("up_title")}</h3>
    <p class="cp-kept"><i aria-hidden="true"></i>${t("fd_month").replace("{n}", `<b>${num(Array.from({ length: dim }, (_, j) => calInfo(y, m, j + 1, s)).filter(x => x.fasted).length)}</b>`).replace("{m}", esc(DTF(loc, { month: "long", timeZone: "UTC" }).format(first)))}</p>
    <h4 class="cp-sub">${t("fp_list")}</h4>
    <div id="cp-fasts">${calFasts(s)}</div>
    <h4 class="cp-sub">${t("up_dates")}</h4>
    <ul class="up-list compact">${up.map(u => `<li><span class="d" aria-hidden="true"><b>${esc(df({ day: "numeric" }).format(u.g))}</b><small>${esc(df({ month: "short" }).format(u.g))}</small></span><span class="e"><b>${esc(L(u.e))}</b><small>${esc(df({ weekday: "short", day: "numeric", month: "short" }).format(u.g))}${u.h ? ` · ${num(u.h.d)} ${HM[st.lang][u.h.m - 1]}` : ""}</small></span><span class="in">${u.i ? t("inn").replace("{n}", num(u.i)) : t("todayl")}</span></li>`).join("")}</ul>
  </section>
  </div>
  <section class="card pad wd-card" aria-labelledby="wd-h">
    <div class="wd-top">
      <h3 class="sec-title" id="wd-h">${t("wd_title")}</h3>
      <p>${t("wd_intro")}</p>
      ${wd.length ? `<p class="wd-next"><b>${t("wd_next")}:</b> ${wd.map(x => `<button type="button" class="chip" data-act="calgo" data-k="${x.k}">${esc(df({ weekday: "short", day: "numeric", month: "short" }).format(x.g))} · ${num(x.h.d)} ${esc(HM[st.lang][x.h.m - 1])}</button>`).join(" ")}</p>` : ""}
    </div>
    <h4 class="wd-sub">${t("wd_ev")}</h4>
    <ul class="wd-src">
      <li><p>${t("wd_h1")}</p><p class="ref"><a href="https://sunnah.com/abudawud:2449" target="_blank" rel="noopener noreferrer">${t("wd_r1")}</a></p></li>
      <li><p>${t("wd_h2")}</p><p class="ref"><a href="https://sunnah.com/bukhari:1981" target="_blank" rel="noopener noreferrer">${t("wd_r2")}</a></p></li>
      <li><p>${t("wd_h3")}</p><p class="ref"><a href="https://sunnah.com/muslim:1160" target="_blank" rel="noopener noreferrer">${t("wd_r3")}</a></p></li>
      <li><p>${t("wd_h4")}</p><p class="ref"><a href="https://sunnah.com/muslim:1141a" target="_blank" rel="noopener noreferrer">${t("wd_r4")}</a></p></li>
    </ul>
    <p class="note">${t("wd_review")}</p>
  </section>`;
}
/* Move the selection to a date key, changing month if needed, and keep keyboard focus on that day. */
function calGo(k, focus) {
  const [y, m] = XT.parts(k); calM = [y, m]; calSel = k; hidePop(); hideAct(); render(false);
  if (focus) { const el = document.querySelector(`.cal .c[data-k="${k}"]`); if (el) el.focus({ preventScroll: true }); }
}
function showPop(cell) {
  const pop = $("cal-pop"); if (!pop || !cell) return;
  const [y, m, d] = XT.parts(cell.dataset.k), s = snap || snapshot();
  pop.innerHTML = calPopHtml(calInfo(y, m, d, s)); pop.hidden = false;
  const box = cell.closest(".cal-card").getBoundingClientRect(), r = cell.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  let left = r.left - box.left + r.width / 2 - pw / 2; left = Math.max(8, Math.min(left, box.width - pw - 8));
  let top = r.top - box.top - ph - 8; if (top < 8) top = r.bottom - box.top + 8;
  pop.style.left = left + "px"; pop.style.top = top + "px";
  cell.setAttribute("aria-describedby", "cal-pop");
}
function hidePop() { const pop = $("cal-pop"); if (pop) pop.hidden = true; document.querySelectorAll('.cal .c[aria-describedby="cal-pop"]').forEach(c => c.removeAttribute("aria-describedby")); }
let popPointer = "mouse";
document.addEventListener("pointerdown", e => { if (!calActK || !e.target.closest) return; if (!e.target.closest(".cal-act") && !e.target.closest(".cal .c[data-k]")) hideAct(); }, true);
document.addEventListener("pointerdown", e => { popPointer = e.pointerType || "mouse"; }, true);
document.addEventListener("pointerover", e => { const c = e.target.closest && e.target.closest(".cal .c[data-k]"); if (c && e.pointerType === "mouse") showPop(c); });
document.addEventListener("pointerout", e => { const c = e.target.closest && e.target.closest(".cal .c[data-k]"); if (c && e.pointerType === "mouse" && !c.contains(e.relatedTarget) && document.activeElement !== c) hidePop(); });
document.addEventListener("focusin", e => { const c = e.target.closest && e.target.closest(".cal .c[data-k]"); if (c && popPointer !== "touch" && c.matches(":focus-visible")) showPop(c); else if (!c) hidePop(); });
document.addEventListener("focusout", e => { const c = e.target.closest && e.target.closest(".cal .c[data-k]"); if (c && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".cal .c[data-k]"))) hidePop(); });

/* Zakat (Phase 5.3) — dormant since Face 7: no route reaches this view (see SUBS). Kept, with assets/zakat.js and st.zk, so it can be restored without data loss. */
// 18 Nov 2026: assets/zakat.js is no longer loaded with the first screen (no page uses it); it is LAZY.zakat, to be
// loaded with need("zakat") if the page comes back. The file itself is unchanged.
const ZK = window.IE_ZAKAT;
function zakatCalc() {
  const r = ZK.calc({ v: st.zk.v, basis: st.zk.basis, weights: st.zk.w, price: st.zk.price }), cur = st.zk.cur;
  const fmt = x => num(x.toLocaleString(bn() ? "en-IN" : LT(), { maximumFractionDigits: 2, minimumFractionDigits: 0 }));
  const money = x => `${esc(cur)} ${fmt(x)}`, metal = t(r.basis);
  const rows = r.lines.filter(([, x]) => x > 0).map(([k, x]) => `<tr><td>${t("z" + k)}</td><td class="tnum">${money(x)}</td></tr>`).join("") || `<tr><td colspan="2" class="note">${t("zk_none")}</td></tr>`;
  const head = r.state === "noprice" ? `<span class="note">${t("zknet")}</span><p class="big">${money(r.netClamped)}</p><p class="note">${t("zkprice")}</p>`
    : `<span class="note">${t("zkdue")}</span><p class="big">${money(r.due)}</p><p class="note">${r.state === "above" ? t("zkabove") : t("zkbelow")}</p>`;
  return `${head}
    ${r.invalid.length ? `<p class="zk-warn" role="alert">${t("zk_invalid").replace("{f}", r.invalid.map(k => k === "price" ? t("pricegram").replace("{m}", metal) : t("z" + k)).join(", "))}</p>` : ""}
    ${r.net < 0 ? `<p class="note">${t("zk_negnet")}</p>` : ""}
    <details class="zk-break"><summary>${t("zk_break")}</summary>
      <table class="zk-table"><tbody>${rows}
        <tr class="sum"><td>${t("zk_total")}</td><td class="tnum">${money(r.assets)}</td></tr>
        <tr><td>− ${t("zdebt")}</td><td class="tnum">${money(r.owed)}</td></tr>
        <tr class="sum"><td>${t("zknet")}</td><td class="tnum">${money(r.netClamped)}</td></tr>
        <tr><td>${t("nisab")} (${num(r.grams)} g ${metal} × ${r.price ? money(r.price) : "—"})</td><td class="tnum">${r.price ? money(r.nisab) : "—"}</td></tr>
        <tr class="sum"><td>${t("zkdue")}</td><td class="tnum">${money(r.due)}</td></tr>
      </tbody></table>
      <p class="zk-formula">${t("zk_formula")}</p>
    </details>`;
}
function vZakat() {
  if (!ZK.WEIGHTS[st.zk.w]) st.zk.w = "tola";
  const f = (k, lab) => `<label>${lab}<small class="zk-hint">${t("zh_" + k)}</small><input class="field tnum" id="zk-${k}" data-zk="${k}" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${esc(st.zk.v[k] || "")}"></label>`;
  const learn = ["what", "nisab", "hawl", "est", "metal", "differ"];
  return `<div class="page-head">${back()}<h2>${t("zakat")}</h2></div>
  <p class="zk-disclaimer" role="note">${t("zk_disclaimer")}</p>
  <section class="result" id="zk-result" aria-live="polite">${zakatCalc()}</section>
  <section class="card pad form"><h3 class="sec-title">${t("zk_s1")}</h3>
    <label>${t("currency")}<small class="zk-hint">${t("zh_cur")}</small><select id="zk-cur" class="field">${CURRENCIES.map(c => `<option${c === st.zk.cur ? " selected" : ""}>${c}</option>`).join("")}</select></label>
    <div><p class="note" style="margin-bottom:6px">${t("nisabbasis")}</p><div class="seg">${[["silver", t("silver")], ["gold", t("gold")]].map(([k, l]) => `<button type="button" data-act="zkb" data-k="${k}" aria-pressed="${st.zk.basis === k}">${l}</button>`).join("")}</div></div>
    <div><p class="note" style="margin-bottom:6px">${t("zk_weights")}</p><div class="seg">${[["tola", t("zk_w_tola")], ["g85", t("zk_w_g85")]].map(([k, l]) => `<button type="button" data-act="zkw" data-k="${k}" aria-pressed="${st.zk.w === k}">${l}</button>`).join("")}</div></div>
    <label>${t("pricegram").replace("{m}", st.zk.basis === "gold" ? t("gold") : t("silver"))}<small class="zk-hint">${t("zh_price")}</small><input class="field tnum" id="zk-price" data-zkp="1" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${esc(st.zk.price)}"></label>
  </section>
  <section class="card pad form"><h3 class="sec-title">${t("zk_s2")}</h3><p class="note">${t("zk_s2h")}</p>${f("cash", t("zcash"))}${f("gold", t("zgold"))}${f("silver", t("zsilver"))}${f("inv", t("zinv"))}${f("biz", t("zbiz"))}${f("recv", t("zrecv"))}</section>
  <section class="card pad form"><h3 class="sec-title">${t("zk_s3")}</h3><p class="note">${t("zk_s3h")}</p>${f("debt", t("zdebt"))}</section>
  <section class="card pad zk-learn" aria-labelledby="zk-learn-h"><h3 class="sec-title" id="zk-learn-h">${t("zk_learn")}</h3>
    ${learn.map(k => `<details class="zk-q"><summary>${t("zq_" + k)}</summary><p>${t("za_" + k)}</p></details>`).join("")}
    <h4 class="wd-sub">${t("zk_refs")}</h4>
    <ul class="wd-src">
      <li><p>${t("zr_b8")}</p><p class="ref"><a href="https://sunnah.com/bukhari:8" target="_blank" rel="noopener noreferrer">${t("zr_b8s")}</a></p></li>
      <li><p>${t("zr_ira")}</p><p class="ref"><a href="https://islamicrelief.org.au/our-work/islamic-giving/zakat/zakat-calculator/" target="_blank" rel="noopener noreferrer">${t("zr_iras")}</a></p></li>
    </ul>
    <p class="note">${t("zk_checked")}</p>
  </section>`;
}
/* Settings previews: the selected card is marked with a check and the word "Chosen", not colour alone. 17 Dec 2026:
   the theme cards were removed with the theme picker (two themes; Appearance picks one). */
const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const SC_PREV = {
  landscape: '<path d="M0 46 L14 38 L26 42 L40 32 L54 40 L66 34 L80 41 V60 H0Z" class="f1"/><path d="M0 52 L18 46 L34 50 L50 44 L66 49 L80 46 V60 H0Z" class="f2"/><path d="M0 56 L30 53 L56 55 L80 52 V60 H0Z" class="f3"/>',
  sky: '<path d="M14 50 Q40 6 66 50" class="arcp"/><circle cx="52" cy="24" r="4" class="sun"/><path d="M0 50 H80" class="hzn"/><rect y="50" width="80" height="10" class="f3"/>',
  mosque: '<rect y="54" width="80" height="6" class="f3"/><path d="M42 54 V46 H66 V54Z M44 46 a10 10 0 0 1 20 0Z M53.5 36 h1 v-3 h-1Z M38 54 V30 h3 V54Z M37.5 30 h4 l-2 -4Z M68 54 V34 h3 V54Z M67.5 34 h4 l-2 -4Z" class="f3"/>',
  dunes: '<path d="M0 44 Q20 38 40 45 T80 40 V60 H0Z" class="f1"/><path d="M0 52 Q24 46 46 53 T80 49 V60 H0Z" class="f2"/><path d="M58 48 v-10 M58 38 l-6 3 M58 38 l6 3 M58 38 l-4 -3 M58 38 l4 -3" class="palmp"/><path d="M0 57 Q40 53 80 56 V60 H0Z" class="f3"/>',
  mountains: '<path d="M0 44 L18 22 L30 34 L46 14 L62 32 L80 24 V44Z" class="f1"/><rect y="44" width="80" height="16" class="wat"/><path d="M0 44 L18 52 L30 48 L46 56 L62 49 L80 51 V44Z" class="f1 mir"/><path d="M0 58 Q40 55 80 58 V60 H0Z" class="f3"/>',
  sea: '<rect y="40" width="80" height="20" class="wat"/><path d="M0 40 H80" class="hzn"/><path d="M30 44 h20 M34 48 h12" class="gl"/><path d="M80 60 V30 L72 32 L68 40 L62 44 L58 52 L54 60Z" class="f3"/>',
  forest: '<path d="M0 46 Q40 40 80 44 V60 H0Z" class="f1"/><path d="M8 46 l5 -12 l5 12Z M22 45 l5 -14 l5 14Z M48 44 l5 -12 l5 12Z" class="f2"/><path d="M60 58 l7 -28 l7 28Z M70 58 l6 -22 l6 22Z" class="f3"/><rect y="56" width="80" height="4" class="f3"/>',
  fields: '<path d="M0 42 Q40 39 80 41 V60 H0Z" class="f1"/><rect y="44" width="80" height="16" class="wat"/><path d="M0 48 Q40 46 80 48 M0 53 Q40 51 80 53" class="bund"/><path d="M62 52 v-14 M62 38 l-6 3 M62 38 l6 3 M62 38 l-4 -3 M62 38 l4 -3 M72 52 v-11 M72 41 l-5 3 M72 41 l5 3" class="palmp"/>',
  canyon: '<path d="M38 60 L40 30 H58 L60 60Z M62 60 L64 38 H76 L78 60Z" class="f1"/><path d="M44 60 L46 40 H66 L68 60Z" class="f2"/><path d="M0 56 Q40 52 80 55 V60 H0Z" class="f3"/>'
};
/* Settings ▸ Home-screen widgets (Android app only): how to add one, and what the pictures do (nothing to choose). */
const widgetCards = () => `<p class="note">${t("wg_pics")}</p><p class="note sc-pnote">${t("wg_pnote")}</p>`;
function sceneCards() {
  // the card marked is the picture on the hero now: with "Change every day" on, that is today's, not the last one tapped
  const ph = st.heroKind === "photo", cur = sceneToday(), mark = st.sceneAuto ? t("sc_today") : t("th_chosen");
  const kind = `<div class="seg sc-kind" role="group" aria-label="${esc(t("sc_kind"))}">${["anim", "photo"].map(k => `<button type="button" data-act="herokind" data-k="${k}" aria-pressed="${(ph ? "photo" : "anim") === k}">${t("sc_" + k)}</button>`).join("")}</div>`;
  const photos = `<div class="sc-grid" role="group" aria-label="${esc(t("sc_photo"))}">${PHOTOS.map(k => `<button type="button" class="sc-card ph" data-act="setphoto" data-k="${k}" aria-pressed="${cur === k}">
    <img class="sc-img" src="assets/heroes-img/${k}-s.webp" alt="" loading="lazy" decoding="async" width="160" height="90">
    <span class="th-name">${t("ph_" + k)}</span><span class="th-state">${cur === k ? CHECK + mark : ""}</span></button>`).join("")}</div><p class="note sc-pnote">${t("ph_note")}</p>`;
  const auto = `<div class="sc-auto"><div><span>${t("sc_auto")}</span><small class="muted">${t("sc_auto_d")}</small></div><button type="button" class="switch" role="switch" data-act="sceneauto" aria-checked="${!!st.sceneAuto}" aria-label="${esc(t("sc_auto"))}"></button></div>`;
  if (ph) return kind + auto + photos;
  return kind + auto + `<div class="sc-grid" role="group" aria-label="${esc(t("scene"))}">${SCENES.map(k => `<button type="button" class="sc-card" data-act="setscene" data-k="${k}" aria-pressed="${cur === k}">
    <svg class="sc-prev" viewBox="0 0 80 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="80" height="60" class="skyb"/>${SC_PREV[k]}</svg>
    <span class="th-name">${t("sc_" + k)}</span><span class="th-state">${cur === k ? CHECK + mark : ""}</span></button>`).join("")}</div>`;
}
function vSettings() {
  const segb = (act, cur, opts) => `<div class="seg">${opts.map(([k, l]) => `<button type="button" data-act="${act}" data-k="${k}" aria-pressed="${String(cur) === String(k)}">${l}</button>`).join("")}</div>`;
  return `<div class="page-head">${back()}<h2>${t("settings")}</h2></div>
  <ul class="card set">
    <li class="set-block" id="set-lang"><span class="lb">${t("language")}</span>${segb("setlang", st.lang, [["en", '<span lang="en">English</span>'], ["bn", '<span lang="bn">বাংলা</span>']]).replace('class="seg"', `class="seg lang-seg" role="group" aria-label="${esc(t("language"))}"`)}${bn() ? "" : `<div class="lang-var"><span class="note">${t("lang_h")}</span>${segb("setlang", LOC.variant(st.loc), LOC.VARIANTS.filter(x => x.lang === "en").map(x => [x.id, `<span lang="${x.id}">${esc(x.label.replace(/^English \((.*)\)$/, "$1"))}</span>`]))}</div>`}</li>
    <li><span class="lb">${t("md_match")}<small>${t(st.mode === "system" ? "md_match_on" : "md_match_off")}</small></span><button type="button" class="switch" role="switch" data-act="matchmode" aria-checked="${st.mode === "system"}" aria-label="${esc(t("md_match"))}"></button></li>
    <li class="set-block"><span class="lb">${t("scene")}<small>${t("scene_h")}</small></span>${sceneCards()}</li>
    ${NATIVE ? `<li class="set-block" id="set-wg"><span class="lb">${t("wg_set")}<small>${t("wg_set_h")}</small></span>${widgetCards()}</li>` : ""}
    <li class="set-block"><span class="lb">${t("glass")}<small>${t("glass_h")}</small></span>${glassSlider()}</li>
    <li><span class="lb">${t("motion")}<small>${t("motion_h")}</small></span><div style="width:100%">${segb("setmotion", st.motion, MOTION.map(k => [k, t("mo_" + k) + (k === moRec() ? `<span class="rec">${t("mo_rec")}</span>` : "")]))}${andVer() ? `<small class="mo-rec">${t("mo_rec_h").replace("{v}", num(andVer())).replace("{m}", t("mo_" + moRec()))}</small>` : ""}</div></li>
    <li><span class="lb">${t("location")}<small>${esc(cname(city()))}</small></span><button type="button" class="btn ghost" data-act="loc">${t("change")}</button></li>
  </ul>
  <p class="eyebrow">${t("sv_head")}</p>
  <ul class="card set">
    <li><span class="lb">${t("vib")}<small>${t("vib_h")}</small></span><div style="width:100%">${segb("setvib", st.vib, VIBS.map(k => [k, t("vb_" + k)]))}</div></li>
    <li><span class="lb">${t("snd")}<small>${t("snd_h")}</small></span><button type="button" class="switch" role="switch" data-act="snd" aria-checked="${!!st.snd}" aria-label="${esc(t("snd"))}"></button></li>
    <li class="set-block"><span class="lb">${t("snd_k")}<small>${t("snd_k_h")}</small></span><div class="amb-kinds" role="group" aria-label="${esc(t("snd_k"))}">${(SND ? SND.TOUCH : []).map(k => `<button type="button" class="chip" data-act="sndk" data-k="${k}" aria-pressed="${st.sndK === k}">${t("tk_" + k)}</button>`).join("")}</div></li>
    ${xSlider("vol", t("vol"))}
    <li><p class="note" id="snd-prof">${sndProfile()}</p></li>
  </ul>
  <p class="eyebrow">${t("nf_head")}</p>
  <ul class="card set">
    ${["pray", "forb", "thu"].map(k => `<li><span class="lb">${t("nf_" + k)}<small>${t("nf_" + k + "_h")}</small></span><button type="button" class="switch" role="switch" data-act="nf" data-k="${k}" aria-checked="${!!st.nf[k]}" aria-label="${esc(t("nf_" + k))}"${nfCan() ? "" : " disabled"}></button></li>`).join("")}
    <li class="set-sub"><p class="th-h">${t("nf_nafl")}</p></li>
    ${["tahajjud", "duha"].map(k => `<li><span class="lb">${t("nf_" + k)}<small>${t("nf_" + k + "_h")}</small></span><button type="button" class="switch" role="switch" data-act="nf" data-k="${k}" aria-checked="${!!st.nf[k]}" aria-label="${esc(t("nf_" + k))}"${nfCan() ? "" : " disabled"}></button></li>`).join("")}
    ${NATIVE ? `<li class="set-block"><span class="lb">${t("nf_snd")}<small>${t("nf_snd_h")}</small></span><div class="amb-kinds" role="group" aria-label="${esc(t("nf_snd"))}">${NF_SND.map(k => `<button type="button" class="chip" data-act="nfsnd" data-k="${k}" aria-pressed="${st.nfSnd === k}">${t("ns_" + k)}</button>`).join("")}</div></li>` : ""}
    <li><p class="note">${nfCan() ? (NATIVE ? t("nf_app").replace("{n}", num(NF_DAYS)) : t("nf_web")) : t("nf_unsup")}</p></li>
    ${NATIVE && nfAny() ? `<li class="set-block" id="nf-exact">${nfLate() ? (([m, a, l]) => `<p class="note" role="note">${t(m)}</p><button type="button" class="btn" data-act="${a}">${t(l)}</button>`)(nfFix()) : nfExact ? `<p class="note">✓ ${t("nf_ok")}</p>` : ""}<p class="note">${t("nf_tip")}</p><button type="button" class="linkish" data-act="nfphone">${t("nf_held_b")}</button></li>` : ""}
  </ul>
  <p class="eyebrow">${t("ptimes")}</p>
  <ul class="card set">
    <li><label for="method">${t("method")}<select id="method" class="field" style="margin-top:6px">${Object.entries(METHODS).map(([k, m]) => `<option value="${k}"${k === st.method ? " selected" : ""}>${esc(L(m).name)}</option>`).join("")}</select></label></li>
    <li><span class="lb">${t("asrm")}</span><div style="width:100%">${segb("setasr", st.asr, [["1", t("std")], ["2", t("hanafi")]])}</div></li>
    <li><span class="lb">${t("hadj")}<small>${t("hadjh")}</small></span><button type="button" class="icon-btn" data-act="hadj" data-d="-1" aria-label="−1">−</button><b class="tnum" style="min-width:2.5ch;text-align:center">${num((st.hadj > 0 ? "+" : "") + st.hadj)}</b><button type="button" class="icon-btn" data-act="hadj" data-d="1" aria-label="+1">+</button></li>
  </ul>
  <p class="eyebrow">${t("reading")}</p>
  <ul class="card set">
    ${xSlider("ar-size", t("arsize"), "", `<p class="ar xs-prev" lang="ar" aria-hidden="true">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>`)}
    <li><span class="lb">${t("showtl")}<small>${t("showtlh")}</small></span><button type="button" class="switch" role="switch" data-act="tl" aria-checked="${st.tl}" aria-label="${esc(t("showtl"))}"></button></li>
    <li><span class="lb">${t("gl_set")}<small>${t("gl_seth")}</small></span><button type="button" class="switch" role="switch" data-act="gloss" aria-checked="${st.gloss}" aria-label="${esc(t("gl_set"))}"></button></li>
  </ul>
  <ul class="card set"><li><span class="lb">${t("offline")}<small>${t(NATIVE ? "offlineapp" : "offlineh")}</small></span>${NATIVE ? `<span class="note">✓ ${t("inapp")}</span>` : (() => { let done = false; try { done = offlineSaved(); } catch (x) {} return `<button type="button" class="btn ghost" data-act="savequran">${done ? "✓ " + t("savedq") : t("saveq")}</button>`; })()}</li>${!NATIVE && offlineStale() ? `<li><p class="note" role="note">${t("q_resave")}</p></li>` : ""}</ul>
  <ul class="card set"><li><span class="lb">${t("resetall")}<small>${t("resetallh")}</small></span><button type="button" class="btn ghost warn" data-act="wipe" id="wipe">${t("reset")}</button></li></ul>`;
}
function vAbout() {
  const E = bn() ? [
    ["আরবি পাঠ", "উসমানি লিপি, নোবেল কুরআন এনসাইক্লোপিডিয়া (quranenc.com), quran-json প্যাকেজের মাধ্যমে (CC BY-SA 4.0)।"],
    ["বাংলা অনুবাদ", "ড. আবু বকর মুহাম্মাদ যাকারিয়া, সংস্করণ ১.১.১ (২২ মে ২০২১), প্রকাশক QuranEnc.com। অনুবাদ ও টীকা অপরিবর্তিতভাবে দেওয়া হয়েছে। QuranEnc-এর শর্ত: বিষয়বস্তুতে কোনো পরিবর্তন নয়; প্রকাশক ও উৎস উল্লেখ; সংস্করণ নম্বর উল্লেখ; সর্বশেষ সংস্করণে আপডেট; অনুপযুক্ত বিজ্ঞাপন নয়।"],
    ["ইংরেজি অনুবাদ (আজকের আয়াত, আয়াতুল কুরসি)", "রুওয়াদ ট্রান্সলেশন সেন্টার (রাবওয়াহ দাওয়াহ অ্যাসোসিয়েশন, ইসলামিক কনটেন্ট সার্ভিস অ্যাসোসিয়েশন ইন ল্যাঙ্গুয়েজেস ও IslamHouse.com-এর সহযোগিতায়), ইংরেজি অনুবাদ, সংস্করণ ১.০.২২, প্রকাশক QuranEnc.com। সহজ আধুনিক ইংরেজি; আজকের আয়াত ও আয়াতুল কুরসিতে ব্যবহৃত, পাঠ ও অনুবাদকের টীকা QuranEnc-এর শর্ত অনুযায়ী অপরিবর্তিত। কুরআন পাঠকে পিকথল ব্যবহৃত হয়।"],
    ["কুরআন শিখি ও কুরআনের কাহিনি", "এই অ্যাপের জন্য লেখা খসড়া টীকা ও পুনর্কথন, যে আয়াত থেকে এসেছে তার সঙ্গে যুক্ত; মাক্কি/মাদানি শ্রেণিবিন্যাস Tanzil Quran Metadata 1.0 (CC BY 3.0) থেকে; কাহিনির হাদিস সহিহ বুখারি ও সহিহ মুসলিম থেকে, sunnah.com-এ যাচাই করা। প্রতিটি কাহিনির শুরুর পূর্ণ পুনর্কথন শুধু উল্লিখিত অংশগুলো জুড়ে দেয়। এখনো কোনো যোগ্য আলেম যাচাই করেননি।"],
    ["কুরআনের শব্দ", "বারবার আসা ১৩৯টি শব্দ। বাংলা মানে ড. যাকারিয়ার অনুবাদ থেকে আর ইংরেজি মানে রুওয়াদ অনুবাদ থেকে হুবহু নেওয়া, প্রতিটার সঙ্গে আয়াত দেওয়া আছে। কোন শব্দ কতবার আর কোথায় এসেছে, তা কাইস ডিউকসের Quranic Arabic Corpus 0.4 থেকে (corpus.quran.com, GNU General Public License); শুধু সংখ্যা আর অবস্থান ব্যবহার করা হয়েছে। আরবি শব্দের সঙ্গে অনুবাদের শব্দ মেলানো, উদাহরণের আয়াত বাছাই আর “শুনতে যেমন” লেখা এই অ্যাপের জন্য করা। কোনো যোগ্য আলেম এখনো যাচাই করেননি।"],
    ["৯৯ নাম — গল্প", "প্রতিটি নামের জন্য একটি দৈনন্দিন গল্প, এই অ্যাপের জন্য শেখানোর উদাহরণ হিসেবে লেখা। প্রতিটি গল্প নামটির সূত্রভিত্তিক ব্যাখ্যা অনুসরণ করে এবং উদাহরণ হিসেবে চিহ্নিত, কোনো সূত্র বা ফতোয়া নয়। এখনো কোনো যোগ্য আলেম যাচাই করেননি।"],
    ["আরও দোয়া (Face 7.2)", "বারোটি ছোট দোয়া যোগ করা হয়েছে; আরবি পাঠ ও রেফারেন্স sunnah.com-এ যাচাই করা (দুই সহিহের বাইরের সংকলনের মান দেখানো হয়েছে)। অর্থ ও উচ্চারণ এই অ্যাপের জন্য লেখা।"],
    ["ইংরেজি ব্যাখ্যা (আজকের আয়াত)", "আল-মুখতাসার ফি তাফসিরিল কুরআনিল কারিম, তাফসির সেন্টার ফর কুরআনিক স্টাডিজ, ইংরেজি সংস্করণ, প্রকাশক QuranEnc.com। এই সংস্করণের কোনো সংস্করণ নম্বর QuranEnc দেয়নি; আজকের আয়াতের ২৬৭টি আয়াতের ব্যাখ্যা ১৮ অক্টোবর ২০২৬ তারিখে সংগ্রহ করে অপরিবর্তিতভাবে দেখানো হয় (শুরুর আয়াত নম্বর লুকানো)। এটি প্রকাশিত তাফসির—কুরআনের অনুবাদও নয়। সংবেদনশীল বিষয়ের কয়েকটি ব্যাখ্যার সঙ্গে এই অ্যাপের লেখা ছোট সম্পাদকীয় টীকা আছে। ইংরেজি ভাষা বেছে নিলে দেখা যায়। এই অ্যাপের জন্য কোনো যোগ্য আলেম যাচাই করেননি। একই QuranEnc শর্ত প্রযোজ্য।"],
    ["বাংলা সংক্ষিপ্ত তাফসির", "আল-মুখতাসার ফি তাফসিরিল কুরআনিল কারিম, তাফসির সেন্টার ফর কুরআনিক স্টাডিজ, বাংলা সংস্করণ ১.০.০ (১৫ অক্টোবর ২০২০), প্রকাশক QuranEnc.com। এটি ব্যাখ্যা, কুরআনের অনুবাদ নয়; প্রকাশিত রূপেই দেওয়া হয়েছে। পুরোনো বাংলা ফন্ট-এনকোডিংয়ের কিছু অক্ষর শুধু দেখানোর সময় ঠিক করা হয়। একই শর্ত প্রযোজ্য।"],
    ["ইংরেজি অনুবাদ", "মারমাডিউক পিকথল, The Meaning of the Glorious Koran, ১৯৩০ সালের প্রথম সংস্করণ, পাবলিক ডোমেইন। ডিজিটাল ভিত্তি-পাঠ Tanzil (tanzil.net) থেকে, fawazahmed0/quran-api-এর মাধ্যমে; ৩৯৩টি আয়াত প্রথম সংস্করণের তিনটি কপির সঙ্গে মিলিয়ে ১৯৩০ সালের শব্দে ফেরানো হয়েছে (data/quran/en-corrections.json, docs/translation-audit.md)। আধুনিক বানান ও ডিজিটাল পাঠের যতিচিহ্ন রাখা হয়েছে।"],
    ["আল্লাহর ৯৯ নাম", "তাফসিরে সাদি, তাফসিরে ইবনে কাসির (সংক্ষিপ্ত ইংরেজি), সহিহ বুখারি, সহিহ মুসলিম, তিরমিযি, আবু দাউদ, ইবনে মাজাহ এবং একটি গবেষণা প্রবন্ধ থেকে। প্রতিটি নামের ব্যাখ্যার শেষে ব্যবহৃত সূত্র ও পর্যালোচনার অবস্থা দেওয়া আছে। কোনো ব্যাখ্যাই এখনো কোনো যোগ্য আলেম যাচাই করেননি।"],
    ["হাদিস", "৪০টি হাদিস, সবগুলো সহিহ বুখারি বা সহিহ মুসলিম থেকে। আরবি পাঠ, ইংরেজি ও বাংলা অনুবাদ, মান ও সূত্রনির্দেশ HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths) থেকে অপরিবর্তিতভাবে নেওয়া; প্রতিটি সূত্র sunnah.com-এ মিলিয়ে দেখা হয়েছে। HadeethEnc-এর শর্ত: বিষয়বস্তুতে কোনো পরিবর্তন নয়; প্রকাশক ও উৎস উল্লেখ; সর্বশেষ সংস্করণে আপডেট; অনুপযুক্ত বিজ্ঞাপন নয়। বিভাগগুলো এই অ্যাপের বাছাই।"],
    ["ইমাম নববীর চল্লিশ হাদিস", "ইমাম নববীর ৪২টি হাদিস, তাঁর নিজের ক্রমানুসারে, সাধারণ সংগ্রহ থেকে আলাদা। আরবি পাঠ, অনুবাদ, তাখরিজ ও মান HadeethEnc.com থেকে অপরিবর্তিত (১৮ অক্টোবর ২০২৬ সংগৃহীত); নম্বর ও আরবি পাঠ sunnah.com/nawawi40-এর সাথে মিলিয়ে দেখা হয়েছে। হাসান বা শুধু ইমাম নববীর দেওয়া মানের ৯টি হাদিস পর্যালোচনার জন্য চিহ্নিত। কোনো যোগ্য আলেম যাচাই করেননি।"],
    ["নিষিদ্ধ সময়ের সতর্কতা", "সহিহ মুসলিম ৮৩১, সহিহ বুখারি ৫৮৬ এবং শাইখ ইবনে বাযের ফতোয়া ১৮৪৯৫ (binbaz.org.sa) অনুযায়ী; সূর্যোদয়, মধ্যাহ্ন ও সূর্যাস্তের সময় এই অ্যাপ আপনার অবস্থান থেকে হিসাব করে। মিনিটের সীমাগুলো আনুমানিক।"],
    ["আজকের আয়াত", "১৮০ দিনের একটি নির্দিষ্ট তালিকা (১ জানুয়ারি ২০২৬ থেকে গণনা), প্রতিটি আয়াত আগের আয়াত ও আল-মুখতাসার তাফসিরের সঙ্গে মিলিয়ে বাছাই করা; প্রয়োজনে প্রেক্ষাপট টীকা দেওয়া আছে। কোনো যোগ্য আলেম এখনো যাচাই করেননি।"],
    ["নামাজ শিক্ষা", "sunnah.com-এ যাচাই করা হাদিস এবং হানাফি ও শাফিই ফতোয়া উত্তর (IslamQA.org), ইসলামওয়েব ও ইসলামকিউএ থেকে সংক্ষেপিত। এটি ফতোয়া নয়, এবং এখনো কোনো যোগ্য আলেম যাচাই করেননি।"],
    ["আজকের কার্ডের ছবি", "বারোটা ছবি (সেটিংস → নামাজের ছবি → ছবি) এই অ্যাপের জন্য নভেম্বর ২০২৬-এ বানানো: সাতটা Figma-য়, পাঁচটা Picsart-এ। এগুলো কোনো আসল জায়গার ছবি নয়।"],
    ["উইজেটের ছবি", "Android হোম স্ক্রিন উইজেটের পেছনের ২১টা ছবি (প্রতিটা উইজেটের নিজের সাতটা) এই অ্যাপের জন্য নভেম্বর ২০২৬-এ Picsart-এ বানানো। এগুলো কোনো আসল জায়গার ছবি নয়।"],
    ["লোগো", "মিহরাব-আকৃতির খোলা দরজায় উদীয়মান সূর্য—এই অ্যাপের জন্য আঁকা মৌলিক ভেক্টর ছবি (brand/ ফোল্ডার)।"],
    ["ফন্ট", "হিন্দ শিলিগুড়ি, শেহেরাজাদ নিউ ও তিরো বাংলা, SIL Open Font License 1.1, এই অ্যাপের সঙ্গেই সংযুক্ত।"],
    ["আইকন", "সেকশনের আইকন Islamicons (নুরেদ্দিন হাজি) আর Phosphor Icons থেকে, দুটোই MIT লাইসেন্স, অ্যাপের সঙ্গেই সংযুক্ত।"]
  ] : [
    ["Arabic text", "Uthmani script from the Noble Qur'an Encyclopedia (quranenc.com), via the quran-json package (CC BY-SA 4.0)."],
    ["Bangla translation", "Dr. Abu Bakr Muhammad Zakaria, version 1.1.1 (22 May 2021), published by QuranEnc.com. Translation and footnotes are included unchanged. QuranEnc's terms: no change to the content; credit the publisher and source; state the version; update to the latest version; no inappropriate advertising."],
    ["English translation", "Marmaduke Pickthall, The Meaning of the Glorious Koran, 1930 first edition, public domain. Digital base text from Tanzil (tanzil.net) via fawazahmed0/quran-api; 393 verses are restored to the 1930 wording, checked against three copies of the first edition (data/quran/en-corrections.json, docs/translation-audit.md). Modern spellings and the digital text's punctuation are kept. Older words can be explained with Settings → Explain older English words; the explanations are not part of the translation."],
    ["English translation (Verse for today, verses on Today, reminders, Ayat al-Kursi)", "Rowwad Translation Center (with the Rabwah Dawah Association, the Islamic Content Service Association in Languages and IslamHouse.com), English Translation, version 1.0.22, published by QuranEnc.com (quranenc.com/en/browse/english_rwwad). Plain modern English, used for the Verse for today, the verses at the top of Today and the Qur'an page, prayer reminders, widgets and Ayat al-Kursi; text and translators' notes shown unchanged under QuranEnc's terms. The Qur'an reader uses Pickthall."],
    ["Qur'an study and Qur'an Stories", "Draft notes and retellings written for this app, tied to the verses they come from; Meccan/Medinan from Tanzil Quran Metadata 1.0 (CC BY 3.0); story narrations from Sahih al-Bukhari and Sahih Muslim, checked on sunnah.com. The complete retelling at the top of each story only joins its referenced parts. Not yet reviewed by a qualified scholar."],
    ["Qur'an words", "139 words that come again and again. English meanings are copied from the Rowwad translation and Bangla meanings from Dr. Zakaria's (both above), each with the verse it comes from. How often and where each word comes is from the Quranic Arabic Corpus, version 0.4, by Kais Dukes (corpus.quran.com, GNU General Public License); only counts and positions are used. Matching each Arabic word to its translated word, choosing the example verses and the “sounds like” spellings were done for this app. Not reviewed by a qualified scholar."],
    ["99 Names — stories", "One everyday story for each name, written for this app as a teaching example. Each follows the sourced explanation of its name and is labelled as an illustration, not a source or a ruling. Not yet reviewed by a qualified scholar."],
    ["More duas (Face 7.2)", "Twelve short duas added with their Arabic and references checked on sunnah.com (gradings shown for collections outside the two Sahihs). Meanings and transliterations were written for this app."],
    ["English explanation (Verse for today)", "Al-Mukhtasar in Interpreting the Noble Quran, Tafsir Center for Quranic Studies, English edition, published by QuranEnc.com. QuranEnc lists no version number for this edition; the texts for the 267 verses of the Verse for today were retrieved on 18 October 2026 and are shown unchanged (the leading verse number is hidden). It is published commentary, not a translation of the Qur'an. A few explanations that touch on sensitive matters carry a short editorial note written for this app. Not independently reviewed by a qualified scholar for this app. The same QuranEnc terms apply."],
    ["Bangla short explanation", "Al-Mukhtasar in Interpreting the Noble Quran, Tafsir Center for Quranic Studies, Bengali version 1.0.0 (15 October 2020), published by QuranEnc.com. It is an explanation, not a translation of the Qur'an, and is shown as published; some characters left over from an old Bangla font encoding are repaired on display only. The same QuranEnc terms apply."],
    ["99 Names", "From Tafsir al-Sa'di, Tafsir Ibn Kathir (abridged English), Sahih al-Bukhari, Sahih Muslim, at-Tirmidhi, Abu Dawud, Ibn Majah and one journal article. Each explanation ends with the sources it used and its review status. None has yet been independently reviewed by a qualified scholar."],
    ["Hadith", "40 narrations, all from Sahih al-Bukhari or Sahih Muslim. Arabic text, English and Bangla translations, grading and attribution are reproduced unchanged from HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths); every reference was checked on sunnah.com. HadeethEnc's terms: no change to the content; credit the publisher and source; update to the latest version; no inappropriate advertising. The categories were chosen for this app."],
    ["An-Nawawi's Forty Hadith", "All 42 narrations of Imam an-Nawawi's collection, in his own numbering and kept apart from the general library. Arabic text, translations, takhrij and grades are reproduced unchanged from HadeethEnc.com (retrieved 18 October 2026); numbers and Arabic were checked against sunnah.com/nawawi40. Nine narrations with a Hasan grade or an-Nawawi's own grade are flagged for review. Not reviewed by a qualified scholar."],
    ["Prohibited-time notes", "Based on Sahih Muslim 831, Sahih al-Bukhari 586 and Shaykh Ibn Baz's fatwa 18495 (binbaz.org.sa); sunrise, solar noon and sunset are calculated by the app for your location. The minute margins are approximations."],
    ["Verse for today", "A fixed 180-day schedule (counted from 1 January 2026). Each passage was read with the verses before it and the Al-Mukhtasar tafsir, and a context note is shown where the passage needs one. Not yet reviewed by a qualified scholar."],
    ["Prayer guide", "Summarised from hadith checked on sunnah.com and from Hanafi and Shafi'i fatwa answers (IslamQA.org), IslamWeb and IslamQA.info. It is not a fatwa and has not yet been independently reviewed by a qualified scholar."],
    ["Pictures for the Today card", "The twelve pictures (Settings → Picture behind the prayer → Pictures) were made for this app in November 2026: seven in Figma and five in Picsart. They are not photographs of real places."],
    ["Pictures for the widgets", "The 21 pictures behind the Android home-screen widgets (seven for each widget) were made for this app in Picsart in November 2026. They are not photographs of real places."],
    ["Logo", "A mihrab-shaped open doorway framing a rising sun: original vector artwork drawn for this app (brand/ folder)."],
    ["Fonts", "Hind Siliguri, Scheherazade New and Tiro Bangla, SIL Open Font License 1.1, bundled with the app."],
    ["Icons", "Section icons from Islamicons by Nureddin Haji and Phosphor Icons, both MIT License, bundled with the app (licences in assets/icons-licenses)."]
  ];
  return `<div class="page-head">${back()}<h2>${t("about")}</h2></div>
  <section class="card pad" style="display:grid;gap:10px">${t("aboutbody").split("\n").map(p => `<p>${esc(p)}</p>`).join("")}</section>
  <section class="card pad"><h3 class="sec-title">${t("qcredit")}</h3><dl class="credits">${E.map(([k, v]) => `<div><dt>${esc(sp(k))}</dt><dd>${esc(sp(v))}</dd></div>`).join("")}</dl>
  <p class="note" style="margin-top:8px"><a href="data/quran/editions.json" target="_blank" rel="noopener">editions.json</a> · <a href="https://quranenc.com/en/browse/bengali_zakaria" target="_blank" rel="noopener noreferrer">QuranEnc.com</a> · <a href="https://quranenc.com/en/browse/bengali_mokhtasar" target="_blank" rel="noopener noreferrer">Al-Mukhtasar</a> · <a href="https://tanzil.net/trans/" target="_blank" rel="noopener noreferrer">Tanzil</a></p></section>
  <p class="note">Islam Everyday · ${t("version")} ${num(APPV)}</p>`;
}
/* Terms of Use and Privacy Policy (assets/legal.js). Plain sections; the contact link is the public GitHub Issues page. */
/* Footer on every page: copyright and the legal links, so the policies are always one tap away. */
const siteFoot = () => `<footer class="site-foot"><span>© ${num(2026)} Simply Made Studio</span><button type="button" class="linkish" data-act="go" data-tab="more" data-sub="privacy">${t("privacy")}</button><button type="button" class="linkish" data-act="go" data-tab="more" data-sub="terms">${t("terms")}</button><button type="button" class="linkish" data-act="go" data-tab="more" data-sub="about">${t("about")}</button></footer>`;
/* Feedback (Oct 2026): by email, no server. Each link opens the user's email app with a message ready to send; nothing
   leaves the device until they press Send. The message carries only what is listed in fb_privacy: never location or records. */
const APPV = "1.2.2", FB_TO = () => ["samiiiur", "yahoo.com"].join("@"); // used only inside the mailto link, never shown
const fbDevice = () => { const u = navigator.userAgent || "";
  const os = /iphone/i.test(u) ? "iPhone" : /ipad/i.test(u) || (/macintosh/i.test(u) && navigator.maxTouchPoints > 1) ? "iPad" : /android/i.test(u) ? "Android" : /windows/i.test(u) ? "Windows" : /mac os/i.test(u) ? "Mac" : /linux|cros/i.test(u) ? "Linux" : "";
  const br = /SamsungBrowser/.test(u) ? "Samsung Internet" : /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox|FxiOS/.test(u) ? "Firefox" : /Chrome|CriOS/.test(u) ? "Chrome" : /Safari/.test(u) ? "Safari" : "";
  return (phone() ? "Phone" : "Computer") + (os || br ? ` (${[os, br].filter(Boolean).join(", ")})` : "") + (standalone() ? ", installed app" : ""); };
function fbMail(type, item) {
  const L = { mistake: "Mistake", problem: "Problem", idea: "Idea", other: "Message" }[type];
  const lines = [];
  if (item) { lines.push("Item: " + item.what + " - " + item.title); if (item.ref) lines.push("Reference: " + item.ref); if (item.link) lines.push("Link: " + item.link); }
  lines.push("Language: " + (st.lang === "bn" ? "Bangla" : "English"), "App version: " + APPV, "Device: " + fbDevice(), "", "----", t("fb_ask_" + type), "", "");
  const subj = "[Islam Everyday] " + L + (item ? ": " + item.title : "");
  return `mailto:${FB_TO()}?subject=${encodeURIComponent(subj.slice(0, 140))}&body=${encodeURIComponent(lines.join("\r\n"))}`;
}
/* The item a share sheet is showing, for a "Report a mistake" email. */
function fbItem(kind, o) {
  const ref = Array.isArray(o.ref) ? o.ref.join("; ") : (o.ref || "");
  return { what: { dua: "Dua", name: "Name of Allah", hadith: "Hadith", nawawi: "An-Nawawi's Forty", story: "Story", verse: "Verse" }[kind] || kind,
    title: String(o.title || "").slice(0, 120), ref: String(ref).slice(0, 300), link: shUrl(o.hash) };
}
function vFeedback() {
  const row = (type, icn) => `<li><a href="${esc(fbMail(type))}" data-fb="${type}"><span class="ic ic-fb-${type}">${ic(icn)}</span><span class="grow"><b>${t("fb_" + type)}</b><small>${esc(t("fb_" + type + "_s"))}</small></span>${ic("ext", "chev")}</a></li>`;
  return `<div class="page-head">${back()}<h2>${t("feedback")}</h2></div>
  <section class="card pad fb-intro"><p>${t("fb_intro")}</p></section>
  <ul class="card menu fb-menu">${row("mistake", "flag")}${row("problem", "bug")}${row("idea", "bulb")}${row("other", "mail")}</ul>
  <section class="card pad fb-notes">
    <p class="note">${ic("share", "fb-i")}${t("fb_tip")}</p>
    <p class="note">${ic("lock", "fb-i")}${t("fb_privacy")}</p>
    <p class="note"><a href="https://github.com/srn-n/islam-everyday/issues" target="_blank" rel="noopener noreferrer">${t("fb_github")}</a></p>
  </section>`;
}
function vLegal(kind) {
  const l = st.lang === "bn" ? "bn" : "en", secs = LG ? (kind === "terms" ? LG.TERMS : LG.PRIVACY)[l] : [];
  return `<div class="page-head">${back()}<h2>${t(kind)}</h2></div>
  <section class="card pad legal"><p class="note">${esc(t("lg_updated").replace("{d}", LG ? LG.UPDATED[l] : ""))} · ${t("lg_by")}</p>
  ${secs.map(([h, ps]) => `<h3 class="sec-title">${esc(h)}</h3>${ps.map(p => `<p>${esc(p)}</p>`).join("")}`).join("")}
  <p><a href="${LG ? LG.CONTACT : "#"}" target="_blank" rel="noopener noreferrer">${t("lg_contact")}</a><br><small class="note">${t("lg_public")}</small></p></section>`;
}
/* Offline-saved flag: versioned with the service worker's DATA cache (sw.js), so a data update is never reported as saved.
   An older flag means the user had saved an earlier copy that the update replaced. */
const OFFLINE_FLAG = KEY + ".offline.v6", OLD_OFFLINE_FLAGS = [3, 4, 5].map(v => KEY + ".offline.v" + v);
const offlineSaved = () => { try { return localStorage.getItem(OFFLINE_FLAG) === "1"; } catch (x) { return false; } };
const offlineStale = () => { try { return !offlineSaved() && OLD_OFFLINE_FLAGS.some(k => localStorage.getItem(k) === "1"); } catch (x) { return false; } };
/* Ask the service worker to store every surah file so the whole Qur'an works offline. */
function saveQuranOffline(b) {
  const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (!sw) { toast(t("saveqfail")); return; }
  const urls = []; for (const l of ["ar", "en", "bn", "bnt"]) for (let i = 1; i <= 114; i++) urls.push(`data/quran/${l}/${qpad(i)}.json`);
  b.disabled = true; b.textContent = t("savingq").replace("{n}", num(0));
  const on = e => { const m = e.data || {}; if (m.type !== "cache-progress") return; const pct = Math.round(m.done / m.total * 100);
    const el = document.querySelector('[data-act="savequran"]');
    if (el) el.textContent = m.done >= m.total ? "✓ " + t("savedq") : t("savingq").replace("{n}", num(pct));
    if (m.done >= m.total) { navigator.serviceWorker.removeEventListener("message", on);
      if (m.failed) { if (el) { el.disabled = false; el.textContent = t("saveq"); } toast(t("q_savefail")); return; }
      try { localStorage.setItem(OFFLINE_FLAG, "1"); for (const k of OLD_OFFLINE_FLAGS) localStorage.removeItem(k); } catch (x) {} toast(t("savedq")); } };
  navigator.serviceWorker.addEventListener("message", on);
  sw.postMessage({ type: "cache-data", urls });
}

/* ---------------- location sheet ---------------- */
/* Nov 2026: grouped by region, then country. Search matches the city or the country, in either language. The region
   with the chosen city comes first. */
function locSheet(filter = "") {
  const raw = filter.trim(), q = raw.toLowerCase(), cur = city(), here = COUNTRIES[cur.g] ? COUNTRIES[cur.g].r : null;
  const hit = c => { if (!q) return true; const k = COUNTRIES[c.g] || { en: "", bn: "" }; return c.en.toLowerCase().includes(q) || c.bn.includes(raw) || k.en.toLowerCase().includes(q) || k.bn.includes(raw); };
  const regs = REGIONS.slice().sort((a, b) => (b[0] === here) - (a[0] === here));
  const opts = regs.map(([r, en, bnn]) => {
    const body = Object.keys(COUNTRIES).filter(cc => COUNTRIES[cc].r === r).map(cc => {
      const cs = CITIES.filter(c => c.g === cc && hit(c)); if (!cs.length) return "";
      return `<p class="loc-cc">${esc(L(COUNTRIES[cc]))}</p>` + cs.map(c => `<button type="button" class="opt" data-act="city" data-id="${c.id}" aria-pressed="${st.city === c.id}">${esc(L(c))}${st.city === c.id ? " ✓" : ""}</button>`).join("");
    }).join("");
    return body ? `<p class="group">${esc(bn() ? bnn : en)}</p>` + body : "";
  }).join("");
  return opts || `<p class="note" style="padding:12px 4px">${t("none")}</p>`;
}
function openLoc() {
  openSheet(`<h3>${t("chooseloc")}</h3>
  <div style="display:grid;gap:10px;margin-top:12px"><button type="button" class="btn soft" data-act="gps">${ic("locate")}${t("usegps")}</button>
  <div class="search">${ic("search")}<input id="c-search" class="field" type="search" autocomplete="off" placeholder="${esc(t("csearch"))}" aria-label="${esc(t("csearch"))}"></div></div>
  <div id="city-list">${locSheet()}</div>`);
}
function locate() {
  if (!navigator.geolocation) { toast(t("nogeo")); return; }
  toast(t("locating"));
  try {
    navigator.geolocation.getCurrentPosition(p => {
      const zone = (Intl.DateTimeFormat().resolvedOptions().timeZone) || city().zone;
      st.gps = { id: "gps", lat: +p.coords.latitude.toFixed(4), lng: +p.coords.longitude.toFixed(4), zone, en: "My location", bn: "আমার অবস্থান", g: "gps" };
      // 24 Dec 2026: the usual calculation and Asr of the country, as when a city is chosen from the list (someone in
      // Bangladesh who tapped "My location" kept the settings of the city before it)
      const near = CITIES.map(x => [x, (x.lat - st.gps.lat) ** 2 + ((((x.lng - st.gps.lng) % 360 + 540) % 360 - 180) * Math.cos(rad(st.gps.lat))) ** 2]).sort((a, b) => a[1] - b[1])[0], k = near && near[1] < 25 && COUNTRIES[near[0].g];
      if (k && METHODS[k.m]) { st.method = k.m; st.asr = k.a; }
      st.city = "gps"; save(); closeSheet(); render(true); toast(t("locset")); nfSync();
    }, () => toast(t("nogeo")), { enableHighAccuracy: false, timeout: 12000, maximumAge: 6e5 });
  } catch (e) { toast(t("nogeo")); }
}

/* ---------------- desktop ---------------- */
let sideNext = null;
const SIDE = [["today", "today", "today"], ["study_nav", "quran", "quran"], ["stories_nav", "stories", "quran/stories"], ["words_nav", "words", "quran/words"], ["duas", "duas", "more/duas"], null,
  ["guide", "guide", "more/guide"], ["hadith", "hadith", "hadith"], ["calendar", "hcal", "more/calendar"], ["names99", "names", "more/names"], ["women", "women", "more/women"], null,
  ["settings", "gear", "more/settings"], ["dev", "msg", "more/dev"], ["about", "about", "more/about"], ["feedback", "feedback", "more/feedback"]];
/* 17 Nov 2026 (owner, Notion): every page in the app's More list is here too (For women and the developer's note were
   missing); Privacy and Terms are the links under the panel. */
function side() {
  const el = $("side"); if (!el) return;
  el.setAttribute("aria-label", t("sidebar")); // a named landmark, distinct from the reader's surah list
  if (!desk()) { el.innerHTML = ""; sideNext = null; return; }
  const s = snapshot(); sideNext = Object.assign({ day: s.p.day }, s.next);
  el.innerHTML = `<button type="button" class="brand" data-act="home" aria-label="${esc(t("brand"))}">${LOGO}<b>${t("brand")}</b></button>
  <nav class="side-nav" aria-label="${esc(t("sections"))}">${SIDE.map(x => { if (!x) return "<hr>"; const [tab, sub] = x[2].split("/"); const on = R.tab === tab && (tab === "more" ? (R.sub || null) === (sub || null) : tab === "quran" ? (/^(stories|words)$/.test(R.sub) ? R.sub : "") === (sub || "") : true); return `<button type="button" data-act="go" data-tab="${tab}"${sub ? ` data-sub="${sub}"` : ""}${on ? ' aria-current="page"' : ""}>${ic(x[1])}<span>${t(x[0])}</span></button>`; }).join("")}</nav>
  <div class="side-next"><p class="eyebrow">${t("next")}</p><b>${pName(s.next.k, isFriD(s.next.tomorrow ? s.d1 : s.d0))}</b><span class="tnum" id="side-count">${clock((s.next.at - (s.next.tomorrow ? s.d1 : s.d0).base) / 36e5)} · ${s.next.tomorrow ? t("tomorrow") : t("todayl")}</span><small class="note">${esc(cname(s.c))}</small></div>
  <p class="side-legal"><button type="button" class="linkish" data-act="go" data-tab="more" data-sub="privacy">${t("privacy")}</button> · <button type="button" class="linkish" data-act="go" data-tab="more" data-sub="terms">${t("terms")}</button></p>`;
}
function dateLine() {
  const s = snapshot();
  const g = DTF(LT(), { timeZone: s.c.zone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(s.now));
  return g + " · " + hText(hijri(new Date(s.now + (s.now >= s.d0.abs("maghrib") ? 864e5 : 0))));
}
function readerEmpty() {
  const last = st.last && st.last.s ? st.last : null;
  return `<div class="card empty-read"><p class="ar" lang="ar" style="text-align:center;width:100%">${QM.starter[1][0]}</p><h2>${t("pickSurah")}</h2><p class="note">${t("pickSurahH")}</p><button type="button" class="btn" data-act="surah" data-s="${last ? last.s : 1}" data-a="${last ? last.a : 0}">${last ? `${t("cont")}: ${esc(sname(last.s))} ${num(last.s)}:${num(last.a)}` : t("startfat")}</button></div>`;
}
function vQuranDesk() {
  return `<div class="split"><aside class="pane-list" id="pane-list" aria-label="${esc(t("allsurahs"))}">${vQuran()}</aside><section class="pane-read" id="read-pane">${R.surah ? vReader() : readerEmpty()}</section></div>`;
}
function openSurahDesk(s, a) {
  R = Object.assign({}, R, { surah: s, ayah: a });
  try { history.pushState(R, ""); depth++; } catch (e) {}
  post = [];
  const p = $("read-pane"); p.innerHTML = vReader();
  if (!reduce) { p.classList.remove("enter-pane"); void p.offsetWidth; p.classList.add("enter-pane"); }
  document.querySelectorAll("#surah-list .rowlink").forEach(b => { if (+b.dataset.s === s) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  post.forEach(fn => fn());
  if (!a) { const top = p.getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" }); }
}

/* Switching language or English variant keeps the page, its filters and category, the selected date and the
   reading position: the first card or verse in view stays where it was on screen. */
const KEEP_SEL = () => R.tab === "hadith" ? ".hadith" : R.sub === "duas" ? ".dua" : R.tab === "quran" && R.surah ? ".ayah" : R.sub === "names" ? ".name" : null;
function switchLang(apply) {
  nfSync(); // reminders are written in the chosen language
  const sel = KEEP_SEL(), y = scrollY;
  // The item being read: the one across a line a quarter of the way down the screen (below the sticky header).
  const line = Math.max(($("top") ? $("top").getBoundingClientRect().bottom : 0) + 40, innerHeight * 0.25);
  const items = sel ? [...document.querySelectorAll(sel)] : [];
  const keep = items.find(c => { const r = c.getBoundingClientRect(); return r.top <= line && r.bottom > line; }) || items.find(c => c.getBoundingClientRect().top > line - 40) || null;
  const off = keep ? keep.getBoundingClientRect().top : 0;
  const find = () => keep && (keep.id ? $(keep.id) : keep.dataset.i != null ? document.querySelector(`${sel}[data-i="${keep.dataset.i}"]`) : null);
  apply(); save();
  // The Qur'an reader may need to load the other translation first; it returns to this verse once loaded.
  if (keep && sel === ".ayah") { R.ayah = +keep.dataset.a; R.keepOff = off; }
  render(false);
  if (keep && sel !== ".ayah") holdPos(find, off); else if (!keep) scrollTo(0, y);
}
/* Keeps an element at the same place on screen while the new language's fonts and text settle (a Bangla or
   English font can load after the first layout). Stops as soon as the user scrolls or presses a key. */
let holdT = 0;
function holdPos(get, off) {
  const tok = ++holdT;
  const put = () => { if (tok !== holdT) return; const el = get(); if (el) { const d = el.getBoundingClientRect().top - off; if (Math.abs(d) > 1) scrollTo(0, scrollY + d); } };
  const stop = () => { if (tok === holdT) holdT++; ["wheel", "touchstart", "keydown", "pointerdown"].forEach(ev => removeEventListener(ev, stop, true)); };
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(ev => addEventListener(ev, stop, true));
  put(); requestAnimationFrame(put);
  try { document.fonts && document.fonts.ready.then(put); } catch (e) {}
  [120, 300, 700, 1200].forEach(ms => setTimeout(put, ms)); setTimeout(stop, 1300);
}

/* ---------------- reminders (Nov 2026) ----------------
   Five prayer reminders a day, the three sun-based times to avoid voluntary prayer and Thursday's Qur'an line, all
   worked out on the device. App: scheduled NF_DAYS ahead with LocalNotifications and renewed on every open (stable
   ids, so nothing doubles). Website: shown only while the page is open (checked every 15 s). No server. */
const NF_DAYS = 10;
const nfAny = () => !!(st.nf.pray || st.nf.forb || st.nf.thu || st.nf.tahajjud || st.nf.duha);
const nfCan = () => { try { return NATIVE || "Notification" in window; } catch (e) { return false; } };
const nfGranted = () => { try { return "Notification" in window && Notification.permission === "granted"; } catch (e) { return false; } };
/* 29 Nov 2026 (owner): a different verse or hadith about Tahajjud or Duha each day (assets/remind.js). */
const nfNafl = (k, n) => { const x = window.IE_REMIND && window.IE_REMIND.pick(k, n); return x ? " " + heroNote(x) : ""; };
// 24 Dec 2026 (owner): tapping Thursday's reminder opens that verse itself in the Qur'an, so the reminder carries it
const nfVerse = x => x && x.k === "q" ? x.s + ":" + x.a : "";
let nfRing = new Set(); // those due about now (nfPut leaves them to ring)
function nfPlan(days) {
  if (!HR) return [];
  const c = city(), now = Date.now(), p = zoneParts(c.zone, new Date(now)), out = [];
  for (let i = 0; i < days; i++) {
    const [y, m, d] = shiftDay(p.year, p.month, p.day, i), D = dayTimes(c, y, m, d), ok = timesOk(D); if (!ok && !midOk(D)) continue;
    const n = HR.dayNo(y, m, d), tm = D.tm, pd = isPd(dkey(y, m, d));
    /* For women (16 Nov 2026): on a period day the prayer, avoided-time and voluntary-prayer reminders are left out;
       with prayer reminders on (and the gentle ones not turned off), three come instead, at Dhuhr, Asr and Isha time:
       her worth in Islam, a remembrance and a good deed (assets/women.js). They never mention the period. */
    if (pd) {
      if (st.nf.pray && st.wnf !== false && WM) WM.forDay(n).forEach((x, j) => (ok || j < 2) && out.push({ id: n * 16 + 13 + j, at: D.abs(["dhuhr", "asr", "isha"][j]), ch: "gentle", go: "today", title: t("wn_t" + j), body: wNote(x) }));
      if (st.nf.thu && new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 4) out.push({ id: n * 16 + 10, at: D.base + 20 * 36e5, ch: "thu", go: "quran", v: nfVerse(HR.forWeek(n)), title: t("nf_thu_t"), body: heroNote(HR.forWeek(n)) });
      continue;
    }
    if (st.nf.pray) PRAYERS.forEach((k, j) => { if (!ok && (k === "fajr" || k === "isha")) return; const x = heroFor(k, D); out.push({ id: n * 16 + j, at: D.abs(k), ch: "pray", go: "today", title: `${pName(k, isFriD(D))} · ${clock(tm[k])}`, body: x ? heroNote(x) : "" }); });
    if (st.nf.forb) [["fsun", D.abs("sunrise"), tm.sunrise + 0.25], ["fzaw", D.abs("dhuhr") - 6e5, tm.dhuhr], ["fset", D.abs("maghrib") - 9e5, tm.maghrib]]
      .forEach(([w, at, end], j) => out.push({ id: n * 16 + 6 + j, at, ch: "forb", go: "forb", title: t("nf_forb_t"), body: t("nf_forb_b").replace("{w}", t(w)).replace("{e}", clock(end)) }));
    if (st.nf.thu && new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 4) out.push({ id: n * 16 + 10, at: D.base + 20 * 36e5, ch: "thu", go: "quran", v: nfVerse(HR.forWeek(n)), title: t("nf_thu_t"), body: heroNote(HR.forWeek(n)) });
    /* Voluntary prayers (Nov 2026). Tahajjud: when the last third of the night begins (Isha's night from this
       Maghrib to the next Fajr). Duha: halfway from sunrise to Dhuhr, when the sun is well up. */
    if (st.nf.tahajjud && ok) { const D1 = dayTimes(c, ...shiftDay(y, m, d, 1)); if (timesOk(D1)) { const mg = D.abs("maghrib"), fj = D1.abs("fajr"), at = fj - (fj - mg) / 3;
      out.push({ id: n * 16 + 11, at, ch: "nafl", go: "extra", title: t("nf_tahajjud_t"), body: t("nf_tahajjud_b").replace("{f}", clock(D1.tm.fajr)) + nfNafl("NIGHT", n) }); } }
    if (st.nf.duha) { const sr = D.abs("sunrise"), dh = D.abs("dhuhr"); out.push({ id: n * 16 + 12, at: sr + (dh - sr) / 2, ch: "nafl", go: "extra", title: t("nf_duha_t"), body: (window.IE_REMIND ? nfNafl("DUHA", n).slice(1) + " " : "") + t("nf_duha_b").replace("{e}", clock(tm.dhuhr - 0.17)) }); }
  }
  // 24 Dec 2026: on the very minute the app shows (clock() rounds to the nearest minute), not up to half a minute off it
  out.forEach(x => { x.at = Math.round(x.at / 6e4) * 6e4; });
  nfRing = new Set(out.filter(x => x.at > now - 6e4 && x.at <= now + 5000).map(x => x.id));
  return out.filter(x => x.at > now + 5000).sort((a, b) => a.at - b.at);
}
let nfT = 0, webPlan = [];
/* Android home-screen widgets (Nov 2026, Notion): "Prayer times" and "Verse for today". The app gives them seven days
   of times and verses in its own language and theme colours (Widgets plugin → WidgetData.java); the widgets only read
   that, so they stay right for a week offline. Sent only when something changed. */
let wgT = 0, wgSig = "";
const widgetSync = () => { if (!NATIVE) return; clearTimeout(wgT); wgT = setTimeout(afterSplash(widgetRun), 1200); };
const wgHex = v => { const e = document.createElement("i"); e.style.color = v; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove();
  const m = c.match(/[\d.]+/g); if (!m || m.length < 3) return null; const a = m.length > 3 ? Math.round(+m[3] * 255) : 255;
  return "#" + [a, +m[0], +m[1], +m[2]].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("").toUpperCase(); };
async function widgetData() {
  const c = city(), p = zoneParts(c.zone, new Date()), cs = getComputedStyle(document.documentElement), cv = k => wgHex(cs.getPropertyValue(k).trim() || "inherit");
  const days = [];
  for (let i = 0; i < 7; i++) {
    const [y, m, d] = shiftDay(p.year, p.month, p.day, i), D = dayTimes(c, y, m, d), N = dayTimes(c, ...shiftDay(y, m, d, 1)), Y = dayTimes(c, ...shiftDay(y, m, d, -1));
    if (!timesOk(D)) continue;
    const e = votdFor(y, m, d); let v = null;
    try { if (e.k === "h") await need("votdh"); else await qEnsure(e.s); v = votdPlain(e); } catch (x) {}
    // the three sun-based avoided times (as on Today): [from, to, line while on, line in the minutes before]
    const at = ms => clock(hOf(ms, D)), A = k => D.abs(k), mi = 6e4;
    const f = [[A("sunrise"), A("sunrise") + 15 * mi], [A("dhuhr") - 10 * mi, A("dhuhr")], [A("maghrib") - 15 * mi, A("maghrib")]]
      .map(([a, b]) => [a, b, t("fw_w_now").replace("{e}", at(b)), t("fw_w_soon").replace("{t}", at(a))]);
    // 16 Nov 2026 (Notion): the prayer widget shows the current prayer too, as Today does (prayerState): Fajr ends at
    // sunrise (sr), from sunrise to Dhuhr none is in progress, and before Fajr it is still last night's Isha (pi).
    days.push({ from: D.base, to: N.base, dn: wgDayNo(y, m, d), p: PRAYERS.map(k => [pName(k, isFriD(D)), clock(D.tm[k]), D.abs(k)]), f, v,
      sr: A("sunrise"), pi: timesOk(Y) ? [pName("isha", isFriD(Y)), Y.abs("isha")] : null });
  }
  return { v: 1, lang: st.lang, place: cname(c), soon: FORB_SOON, lab: { next: t("next"), cur: t("curp"), nocur: t("wg_nocur"), tomorrow: t("tomorrow"), votd: t("votd"), shr: t("wg_shr"), sav: t("wg_sav"), saved: t("wg_saved"), savefail: t("wg_savefail"), by: t("wg_by"), brand: t("brand") },
    col: { bg: cv("--surface"), ink: cv("--ink"), muted: cv("--muted"), accent: cv("--accent"), cur: cv("--gold") },
    bg: { mode: "auto", sets: WG_SETS }, days };
}
/* 24 Dec 2026: every page change asked for this week's times and verses again only to find nothing had changed. They are
   now worked out only on a new day, or when a setting they could depend on changes (everything but the reading marks). */
let wgKey = "";
const WG_SKIP = new Set(["log", "xlog", "last", "read", "bm", "fav", "hfav", "nfav", "tab", "hcol", "nwread", "hread", "dread", "rdAt", "zk", "awayAt", "fplan", "glass", "glassLv", "motion", "vol", "ar"]);
const wgDep = () => { const p = zoneParts(city().zone, new Date()); return [p.year, p.month, p.day, schemeNow(), JSON.stringify(st, (k, v) => WG_SKIP.has(k) ? undefined : v)].join("|"); };
async function widgetRun() {
  const k = wgDep(); if (k === wgKey) return;
  try { const o = await widgetData(), d = JSON.stringify(o); if (d !== wgSig) { await nat("Widgets", "update", { data: d }); wgSig = d; }
    if (o.days.length === 7 && o.days.every(x => x.v)) wgKey = k; } catch (e) {}
}
/* Android 14 and later do not let a newly installed app ring at an exact minute until the person allows "Alarms &
   reminders" for it; without that, Android delivers reminders when it suits the battery, up to an hour late (24 Dec 2026:
   people in Bangladesh had them half an hour late). The app asks Android where it stands before each scheduling and, only
   when it is held back, says so on Today and in Settings with a button to the phone's switch. nfHeld: the phone does not
   let the app work in the background at all. */
let nfExact = "", nfHeld = false;
const nfLate = () => NATIVE && nfAny() && (nfExact === "denied" || nfHeld);
const nfStateSet = (ex, held) => { if (ex === nfExact && held === nfHeld) return; nfExact = ex; nfHeld = held;
  if ((R.tab === "more" && R.sub === "settings") || R.tab === "today") { const y = scrollY; render(false); scrollTo(0, y); } };
const nfState = () => Promise.all([nat("LocalNotifications", "checkExactNotificationSetting").then(r => (r && r.exact_alarm) || "", () => ""), nat("Reminders", "state").then(r => !!(r && r.held), () => false)]);
const nfFix = () => nfHeld && nfExact !== "denied" ? ["nf_held", "nfphone", "nf_held_b"] : ["nf_exact", "nfexact", "nf_exact_b"];
/* The same words in a sheet, shown once right after reminders are switched on. */
const nfLateSheet = () => { const [m, a, l] = nfFix(); return `<h3>${t("nf_late_t")}</h3><p style="margin:8px 0 16px">${t(m)}</p><div class="nf-acts"><button type="button" class="btn" data-act="${a}">${t(l)}</button></div>`; };
/* Work that can wait (reminders, widget data) waits while the opening plays, so it cannot make it stutter. */
const afterSplash = fn => () => { if ($("splash") || performance.now() < landEnd) { setTimeout(afterSplash(fn), 400); return; } fn(); };
// For women: the texts of the gentle reminders are loaded first when a period day is marked (assets/women.js).
// 29 Nov 2026: the Tahajjud and Duha texts (assets/remind.js) likewise, when those reminders are on.
const nfGo = () => { const g = [womenOn() && Object.keys(st.pd || {}).length && "women", (st.nf.tahajjud || st.nf.duha) && "remind"].filter(x => x && !lazyDone.has(x));
  return g.length ? Promise.all(g.map(need)).then(nfRun, nfRun) : nfRun(); };
const nfSync = () => { clearTimeout(nfT); nfT = setTimeout(afterSplash(nfGo), 500); };
/* 24 Dec 2026: every return to the app cancelled all the reminders (about 80) and set them again, with some 30 calls about
   their channels, just as the page was coming back on screen. What was set last in this run of the app is remembered, and
   when only passed reminders have dropped off, nothing is done. A fresh start always sets them again. */
let nfDone = null, nfChK = "";
const nfOne = x => x.at + "|" + x.ch + "|" + x.title + "|" + x.body;
const nfSame = plan => !!nfDone && nfDone.s === st.nfSnd && plan.every(x => nfDone.m.has(x.id) && nfDone.m.get(x.id)[1] === nfOne(x)) && [...nfDone.m].filter(([, [at]]) => at > Date.now() + 5000).length === plan.length;
/* 24 Dec 2026: new reminders take the place of the old ones by their ids, and only what is no longer wanted is cancelled.
   It used to cancel everything first and then set it again; where exact alarms were not allowed, the plugin opened the
   phone's settings page in between, and closing the app there left no reminders at all. So the plugin is told not to ask
   (isExactNotification false), and the app asks itself, in words. One run at a time; a newer one replaces a waiting one. */
let nfQ = Promise.resolve(), nfSeq = 0;
function nfRun() {
  if (!NATIVE) { webPlan = nfAny() && nfGranted() ? nfPlan(2) : []; return; }
  const seq = ++nfSeq; nfQ = nfQ.then(() => seq === nfSeq ? nfPut() : 0).catch(() => { nfDone = null; });
}
async function nfPut() {
  const plan = nfAny() ? nfPlan(NF_DAYS) : [], was = nfExact, [ex, held] = await nfState();
  if (was && was !== ex) nfDone = null; // allowed (or taken away) since: set again, to the minute
  nfStateSet(ex, held);
  if (nfSame(plan)) return;
  const keep = new Set(plan.map(x => x.id)), s = st.nfSnd;
  const pend = await nat("LocalNotifications", "getPending").then(r => (r && r.notifications) || [], () => []);
  const old = pend.filter(x => !keep.has(x.id) && !(plan.length && nfRing.has(x.id))).map(x => ({ id: x.id }));
  if (old.length) await nat("LocalNotifications", "cancel", { notifications: old }).catch(() => {});
  if (plan.length) {
    if (nfChK !== s + st.lang) { nfChK = s + st.lang; nfChannels(); }
    await nat("LocalNotifications", "schedule", { notifications: plan.map(x => ({ id: x.id, title: x.title, body: x.body, extra: { go: x.go || "today", v: x.v || "" }, largeBody: x.body, channelId: nfCh(x.ch, s), smallIcon: "ic_stat_door", iconColor: "#0E6B5C", sound: s === "default" ? undefined : "ie_" + s + ".wav", isExactNotification: ex !== "denied", schedule: { at: new Date(x.at).toISOString(), allowWhileIdle: true } })) });
  }
  natQ("Reminders", "nudge", { at: ex === "denied" ? plan.map(x => x.at) : [] });
  nfDone = { s, m: new Map(plan.map(x => [x.id, [x.at, nfOne(x)]])) };
}
/* Android fixes a channel's sound when the channel is first made, so each sound has its own channels: "pray" keeps the
   phone's sound, "pray_drop" plays the app's water drop, and so on. A channel with the app's sound plays only that file
   (the phone's own sound is not played as well), and the unused variants are deleted so Settings ▸ Notifications on the
   phone lists one channel per kind. */
const NF_KINDS = [["pray", "nf_pray", 4], ["forb", "nf_forb", 3], ["thu", "nf_thu", 3], ["nafl", "nf_nafl", 4], ["gentle", "nf_gentle", 3]];
const nfCh = (base, s) => s === "default" ? base : base + "_" + s;
function nfChannels() {
  const s = st.nfSnd;
  NF_KINDS.forEach(([base, k, importance]) => {
    NF_SND.concat(NF_OLD).forEach(o => { if (o !== s) natQ("LocalNotifications", "deleteChannel", { id: nfCh(base, o) }); });
    const ch = { id: nfCh(base, s), name: t(k), importance, visibility: 1, vibration: true };
    if (s !== "default") ch.sound = "ie_" + s + ".wav";
    natQ("LocalNotifications", "createChannel", ch);
  });
}
/* Plays the chosen notification sound once (Settings). The phone's own sound cannot be played from here. */
function nfPreview(k) {
  if (k === "default") { toast(t("ns_default_h")); return; }
  if (NATIVE && ringer !== "normal") { toast(t("snd_muted")); return; }
  try { const a = new Audio("assets/sounds/ie_" + k + ".wav"); a.volume = Math.max(0.15, SND ? SND.gainOf(st.vol / 100) : 0.6); a.play().catch(() => {}); } catch (e) {}
}
function nfShow(x) {
  const o = { body: x.body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", tag: "ie-" + x.id, lang: st.lang };
  const plain = () => { try { new Notification(x.title, o); } catch (e) {} };
  try { if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(x.title, o)).catch(plain); else plain(); } catch (e) {}
}
function nfWebTick() {
  if (NATIVE || !webPlan.length) return;
  const now = Date.now(); let last = 0; try { last = +localStorage.getItem(KEY + ".nf") || 0; } catch (e) {}
  for (const x of webPlan) if (x.at <= now && x.at > now - 12e4 && x.at > last) { last = x.at; try { localStorage.setItem(KEY + ".nf", String(x.at)); } catch (e) {} nfShow(x); }
  if (webPlan[webPlan.length - 1].at < now + 36e5) nfRun();
}
if (!NATIVE) setInterval(nfWebTick, 15000);
/* Asks the phone or browser for permission. Resolves true (allowed), false (refused) or null (not available). */
function nfAsk() {
  if (NATIVE) return nat("LocalNotifications", "requestPermissions").then(r => !!r && r.display === "granted", () => false);
  try { if (!("Notification" in window)) return Promise.resolve(null); return Promise.resolve(Notification.requestPermission()).then(x => x === "granted", () => false); } catch (e) { return Promise.resolve(null); }
}
/* Nov 2026: a switch slides first and the page redraws after, so the movement is seen (a redraw at once replaced the
   switch before it could move). */
const SW_MS = 320;
function flipSw(b, on, then) { if (b && b.classList && b.classList.contains("switch")) { b.setAttribute("aria-checked", on); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } if (then) setTimeout(then, b ? SW_MS : 0); }
function nfSet(k, on, b) {
  const redraw = () => { const y = scrollY; render(false); scrollTo(0, y); };
  if (!on) { st.nf[k] = false; save(); nfSync(); flipSw(b, false, redraw); return; }
  flipSw(b, true);
  nfAsk().then(ok => { st.nfAsk = true;
    if (ok) { if (k === "all") Object.assign(st.nf, { pray: true, forb: true, thu: true }); else st.nf[k] = true; toast(t("nf_done")); if (NATIVE) nfState().then(([ex, held]) => { if (ex === "denied" || held) { nfExact = ex; nfHeld = held; setTimeout(() => openSheet(nfLateSheet(), b && b.isConnected ? b : null, "pop"), 700); } }); } else toast(t(ok === null ? "nf_unsup" : "nf_denied"));
    save(); nfSync(); if (b && !ok) flipSw(b, false, redraw); else setTimeout(redraw, b ? SW_MS : 0); });
}
const SELF_FX = new Set(["trk", "xw", "markread", "nwread", "setvib", "snd", "sndk", "nfsnd"]);

/* ---------------- events ---------------- */
document.addEventListener("click", e => {
  const tg = e.target;
  if (NATIVE) { const a = tg.closest('a[target="_blank"]'); if (a && /^https?:/.test(a.href)) { const u = new URL(a.href); e.preventDefault(); location.href = u.origin !== location.origin ? a.href : WEB + u.pathname.replace(/^\//, "") + u.search; return; } } // opens in the phone's browser
  const b = tg.closest("[data-act]"); if (!b) { return; }
  const a = b.dataset.act, d = b.dataset;
  if (!SELF_FX.has(a)) { if (SND) SND.tap(); if (NATIVE && a !== "tab") buzz(6); } // every press answers; these few give their own feedback
  const sg = b.parentNode && b.parentNode.classList && b.parentNode.classList.contains("seg") ? b.parentNode : null; if (sg) segMark(sg);
  const wasOn = b.getAttribute("aria-pressed") === "true";
  act(a, d, b);
  if (sg) segThumbs();
  if (!wasOn && b.classList.contains("chip")) popChosen(a, d.k);
});
function act(a, d, b) {
  switch (a) {
    case "tab": if (d.tab === R.tab && !R.sub && !R.surah && !R.study) { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); break; } if (NATIVE) buzz(8); go({ tab: d.tab }); break;
    case "go": go({ tab: d.tab, sub: d.sub || null }); break;
    case "install": if (installEvt) { const ev = installEvt; installEvt = null; ev.prompt(); (ev.userChoice || Promise.resolve()).then(() => render(false), () => render(false)); } break;
    case "home": go({ tab: "today" }); break;
    case "totop": { b.classList.add("fly"); const sc = ttSc && ttSc.isConnected ? ttSc : window; sc.scrollTo({ top: 0, behavior: moving() ? "smooth" : "auto" }); const f = $("view"); if (f) f.focus({ preventScroll: true }); break; }
    case "back": if (depth > 0) { try { history.back(); break; } catch (x) {} } go(R.story ? { tab: "quran", sub: R.sub } : { tab: R.tab }, false); break;
    // 24 Dec 2026 (owner): the language is chosen in Settings only, with one switch between the two (the thumb slides
    // over while the page fades into the other language). "en" keeps the spelling chosen below it.
    case "setlang": { const to = d.k === "bn" ? "bn" : "en", same = to === st.lang; if (same && d.k === to) break;
      switchLang(() => { st.lang = to; if (d.k !== "bn" && d.k !== "en") st.loc = LOC.variant(d.k); });
      if (!same && moving()) { const v = $("view"); v.classList.remove("lang-in"); void v.offsetWidth; v.classList.add("lang-in"); setTimeout(() => v.classList.remove("lang-in"), 600); } break; }
    // 19 Dec 2026 (owner): light/dark is in the top bar; Settings has only "Match phone's theme" (using the switch ends
    // the matching). The page changes with the switch: the old background fades away behind the page, which fades in.
    case "flipmode": { const dark = b.getAttribute("aria-checked") !== "true"; setA(b, "aria-checked", String(dark)); dnLive();
      st.mode = dark ? "dark" : "light"; save(); clearTimeout(dnP); dnP = setTimeout(dnPage, moving() ? 50 : 0); break; }
    case "matchmode": { const on = st.mode !== "system", cur = schemeNow(); // the switch slides first, like every other switch, then the page follows
      flipSw(b, on, () => { st.mode = on ? "system" : cur; save(); const y = scrollY; render(false); scrollTo(0, y); }); break; }
    case "setmode": if (MODES.includes(d.k)) { st.mode = d.k; save(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "setth": {
      const lightG = d.g === "light", ok = lightG ? LIGHT_TH.includes(d.k) : DARK_TH.includes(d.k);
      if (!ok) break;
      if (lightG) st.lightTheme = d.k; else st.darkTheme = d.k;
      // Picking from the other group switches the appearance so the choice is visible at once.
      if (schemeNow() !== (lightG ? "light" : "dark")) st.mode = lightG ? "light" : "dark";
      save(); const y = scrollY; render(false); scrollTo(0, y); break; }
    case "setglass": if (GLASS.includes(d.k)) { st.glass = d.k; st.glassLv = GLASS_AT[d.k]; save(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "setmotion": if (MOTION.includes(d.k)) { st.motion = d.k; save(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "setvib": if (VIBS.includes(d.k)) { st.vib = d.k; save(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); buzz(18); } break;
    case "snd": st.snd = !st.snd; save(); flipSw(b, st.snd); sndApply(); if (SND) SND.tap(); break;
    case "sndk": if (SND && SND.TOUCH.includes(d.k)) { st.sndK = d.k; save(); sndApply(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); SND.preview(d.k); } break;
    case "nfexact": if ($("sheet").classList.contains("on")) closeSheet(); nat("LocalNotifications", "changeExactNotificationSetting").then(nfSync, () => {}); break;
    case "nfphone": if ($("sheet").classList.contains("on")) closeSheet(); natQ("Reminders", "openSettings"); break; // coming back to the app checks again
    case "nflatelater": st.nfLateAt = Date.now(); save(); { const c = b.closest(".nf-card"); if (c) c.remove(); } break;
    case "nfsnd": if (NF_SND.includes(d.k)) { st.nfSnd = d.k; save(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); nfPreview(d.k); nfSync(); } break;
    case "nf": nfSet(d.k, !st.nf[d.k], b); break;
    case "nfon": nfSet("all", true); break;
    case "nflater": st.nfAsk = true; save(); { const c = b.closest(".nf-card"); if (c) c.remove(); } break;
    case "heroinfo": openSheet(`<h3>${t("hq_title")}</h3><div class="fw-sheet"><p>${t("hq_b1")}</p><p>${t("hq_b2")}</p><p class="note">${t("hq_b3")}</p></div>`, b); break;
    case "setscene": if (SCENES.includes(d.k)) {
      // Nov 2026: with "Change every day" on, a scene is not picked silently: ask to turn the daily change off first.
      if (st.sceneAuto) { openSheet(`<h3>${t("sc_auto_on")}</h3><p class="muted">${t("sc_auto_q").replace("{s}", esc(t("sc_" + d.k)))}</p>
        <div class="sh-actions"><button type="button" class="btn" data-act="sceneoff" data-k="${d.k}">${t("sc_auto_off")}</button><button type="button" class="btn soft" data-act="closesheet">${t("sc_auto_keep")}</button></div>`, b, "pop"); break; }
      st.scene = d.k; save(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "sceneoff": if (SCENES.includes(d.k) || PHOTOS.includes(d.k)) { st.sceneAuto = false; if (d.ph) st.photo = d.k; else st.scene = d.k; save(); closeSheet(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "setphoto": if (PHOTOS.includes(d.k)) {
      if (st.sceneAuto) { openSheet(`<h3>${t("sc_auto_on")}</h3><p class="muted">${t("sc_auto_q").replace("{s}", esc(t("ph_" + d.k)))}</p>
        <div class="sh-actions"><button type="button" class="btn" data-act="sceneoff" data-ph="1" data-k="${d.k}">${t("sc_auto_off")}</button><button type="button" class="btn soft" data-act="closesheet">${t("sc_auto_keep")}</button></div>`, b, "pop"); break; }
      st.photo = d.k; save(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "herokind": if (d.k === "anim" || d.k === "photo") { st.heroKind = d.k; save(); const y = scrollY; render(false); scrollTo(0, y); } break;
    case "gdet": if (GDET[d.k]) openSheet(GDET[d.k], b, "pop"); break;
    case "sceneauto": st.sceneAuto = !st.sceneAuto; save(); flipSw(b, st.sceneAuto, () => { const y = scrollY; render(false); scrollTo(0, y); }); break;
    case "setasr": st.asr = +d.k; save(); render(false); nfSync(); break;
    case "hadj": st.hadj = Math.max(-2, Math.min(2, st.hadj + +d.d)); save(); render(false); nfSync(); break;
    case "gloss": st.gloss = !st.gloss; save(); flipSw(b, st.gloss, (R.tab === "quran" || R.tab === "today") ? () => { const y = scrollY; render(false); scrollTo(0, y); } : null); break;
    case "tl": st.tl = !st.tl; save(); flipSw(b, st.tl, (R.tab === "quran" || R.sub === "duas") ? () => { const y = scrollY; render(false); scrollTo(0, y); } : null); break;
    case "aa": aaSheet(); break;
    case "closesheet": closeSheet(); break;
    case "name": nameSheet(+d.i, b); break;
    case "savequran": saveQuranOffline(b); break;
    case "loc": openLoc(); break;
    case "gps": locate(); break;
    case "city": { st.city = d.id; const c = city(), k = COUNTRIES[c.g]; if (k && METHODS[k.m]) { st.method = k.m; st.asr = k.a; } save(); closeSheet(); render(true); nfSync(); break; }
    case "pd": { // For women: mark the selected day as a period day, or unmark it
      if (!snap || !womenOn()) break;
      const k = trackKey(snap); if (st.pd[k]) delete st.pd[k]; else st.pd[k] = 1; pruneLog(snap); save();
      const y = scrollY; render(false); scrollTo(0, y); toast(t(st.pd[k] ? "pd_set" : "pd_unset")); nfSync(); break; }
    case "trkshare": trkShare(); break;
    case "wconfirm": st.women = 1; save(); toast(t("w_on")); render(false); scrollTo(0, 0); nfSync(); break;
    case "woff": st.women = 0; save(); toast(t("w_offd")); render(false); nfSync(); break;
    case "wnf": st.wnf = st.wnf === false; save(); render(false); nfSync(); break;
    case "wclear": if (b.dataset.armed) { st.pd = {}; save(); toast(t("w_cleared")); render(false); nfSync(); } else { b.dataset.armed = "1"; b.textContent = t("tapagain"); } break;
    case "trk": {
      if (!snap) break;
      const k = trackKey(snap);
      if (k !== trackKey(snapshot()) && !tSel) { render(false); break; }   // the day changed under an open page: redraw first
      const r = XT.togglePrayer(st.log, k, d.k); st.log = r.log; pruneLog(snap); save();
      const rc = b.getBoundingClientRect(), y = scrollY; justTicked = r.done ? d.k : null; render(false); scrollTo(0, y); justTicked = null;
      if (r.done) { fx(15); const o = st.log[k]; if (k === snap.key && PRAYERS.every(p => o[p])) { burst(rc.left + rc.width / 2, rc.top + rc.height / 2); toast(t("alldone")); buzz([30, 50, 30]); } else if (k !== snap.key) toast(t("t_saved").replace("{d}", longDay(k))); }
      break;
    }
    case "tday": { if (!snap) break; const cur = trackKey(snap); tSel = d.k === "today" ? null : XT.shift(cur, d.k === "prev" ? -1 : 1); if (tSel && XT.clamp(tSel, XT.shift(snap.key, -(KEEP_DAYS - 1)), snap.key) === snap.key) tSel = null; const y = scrollY; render(false); scrollTo(0, y); break; }
    case "tcal": tCalM = null; openSheet(tCalHtml(), b, "pop"); break;
    case "tcalm": { if (!tCalM) break; let [y, m] = tCalM; m += +d.d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } tCalM = [y, m]; const sh = $("sheet"), dp = sh.querySelector(".dpick"); if (!dp) break; dp.outerHTML = tCalHtml(); const f = sh.querySelector(`[data-act="tcalm"][data-d="${d.d}"]:not([disabled])`) || sh.querySelector('[data-act="tcalm"]:not([disabled])'); if (f) f.focus({ preventScroll: true }); break; }
    case "tcalday": { if (!snap) break; const k = XT.clamp(d.k, XT.shift(snap.key, -(KEEP_DAYS - 1)), snap.key); tSel = k === snap.key ? null : k; closeSheet(); const y = scrollY; render(false); scrollTo(0, y); const f = document.querySelector('[data-act="tcal"]'); if (f) f.focus({ preventScroll: true }); break; }
    case "tsel": { if (!snap) break; tSel = d.k === snap.key ? null : d.k; const y = scrollY; render(false); scrollTo(0, y); break; }
    case "xw": {
      if (!snap) break;
      // If the date has changed since the page was drawn, redraw for the new day instead of recording on the old one.
      if (snapshot().key !== snap.key) { render(false); break; }
      const k = d.k, r = XT.toggle(st.xlog, snap.key, k);
      st.xlog = XT.prune(r.log, new Set(lastDays(snap, 120)));
      // 14 Dec 2026: a voluntary fast ticked here is the same day's "I fasted" on the calendar, and the other way round.
      if (k === "fast") { const o = Object.assign({}, st.fplan[snap.key]); if (r.done) { o.d = true; delete o.f; } else delete o.d; if (o.f || o.d || o.n) st.fplan[snap.key] = o; else delete st.fplan[snap.key]; }
      save();
      // Update the row in place so keyboard focus stays on the button; the effect runs only after the state is saved.
      const li = b.closest("li"), c = li && li.querySelector(".xc"), xs = li && li.querySelector(".xs");
      b.setAttribute("aria-pressed", r.done); if (c) c.textContent = xCount(k, snap); if (xs) xs.outerHTML = xStrip(k, snap);
      b.classList.remove("just"); if (li) li.classList.remove("just");
      if (r.done) { void b.offsetWidth; b.classList.add("just"); if (li) li.classList.add("just"); fx(15); toast(t("x_done")); }
      else toast(t("x_undone"));
      break;
    }
    case "surah": closeSheet(); if (desk() && R.tab === "quran" && R.sub === "all") { openSurahDesk(+d.s, +d.a || 0); break; } go({ tab: "quran", sub: "all", surah: +d.s, ayah: +d.a || 0 }); break;
    case "qw": window.IE_QWORDS.act(qwCtx(), d); break;
    case "story": go({ tab: "quran", sub: "stories", story: d.k }); break;
    case "sgrp": sgGroup = d.k; refreshStories(); break;
    // 19 Nov 2026: in-page links (Go to the tracker, a calendar day's "more") glide to their section; as #hash links
    // the router read them as unknown pages and drew the page again
    case "jumpto": { const hd = $(b.dataset.to), sec = hd && (hd.closest("section") || hd); if (!sec) break;
      const top = $("top"), off = (top ? Math.max(0, top.getBoundingClientRect().bottom) : 0) + 10;
      scrollTo({ top: Math.max(0, sec.getBoundingClientRect().top + scrollY - off), behavior: reduce ? "auto" : "smooth" });
      if (!hd.hasAttribute("tabindex")) hd.setAttribute("tabindex", "-1"); hd.focus({ preventScroll: true }); break; }
    case "sgjump": { const h = $("sg-ref-h"); if (h) { h.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); h.focus({ preventScroll: true }); } break; }
    case "study": if (desk() && R.tab === "quran" && R.sub !== "all") { openStudyDesk(+d.s); break; } go({ tab: "quran", study: +d.s }); break;
    case "stg": stGroup = d.k; stTheme = "all"; refreshStudy(); break;
    case "stt": stTheme = d.k; refreshStudy(); break;
    case "qf": qFilter = d.k; document.querySelectorAll('[data-act="qf"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.k === qFilter)); $("surah-list").innerHTML = listRows(); break;
    case "lazyretry": render(true); break;
    case "retry": { const i = R.surah || (votdPick && votdPick.s); if (i) { delete QERR["ar:" + i]; delete QERR[st.lang + ":" + i]; delete QERR["bnt:" + i]; } render(false); break; }
    case "markread": { const i = R.surah; const was = st.read.includes(i); st.read = was ? st.read.filter(x => x !== i) : st.read.concat(i); save(); if (!was) { const rc = b.getBoundingClientRect(); burst(rc.left + rc.width / 2, rc.top); fx(20); } b.classList.toggle("soft", !was); b.textContent = !was ? "✓ " + t("readmark") : t("markread"); break; }
    case "bm": { const id = d.id, on = st.bm.includes(id); st.bm = on ? st.bm.filter(x => x !== id) : st.bm.concat(id); save(); b.setAttribute("aria-pressed", !on); toast(on ? t("bmremoved") : t("bmadded")); break; }
    case "copyayah": { const k = +d.k, i = R.surah, tr = QS[st.lang + ":" + i]; if (!tr) break; copyText(vCopy(tr.t[k], `${sname(i)} ${num(i)}:${num(k + 1)}`, bn() ? "tr_s_bn" : "tr_s_pk"), "", b); break; }
    case "hfav": { const k = d.key, on = !st.hfav.includes(k); st.hfav = on ? st.hfav.concat(k) : st.hfav.filter(x => x !== k); save(); favPop(b, on); toast(t(on ? "fav_on" : "fav_off"));
      const ch = document.querySelector('[data-act="hcat"][data-k="fav"]'); if (ch) ch.textContent = "♥ " + t("saved") + " (" + num(st.hfav.filter(x => !/^nw/.test(x)).length) + ")";
      if (hCat === "fav" && !on) { const c = b.closest("article"); if (c) c.remove(); if (!document.querySelector("#hadith-list article")) $("hadith-list").innerHTML = hadithList(); } break; }
    case "nfav": { const i = +d.key, on = !st.nfav.includes(i); st.nfav = on ? st.nfav.concat(i) : st.nfav.filter(x => x !== i); save(); favPop(b, on); toast(t(on ? "fav_on" : "fav_off"));
      const nl = $("names-list"); if (nl) { nl.innerHTML = namesList(); const ch = document.querySelector('[data-act="nmfav"][data-k="1"]'); if (ch) ch.textContent = "♥ " + t("saved") + " (" + num(st.nfav.length) + ")"; } break; }
    case "nmfav": nFavOnly = d.k === "1"; document.querySelectorAll('[data-act="nmfav"]').forEach(x => x.setAttribute("aria-pressed", (x.dataset.k === "1") === nFavOnly)); $("names-list").innerHTML = namesList(); break;
    case "hcat": hCat = d.k; document.querySelectorAll('[data-act="hcat"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.k === hCat)); $("hadith-list").innerHTML = hadithList(); fitClamps(); break;
    case "hcol": if (st.hcol !== d.k) { st.hcol = d.k; save(); render(false); scrollTo(0, 0); fitClamps(); } break;
    case "nwgo": nwGo(+d.n); break;
    case "rdmark": {
      const k = d.k, key = k === "h" ? d.id : +d.id, L = k === "q" ? "read" : k === "h" ? "hread" : "dread", was = st[L].includes(key);
      st[L] = was ? st[L].filter(x => x !== key) : st[L].concat(key);
      if (was) delete st.rdAt[k + ":" + key]; else st.rdAt[k + ":" + key] = Date.now();
      save(); buzz(10); toast(t(was ? "rd_back" : "rd_moved"));
      // 29 Nov 2026: it stays where it is; only its button (and the card's look) change now
      b.outerHTML = rdBtn(k, key, !was);
      document.querySelectorAll(k === "h" ? `#hd-${key}` : k === "d" ? `.card.dua[data-i="${key}"]` : "_").forEach(c => c.classList.toggle("is-read", !was));
      break;
    }
    case "nwread": { const n = +d.n, was = st.nwread.includes(n); st.nwread = was ? st.nwread.filter(x => x !== n) : st.nwread.concat(n); save();
      b.setAttribute("aria-pressed", !was); b.classList.toggle("soft", !was); b.textContent = !was ? "✓ " + t("nw_done") : t("nw_mark");
      const jb = document.querySelector(`.nw-jump [data-n="${n}"]`); if (jb) { jb.classList.toggle("done", !was); jb.setAttribute("aria-label", t("nw_no").replace("{n}", num(n)).replace("{t}", num(NW_N)) + (!was ? ", " + t("nw_done") : "")); }
      const pg = $("nw-prog"), bar = $("nw-bar"); if (pg) pg.textContent = nwProg(); if (bar) bar.style.width = (st.nwread.length / NW_N * 100).toFixed(1) + "%";
      if (!was) fx(15); break; }
    case "hgo": { st.hcol = "general"; hCat = "all"; save(); render(false); fitClamps(); const el = $("hd-" + d.id); if (el) { scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - 84)); const h = $("hd-h-" + d.id); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } } break; }
    case "hdmore": { const open = !hOpen.has(d.id); if (open) hOpen.add(d.id); else hOpen.delete(d.id); toggleClamp(b, open); break; }
    case "dcat": dCat = d.k; document.querySelectorAll('[data-act="dcat"]').forEach(x => x.setAttribute("aria-pressed", x.dataset.k === dCat)); $("dua-list").innerHTML = duaList(); fitDuas(); break;
    case "duamore": { const i = +d.i, c = b.closest(".dua"), open = !dOpen.has(i); if (open) dOpen.add(i); else dOpen.delete(i);
      c.classList.toggle("open", open); b.setAttribute("aria-expanded", open); b.textContent = t(open ? "readless" : "readmore");
      if (!open) { fitDuas(); const r = c.getBoundingClientRect(); if (r.top < 0) c.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" }); }
      break; }
    case "forbinfo": openSheet(`<h3>${t("fw_title")}</h3><div class="fw-sheet"><p>${t("fw_b1")}</p><p>${t("fw_b2")}</p><p class="note">${t("fw_b3")}</p>
      <ul class="fw-src"><li><a href="https://sunnah.com/muslim:831" target="_blank" rel="noopener noreferrer">${t("fw_s1")}</a></li><li><a href="https://sunnah.com/bukhari:586" target="_blank" rel="noopener noreferrer">${t("fw_s2")}</a></li><li><a href="https://binbaz.org.sa/fatwas/18495" target="_blank" rel="noopener noreferrer">${t("fw_s3")}</a></li></ul>
      <p class="note">${t("fw_checked")}</p></div>`, b); break;
    case "vxmore": { const open = vxOpen !== d.id; vxOpen = open ? d.id : null; toggleClamp(b, open); break; }
    case "fav": { const i = +d.i, on = st.fav.includes(i); st.fav = on ? st.fav.filter(x => x !== i) : st.fav.concat(i); save(); b.setAttribute("aria-pressed", !on); if (!on && !reduce) { b.animate && b.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" }); } if (dCat === "fav") { $("dua-list").innerHTML = duaList(); fitDuas(); } break; }
    case "copydua": { const o = shItem("dua", +d.i); if (o) copyText(shText(o), "", b); break; }
    case "shcopyitem": { const o = shItem(d.k, d.key); if (o) copyText(shText(o), "", b); break; }
    case "share": shareSheet(d.k, d.key, b); break;
    case "shcopy": { const o = shCur && shItem(shCur.kind, shCur.key); if (o) copyText(shText(o), "", b); break; }
    case "shlink": shLink(b); break;
    case "shnative": shNative(); break;
    case "shjpg": shJpg(false); break;
    case "shjpgshare": shJpg(true); break;
    case "shpdf": shPdf(); break;
    case "cal": { let [y, m] = calM; m += +d.d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } calM = [y, m]; hidePop(); hideAct(); render(false); break; }
    case "calday": { calSel = d.k; document.querySelectorAll(".cal .c[data-k]").forEach(c => { const on = c.dataset.k === d.k; c.setAttribute("aria-pressed", on); c.tabIndex = on ? 0 : -1; });
      const [y, m, dd] = XT.parts(d.k), det = $("cal-detail"); if (det) det.innerHTML = calDetail(calInfo(y, m, dd, snap || snapshot()));
      if (popPointer === "touch") hidePop();
      // The day's own pop-up, just beneath it; tapping the same day again closes it.
      if (calActK === d.k && !$("cal-act").hidden) hideAct(); else showAct(b); break; }
    case "calmark": if (!b.disabled) calMark(d.k, d.v); break;
    case "calnote": { const w = $("ca-nw"); if (!w) break; w.hidden = !w.hidden; b.setAttribute("aria-expanded", !w.hidden); if (!w.hidden) { const f = $("ca-note"); f.focus(); f.setSelectionRange(f.value.length, f.value.length); } break; }
    case "calx": hideAct(true); break;
    case "calopen": { const c = document.querySelector(`.cal .c[data-k="${d.k}"]`); if (c) { c.scrollIntoView({ block: "center", behavior: moving() ? "smooth" : "auto" }); showAct(c); } break; }
    case "caltoday": { const s = snapshot(); calGo(s.key, true); break; }
    case "calgo": calGo(d.k, true); break;
    case "school": st.school = d.k; save(); render(false); break;
    case "zkb": st.zk.basis = d.k === "gold" ? "gold" : "silver"; save(); { const y = scrollY; render(false); scrollTo(0, y); } break;
    case "zkw": st.zk.w = ZK.WEIGHTS[d.k] ? d.k : "tola"; save(); { const y = scrollY; render(false); scrollTo(0, y); } break;
    case "wipe": if (b.dataset.armed) { try { localStorage.removeItem(KEY); } catch (x) {} st = JSON.parse(JSON.stringify(DEF)); firstRun(); sndApply(); nfSync(); render(true); toast(t("resetdone")); } else { b.dataset.armed = "1"; b.textContent = t("tapagain"); } break;
  }
}
$("scrim").addEventListener("click", closeSheet);
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { if (calActK) { hideAct(true); return; } closeSheet(); return; }
  if (e.key === "Tab") { trapSheet(e); return; }
  const tg = e.target, typing = tg && (tg.tagName === "INPUT" || tg.tagName === "TEXTAREA" || tg.tagName === "SELECT" || tg.isContentEditable);
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { const s = document.querySelector('#view input[type="search"]'); if (s) { e.preventDefault(); s.focus(); } }
  else if (R.sub === "calendar" && calM && tg && tg.closest && tg.closest(".cal .c[data-k]")) {
    // Grid keys on a day: arrows move by day / week (crossing months), Page Up/Down by month, Home/End to the month's ends.
    const k = tg.dataset.k, [y, m, d] = XT.parts(k), dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    let to = null;
    if (step) to = XT.shift(k, step);
    else if (e.key === "PageUp" || e.key === "PageDown") { let mm = m + (e.key === "PageUp" ? -1 : 1), yy = y; if (mm < 1) { mm = 12; yy--; } if (mm > 12) { mm = 1; yy++; } to = dkey(yy, mm, Math.min(d, new Date(Date.UTC(yy, mm, 0)).getUTCDate())); }
    else if (e.key === "Home") to = dkey(y, m, 1); else if (e.key === "End") to = dkey(y, m, dim);
    if (to) { e.preventDefault(); const [ty, tm] = XT.parts(to); if (ty === y && tm === m) { const el = document.querySelector(`.cal .c[data-k="${to}"]`); if (el) { tg.tabIndex = -1; el.tabIndex = 0; el.focus(); } } else calGo(to, true); }
  }
  else if (R.sub === "calendar" && calM && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { let [y, m] = calM; m += e.key === "ArrowLeft" ? -1 : 1; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } calM = [y, m]; render(false); }
});
if (mq.addEventListener) mq.addEventListener("change", () => render(false));
/* Dua previews depend on the card width and on the fonts, so re-check them when either changes. */
let fitT = 0;
addEventListener("resize", () => { clearTimeout(fitT); fitT = setTimeout(() => { fitDuas(); fitClamps(); }, 150); });
try { document.fonts && document.fonts.ready.then(() => { fitDuas(); fitClamps(); }); } catch (e) {}
tick(() => {
  if (!desk() || document.hidden || !sideNext) return;
  const el = $("side-count"), now = Date.now(); if (!el) return;
  if (now >= sideNext.at || zoneParts(city().zone, new Date(now)).day !== sideNext.day) side();
}, 1000);
document.addEventListener("input", e => {
  const el = e.target;
  if (el.id === "glass-lv") { glassSet(+el.value); return; }
  if (el.id === "q-search") { qQuery = el.value; $("surah-list").innerHTML = listRows(); }
  if (el.id === "st-search") { stQuery = el.value; refreshStudy(); }
  else if (el.id === "qw-search") window.IE_QWORDS.input(el);
  else if (el.id === "sg-search") { sgQuery = el.value; refreshStories(); }
  else if (el.id === "d-search") { dQuery = el.value; $("dua-list").innerHTML = duaList(); fitDuas(); }
  else if (el.id === "n-search") { nQuery = el.value; $("names-list").innerHTML = namesList(); }
  else if (el.id === "c-search") { $("city-list").innerHTML = locSheet(el.value); }
  else if (el.id === "vol" || el.id === "ar-size") xsInput(el);
  else if (el.id === "ca-note") { const k = el.dataset.k, v = el.value.slice(0, 140), o = Object.assign({}, st.fplan[k]); if (v.trim()) o.n = v; else delete o.n; if (o.f || o.d || o.n) st.fplan[k] = o; else delete st.fplan[k]; save(); calRefresh(k); }
  else if (el.dataset.zk) { st.zk.v[el.dataset.zk] = el.value; save(); $("zk-result").innerHTML = zakatCalc(); }
  else if (el.dataset.zkp) { st.zk.price = el.value; save(); $("zk-result").innerHTML = zakatCalc(); }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "glass-lv") { glassSet(+el.value, true); save(); return; }
  if (el.id === "vol" || el.id === "ar-size") { xsInput(el); if (el.id === "ar-size") { st.ar = Math.round(+el.value * 100) / 100; document.documentElement.style.setProperty("--ar-scale", st.ar); } save(); return; }
  if (el.id === "method") { st.method = el.value; save(); toast(t("saved2")); nfSync(); }
  else if (el.id === "zk-cur") { st.zk.cur = el.value; save(); $("zk-result").innerHTML = zakatCalc(); }
});

/* ---------------- boot ---------------- */
const LOGO = `<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="104" fill="#0E6B5C"/><clipPath id="ie-door"><path d="M150 392V248A140 140 0 0 1 256 112.2A140 140 0 0 1 362 248V392Z"/></clipPath><g clip-path="url(#ie-door)"><rect width="512" height="512" fill="#167C68"/><circle cx="256" cy="392" r="84" fill="#F2BE5C"/></g><path d="M150 392V248A140 140 0 0 1 256 112.2A140 140 0 0 1 362 248V392Z" fill="none" stroke="#F6EEDC" stroke-width="40" stroke-linejoin="round"/><path d="M118 393H394" stroke="#F6EEDC" stroke-width="40" stroke-linecap="round"/></svg>`;
const g0 = !d0 && hashGroup(h0);
if (g0 && !lazyDone.has(g0)) { // opened from a shared link: show that page loading, then open the item
  R = Object.assign({ sub: null, surah: 0, ayah: 0, study: 0, story: null }, { stories: { tab: "quran", sub: "stories" }, names: { tab: "more", sub: "names" }, hadith: { tab: "hadith" } }[g0]);
  render(true); deepWait(h0);
} else {
  if (d0) deepPre(d0);
  render(true);
  if (d0) deepPost(d0);
}
if (!phone()) Object.keys(LAZY).forEach(g => need(g).catch(() => {})); // desktop: load all page data now
/* 16 Nov 2026 (Notion: smoother section changes): on phones, the Qur'an and Hadith tabs' page data is read while the
   phone is idle a few seconds after the opening, one file group at a time, so the first visit to those tabs slides
   straight in, with no "Loading…" step and no second draw. Nothing loads during the opening or on a data saver. */
else if (!(navigator.connection && navigator.connection.saveData)) {
  const idle = fn => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 300);
  const pre = ["study", "hadith"], nextPre = () => { const g = pre.shift(); if (g) idle(() => need(g).then(nextPre, () => {})); };
  setTimeout(afterSplash(() => setTimeout(nextPre, 2500)), 600);
}
/* Sound: starts on the first touch or key (browsers require one), pauses when the app or tab is hidden. In the Android
   app it follows the phone's sound profile through the small Ringer plugin (MainActivity): silent or vibrate mutes it. */
sndApply();
if (SND) { const un = () => { SND.unlock(); SND.resume(); }; addEventListener("pointerdown", un, true); addEventListener("keydown", un, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) SND.pause(); else SND.resume(); }); }
// 19 Nov 2026: when the app was last in use (only a time, on the phone), so a reopen soon after gets the quick opening.
if (NATIVE) { const seen = () => { try { localStorage.setItem("ie.seen", String(Date.now())); } catch (e) {} };
  seen(); document.addEventListener("visibilitychange", () => { if (document.hidden) seen(); }); addEventListener("pagehide", seen); tick(() => { if (!document.hidden) seen(); }, 6e4); }
if (NATIVE) { const rg = m => { ringer = (m && m.mode) || "normal"; if (SND) SND.setMuted(ringer !== "normal"); const el = $("snd-prof"); if (el) el.textContent = sndProfile(); };
  const ask = () => nat("Ringer", "getMode").then(rg, () => {}); ask();
  try { window.Capacitor.addListener("Ringer", "ringerChange", rg); window.Capacitor.addListener("App", "resume", () => { widgetGo(); setTimeout(() => { ask(); nfSync(); widgetSync(); }, 900); }); /* after the first frames are back (19 Dec 2026) */ } catch (e) {} }
let openFast = null;
nfSync();
(() => { const sp = $("splash"), h = document.documentElement;
  let first = true; try { first = !sessionStorage.getItem("ie.splash"); sessionStorage.setItem("ie.splash", "1"); } catch (e) {}
  // Fonts and the Verse for today (at most 0.9 s): the door waits for them, so neither re-lays out the page as it opens.
  let fr = Promise.resolve(); try { if (document.fonts) fr = document.fonts.ready; } catch (e) {}
  const settled = Promise.race([Promise.all([fr, votdP]).then(() => { try { void document.body.offsetHeight; return document.fonts && document.fonts.ready; } catch (e) {} }), new Promise(r => setTimeout(r, 900))]);
  // The door opens (18 Nov 2026 rework; app and phones): two steps on one colour, see app.css "The landing, reworked".
  // prime: see app.css; a tap to skip before it gets a moment for the page to be drawn first
  let primed = false; const prime = () => { if (primed) return; primed = true; h.classList.add("prime"); };
  let done = false; const go = () => { if (done || !sp) return;
    if (!primed && h.classList.contains("land-pre")) { prime(); setTimeout(go, 180); return; }
    done = true;
    // html.land-pre, not the view's "hold": a quiet redraw under the opening (the verse arriving) clears "hold"
    const v = $("view"), rise = h.classList.contains("land-pre");
    landEnd = performance.now() + (rise ? 2700 : 0);
    if (rise) { h.classList.remove("land-pre"); h.classList.add("land-in"); } v.classList.remove("hold");
    sp.classList.add("out");
    setTimeout(() => sp.classList.add("gone"), rise ? 320 : 600);
    // taken out and the landing classes cleared once the page has settled (1.01 s), before the sun's path starts
    setTimeout(() => { sp.remove(); h.classList.remove("prime"); if (rise) h.classList.remove("land-in", "landing"); }, rise ? 1080 : 700);
    if (arcF != null) { const f = arcF; arcF = null; setTimeout(() => animateArc(f, true), rise ? 1140 : 0); } };
  // How long the opening lasts once it is on screen. Nov 2026 (14th): the first open in a session (a cold start in the
  // app) plays the four-second opening; with reduced motion it shows the still picture for a moment instead. A tap or a
  // key skips it at any time. Later opens in the same session do not wait.
  // 19 Nov 2026: in the app, an open within 30 minutes of last use is quick (html.sp-quick, set by theme-boot.js).
  const quick = h.classList.contains("sp-quick");
  const MIN = quick ? 750 : !first ? 0 : reduce || st.motion === "off" ? 1200 : 4000;
  const arm = t0 => { settled.then(() => { const left = MIN - (performance.now() - t0); setTimeout(prime, Math.max(0, left - 1500)); setTimeout(go, Math.max(0, left)); }); setTimeout(go, MIN + 1200); };
  if (sp) { sp.addEventListener("pointerdown", go); addEventListener("keydown", go, { once: true }); }
  if (!NATIVE) { if (sp) arm(0); return; }
  // In the app (18 Nov 2026) the opening plays from its first painted frame; assets/splash-go.js notes when that was
  // (window.__spT0). If it has not run, the clock starts now.
  if (!window.__spT0) { window.__spT0 = performance.now(); natQ("SplashScreen", "hide", { fadeOutDuration: 0 }); }
  if (sp) arm(window.__spT0);
  // Opened by a widget or a reminder (24 Dec 2026): a short opening, as when the app was in use a moment ago.
  if (sp) openFast = () => settled.then(() => setTimeout(go, Math.max(0, 900 - (performance.now() - window.__spT0)))); })();
/* 17 Dec 2026 (Notion: "opening from a notification should open that card; the same for widgets"). A prayer reminder
   opens Today at the top (its verse or hadith is the hero), an avoided-time one the avoided-times card, Tahajjud and Duha
   the Extra worship card, the Thursday reminder its verse in the Qur'an (24 Dec 2026); the Prayer times widget opens the prayer
   times card, the Verse widget the verse for today. The card is brought into view and glows once. */
const GO = { today: ["today", null], times: ["today", ".a-times"], votd: ["today", ".a-verse"], forb: ["today", ".a-forb"], extra: ["today", ".a-extra"], quran: ["quran", ".hero-q"] };
/* 24 Dec 2026 (owner: "it opens, stays, then scrolls down; open on that card straight away"). The page is put at the card
   before it is seen: under the opening when the app is starting, or while it is still coming back from the background.
   It is held there while the page settles (fonts and the verse can arrive after the first drawing), until it is touched. */
const pageTop = el => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; }; // not moved by the opening's rise
function openGo(g, ref) {
  const tg = GO[g]; if (!tg) return;
  goAt = performance.now();
  if ($("sheet").classList.contains("on")) closeSheet();
  const m = /^(\d{1,3}):(\d{1,3})$/.exec(ref || ""), q = m && QM.meta[+m[1] - 1] && +m[2] >= 1 && +m[2] <= QM.meta[+m[1] - 1][3];
  const to = Object.assign({ tab: tg[0], sub: null, surah: 0, ayah: 0, study: 0, story: null }, q ? { sub: "all", surah: +m[1], ayah: +m[2] } : {});
  if (!sameRoute(R, to)) go(to);
  if (splashUp() && openFast) openFast();
  if (q) { holdT++; return; } // the reader goes to the verse itself (ayahTo)
  goHold(tg[1] ? () => document.querySelector("#view " + tg[1]) : null);
}
function goHold(find) {
  const tok = ++holdT, evs = ["wheel", "touchstart", "keydown"]; let end = performance.now() + 1400, lit = 0, left = 60;
  const stop = () => { if (splashUp()) return; if (tok === holdT) holdT++; evs.forEach(ev => removeEventListener(ev, stop, true)); };
  evs.forEach(ev => addEventListener(ev, stop, true));
  const put = () => {
    if (tok !== holdT) return;
    const el = find && find(), y = el ? Math.max(0, pageTop(el) - 84) : 0;
    if ((el || !find) && Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    const wait = splashUp() || document.hidden || (find && !el);
    if (wait && --left > 0) end = performance.now() + 1400;
    else if (el && !lit) { lit = 1; setTimeout(() => { if (!el.isConnected) return; el.classList.remove("go-glow"); void el.offsetWidth; el.classList.add("go-glow"); setTimeout(() => el.classList.remove("go-glow"), 1800); }, 260); }
    if (performance.now() < end) setTimeout(put, 120); else stop();
  };
  put();
}
/* A page's data starts loading as soon as its button is pressed, so it is usually there by the time the tap ends. */
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest('[data-act="go"][data-sub]'); if (b) need(routeGroup({ tab: b.dataset.tab || "more", sub: b.dataset.sub })).catch(() => {}); }, { capture: true, passive: true });
// takeGo answers once for each tap. The app also says so the moment a widget is tapped ("go"), before it is on screen.
const widgetGo = () => { if (NATIVE) nat("Widgets", "takeGo").then(r => { if (r && r.sdk) sdkInt = +r.sdk || 0; if (r && r.go) openGo(r.go); }, () => {}); };
if (NATIVE) { try { window.Capacitor.addListener("LocalNotifications", "localNotificationActionPerformed", e => { const x = e && e.notification && e.notification.extra; openGo((x && x.go) || "today", x && x.v); }); window.Capacitor.addListener("Widgets", "go", widgetGo); } catch (e) {} widgetGo(); }
/* Android app: the Back button and leaving the app. Back closes an open sheet, then steps back through pages, then returns
   to Today; on Today the app closes into its door (a short fade into the doorway) and Android takes it to the background.
   Coming back reverses that fade. Presses while it is closing are ignored. */
if (NATIVE) (() => {
  const h = document.documentElement; let closing = false;
  const shut = () => {
    if (closing) return; closing = true;
    if (reduce || st.motion === "off" || splashUp()) { natQ("App", "minimizeApp"); closing = false; return; }
    if (!$("bye")) { const d = document.createElement("div"); d.id = "bye"; d.className = "bye"; d.setAttribute("aria-hidden", "true");
      d.innerHTML = '<svg viewBox="96 76 320 348"><path pathLength="1" d="M150 392V248A140 140 0 0 1 256 112.2A140 140 0 0 1 362 248V392"/><path pathLength="1" d="M118 393H394"/></svg>'; document.body.appendChild(d); }
    requestAnimationFrame(() => { h.classList.add("closing"); setTimeout(() => natQ("App", "minimizeApp"), 300); });
  };
  const reopen = () => { if (!h.classList.contains("closing")) { closing = false; return; } requestAnimationFrame(() => { h.classList.remove("closing"); setTimeout(() => { closing = false; }, 320); }); };
  try {
    window.Capacitor.addListener("App", "backButton", () => {
      if (closing) return;
      if (document.body.classList.contains("printing")) return;
      if (splashUp()) { shut(); return; }
      if ($("sheet").classList.contains("on")) { closeSheet(); return; }
      if (depth > 0) { try { history.back(); return; } catch (e) {} }
      if (!isRoot(R)) { go(R.story ? { tab: "quran", sub: R.sub } : { tab: R.tab }, false); try { history.replaceState(R, ""); } catch (e) {} return; }
      if (R.tab !== "today") { go({ tab: "today" }, false); try { history.replaceState(R, ""); } catch (e) {} return; }
      shut();
    });
    window.Capacitor.addListener("App", "resume", reopen);
  } catch (e) {}
})();
if (!NATIVE && "serviceWorker" in navigator && document.querySelector('link[rel="manifest"]') && window.top === window) {
  // Registered after the page has loaded, so its precache (about 1 MB, for offline use) never competes with the first screen.
  const reg = () => { try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {} };
  if (document.readyState === "complete") setTimeout(reg, 1500); else addEventListener("load", () => setTimeout(reg, 1500), { once: true });
}
})();
