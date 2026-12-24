#!/usr/bin/env python3
"""Builds assets/qwords-data.js from words.txt.

    python3 tools/quran-words/build.py /path/to/quran-morphology.txt

The morphology file is the Quranic Arabic Corpus v0.4 (Kais Dukes, corpus.quran.com, GNU GPL) in the Arabic-script
edition github.com/mustafa0x/quran-morphology. It is not copied into this repository: only word counts and positions are
taken from it. The build stops if a meaning is not printed in the published translation of its verse, or if the Arabic
word is not in that verse. Translations: assets/en-rwwad.js (Rowwad, QuranEnc) and data/quran/bn (Zakaria, QuranEnc)."""
import collections, json, os, re, subprocess, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..")
N = lambda s: unicodedata.normalize("NFC", s)
strip = lambda t: re.sub(r"\s*\[[\d০-৯]+\]", "", t)
# What is joined to a word in the printed verse (corpus tags), for the line "Joined to it here". The marks that only say who does
# a verb (they, you all) are left out, and so are words whose printed meaning already says it (SAID).
SAID = {"ihdina", "anamta", "lahu"}
def joined(seg, F, verb):
    if "PREF" in F: return {"LEM:ب": "bi", "LEM:و": "wa", "LEM:أ": "is", "LEM:ي": "ya"}.get(next((N(x) for x in F if x.startswith("LEM:")), ""), "")
    if not ("SUFF" in F and "PRON" in F) or bare(seg) in ("وا", "و"): return ""
    return {"1S": "me" if verb else "my", "1P": "we" if verb else "our", "3MS": "him", "3MP": "them", "2MS": "you", "2MP": "youall"}.get(F[-1], "")
bare = lambda t: "".join(c for c in unicodedata.normalize("NFD", t) if "\u0621" <= c <= "\u064A")
VERB = {}
W = {}; F1 = collections.defaultdict(list); J1 = collections.defaultdict(list)
for l in open(sys.argv[1], encoding="utf-8"):
    p = l.rstrip("\n").split("\t")
    if len(p) != 4 or ":" not in p[0]: continue
    s, a, w, g = map(int, p[0].split(":")); F = p[3].split("|"); d = W.setdefault((s, a, w), []); F1[(s, a, w)].append(p[1])
    if "PREF" not in F and "SUFF" not in F: VERB[(s, a, w)] = p[2] == "V"
    j = joined(p[1], F, VERB.get((s, a, w)))
    if j: J1[(s, a, w)].append(j)
    if "PREF" in F or "SUFF" in F: continue
    d.append(N(next((x[4:] for x in F if x.startswith("LEM:")), p[1])))
C = collections.Counter(x for d in W.values() for x in d); nw = collections.Counter(k[:2] for k in W)
js = open(os.path.join(ROOT, "assets/en-rwwad.js"), encoding="utf-8").read()
EN = {k: strip(v[0]) for k, v in json.loads("{" + re.search(r"const V = \{(.*?)\n  \};", js, re.S).group(1) + "}").items()}
RAWN = {k: v[1] for k, v in json.loads("{" + re.search(r"const V = \{(.*?)\n  \};", js, re.S).group(1) + "}").items()}
# One verse outside that set (needed for the word "was"): same translation, from quranenc.com, 24 Dec 2026.
X = {"2:213": "Mankind was just one nation. Then Allah sent prophets with glad tidings and warnings[1], and sent down to them the Scriptures in truth, to judge between people in matters over which they disputed. But none disputed over it except those who were given it, after the clear proofs had come to them, out of envy among themselves[2]. Then Allah, by His grace, guided those who believed to the truth in which they disputed. For Allah guides whom He wills to a straight path."}
EN.update({k: strip(v) for k, v in X.items()})
cache = {}
def data(lang, ref):
    s, a = map(int, ref.split(":")); k = (lang, s)
    if k not in cache:
        j = json.load(open(os.path.join(ROOT, f"data/quran/{lang}/{s:03}.json"), encoding="utf-8")); cache[k] = j["t"] if isinstance(j, dict) else j
    return cache[k][a - 1]
