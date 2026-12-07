// The Farewell Sermon page's view (7 Dec 2026). build.mjs copies this function into assets/farewell.js, so it loads with
// the page and not on the first screen. h: the app's helpers { t, esc, back, bn, lang }.
function view(F, h) {
  const { esc, back } = h, bn = () => h.bn, st = { lang: h.lang }, t = k => F.I18N[st.lang][k] || F.I18N.en[k] || h.t(k);
  const L = o => (o && (o[st.lang] || o.en)) || "", a = (u, x) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(x)}</a>`;
  const refs = r => r.map(([u, x]) => a(u, L(x))).join(" · ");
  const pts = list => `<ul class="fw-pts">${list.map(x => `<li>${esc(L(x))}</li>`).join("")}</ul>`;
  const A = F.ARAFAH, N = F.NAHR, T = F.TASHRIQ, ab = A.text;
  const arafah = `<section class="card pad fw-part" aria-labelledby="fw-a"><p class="eyebrow">${esc(L(A.when))}</p><h3 class="sec-title" id="fw-a">${esc(L(A.title))}</h3>
    <p class="note">${esc(L(A.note))}</p><h4 class="fw-h">${t("fsm_brief")}</h4>${pts(A.points)}
    <details class="fn fw-full"><summary>${t(bn() ? "fsm_full_en" : "fsm_full")}</summary><div lang="en"><p>${esc(ab[0])}<mark>${esc(ab[1])}</mark>${esc(ab[2])}</p></div></details>
    <p class="note hd-ref">${esc(L(A.att))} · ${esc(L(A.grade))} · ${refs(A.refs)}</p></section>`;
  const nahr = `<section class="card pad fw-part" aria-labelledby="fw-n"><p class="eyebrow">${esc(L(N.when))}</p><h3 class="sec-title" id="fw-n">${esc(L(N.title))}</h3>
    <p class="note">${esc(L(N.note))}</p><blockquote class="fw-text" lang="${bn() ? "bn" : "en"}">${esc(L(N.text))}</blockquote>
    <p class="note hd-ref">${esc(L(N.att))} · ${esc(L(N.grade))} · ${refs(N.refs)}</p></section>`;
  const tashriq = `<section class="card pad fw-part" aria-labelledby="fw-t"><p class="eyebrow">${esc(L(T.when))}</p><h3 class="sec-title" id="fw-t">${esc(L(T.title))}</h3>
    <blockquote class="fw-text">${esc(L(T.meaning))}</blockquote><p class="note">${esc(L(T.note))}</p>
    <p class="note hd-ref">${esc(L(T.ref))} · ${refs(T.refs)}</p></section>`;
  const sch = F.SCHOLARS.map((x, k) => `<section class="card pad fw-sch" aria-labelledby="fw-s${k}"><h3 class="sec-title" id="fw-s${k}">${esc(L(x.name))}</h3>
    <p class="note">${esc(L(x.book))}</p>${pts(x.points)}</section>`).join("");
  return `<div class="page-head">${back()}<h2>${t("fsm_title")}</h2></div>
  <section class="card pad fw-intro"><p>${esc(L(F.INTRO))}</p></section>
  ${arafah}${nahr}${tashriq}
  <h3 class="fw-sec">${t("fsm_scholars")}</h3>${sch}
  <section class="card pad fw-pop" aria-labelledby="fw-p"><h3 class="sec-title" id="fw-p">${esc(L(F.POPULAR.title))}</h3><p>${esc(L(F.POPULAR.body))}</p></section>
  <p class="note fw-rev">${esc(L(F.REVIEW))}</p>`;
}
