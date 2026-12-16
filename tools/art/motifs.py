"""Card artwork (17 Dec 2026). Prints CSS custom properties, one data-URI mask per motif and corner, for assets/app.css.
Each motif is drawn in thin lines and carries its own soft fade towards the card's middle, so a card can wear one in its
top-right corner and another in its bottom-left from a single layer. The colour comes from the theme (--gold) in CSS.
Usage: python3 tools/art/motifs.py > /tmp/art.css"""
import math
from urllib.parse import quote
F = lambda v: ("%.1f" % v).rstrip("0").rstrip(".")
def poly(pts): return "M" + "L".join(f"{F(x)} {F(y)}" for x, y in pts) + "z"
def star(cx, cy, n, r1, r2, rot=-90):
    return poly([(cx + (r1 if k % 2 == 0 else r2) * math.cos(math.radians(rot + 180 * k / n)), cy + (r1 if k % 2 == 0 else r2) * math.sin(math.radians(rot + 180 * k / n))) for k in range(2 * n)])
def sq(cx, cy, r, rot):
    return poly([(cx + r * math.cos(math.radians(rot + 45 + 90 * k)), cy + r * math.sin(math.radians(rot + 45 + 90 * k))) for k in range(4)])
def circ(cx, cy, r): return f"<circle cx='{F(cx)}' cy='{F(cy)}' r='{F(r)}'/>"
P = lambda d: f"<path d='{d}'/>"

def rosette8(c):
    x, y = c; s = circ(x, y, 128) + circ(x, y, 92) + circ(x, y, 26) + P(star(x, y, 16, 120, 86))
    s += "".join(P(f"M{F(x)} {F(y-88)}Q{F(x+20)} {F(y-46)} {F(x)} {F(y)}Q{F(x-20)} {F(y-46)} {F(x)} {F(y-88)}z").replace("<path", f"<path transform='rotate({k*45} {F(x)} {F(y)})'") for k in range(8))
    return s + P(sq(x, y, 70, 0)) + P(sq(x, y, 70, 45))
def rosette12(c):
    x, y = c; s = circ(x, y, 126) + circ(x, y, 100) + circ(x, y, 30) + "".join(P(sq(x, y, 92, k * 30)) for k in range(3))
    s += P(star(x, y, 12, 64, 40))
    return s + "".join(P(f"M{F(x)} {F(y-126)}Q{F(x+12)} {F(y-112)} {F(x)} {F(y-100)}Q{F(x-12)} {F(y-112)} {F(x)} {F(y-126)}z").replace("<path", f"<path transform='rotate({k*30} {F(x)} {F(y)})'") for k in range(12))
def shamsa(c):
    x, y = c; s = circ(x, y, 34) + circ(x, y, 46) + circ(x, y, 120)
    for k in range(36):
        a = math.radians(k * 10); r2 = 112 if k % 2 == 0 else 84
        s += P(f"M{F(x+54*math.cos(a))} {F(y+54*math.sin(a))}L{F(x+r2*math.cos(a))} {F(y+r2*math.sin(a))}")
    for k in range(24):
        a, b = math.radians(k * 15), math.radians(k * 15 + 15)
        s += P(f"M{F(x+120*math.cos(a))} {F(y+120*math.sin(a))}A16 16 0 0 1 {F(x+120*math.cos(b))} {F(y+120*math.sin(b))}")
    return s + P(star(x, y, 8, 30, 18))
def crescent(c):
    x, y = c; s = P(f"M{F(x-6)} {F(y-74)}A78 78 0 1 0 {F(x+66)} {F(y+30)}A62 62 0 0 1 {F(x-6)} {F(y-74)}z")
    for (dx, dy, r) in ((52, -52, 13), (86, -6, 8), (20, -96, 7), (104, -70, 6), (-60, -96, 5)):
        s += P(star(x + dx, y + dy, 4, r, r * .32, -90))
    return s + "".join(circ(x + dx, y + dy, 1.6) for dx, dy in ((70, -88, ), (110, -30), (-30, -120), (40, -128), (122, 10)) for _ in [0])
def pat(cell, w, h):
    return f"<defs><pattern id='p' width='{F(w)}' height='{F(h)}' patternUnits='userSpaceOnUse' x='{F(120-w/2)}' y='{F(120-h/2)}'>{cell}</pattern></defs><rect width='240' height='240' fill='url(#p)' stroke='none'/>"
def lattice8(c, sp=48):
    h = sp / 2
    cell = f"<g fill='none' stroke='#000' stroke-width='1.3' stroke-linejoin='round'>{P(sq(h, h, sp*.4, 0))}{P(sq(h, h, sp*.4, 45))}{P(sq(0, 0, sp*.12, 45))}{P(sq(sp, 0, sp*.12, 45))}{P(sq(0, sp, sp*.12, 45))}{P(sq(sp, sp, sp*.12, 45))}</g>"
    return pat(cell, sp, sp)
def circles(c, r=26):
    # interlaced circles, the old Islamic "overlapping circles" lattice: each circle passes through its neighbours' centres
    cell = f"<g fill='none' stroke='#000' stroke-width='1.2'>{circ(0,0,r)}{circ(r*2,0,r)}{circ(r,r,r)}{circ(0,r*2,r)}{circ(r*2,r*2,r)}{circ(r,0,r*.18)}{circ(0,r,r*.18)}{circ(r*2,r,r*.18)}{circ(r,r*2,r*.18)}</g>"
    return pat(cell, r * 2, r * 2)
