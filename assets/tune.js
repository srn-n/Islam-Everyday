/* Islam Everyday — "Match your mosque" (26 Dec 2026): the person's own minutes for each prayer, on top of the calculation.
 * Mosques add a few minutes of their own, and no formula knows them. Loaded when the row in Settings is tapped (LAZY.tune).
 * st.tune = { fajr: 2, isha: -3, … } in minutes, applied in dayTimes (app.js), so the page, the countdown, the reminders and
 * the widgets all follow. */
(function (root) {
  "use strict";
  const T = {
    en: { h: "Match your mosque", p: "Mosques often add a few minutes of their own. Move a prayer to match your mosque's timetable; the reminders and widgets follow.", m: "min", reset: "Clear all", less: "earlier", more: "later", f: "Fajr is also when sehri ends, and Maghrib is iftar. Move them only by your mosque's own timetable." },
    bn: { h: "মসজিদের সময়ের সাথে মেলান", p: "অনেক মসজিদ নিজেদের মতো কয়েক মিনিট যোগ করে। আপনার মসজিদের সময়সূচির সাথে মিলিয়ে ওয়াক্ত আগে-পিছে নিন; রিমাইন্ডার আর উইজেটও সেভাবে চলবে।", m: "মিনিট", reset: "সব মুছুন", less: "আগে", more: "পরে", f: "ফজরের সময়েই সেহরি শেষ হয়, আর মাগরিবে ইফতার। তাই এগুলো শুধু মসজিদের সময়সূচি দেখেই বদলান।" }
  };
  const KEYS = ["fajr", "dhuhr", "asr", "maghrib", "isha"], MAX = 30;
  function rows(c, x) {
    const s = c.snapshot();
    return KEYS.map(k => { const v = c.st.tune[k] || 0, n = c.t(k);
      return `<li><span class="lb">${n}<small class="tnum">${c.clock(s.d0.tm[k])}</small></span><button type="button" class="icon-btn" data-act="tune" data-k="${k}" data-n="-1" aria-label="${n}: ${x.less}"${v <= -MAX ? " disabled" : ""}>−</button><b class="tnum tn-v" aria-live="polite">${c.num((v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v))} <small>${x.m}</small></b><button type="button" class="icon-btn" data-act="tune" data-k="${k}" data-n="1" aria-label="${n}: ${x.more}"${v >= MAX ? " disabled" : ""}>+</button></li>`; }).join("")
      + `<li><p class="note">${x.f}</p>${Object.keys(c.st.tune).length ? `<button type="button" class="linkish" data-act="tune" data-k="reset">${x.reset}</button>` : ""}</li>`;
  }
  function open(c) {
    const x = T[c.bn() ? "bn" : "en"], k = c.d.k, ul = document.getElementById("tn-list");
    if (!k || !ul) { c.openSheet(`<h3>${x.h}</h3><p class="note" style="margin:8px 0 12px">${x.p}</p><ul class="card set" id="tn-list">${rows(c, x)}</ul>`); return; }
    if (k === "reset") c.st.tune = {};
    else if (KEYS.includes(k)) { const v = Math.max(-MAX, Math.min(MAX, (c.st.tune[k] || 0) + +c.d.n)); if (v) c.st.tune[k] = v; else delete c.st.tune[k]; }
    c.save(); ul.innerHTML = rows(c, x);
    const f = ul.querySelector(k === "reset" ? "button" : `[data-k="${k}"][data-n="${c.d.n}"]`); if (f) f.focus({ preventScroll: true }); // the list was written again
    const y = scrollY; c.render(false); scrollTo(0, y); c.nfSync();
  }
  root.IE_TUNE = { open };
})(typeof self !== "undefined" ? self : this);
