"""Draws isometric furniture in the style of the team's sample room (30° iso, brown ink, peach/lilac palette).
Run: python3 tools/draw_iso.py  -> writes SVGs to public/art/room/"""
import math, os
C, S = math.cos(math.radians(30)), math.sin(math.radians(30))
INK = '#4A2F25'; SW = 5
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'art', 'room')

def P(x, y, z):  # x: along right wall (down-right), y: along left wall (down-left), z: up
    return ((x - y) * C, (x + y) * S - z)

class Doc:
    def __init__(s): s.items = []; s.pts = []
    def poly(s, pts3, fill, sw=SW, extra=''):
        pts = [P(*p) for p in pts3]; s.pts += pts
        s.items.append(('poly', pts, fill, sw, extra))
    def path2(s, d, fill='none', sw=SW, extra=''):
        s.items.append(('path', d, fill, sw, extra))
    def ellipse_on(s, plane, cx, cy, r, fill, sw=SW, n=40):
        """circle lying in a plane: 'front' (y fixed, x/z), 'side' (x fixed, y/z), 'top' (z fixed)"""
        pts = []
        for k in range(n):
            a = 2 * math.pi * k / n; u, v = cx + r * math.cos(a), cy + r * math.sin(a)
            pts.append(plane(u, v))
        s.pts += pts; s.items.append(('poly', pts, fill, sw, ''))
    def save(s, name, pad=8):
        xs = [p[0] for p in s.pts]; ys = [p[1] for p in s.pts]
        x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
        body = []
        for kind, a, fill, sw, extra in s.items:
            if kind == 'poly':
                body.append(f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in a)}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="round" {extra}/>')
            else:
                body.append(f'<path d="{a}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {x1-x0:.1f} {y1-y0:.1f}" width="{(x1-x0):.0f}" height="{(y1-y0):.0f}">' + ''.join(body) + '</svg>'
        open(os.path.join(OUT, name + '.svg'), 'w').write(svg)
        print(name, round(x1 - x0), round(y1 - y0))

def box(d, x0, y0, z0, w, dp, h, top, front, side):
    x1, y1, z1 = x0 + w, y0 + dp, z0 + h
    d.poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], front)   # front (faces viewer-left)
    d.poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], side)    # right side (faces viewer-right)
    d.poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], top)     # top

def line(d, a, b, sw=SW * 0.7):
    (x1, y1), (x2, y2) = P(*a), P(*b); d.pts += [(x1, y1), (x2, y2)]
    d.path2(f'M{x1:.1f} {y1:.1f} L{x2:.1f} {y2:.1f}', sw=sw)

WOOD, WOOD2, WOOD3 = '#DDB89E', '#C99F84', '#E9CDB8'
LIL, LIL2, LIL3 = '#E6D6F6', '#CDB6EE', '#F1E8FB'

# ---- DOOR (on the right wall: plane y = 0, faces viewer-left) ----
d = Doc(); W, H, T = 150, 300, 14
d.poly([(-T, 0, 0), (W + T, 0, 0), (W + T, 0, H + T), (-T, 0, H + T)], WOOD2)           # frame
d.poly([(0, 0, 0), (W, 0, 0), (W, 0, H), (0, 0, H)], LIL)                               # door slab
d.poly([(18, 0, 160), (W - 18, 0, 160), (W - 18, 0, 270), (18, 0, 270)], LIL3, SW * 0.7)  # upper panel
d.poly([(18, 0, 26), (W - 18, 0, 26), (W - 18, 0, 136), (18, 0, 136)], LIL3, SW * 0.7)   # lower panel
d.ellipse_on(lambda u, v: P(u, 0, v), W - 24, 150, 8, '#F5D98A', SW * 0.7)               # knob
d.poly([(-T - 10, -2, 0), (W + T + 10, -2, 0), (W + T + 10, 26, 0), (-T - 10, 26, 0)], WOOD3, SW * 0.7)  # door mat strip
d.save('door')

# ---- WARDROBE (against the right wall) ----
d = Doc(); W, D, H = 190, 80, 300
box(d, 0, 0, 0, W, D, H, WOOD3, WOOD, WOOD2)
for x0 in (12, W / 2 + 4):
    d.poly([(x0, D, 22), (x0 + W / 2 - 16, D, 22), (x0 + W / 2 - 16, D, H - 20), (x0, D, H - 20)], LIL, SW * 0.8)
for x in (W / 2 - 14, W / 2 + 14):  # star-ish knobs
    d.ellipse_on(lambda u, v: P(u, D, v), x, 160, 7, '#F5D98A', SW * 0.6)
d.poly([(8, D, 0), (W - 8, D, 0), (W - 8, D, -12), (8, D, -12)], WOOD2, SW * 0.7)  # plinth
d.save('wardrobe')

# ---- RADIO (retro, faces viewer-left) ----
d = Doc(); W, D, H = 130, 50, 84
box(d, 0, 0, 0, W, D, H, '#EAD3BF', '#F0C8B4', '#D9A994')
d.ellipse_on(lambda u, v: P(u, D, v), 38, 42, 26, '#FBE6DA', SW * 0.7)
for k in range(-2, 3):
    line(d, (38 + k * 9, D, 26), (38 + k * 9, D, 58), SW * 0.45)