CH = ["fatihah", "quls", "small", "faith", "names", "world", "doing"]
# Well-known verses, best known first; the first two that hold a word (short enough to read at a glance) are its examples.
FAMOUS = "2:255 94:5 94:6 2:286 13:28 2:152 2:186 65:3 39:53 55:13 3:185 103:1 103:2 103:3 96:1 96:2 96:3 96:4 96:5 112:1 113:1 114:1 24:35 20:114 2:201 14:7 2:153 2:45 29:45 50:16 51:56 49:13 21:87 40:60 36:82 67:1 67:2 59:22 59:23 59:24 33:56 97:1 97:3 2:183 2:185 3:8 25:74 7:23 28:24 93:3 93:5 3:103 5:3 16:90 99:7 99:8 108:1 108:2 110:3 1:5 1:6 2:156 2:157 17:23 17:24 31:17 31:18 49:10 49:12 57:4 3:139 9:51 65:2 7:55 14:41 95:4 87:14 89:27 89:28 2:110 2:177 4:58 16:125 41:34 3:190 3:191 30:21 30:22 10:57 10:58 10:62 21:107 33:21 68:4 73:4 54:17 38:29 47:24 12:87 15:49 7:156 25:70 42:19 66:8 3:31 3:133 3:92 2:261 63:9 87:16 87:17 102:8 18:46 40:39 28:77 11:114 17:78 20:14 2:238 1:1 1:2 1:4 112:2 113:2 114:5".split()
FAMOUS += [k for k in sorted(EN, key=lambda k: len(EN[k])) if k not in FAMOUS and k not in X]
# Example verses left out by hand, because the word has another sense there (a Name of Allah, "as He deserves", a record).
SKIP = {"muminun": ["59:23"], "salam": ["59:23"], "haqq": ["3:102", "17:26"], "kitab": ["17:14"]}
# The corpus puts this, that and those under one entry; here only the forms of "this" (hādhā, hādhihi) are counted and shown.
THIS = {k for k in W if re.search("هذ", bare("".join(F1[k])))}
bad = []; rows = []; used = []; ids = set(); lems = {}
find = lambda ref, lem: next((w for w in range(1, nw[tuple(map(int, ref.split(":")))] + 1) if lem in W[(*map(int, ref.split(":")), w)]), 0)
def places(ref, lem, k):
    s, a = map(int, ref.split(":"))
    return [ref, k] + [w for w in range(1, nw[(s, a)] + 1) if w != k and lem in W[(s, a, w)]]
def use(r):
    if r not in used:
        used.append(r); n = len([x for x in data("ar", r).split(" ") if x])
        if n != nw[tuple(map(int, r.split(":")))]: bad.append(f"{r}: {n} Arabic words here, {nw[tuple(map(int, r.split(':')))]} in the corpus")
for line in open(os.path.join(HERE, "words.txt"), encoding="utf-8"):
    if line.startswith("#") or not line.strip(): continue
    f = (line.rstrip("\n").split("|") + [""] * 4)[:10]; ch, loc, i, te, tb, en, bn, er, br, nt = f
    s, a, w = map(int, loc.split(":")); here = f"{s}:{a}"; er = er or here; br = br or here
    if ch not in CH or i in ids: bad.append(f"{i}: chapter or id")
    ids.add(i); L = W.get((s, a, w))
    if not L: bad.append(f"{i}: no word at {loc}"); continue
    lem = L[0]
    if lem in lems: bad.append(f"{i}: same word as {lems[lem]}")
    lems[lem] = i; ei, bi = find(er, lem), find(br, lem)
    if here == er: ei = w
    if here == br: bi = w
    if not ei or not bi: bad.append(f"{i}: Arabic word not in {er} / {br}")
    if not re.search(r"(?<![A-Za-z])" + re.escape(en) + r"(?![A-Za-z])", EN.get(er, "")): bad.append(f"{i}: “{en}” is not in {er}: {EN.get(er)}")
    if N(bn) not in N(strip(data("bn", br))): bad.append(f"{i}: “{bn}” is not in {br}: {strip(data('bn', br))}")
    if nt:
        r, k = nt.split("#")
        if f"[{k}]" not in RAWN.get(r, ""): bad.append(f"{i}: no note {nt}")
    ex = []
    for r in FAMOUS:
        if r in (er, br, here) or r not in EN or len(EN[r]) > 260: continue
        k = find(r, lem) if i != "hadhihi" else next((w2 for w2 in range(1, 200) if (*map(int, r.split(":")), w2) in THIS), 0)
        if r in SKIP.get(i, []): continue
        if k and all(r != e[0] for e in ex): ex.append(places(r, lem, k) if i != "hadhihi" else [r, k])
        if len(ex) == 2: break
    for r in [here, er, br] + [e[0] for e in ex]: use(r)
    rows.append([i, ch, [here, w], te, tb, len(THIS) if i == "hadhihi" else C[lem], en, places(er, lem, ei) if i != "hadhihi" else [er, ei], bn, places(br, lem, bi) if i != "hadhihi" else [br, bi], nt, ex, [] if i in SAID else J1[(s, a, w)]])
