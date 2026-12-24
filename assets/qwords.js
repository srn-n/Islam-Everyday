/* Islam Everyday — words of the Qur'an (24 Dec 2026, owner's idea): learn the words that come again and again, so they
 * are familiar when read or heard. Loaded only when the page is opened (app.js LAZY.words, after qwords-data.js).
 * Words, meanings and verses are in qwords-data.js; this file is the page. It teaches words only: no tafsir, no rulings,
 * no points, timers or streaks. What a person has learned stays on the device (st.qw: id → [step, day it comes back]). */
(function () {
  "use strict";
  const D = window.IE_QWORDS_DATA, RW = () => window.IE_RWWAD;
  const I18N = {
    en: {
      qw_title: "Words you hear again and again", qw_intro: "The Qur'an repeats many of its words. These {n} make up about half of all the words in it. Get to know them a few at a time, and they'll sound familiar when you read or listen.",
      qw_draft: "Each meaning is copied from a published translation, with the verse it comes from. Matching the words was done for this app and hasn't been reviewed by a scholar. This page teaches words, not tafsir or rulings.",
      qw_src: "Where this comes from", qw_known: "{k} of {n} words learned", qw_learn: "Learn {n} new words", qw_review: "Review {n} words", qw_review1: "Review 1 word", qw_none: "Nothing to review today.", qw_each: "New words at a time",
      qw_all: "Most used", qw_mine: "Learned", qw_search: "Search a word or meaning", qw_nomine: "Words you learn will show up here.",
      qw_c_fatihah: "Al-Fatihah", qw_c_quls: "The last three surahs", qw_c_small: "Small words", qw_c_faith: "Faith", qw_c_names: "Describing Allah", qw_c_world: "The world and us", qw_c_doing: "Actions",
      qw_verses: "Verse by verse", qw_tap: "Tap any word to see what it means.", qw_wordsh: "The words", qw_more: "More about this word",
      qw_times: "Comes {n} times in the Qur'an, counting all its forms.", qw_time1: "Comes once in the Qur'an.", qw_say: "Sounds like",
      qw_join: "Joined to it here: {l}.", qw_other: "In this verse the word has another form: {x}", qw_from: "The meaning here", qw_as: "“{m}” is the word used in this translation:", qw_ex: "You may know it from", qw_ex_n: "A translation can use a different word to suit the verse.", qw_note: "Translators' note", qw_open: "Open {r} in the reader",
      qw_iknow: "I know this word", qw_isknown: "Learned", qw_prev: "Previous", qw_next: "Next", qw_meet: "New word {i} of {n}", qw_q: "Question {i} of {n}", qw_start: "Now try them",
      qw_find: "Tap the word that means “{m}”", qw_what: "What does this word mean?", qw_ok: "Yes, that's it.", qw_no: "Not this one. Have another look.", qw_show: "It's this one. You'll see it again soon.",
      qw_done: "That's it for now", qw_done_n: "These words will come back tomorrow, then less and less often as you get used to them.", qw_again: "Learn more words", qw_back: "Back to the words", qw_stop: "Stop here",
      qw_s1: "English meanings: Rowwad Translation Center, version 1.0.22.", qw_s2: "Bangla meanings: Dr. Abu Bakr Muhammad Zakaria, version 1.1.1.", qw_s3: "Both are published by QuranEnc.com and shown unchanged; the reader and the Verse for today show their notes.", qw_s4: "How often each word comes, where, and what is joined to it: Quranic Arabic Corpus 0.4 by Kais Dukes. A count covers every use of the word, even where it has another meaning.", qw_s5: "“Sounds like” is a simple guide written for this app. For correct recitation, learn from a teacher."
    },
    bn: {
      qw_title: "যে শব্দগুলো বারবার শোনেন", qw_intro: "কুরআনে অনেক শব্দ বারবার আসে। এই {n}টা শব্দ মিলিয়েই পুরো কুরআনের প্রায় অর্ধেক। অল্প অল্প করে চিনে নিন, পড়তে বা শুনতে গেলে চেনা লাগবে।",
      qw_draft: "প্রতিটা মানে প্রকাশিত অনুবাদ থেকে হুবহু নেওয়া, কোন আয়াত থেকে সেটাও দেওয়া আছে। শব্দ মেলানোর কাজটা এই অ্যাপের জন্য করা, কোনো আলেম এখনো যাচাই করেননি। এখানে শুধু শব্দ শেখানো হয়, তাফসির বা মাসআলা না।",
      qw_src: "তথ্যগুলো কোথা থেকে", qw_known: "{n}টার মধ্যে {k}টা শব্দ শেখা হয়েছে", qw_learn: "নতুন {n}টা শব্দ শিখুন", qw_review: "{n}টা শব্দ ঝালাই করুন", qw_review1: "১টা শব্দ ঝালাই করুন", qw_none: "আজ ঝালাই করার কিছু নেই।", qw_each: "একবারে কয়টা নতুন শব্দ",
      qw_all: "সবচেয়ে বেশি আসে", qw_mine: "শেখা হয়েছে", qw_search: "শব্দ বা মানে খুঁজুন", qw_nomine: "যে শব্দগুলো শিখবেন, এখানে দেখা যাবে।",
      qw_c_fatihah: "আল-ফাতিহা", qw_c_quls: "শেষ তিন সূরা", qw_c_small: "ছোট ছোট শব্দ", qw_c_faith: "ঈমান", qw_c_names: "আল্লাহর পরিচয়", qw_c_world: "দুনিয়া আর আমরা", qw_c_doing: "কাজ",
      qw_verses: "আয়াত ধরে ধরে", qw_tap: "যেকোনো শব্দে চাপ দিলে মানে দেখা যাবে।", qw_wordsh: "শব্দগুলো", qw_more: "শব্দটা নিয়ে আরও",
      qw_times: "সব রূপ মিলিয়ে কুরআনে {n} বার এসেছে।", qw_time1: "কুরআনে একবারই এসেছে।", qw_say: "শুনতে যেমন",
      qw_join: "এখানে সঙ্গে জোড়া আছে: {l}।", qw_other: "এই আয়াতে শব্দটা অন্য রূপে আছে: {x}", qw_from: "এখানে মানে", qw_as: "এই অনুবাদে শব্দটার জায়গায় আছে “{m}”:", qw_ex: "যেখানে শুনে থাকতে পারেন", qw_ex_n: "আয়াতের সঙ্গে মিলিয়ে অনুবাদে অন্য শব্দও থাকতে পারে।", qw_note: "অনুবাদকের টীকা", qw_open: "{r} আয়াতটা খুলুন",
      qw_iknow: "শব্দটা আমি জানি", qw_isknown: "শেখা হয়েছে", qw_prev: "আগেরটা", qw_next: "পরেরটা", qw_meet: "নতুন শব্দ {i}/{n}", qw_q: "প্রশ্ন {i}/{n}", qw_start: "এবার মিলিয়ে দেখি",
      qw_find: "কোন শব্দটার মানে “{m}”? চাপ দিন", qw_what: "এই শব্দটার মানে কী?", qw_ok: "ঠিক ধরেছেন।", qw_no: "এটা না, আরেকবার দেখুন।", qw_show: "এই শব্দটা ছিল। শিগগিরই আবার দেখবেন।",
      qw_done: "এখনকার মতো শেষ", qw_done_n: "শব্দগুলো কাল আবার আসবে, তারপর চেনা হয়ে গেলে আরও পরে পরে।", qw_again: "আরও শব্দ শিখুন", qw_back: "শব্দের তালিকায় ফিরে যান", qw_stop: "এখানেই থামি",
      qw_s1: "ইংরেজি মানে: রুওয়াদ অনুবাদ কেন্দ্র, সংস্করণ ১.০.২২।", qw_s2: "বাংলা মানে: ড. আবু বকর মুহাম্মাদ যাকারিয়া, সংস্করণ ১.১.১।", qw_s3: "দুটোই QuranEnc.com-এ প্রকাশিত, হুবহু দেওয়া হয়েছে। টীকাগুলো কুরআন পড়ার পাতায় আছে।", qw_s4: "কোন শব্দ কতবার, কোথায় এসেছে আর সঙ্গে কী জোড়া আছে: কাইস ডিউকসের Quranic Arabic Corpus 0.4। গণনায় শব্দটার সব ব্যবহার ধরা, মানে আলাদা হলেও।", qw_s5: "“শুনতে যেমন” অংশটা এই অ্যাপের জন্য লেখা সহজ একটা ধারণা। শুদ্ধ তিলাওয়াত শিক্ষকের কাছে শিখুন।"
    }
  };
  if (!D) return;
  // Small parts joined to the word where it is shown (from the corpus's own tags): only their plain grammar.
  const JOIN = {
    en: { bi: "in, with or by", wa: "and", is: "is it…?", ya: "O", me: "me", my: "my", we: "we", our: "our", him: "him or it", them: "them", you: "you", youall: "you (all)" },
    bn: { bi: "সঙ্গে, দিয়ে বা -এ", wa: "আর", is: "কি?", ya: "হে", me: "আমাকে", my: "আমার", we: "আমরা", our: "আমাদের", him: "তাকে বা সেটা", them: "তাদের", you: "আপনাকে", youall: "তোমাদের" }
  };
  const GAP = [1, 3, 7, 14, 30]; // days until a word comes back, step by step
  const W = D.W.map(([id, ch, at, te, tb, n, en, enAt, bn, bnAt, note, ex, on]) => ({ id, ch, at, on: on || [], tl: { en: te, bn: tb }, n, m: { en, bn }, by: { en: enAt, bn: bnAt }, note, ex }));
  const BY = Object.fromEntries(W.map(w => [w.id, w])), TOP = W.slice().sort((a, b) => b.n - a.n);
  const day = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
  const strip = x => String(x).replace(/\s*\[[\d০-৯]+\]/g, "");
  const words = r => D.T[r][0].split(" ").filter(Boolean);
  // The word on its own: without the pause signs and the ۞ that belong to its place in the verse.
  const alone = x => x.replace(/[\u06D6-\u06DC\u06DE\u06E9]/g, "");
  const form = w => alone(words(w.at[0])[w.at[1] - 1]);
  const mix = a => { const l = a.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  let A, ch = "fatihah", q = "", tap = null, S = null;
  const t = (k, o) => { let x = A.t(k); for (const i in o || {}) x = x.split("{" + i + "}").join(typeof o[i] === "number" ? A.num(o[i]) : o[i]); return x; };
  const L = () => A.lang === "bn" ? "bn" : "en";
  const tr = r => { if (L() === "bn") return strip(D.T[r][1]); const x = RW() && RW().get(...r.split(":")); return strip(x ? x[0] : D.X[r] || ""); };
  const st = () => A.st.qw, got = id => !!st()[id];
  const due = () => W.filter(w => got(w.id) && st()[w.id][1] <= day());
  const fresh = () => { const l = W.filter(w => !got(w.id)); return l.filter(w => w.ch === ch).concat(l.filter(w => w.ch !== ch)); };
  const setW = (id, step) => { const s = Math.max(0, Math.min(step, GAP.length - 1)); st()[id] = [s, day() + GAP[s]]; A.save(); };
  const count = w => w.n === 1 ? t("qw_time1") : t("qw_times", { n: A.lang === "bn" ? Number(w.n).toLocaleString("bn") : w.n.toLocaleString("en") });
  const arV = (r, on) => `<p class="ar qw-ar" lang="ar">${words(r).map((x, i) => on.includes(i + 1) ? `<span class="qw-on">${x}</span>` : x).join(" ")}</p>`;
  const mark = (x, m) => { const i = m ? (/^[A-Za-z]/.test(m) ? x.search(new RegExp("(^|[^A-Za-z])" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-z])")) : x.indexOf(m)) : -1; if (i < 0) return A.esc(x); const k = x.indexOf(m, i); return A.esc(x.slice(0, k)) + `<mark class="qw-m">${A.esc(m)}</mark>` + A.esc(x.slice(k + m.length)); };
  const ref = r => { const [s, a] = r.split(":"); return `<button type="button" class="st-ref" data-act="surah" data-s="${s}" data-a="${a}" aria-label="${A.esc(t("qw_open", { r }))}">${A.esc(A.sname(+s))} ${A.num(r)}</button>`; };
  const verse = (at, m) => `<div class="qw-v">${arV(at[0], at.slice(1))}<p class="qw-tr">${mark(tr(at[0]), m)}</p><p class="qw-ref">${ref(at[0])}</p></div>`;
  const noteOf = w => { if (!w.note || L() === "bn") return ""; const [r, k] = w.note.split("#"), x = RW() && RW().get(...r.split(":")); if (!x) return ""; const m = x[1].match(new RegExp("\\[" + k + "\\]\\s*([\\s\\S]*?)(?=\\n\\s*\\[|$)")); return m ? `<section><h4 class="st-sub">${t("qw_note")}</h4><p>${A.esc(m[1].trim())}</p><p class="qw-ref">${ref(r)}</p></section>` : ""; };
  const headW = w => `<p class="ar qw-big" lang="ar">${form(w)}</p><p class="qw-say"><span class="sr">${t("qw_say")}: </span>${A.esc(w.tl[L()])}</p><h3 class="qw-mean" tabindex="-1">${A.esc(w.m[L()])}</h3>${w.on.length ? `<p class="note qw-join">${t("qw_join", { l: w.on.map(k => "“" + JOIN[L()][k] + "”").join(", ") })}</p>` : ""}<p class="note">${count(w)}</p>`;
  // The verse the meaning stands in can have the word in another form (kāna for yakun): said, so nobody looks for the big one.
  const BARE = x => x.normalize("NFD").replace(/[^\u0621-\u064A]/g, "");
  const other = w => { const [r, k] = w.by[L()], x = alone(words(r)[k - 1]); return BARE(x) === BARE(form(w)) ? "" : `<p class="note qw-join">${t("qw_other", { x: `<span class="ar qw-in" lang="ar">${x}</span>` })}</p>`; };
  const body = w => `${headW(w)}
    <section class="qw-sec"><h4 class="st-sub">${t("qw_from")}</h4><p class="note">${A.esc(t("qw_as", { m: w.m[L()] }))}</p>${verse(w.by[L()], w.m[L()])}${other(w)}</section>
    ${w.ex.length ? `<section class="qw-sec"><h4 class="st-sub">${t("qw_ex")}</h4>${w.ex.map(e => verse(e)).join("")}<p class="note">${t("qw_ex_n")}</p></section>` : ""}${noteOf(w)}`;
  const src = () => `<details class="fn st-src"><summary>${t("qw_src")}</summary><div>${[1, 2, 3, 4, 5].map(i => `<p>${t("qw_s" + i)}</p>`).join("")}<p><a href="https://quranenc.com/en/browse/english_rwwad" target="_blank" rel="noopener noreferrer">Rowwad</a> · <a href="https://quranenc.com/en/browse/bengali_zakaria" target="_blank" rel="noopener noreferrer">Zakaria</a> · <a href="http://corpus.quran.com" target="_blank" rel="noopener noreferrer">corpus.quran.com</a></p></div></details>`;

  /* ---- the list ---- */
  const LAT = x => x.normalize("NFD").replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed‘’']/g, "").replace(/ٱ/g, "ا").toLowerCase();
  const list = () => { const k = LAT(q.trim()); if (k) return TOP.filter(w => [w.m.en, w.m.bn, w.tl.en, w.tl.bn, w.id, form(w)].some(x => LAT(x).includes(k)));
    return ch === "all" ? TOP : ch === "mine" ? TOP.filter(w => got(w.id)) : W.filter(w => w.ch === ch); };
  const cards = () => { const l = list(); return l.length ? l.map(w => `<li><button type="button" class="card qw-c${got(w.id) ? " got" : ""}" data-act="qw" data-k="open" data-w="${w.id}"><span class="ar" lang="ar">${form(w)}</span><b>${A.esc(w.m[L()])}</b><small>${A.esc(w.tl[L()])} · ${A.num(w.n)}×${got(w.id) ? ` <span class="qw-ok">✓<span class="sr"> ${t("qw_isknown")}</span></span>` : ""}</small></button></li>`).join("") : `<li class="note" style="padding:12px 0">${ch === "mine" && !q ? t("qw_nomine") : A.t("none")}</li>`; };
  const surahs = { fatihah: ["1"], quls: ["112", "113", "114"] };
  const byVerse = () => { const s = surahs[ch]; if (!s || q.trim()) return ""; return `<section class="card pad qw-by"><h3 class="sec-title">${t("qw_verses")}</h3><p class="note">${t("qw_tap")}</p>${s.map(n => `${s.length > 1 ? `<h4 class="st-sub">${A.esc(A.sname(+n))}</h4>` : ""}${D.VV[n].map(([r, ids]) => { const on = tap && tap[0] === r ? tap[1] : -1, w = on < 0 ? null : BY[ids[on]];
      return `<div class="qw-line"><div class="ar qw-tk" lang="ar">${words(r).map((x, i) => `<button type="button" data-act="qw" data-k="tap" data-r="${r}" data-i="${i}" aria-pressed="${on === i}"${got(ids[i]) ? ' class="got"' : ""}>${x}</button>`).join(" ")}</div><p class="qw-tr">${mark(tr(r), w && w.by[L()][0] === r ? w.m[L()] : "")}</p>
      ${w ? `<div class="qw-pop" role="status"><b>${A.esc(w.m[L()])}</b><span class="note">${A.esc(w.tl[L()])} · ${count(w)}</span><button type="button" class="linkish" data-act="qw" data-k="open" data-w="${w.id}">${t("qw_more")}</button></div>` : ""}</div>`; }).join("")}`).join("")}</section>`; };
  const inner = () => `${byVerse()}<h3 class="sec-title qw-h">${t("qw_wordsh")}</h3><ul class="qw-list">${cards()}</ul>`;
  function vList() {
    const k = W.filter(w => got(w.id)).length, d = due().length, n = Math.min(A.st.qwN, W.length - k);
    return `<div class="page-head"><h2>${A.t("words_nav")}</h2></div>${A.tabs("words")}
    <section class="card pad st-intro"><p><b>${t("qw_title")}</b></p><p class="note">${t("qw_intro", { n: W.length })}</p><p class="note st-draft" role="note">${t("qw_draft")}</p>${src()}</section>
    <section class="card pad qw-go"><p><b>${t("qw_known", { k, n: W.length })}</b></p><div class="qw-bar" aria-hidden="true"><i style="width:${100 * k / W.length}%"></i></div>
      <div class="qw-btns">${n > 0 ? `<button type="button" class="btn" data-act="qw" data-k="learn">${t("qw_learn", { n })}</button>` : ""}${d ? `<button type="button" class="btn soft" data-act="qw" data-k="review">${d === 1 ? t("qw_review1") : t("qw_review", { n: d })}</button>` : ""}</div>${k && !d ? `<p class="note">${t("qw_none")}</p>` : ""}
      <div class="qw-each"><span class="note" id="qw-each">${t("qw_each")}</span><div class="seg" role="group" aria-labelledby="qw-each">${[3, 5, 10].map(x => `<button type="button" data-act="qw" data-k="each" data-n="${x}" aria-pressed="${A.st.qwN === x}">${A.num(x)}</button>`).join("")}</div></div></section>
    <div class="search">${A.ic("search")}<input id="qw-search" class="field" type="search" inputmode="search" autocomplete="off" placeholder="${A.esc(t("qw_search"))}" aria-label="${A.esc(t("qw_search"))}" aria-controls="qw-in" value="${A.esc(q)}"></div>
    <div class="chips" role="group" aria-label="${A.esc(t("qw_wordsh"))}">${D.CH.concat("all", "mine").map(c => `<button type="button" class="chip" data-act="qw" data-k="ch" data-c="${c}" aria-pressed="${ch === c}">${t(c === "all" ? "qw_all" : c === "mine" ? "qw_mine" : "qw_c_" + c)}</button>`).join("")}</div>
    <div id="qw-in">${inner()}</div>`;
  }
  const redraw = () => { const el = A.$("qw-in"); if (el) el.innerHTML = inner(); document.querySelectorAll('[data-act="qw"][data-k="ch"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.c === ch)); };

  /* ---- one word ---- */
  function vWord(w) {
    const l = q.trim() || !["all", "mine"].includes(ch) && w.ch !== ch ? W.filter(x => x.ch === w.ch) : list(), i = l.indexOf(w), p = l[i - 1], x = l[i + 1];
    return `<div class="page-head">${A.back(A.t("words_nav"))}<h2>${A.esc(w.m[L()])}</h2></div>
    <button type="button" class="linkish qw-home" data-act="qw" data-k="home">${t("qw_back")}</button>
    <article class="card pad qw-word">${body(w)}
      <button type="button" class="btn ${got(w.id) ? "soft" : ""} qw-know" data-act="qw" data-k="know" data-w="${w.id}" aria-pressed="${got(w.id)}">${got(w.id) ? "✓ " + t("qw_isknown") : t("qw_iknow")}</button>
      <div class="qw-nav">${p ? `<button type="button" class="btn ghost" data-act="qw" data-k="open" data-w="${p.id}" data-r="1">${t("qw_prev")}</button>` : "<span></span>"}${x ? `<button type="button" class="btn ghost" data-act="qw" data-k="open" data-w="${x.id}" data-r="1">${t("qw_next")}</button>` : "<span></span>"}</div>
      <p class="note st-draft" role="note">${t("qw_draft")}</p>${src()}</article>`;
  }

  /* ---- learning and reviewing ---- */
  const begin = kind => { const ids = (kind === "review" ? mix(due()).slice(0, 20) : fresh().slice(0, A.st.qwN)).map(w => w.id); S = { kind, ids, i: 0, meet: kind !== "review", order: null, miss: 0, done: 0, opts: null }; if (!S.meet) S.order = mix(ids); };
  // Odd questions: find the word in a verse (another one than its meaning came from, when there is a short one). Even: choose its meaning.
  const askAt = w => { const o = w.ex.find(e => words(e[0]).length <= 16 && words(e[0]).length > 2); return o || w.by[L()]; };
  function practice() {
    if (!S.ids.length) return `<section class="card pad qw-word"><p>${t("qw_none")}</p><button type="button" class="btn" data-act="qw" data-k="home">${t("qw_back")}</button></section>`;
    if (S.meet) { const w = BY[S.ids[S.i]], last = S.i === S.ids.length - 1;
      return `<article class="card pad qw-word"><p class="eyebrow">${t("qw_meet", { i: S.i + 1, n: S.ids.length })}</p>${body(w)}<div class="qw-nav">${S.i ? `<button type="button" class="btn ghost" data-act="qw" data-k="step" data-n="-1">${t("qw_prev")}</button>` : "<span></span>"}<button type="button" class="btn" data-act="qw" data-k="step" data-n="1">${last ? t("qw_start") : t("qw_next")}</button></div></article>`; }
    if (S.i >= S.order.length) return `<section class="card pad qw-word qw-end"><h3 class="qw-mean" tabindex="-1">${t("qw_done")}</h3><p class="qw-say">${S.order.map(id => `<span class="ar" lang="ar">${form(BY[id])}</span>`).join(" ")}</p><p class="note">${t("qw_done_n")}</p><button type="button" class="btn" data-act="qw" data-k="home">${t("qw_back")}</button>${fresh().length ? `<button type="button" class="btn ghost" data-act="qw" data-k="learn">${t("qw_again")}</button>` : ""}</section>`;
    const w = BY[S.order[S.i]], find = S.i % 2 === 0 && words(askAt(w)[0]).length > 1, foot = `<p class="qw-fb" id="qw-fb" role="status"></p><div class="qw-nav"><button type="button" class="linkish" data-act="qw" data-k="home">${t("qw_stop")}</button><button type="button" class="btn" id="qw-nx" data-act="qw" data-k="nextq" hidden>${t("qw_next")}</button></div>`;
    const top = `<p class="eyebrow">${t("qw_q", { i: S.i + 1, n: S.order.length })}</p>`;
    if (find) { const at = askAt(w); return `<section class="card pad qw-word qw-ask">${top}<h3 class="qw-qh" tabindex="-1">${A.esc(t("qw_find", { m: w.m[L()] }))} <small>${A.esc(w.tl[L()])}</small></h3><div class="ar qw-tk" lang="ar">${words(at[0]).map((x, i) => `<button type="button" data-act="qw" data-k="pick" data-i="${i + 1}">${x}</button>`).join(" ")}</div><p class="qw-ref">${ref(at[0])}</p>${foot}</section>`; }
    if (!S.opts) { const o = [w.m[L()]]; for (const x of mix(W.filter(x => x.ch === w.ch)).concat(mix(W))) if (o.length < 4 && !o.some(y => y.toLowerCase() === x.m[L()].toLowerCase())) o.push(x.m[L()]); S.opts = mix(o); }
    return `<section class="card pad qw-word qw-ask">${top}<h3 class="qw-qh" tabindex="-1">${t("qw_what")}</h3>${arV(w.at[0], [w.at[1]])}<div class="qw-opts">${S.opts.map(o => `<button type="button" class="qw-o" data-act="qw" data-k="opt" data-o="${A.esc(o)}">${A.esc(o)}</button>`).join("")}</div>${foot}</section>`;
  }
  const vPractice = kind => { if (!S || S.kind !== kind) begin(kind); return `<div class="page-head">${A.back(A.t("words_nav"))}<h2>${A.t("words_nav")}</h2></div><button type="button" class="linkish qw-home" data-act="qw" data-k="home">${t("qw_back")}</button><div id="qw-p">${practice()}</div>`; };
  const drawP = () => { const el = A.$("qw-p"); if (!el) return; el.innerHTML = practice(); const h = el.querySelector(".qw-mean,.qw-qh"); if (h) h.focus({ preventScroll: true }); const y = el.getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo(0, Math.max(0, y)); };
  const settle = ok => { if (S.done) return; const w = BY[S.order[S.i]], fb = A.$("qw-fb");
    if (!ok && ++S.miss < 2) { fb.textContent = t("qw_no"); return; }
    S.done = 1; const old = st()[w.id]; setW(w.id, S.miss ? 0 : S.kind === "review" && old ? old[0] + 1 : 0);
    fb.textContent = t(ok ? "qw_ok" : "qw_show");
    const at = askAt(w).slice(1); document.querySelectorAll('#qw-p [data-k="pick"]').forEach(b => { if (at.includes(+b.dataset.i)) b.classList.add("ok"); });
    document.querySelectorAll('#qw-p [data-k="opt"]').forEach(b => { if (b.dataset.o === w.m[L()]) b.classList.add("ok"); });
    const nx = A.$("qw-nx"); nx.hidden = false; nx.focus({ preventScroll: true }); };

  window.IE_QWORDS = {
    I18N, W,
    view(ctx) { A = ctx; const k = A.item; if (k === "learn" || k === "review") return vPractice(k); S = null; return BY[k] ? vWord(BY[k]) : vList(); },
    input(el) { q = el.value; tap = null; redraw(); },
    act(ctx, d) { A = ctx; const go = (story, push) => A.go({ tab: "quran", sub: "words", story }, push);
      switch (d.k) {
        case "open": go(d.w, !d.r); break;
        case "ch": ch = d.c; q = ""; tap = null; { const s = A.$("qw-search"); if (s) s.value = ""; } redraw(); break;
        case "tap": tap = tap && tap[0] === d.r && tap[1] === +d.i ? null : [d.r, +d.i]; redraw(); { const b = document.querySelector(`#qw-in [data-r="${d.r}"][data-i="${d.i}"]`); if (b) b.focus({ preventScroll: true }); } break;
        case "each": A.st.qwN = +d.n; A.save(); A.render(false); break;
        case "know": got(d.w) ? delete st()[d.w] : setW(d.w, 1); A.save(); A.render(false); break;
        case "learn": case "review": S = null; if (A.item === d.k) { begin(d.k); drawP(); } else go(d.k); break;
        case "home": S = null; A.home(); break;
        case "step": S.i += +d.n; if (S.i >= S.ids.length) { S.meet = false; S.i = 0; S.order = mix(S.ids); } drawP(); break;
        case "pick": settle(askAt(BY[S.order[S.i]]).slice(1).includes(+d.i)); break;
        case "opt": settle(d.o === BY[S.order[S.i]].m[L()]); break;
        case "nextq": S.i++; S.miss = S.done = 0; S.opts = null; drawP(); break;
      } }
  };
})();