d.poly([(76, D, 50), (118, D, 50), (118, D, 70), (76, D, 70)], '#FFF0BF', SW * 0.6)
line(d, (97, D, 52), (97, D, 68), SW * 0.5)
d.ellipse_on(lambda u, v: P(u, D, v), 86, 26, 8, LIL2, SW * 0.6)
d.ellipse_on(lambda u, v: P(u, D, v), 108, 26, 8, LIL2, SW * 0.6)
line(d, (100, 10, H), (150, -10, H + 70), SW * 0.6)  # antenna
d.save('radio')

# ---- NIGHTSTAND with mushroom lamp (inspired by the team's sketch) ----
d = Doc(); W, D, H = 110, 90, 120
box(d, 0, 0, 0, W, D, H, WOOD3, WOOD, WOOD2)
d.poly([(10, D, 66), (W - 10, D, 66), (W - 10, D, 108), (10, D, 108)], LIL, SW * 0.7)
d.poly([(10, D, 12), (W - 10, D, 12), (W - 10, D, 56), (10, D, 56)], LIL, SW * 0.7)
for z in (87, 34): d.ellipse_on(lambda u, v: P(u, D, v), W / 2, z, 5, '#F5D98A', SW * 0.5)
cx, cy = W / 2, D / 2
def ring(r, z, n=36): return [P(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
def raw(pts, fill, sw=SW * 0.7):
    d.pts += pts; d.items.append(('poly', pts, fill, sw, ''))
# glow on the top of the nightstand
raw(ring(44, H, 40), '#FFF3C4', 0)
# stem: a short cylinder (side silhouette + top ellipse)
bot, top = ring(11, H), ring(11, H + 50)
side = [p for p in bot if True]
lo = sorted(bot, key=lambda p: p[0]); hi = sorted(top, key=lambda p: p[0])
stem = [lo[0]] + [p for p in bot if p[1] >= (lo[0][1] + lo[-1][1]) / 2 - 0.01][::1] + [lo[-1], hi[-1], hi[0]]
raw([lo[0], *sorted([p for p in bot if p[1] >= lo[0][1] - 3], key=lambda p: p[0]), lo[-1], hi[-1], hi[0]], '#FFF6E6')
# cap: dome = rim ellipse + upper half-ellipse
R, zc, hd = 40, H + 46, 28
rim = ring(R, zc, 48)
left, right = min(rim, key=lambda p: p[0]), max(rim, key=lambda p: p[0])
front = sorted([p for p in rim if p[1] >= (left[1] + right[1]) / 2], key=lambda p: p[0])
mx, my = (left[0] + right[0]) / 2, (left[1] + right[1]) / 2
dome = [(mx - (right[0] - left[0]) / 2 * math.cos(math.pi * k / 24), my - hd * 1.6 * math.sin(math.pi * k / 24)) for k in range(25)]
raw(dome + front[::-1], '#F7C9B8')
for (ox, oy, rr) in [(-14, -22, 6), (10, -34, 5), (18, -14, 4)]:
    raw([(mx + ox + rr * math.cos(2 * math.pi * k / 16), my + oy + rr * 0.8 * math.sin(2 * math.pi * k / 16)) for k in range(16)], '#FFF6E6', SW * 0.45)
d.save('nightstand-iso')

# ---- LOW BOOKSHELF ----
d = Doc(); W, D, H = 200, 60, 140
box(d, 0, 0, 0, W, D, H, WOOD3, WOOD, WOOD2)
cols = ['#E6A18F', '#9FB8E0', '#A9D1A0', '#F5D98A', '#CDB6EE', '#E9B8C8', '#9FB8E0', '#E6A18F']
for row, zb in enumerate((14, 76)):
    d.poly([(8, D, zb), (W - 8, D, zb), (W - 8, D, zb + 52), (8, D, zb + 52)], '#B98A70', SW * 0.6)
    x = 14
    for k in range(7):
        bw = 14 + (k * 7 + row * 3) % 9; bh = 34 + (k * 11 + row) % 14
        if x + bw > W - 12: break
        d.poly([(x, D - 2, zb + 2), (x + bw, D - 2, zb + 2), (x + bw, D - 2, zb + bh), (x, D - 2, zb + bh)], cols[(k + row * 3) % 8], SW * 0.5)
        x += bw + 3
d.save('bookshelf')

# ---- ROUND RUG (flat on the floor) ----
d = Doc()
d.ellipse_on(lambda u, v: P(u, v, 0), 0, 0, 150, LIL2, SW * 0.8, 60)
d.ellipse_on(lambda u, v: P(u, v, 0), 0, 0, 118, LIL3, SW * 0.5, 60)
d.ellipse_on(lambda u, v: P(u, v, 0), 0, 0, 70, '#F7D6DF', SW * 0.5, 60)
d.save('rug')

# ---- FLOOR LAMP ----
d = Doc()
d.ellipse_on(lambda u, v: P(u, v, 0), 0, 0, 30, WOOD2, SW * 0.7)
d.poly([(-4, 0, 0), (4, 0, 0), (4, 0, 250), (-4, 0, 250)], WOOD, SW * 0.6)
shade = [P(-48, 0, 250), P(48, 0, 250), P(30, 0, 320), P(-30, 0, 320)]
d.pts += shade; d.items.append(('poly', shade, '#FFF0BF', SW * 0.8, ''))
d.save('floorlamp')
