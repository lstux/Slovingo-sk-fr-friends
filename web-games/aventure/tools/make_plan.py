#!/usr/bin/env python3
"""Dessine le plan du chantier (chapitre 7) en vectoriel : art/plan_stavby.svg + .png + plan_stavby_flow.json.

Style « plan d'ingénieur » : papier crème, courbes de niveau, crête au milieu, source et village à gauche,
route et chantier à droite. Aucun texte. Le fichier JSON donne le trajet de la goutte d'eau (ligne de plus
grande pente) pour chaque point de départ utile, afin que le jeu la fasse couler exactement sur le dessin.

Usage : python3 tools/make_plan.py     (depuis web-games/aventure)
"""
import json
import pathlib
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.ndimage import gaussian_filter, map_coordinates

W, H = 1672, 941
HERE = pathlib.Path(__file__).resolve().parent.parent
OUT = HERE / "art"

# ------------------------------------------------------------ terrain
rng = np.random.default_rng(7)
ys, xs = np.mgrid[0:H, 0:W].astype(float)
ridge_x = 836 + 55 * np.sin(ys / 150.0 + 0.6) + 25 * np.sin(ys / 57.0)
d = (xs - ridge_x)
ground = -1.0 * ys / H                        # le terrain descend vers le bas de la page
bump = 1.6 * np.exp(-(d / 230.0) ** 2) + 0.35 * np.exp(-(d / 70.0) ** 2)
noise = gaussian_filter(rng.standard_normal((H, W)), 60)
noise = 0.12 * noise / np.abs(noise).max()
h = ground + bump + noise
h = gaussian_filter(h, 2)

gy, gx = np.gradient(gaussian_filter(h, 8))


def descend(x, y, step=4.0, n=900):
    """Suit la plus grande pente depuis (x, y) jusqu'au bord de l'image."""
    pts = [(x, y)]
    for _ in range(n):
        gxx = map_coordinates(gx, [[y], [x]], order=1, mode="nearest")[0]
        gyy = map_coordinates(gy, [[y], [x]], order=1, mode="nearest")[0]
        m = (gxx ** 2 + gyy ** 2) ** 0.5
        if m < 1e-7:
            break
        x -= step * gxx / m
        y -= step * gyy / m
        pts.append((x, y))
        if not (0 <= x < W and 0 <= y < H):
            break
    return pts


def thin(pts, k=4):
    return [(round(a, 1), round(b, 1)) for a, b in pts[::k]]


# ------------------------------------------------------------ éléments
SPRING = (500, 118)
from scipy.interpolate import CubicSpline
_sp = np.array([(500, 118), (455, 190), (390, 270), (362, 360), (382, 450), (352, 540), (332, 620),
                (362, 700), (338, 790), (326, 880), (305, 960)], float)
_t = np.arange(len(_sp))
_tt = np.linspace(0, len(_sp) - 1, 400)
stream = list(zip(CubicSpline(_t, _sp[:, 0])(_tt), CubicSpline(_t, _sp[:, 1])(_tt)))
# le ruisseau finit au village (bas gauche) : on garde le tracé jusqu'au bord de l'image
CABIN = (1186, 470)
ROAD = [(1612, -12), (1545, 72), (1432, 108), (1334, 186), (1252, 236), (1218, 332), (1266, 398),
        (1348, 438), (1392, 522), (1474, 556), (1496, 640), (1432, 694), (1326, 736), (1288, 802),
        (1324, 862), (1398, 912), (1432, 962)]
HOUSES = [(215, 560), (480, 520), (230, 660), (470, 650), (170, 740), (540, 740)]
FIELDS = [(50, 790, 270, 915), (400, 790, 620, 915)]
rng2 = np.random.default_rng(3)


def far_from(p, pts, r):
    return all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 > r * r for q in pts)


def smooth_road(p, n=60):
    from scipy.interpolate import CubicSpline
    a = np.array(p, float)
    t = np.arange(len(a))
    cx, cy = CubicSpline(t, a[:, 0]), CubicSpline(t, a[:, 1])
    tt = np.linspace(0, len(a) - 1, n * len(a))
    x, y = cx(tt), cy(tt)
    dx, dy = np.gradient(x), np.gradient(y)
    L = np.hypot(dx, dy)
    nx, ny = -dy / L, dx / L
    sacc = np.cumsum(L)
    w = 9 * np.sin(sacc / 57.0 + 0.5) + 4 * np.sin(sacc / 26.0)
    return list(zip(x + nx * w, y + ny * w))