if bad: print("\n".join(bad)); sys.exit(1)
byl = {l: i for l, i in lems.items()}
VV = {str(s): [[f"{s}:{a}", [byl.get(W[(s, a, w)][0], "") for w in range(1, nw[(s, a)] + 1)]] for a in range(1, len([k for k in nw if k[0] == s]) + 1)] for s in (1, 112, 113, 114)}
for s in VV:
    for r, _ in VV[s]: use(r)
known = set(lems); tot = len(W); hit = sum(all(x in known for x in d) for d in W.values())
ver = collections.defaultdict(list)
for k, d in W.items(): ver[k[:2]].append(all(x in known for x in d))
META = dict(words=len(rows), total=tot, share=round(100 * hit / tot, 1), verses=round(100 * sum(any(v) for v in ver.values()) / len(ver), 1))
key = lambda r: tuple(map(int, r.split(":")))
T = {r: [data("ar", r), data("bn", r)] for r in sorted(used, key=key)}
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
out = """/* Islam Everyday — words of the Qur'an (24 Dec 2026). GENERATED by tools/quran-words/build.py — do not edit by hand.
 * W: id, chapter, [verse, word], how it sounds (en, bn), times in the Qur'an in all its forms, English meaning, [verse, word, other places in it],
 *    Bangla meaning, [verse, word, …], translators' note, example verses,
 *    small parts joined to the word where it is shown.
 * Every meaning is copied from the published translation of the verse beside it: English, Rowwad Translation Center v1.0.22;
 * Bangla, Dr. Abu Bakr Muhammad Zakaria v1.1.1; both from QuranEnc.com, unchanged. Counts and word positions: Quranic
 * Arabic Corpus v0.4, Kais Dukes, http://corpus.quran.com (GNU GPL). Which printed word belongs to which Arabic word was
 * matched for this app and has not been reviewed by a scholar. */
(function (root, factory) { const api = factory(); if (typeof module === "object" && module.exports) module.exports = api; else root.IE_QWORDS_DATA = api; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const META = %s;
  const CH = %s;
  const W = [
    %s
  ];
  // Al-Fatihah and surahs 112 to 114, word by word (the id of each word).
  const VV = %s;
  // Verse texts: [Arabic, Bangla], the same as data/quran. English comes from assets/en-rwwad.js, X holds the one verse that is not there.
  const T = {
    %s
  };
  const X = %s;
  return { META, CH, W, VV, T, X };
});
""" % (J(META), J(CH), ",\n    ".join(map(J, rows)), J(VV), ",\n    ".join(J(k) + ":" + J(v) for k, v in T.items()), J(X))
open(os.path.join(ROOT, "assets/qwords-data.js"), "w", encoding="utf-8").write(out)
print(META, len(T), "verses", len(out) // 1024, "KB")
if "-v" in sys.argv:
    for r in rows: print(r[0], r[5], r[6], "/", r[8], r[11])