def arches(c, w=40, rows=1):
    x0, y0 = c; s = ""
    x, y = w / 2, w * .8
    cell = ""
    if True:
        if True:
            cell += P(f"M{F(x-w/2+3)} {F(y+w*.5)}V{F(y)}Q{F(x-w/2+3)} {F(y-w*.5)} {F(x)} {F(y-w*.72)}Q{F(x+w/2-3)} {F(y-w*.5)} {F(x+w/2-3)} {F(y)}V{F(y+w*.5)}")
            cell += P(f"M{F(x-w/2+9)} {F(y+w*.5)}V{F(y+2)}Q{F(x-w/2+9)} {F(y-w*.3)} {F(x)} {F(y-w*.45)}Q{F(x+w/2-9)} {F(y-w*.3)} {F(x+w/2-9)} {F(y+2)}V{F(y+w*.5)}")
    return pat(f"<g fill='none' stroke='#000' stroke-width='1.3' stroke-linejoin='round'>{cell}</g>", w, w * 1.3)
def vine(c):
    x, y = c; s = ""
    for k in range(5):
        a = k * 72
        g = (f"M0 0C18 -26 48 -30 64 -12C78 4 66 24 50 22C38 20 36 6 46 2"
             f"M30 -22C36 -44 58 -54 76 -46M76 -46C70 -36 58 -34 52 -38C58 -46 68 -48 76 -46z"
             f"M64 -12C86 -24 108 -14 116 4M116 4C104 6 96 0 94 -8C102 -8 110 -4 116 4z")
        s += f"<path transform='translate({F(x)} {F(y)}) rotate({a})' d='{g}'/>"
    return s + circ(x, y, 10) + circ(x, y, 4)
def kufic(c, sp=34):
    h = sp / 2 - 3
    def sp1(x, y): return P(f"M{F(x-h)} {F(y-h)}H{F(x+h)}V{F(y+h)}H{F(x-h+6)}V{F(y-h+6)}H{F(x+h-6)}V{F(y+h-6)}H{F(x-h+12)}")
    def dm(x, y): return circ(x, y, 3) + P(sq(x, y, h * .9, 45))
    cell = f"<g fill='none' stroke='#000' stroke-width='1.3' stroke-linejoin='round'>{sp1(sp/2,sp/2)}{dm(sp*1.5,sp/2)}{dm(sp/2,sp*1.5)}{sp1(sp*1.5,sp*1.5)}</g>"
    return pat(cell, sp * 2, sp * 2)
def medallion(c):
    # a lobed medallion: three scalloped rings round an eight-point star
    x, y = c; s = ""
    for R, n, lob in ((118, 24, 15), (88, 16, 17), (56, 12, 14)):
        for k in range(n):
            a, b = math.radians(360 * k / n), math.radians(360 * (k + 1) / n)
            s += P(f"M{F(x+R*math.cos(a))} {F(y+R*math.sin(a))}A{lob} {lob} 0 0 1 {F(x+R*math.cos(b))} {F(y+R*math.sin(b))}")
    return s + P(sq(x, y, 34, 0)) + P(sq(x, y, 34, 45)) + circ(x, y, 12) + circ(x, y, 130)
def star8s(c):
    x, y = c
    return P(sq(x, y, 34, 0)) + P(sq(x, y, 34, 45)) + circ(x, y, 12) + circ(x, y, 48)

MOTIFS = {"rosette8": rosette8, "rosette12": rosette12, "shamsa": shamsa, "crescent": crescent, "lattice8": lattice8, "circles": circles,
          "arches": arches, "vine": vine, "kufic": kufic, "medallion": medallion}
def uri(body, w=1.3):
    # a 240x240 tile with the motif at its centre, fading out from the centre; CSS puts the centre near a card corner
    fx, fy = 120, 120
    svg = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'><defs><radialGradient id='g' cx='{fx}' cy='{fy}' r='122' gradientUnits='userSpaceOnUse'>"
           f"<stop offset='0' stop-color='#fff'/><stop offset='.45' stop-color='#fff' stop-opacity='.7'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient>"
           f"<mask id='m'><rect width='240' height='240' fill='url(#g)'/></mask></defs>"
           f"<g mask='url(#m)' fill='none' stroke='#000' stroke-width='{w}' stroke-linecap='round' stroke-linejoin='round'>{body}</g></svg>")
    return 'url("data:image/svg+xml,' + quote(svg, safe="=:/ ,.'-()") + '")'
if __name__ == "__main__":
    out = []
    for k, fn in MOTIFS.items():
        out.append(f"  --art-{k}:{uri(fn((120, 120)))};")
    sm = ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><g fill='none' stroke='#000' stroke-width='1.6' stroke-linejoin='round'>"
          + star8s((50, 50)) + "</g></svg>")
    out.append('  --art-star8:url("data:image/svg+xml,' + quote(sm, safe="=:/ ,.'-()") + '");')
    print(":root{\n" + "\n".join(out) + "\n}")