road = smooth_road(ROAD)

# départs possibles de la goutte (cliquer ici, la goutte coule)
flows = {
    "cabane": thin(descend(*CABIN)),
    "route_haut": thin(descend(1560, 90)),
    "route_milieu": thin(descend(1470, 500)),
    "village": thin(descend(300, 600)),
    "source": thin(stream),
}

# ------------------------------------------------------------ SVG
PAPER, INK, CONT, CONT2, WATER, GRASS = "#f4ecd6", "#4b3d2b", "#a98258", "#8d6a43", "#2f86d6", "#7da46a"


def poly(pts, close=False):
    s = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return s + ("Z" if close else "")


svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
       f'<rect width="{W}" height="{H}" fill="{PAPER}"/>']

# grain de papier et plis très discrets
svg.append('<g stroke="#d9cdb0" stroke-width="2" opacity=".55">'
           f'<line x1="{W//2}" y1="0" x2="{W//2}" y2="{H}"/><line x1="0" y1="{H//2}" x2="{W}" y2="{H//2}"/>'
           f'<line x1="{W//4}" y1="0" x2="{W//4}" y2="{H}"/><line x1="{3*W//4}" y1="0" x2="{3*W//4}" y2="{H}"/></g>')

# courbes de niveau
fig = plt.figure()
levels = np.arange(-1.1, 2.2, 0.12)
cs = plt.contour(xs[::2, ::2], ys[::2, ::2], h[::2, ::2], levels=levels)
svg.append('<g fill="none" stroke-linejoin="round" stroke-linecap="round">')
for i, (lvl, segs) in enumerate(zip(cs.levels, cs.allsegs)):
    idx = (round((lvl + 1.1) / 0.12) % 5 == 0)
    for seg in segs:
        if len(seg) < 8:
            continue
        svg.append(f'<path d="{poly(seg[::2])}" stroke="{CONT2 if idx else CONT}" stroke-width="{2.2 if idx else 1.1}"'
                   f' opacity="{0.9 if idx else 0.75}"/>')
svg.append("</g>")
plt.close(fig)

# hachures de la crête (là où la pente est forte, de chaque côté de la ligne de crête)
svg.append(f'<g stroke="{CONT2}" stroke-width="1.2" opacity=".7" stroke-linecap="round">')
for y in range(10, H - 5, 16):
    rx = 836 + 55 * np.sin(y / 150.0 + 0.6) + 25 * np.sin(y / 57.0)
    for side in (-1, 1):
        for k in range(2):
            x0 = rx + side * (12 + k * 24)
            svg.append(f'<line x1="{x0:.1f}" y1="{y}" x2="{x0 + side * 12:.1f}" y2="{y + 7}"/>')
svg.append("</g>")

# champs (à gauche)
for (x0, y0, x1, y1) in FIELDS:
    svg.append(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#dfe6c2" stroke="{CONT2}" stroke-width="1.5"/>')
    for x in range(x0 + 12, x1, 16):
        svg.append(f'<line x1="{x}" y1="{y0+3}" x2="{x}" y2="{y1-3}" stroke="#b7c48f" stroke-width="1.5"/>')

# arbres épars (cercles) : pas sur les routes, l'eau, les maisons
obst = list(road[::10]) + [CABIN, SPRING] + HOUSES + stream[::12]
trees = []
tries = 0
while len(trees) < 70 and tries < 4000:
    tries += 1
    x, y = rng2.uniform(20, W - 20), rng2.uniform(20, H - 20)
    if abs(x - (836 + 55 * np.sin(y / 150 + 0.6))) < 190:
        continue
    if not far_from((x, y), obst + trees, 38):
        continue
    trees.append((x, y))
svg.append(f'<g fill="#a9c58f" stroke="{GRASS}" stroke-width="2">')
for x, y in trees:
    svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rng2.uniform(8, 13):.1f}"/>')
svg.append("</g>")

# route : le haut est fini (gris clair, tirets fins), le bas est encore de la terre nue (ocre)
k = next(i for i, (_, yy) in enumerate(road) if yy > 440)
done, bare = road[:k + 1], road[k:]
for part, fill, dash in ((done, "#d9d6cb", True), (bare, "#d9b98a", False)):
    d_ = poly(part)
    s_edge = 'stroke-dasharray="14 7"' if not dash else ""
    svg.append(f'<path d="{d_}" fill="none" stroke="{INK}" stroke-width="40" stroke-linecap="butt" stroke-linejoin="round" {s_edge}/>')
    svg.append(f'<path d="{d_}" fill="none" stroke="{fill}" stroke-width="35" stroke-linecap="butt" stroke-linejoin="round"/>')
    if dash:
        svg.append(f'<path d="{d_}" fill="none" stroke="{INK}" stroke-width="2.2" stroke-dasharray="16 12" opacity=".8"/>')
# talus de terrassement le long de la partie en travaux (petits traits)
svg.append(f'<g stroke="{CONT2}" stroke-width="1.6" opacity=".8">')
for i in range(0, len(bare) - 1, 14):
    (x0, y0), (x1, y1) = bare[i], bare[i + 1]
    L_ = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5 or 1
    nx_, ny_ = -(y1 - y0) / L_, (x1 - x0) / L_
    for sd in (-1, 1):
        svg.append(f'<line x1="{x0 + nx_*sd*24:.1f}" y1="{y0 + ny_*sd*24:.1f}" x2="{x0 + nx_*sd*34:.1f}" y2="{y0 + ny_*sd*34:.1f}"/>')
svg.append("</g>")

# souches (petits cercles bruns) le long du chantier
svg.append(f'<g fill="#c99a62" stroke="{INK}" stroke-width="1.4">')
for (x, y) in [(1120, 330), (1105, 520), (1150, 600), (1430, 250), (1580, 380), (1560, 700),
               (1190, 700), (1090, 420), (1400, 820), (1235, 180), (1050, 250)]:
    svg.append(f'<circle cx="{x}" cy="{y}" r="6"/>')
svg.append("</g>")

# cabane de chantier (rectangle simple avec toit)
cx, cy = CABIN
svg.append(f'<rect x="{cx-70}" y="{cy-48}" width="140" height="96" fill="none" stroke="{INK}" stroke-width="2" stroke-dasharray="7 6" opacity=".7"/>')
svg.append(f'<rect x="{cx-32}" y="{cy-18}" width="64" height="36" fill="#d8d4c8" stroke="{INK}" stroke-width="3"/>')
svg.append(f'<line x1="{cx-32}" y1="{cy-2}" x2="{cx+32}" y2="{cy-2}" stroke="{INK}" stroke-width="2"/>')

# village : maisons vues de dessus (carré + toit à deux pans)
for (x, y) in HOUSES:
    svg.append(f'<rect x="{x-24}" y="{y-20}" width="48" height="40" fill="#e6d3b4" stroke="{INK}" stroke-width="2.5"/>')
    svg.append(f'<line x1="{x-24}" y1="{y}" x2="{x+24}" y2="{y}" stroke="{INK}" stroke-width="2"/>')
    svg.append(f'<rect x="{x-24}" y="{y-20}" width="48" height="20" fill="#b9775a" stroke="{INK}" stroke-width="2.5"/>')
# chemins du village
svg.append(f'<path d="M60,610 L215,610 L350,600 L480,590 L640,620" stroke="#d5c49f" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>')

# ruisseau et source
svg.append(f'<path d="{poly(thin(stream, 4))}" fill="none" stroke="{WATER}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>')
svg.append(f'<circle cx="{SPRING[0]}" cy="{SPRING[1]}" r="20" fill="#bfe0f5" stroke="{WATER}" stroke-width="6"/>')
svg.append(f'<circle cx="{SPRING[0]}" cy="{SPRING[1]}" r="7" fill="{WATER}"/>')
svg.append("</svg>")

(OUT / "plan_stavby.svg").write_text("\n".join(svg), encoding="utf-8")
(OUT / "plan_stavby_flow.json").write_text(json.dumps(
    {"w": W, "h": H, "spring": SPRING, "cabin": CABIN, "flows": flows}, indent=1), encoding="utf-8")
(HERE / "js" / "plan_flow.js").write_text(
    "// Genere par tools/make_plan.py : trajets de la goutte d'eau sur le plan du chantier (coordonnees de art/plan_stavby.webp, 1672 x 941).\n"
    "globalThis.ZG_PLAN = " + json.dumps({"w": W, "h": H, "flows": flows}, separators=(",", ":")) + ";\n", encoding="utf-8")
print("svg", len((OUT / "plan_stavby.svg").read_text()), {k: len(v) for k, v in flows.items()})
print("fin du ruisseau", [round(v) for v in stream[-1]], "cabane ->", [round(v) for v in flows["cabane"][-1]])
