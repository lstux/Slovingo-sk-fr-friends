#!/usr/bin/env python3
"""Zajko Rally pour l'ODROID-GO : images, route et musiques du jeu web -> donnees C (src/game/gen/).

    python3 tools/build_assets.py        (il faut node, Pillow et numpy ; rien de tout ca pour compiler)

Les images viennent de web-games/zajko-rally/art, la route et le decor de son code (tools/world.mjs).
Chaque image est gardee en plusieurs tailles (la moitie, le quart...) : dessinee petite, elle se lit vite.
"""
import json, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "..", "..", "web-games", "zajko-rally")
ART, GEN = os.path.join(WEB, "art"), os.path.join(ROOT, "src", "game", "gen")
sys.path.insert(0, os.path.join(ROOT, "..", "zajko-run", "tools"))
import build_assets as RUN   # polices et rgb565 : ceux de Zajko Run
class _Draw:   # lettres sans demi-teintes, calees sur les pixels : bien plus lisibles en tout petit
    @staticmethod
    def Draw(im): d = ImageDraw.Draw(im); d.fontmode = "1"; return d
node = lambda a: subprocess.check_output(["node", os.path.join(ROOT, "tools", "world.mjs"), a])
IDS = node("--liste").decode().split(); WORLDS = [json.loads(node(i)) for i in IDS]; W = WORLDS[0]
COMMON = ("stromy", "krajnica", "divaci", "okraj")   # planches communes a toutes les speciales ; les autres dessins vont avec leur speciale
FAR_TREES = 75      # au-dela, la foret est dans le panorama
SCALE = {"stromy": .45, "krajnica": .32, "divaci": .3, "okraj": .22, "auto": .27, "smyk": .27, "efekty": .2, "doplnky": .18, "miesta": .45, "okolie": .36}
TREES = {n for w in WORLDS for n in w["forest"]} | {"kosodrevina"}
MOUNTED = ["x_box", "x_doska", "x_lyze", "x_vlajky", "x_lopticka", "x_chladnicka", "x_zemiaky", "x_nalepka"]   # accessoires visibles sur la voiture
CAR = ["rovno", "vlavo", "smyk_l", "vpravo", "smyk_p", "brzda", "naraz", "vyhra", "l25", "l55", "p25", "p55", "skok", "dopad", "plyn", "listie"]
FX = ["prach_a", "prach_b", "prach_c", "prach_d", "strk", "trava_let", "iskry"]

blob = bytearray(); target = blob   # target : ou vont les octets (commun, ou la speciale en cours)
def put(b):
    blob = target
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(b); return o

def shrink(im, w, h):
    a = np.asarray(im.convert("RGBA")).astype(np.float32); a[..., :3] *= a[..., 3:] / 255
    ch = [np.asarray(Image.fromarray(a[..., i]).resize((w, h), Image.LANCZOS)) for i in range(4)]
    al = np.clip(ch[3], 1, 255); rgb = np.stack([np.clip(c * 255 / al, 0, 255) for c in ch[:3]], -1)
    return np.dstack([rgb, np.where(ch[3] >= 120, 255, 0)]).astype(np.uint8)

def palette(arrs, n=255):
    px = np.concatenate([a[a[..., 3] > 0][:, :3] for a in arrs]); s = 1024; k = -(-len(px) // s)
    px = np.concatenate([px, px[: k * s - len(px)]]) if k * s > len(px) else px
    q = Image.fromarray(px.reshape(k, s, 3)).quantize(n, method=Image.Quantize.MEDIANCUT, kmeans=4)
    p = np.array(q.getpalette()[: n * 3], np.uint8).reshape(-1, 3)
    return p

def index(a, pal, extra=0):
    d = np.zeros(a.shape[:2], np.uint8); m = a[..., 3] > 0; px = a[m][:, :3].astype(np.int32); P = pal.astype(np.int32)
    u, inv = np.unique(px, axis=0, return_inverse=True); best = np.concatenate([((u[i:i + 4096, None] - P) ** 2 * (3, 5, 2)).sum(-1).argmin(1) for i in range(0, len(u), 4096)])
    d[m] = best[inv.ravel()] + 1; return d

sprites, order = {}, []
def sprite(name, im, scale, group, full=512, base=None, big=0):
    """im : la case entiere ; full : sa largeur, qui vaut la largeur en metres dans le jeu."""
    a = np.asarray(im)[..., 3] > 100; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1; im = im.crop((x0, y0, x1, y1)); mips, s = [], scale
    while True:
        w, h = max(2, min(255, round((x1 - x0) * s))), max(2, round((y1 - y0) * s)); mips.append(shrink(im, w, h))
        if max(w, h) <= 14 or len(mips) == 5: break
        s /= 2
    sprites[name] = dict(big=big, group=group, mips=mips, x=(x0 - full / 2) / full, w=(x1 - x0) / full, h=(y1 - y0) / full, b=((base or im_h[full]) - y1) / full); order.append(name)
im_h = {512: 341}
sheets = {}
def cell(name):
    if name in ("svist",): pass
    sh, cx, cy = W["cells"][name]
    if sh not in sheets: sheets[sh] = Image.open(next(os.path.join(ART, d, sh + ".webp") for d in os.listdir(ART) if os.path.exists(os.path.join(ART, d, sh + ".webp")))).convert("RGBA")
    return sh, sheets[sh].crop((cx * 512, cy * 341, cx * 512 + 512, cy * 341 + 341))


used = {p["n"] for w in WORLDS for p in w["put"]}
for n in CAR + FX + MOUNTED + sorted(n for n in used if W["cells"][n][0] in COMMON):
    sh, im = cell(n); sprite(n, im, SCALE.get(sh, .3), "common")

POP = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
def gate(name, txt, col):
    K = 4; w, h = 512 * K, 224 * K; im = Image.new("RGBA", (w, h)); d = ImageDraw.Draw(im); m = w / 18.0
    for x in (-8.2, 8.2): d.rectangle([w / 2 + (x - .4) * m, h - 7 * m, w / 2 + (x + .4) * m, h], fill="#e9e4d6", outline="#22302c", width=8)
    y1, y0 = h - 5.0 * m, h - 7.75 * m; d.rectangle([w / 2 - 8.8 * m, y0, w / 2 + 8.8 * m, y1], fill=col, outline="#22302c", width=8)
    c = m * .42
    for i in range(int(17.6 / .42)):
        for r, y in enumerate((y0 + 4, y1 - c - 4)):
            if (i + r) % 2: d.rectangle([w / 2 - 8.8 * m + i * c, y, w / 2 - 8.8 * m + (i + 1) * c, y + c], fill="white")
    d.text((w / 2, (y0 + y1) / 2), txt, font=ImageFont.truetype(POP, int(1.75 * m)), fill="white", anchor="mm")
    im_h[512 + len(im_h)] = 0; sprite(name, im.resize((512, 224), Image.LANCZOS), .45, "common", base=224)
gate("start", "ŠTART", "#2b57a8"); gate("ciel", "CIEĽ", "#c8322a")

# ---- interface : portraits (planches casquees si elles existent), fleches du carnet
ui = {}
def face(who, k, cellno, old):
    p = os.path.join(ART, "dielna", {"gab": "pilot", "andrea": "kopilot"}[who] + ".webp"); p = p if os.path.exists(p) else os.path.join(ART, "tatry", os.path.basename(p))
    if os.path.exists(p): s = Image.open(p).convert("RGBA"); cw, ch = s.width // 4, s.height // 2; im = s.crop((cellno % 4 * cw, cellno // 4 * ch, cellno % 4 * cw + cw, cellno // 4 * ch + ch))
    else: im = Image.open(os.path.join(ART, "portraits", f"{who}-{old}.webp")).convert("RGBA")
    lab = cv2.connectedComponentsWithStats((np.asarray(im.getchannel("A")) > 60).astype(np.uint8), connectivity=8)[2]; x, y, w, h, _ = lab[1 + int(np.argmax(lab[1:, 4]))]   # cadrer sur la tete, pas sur les etoiles ni les mains
    im = im.crop((x - 4, y, min(im.width, x + w + 4), y + h)); s = min(48 / im.width, 46 / im.height); ui[f"{who}_{k}"] = shrink(im, round(im.width * s), round(im.height * s))
OLD = {"gab": ["content", "think", "bravo", "comfort", "comfort", "think", "comfort", "bravo"], "andrea": ["content", "think", "bravo", "comfort"]}
for who in OLD:
    for k, o in enumerate(OLD[who]): face(who, k, k, o)
ti0 = Image.open(os.path.join(ART, "tatry", "titul.webp")).convert("RGB")
def kid(name, box, bg):   # les enfants, decoupes dans l'image du titre
    ui[name] = np.dstack([np.asarray(ti0.crop(box).resize((46, 44), Image.LANCZOS)), np.full((44, 46), 255, np.uint8)])
kid("kid_fox", (268, 484, 424, 633), 0); kid("kid_hare", (372, 418, 556, 594), 0)
def icon(name, draw, col="#14262e"):
    im = Image.new("RGBA", (280, 280)); draw(ImageDraw.Draw(im), col); ui["i_" + name] = shrink(im, 28, 28)
    if name in ("t1", "t2", "t3", "t4"): ui["i_" + name + "r"] = ui["i_" + name][:, ::-1].copy()
def arrow(pts, w):
    def f(d, c):
        d.line(pts, fill=c, width=w, joint="curve"); (x0, y0), (x1, y1) = pts[-2:]; L = np.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; q = w * 1.35
        d.polygon([(x1 + ux * q, y1 + uy * q), (x1 - uy * q, y1 + ux * q), (x1 + uy * q, y1 - ux * q)], fill=c)
    return f
arc = lambda cx, cy, r, a, b: [(cx + r * np.cos(np.radians(x)), cy + r * np.sin(np.radians(x))) for x in np.linspace(a, b, 24)]
icon("t1", arrow([(165, 265), (165, 165), (95, 80)], 40)); icon("t2", arrow([(200, 265), (200, 120), (190, 110), (95, 110)], 42)); icon("t3", arrow([(205, 265), (205, 90), (120, 160)], 46), "#c8322a")
icon("t4", arrow([(215, 265), (215, 120)] + arc(150, 120, 65, 0, -180) + [(85, 175)], 46), "#c8322a"); icon("flat", arrow([(140, 265), (140, 85)], 46), "#2f7d4a")
icon("crest", lambda d, c: (d.polygon([(10, 230)] + arc(140, 230, 105, 180, 360) + [(270, 230), (270, 265), (10, 265)], fill=c), arrow([(140, 100), (140, 55)], 26)(d, c)))
def flag(d, c):
    d.rectangle([40, 20, 62, 270], fill=c)
    for i in range(5):
        for j in range(4): d.rectangle([62 + i * 38, 24 + j * 34, 100 + i * 38, 58 + j * 34], fill=c if (i + j) % 2 else "white")
icon("finish", flag); icon("surf", lambda d, c: (d.polygon([(140, 15), (272, 255), (8, 255)], fill="#f0a830", outline=c, width=14), d.rectangle([127, 95, 153, 180], fill=c), d.ellipse([125, 198, 155, 228], fill=c)))
def mdl(cols):
    def f(d, c): d.polygon([(60, 10), (120, 10), (170, 130), (110, 130)], fill="#2b57a8"); d.polygon([(220, 10), (160, 10), (110, 130), (170, 130)], fill="#c8322a"); d.ellipse([55, 95, 225, 265], fill=cols[0], outline=c, width=12); d.ellipse([85, 125, 195, 235], fill=cols[1])
    return f
icon("m0", mdl(("#f5c63c", "#ffe48a"))); icon("m1", mdl(("#c3ccd2", "#eaf0f3"))); icon("m2", mdl(("#c47b3f", "#e3a46c")))

# ---- l'atelier de Marek : le garage, ses huit mines, seize accessoires
shop = {}
def fit(im, w, h): im = im.crop(im.getchannel("A").getbbox()); s = min(w / im.width, h / im.height); return shrink(im, round(im.width * s), round(im.height * s))
def sheet8(n): im = Image.open(os.path.join(ART, "dielna", n + ".webp")).convert("RGBA"); return [im.crop((i % 4 * 512, i // 4 * 341, i % 4 * 512 + 512, i // 4 * 341 + 341)) for i in range(8)]
for i, im in enumerate(sheet8("marek")): shop[f"marek_{i}"] = fit(im, 96, 86)
for i, im in enumerate(sheet8("tovar_a") + sheet8("tovar_b")): shop[f"tovar_{i}"] = fit(im, 66, 40)
garage = np.dstack([np.asarray(Image.open(os.path.join(ART, "dielna", "garaz.webp")).convert("RGB").crop((0, 90, 1024, 858)).resize((320, 240), Image.LANCZOS)), np.full((240, 320), 255, np.uint8)])
def cone(d, c):
    d.ellipse([70, 40, 210, 260], fill="#b8803f", outline=c, width=14)
    for j in range(5):
        for i in range(-1, 2): x, y = 140 + i * 44 + (j % 2) * 22, 70 + j * 38; d.arc([x - 26, y - 22, x + 26, y + 22], 10, 170, fill="#ffd796", width=11)
icon("siska", cone); ui["i_siska"] = shrink(Image.fromarray(ui["i_siska"]), 16, 16)

# ---- textures : 256 px pour 14 m de route ; herbe et paves : 128 px pour 9 m. Chaque speciale a les siennes.
solid = lambda a: np.dstack([np.asarray(a), np.full(np.asarray(a).shape[:2], 255, np.uint8)])
def road(k, col=None):
    im = Image.open(os.path.join(ROOT, "art", f"cesta_{k}.png")).convert("RGB"); return [solid(im.resize((256 >> i, 256 >> i), Image.BOX)) for i in range(5)]
def grass(a, b):
    r = np.random.default_rng(4); K = 512; im = Image.new("RGB", (K, K), tuple(a)); d = ImageDraw.Draw(im); a, b = np.array(a), np.array(b)
    for _ in range(26):
        x, y, q = r.integers(0, K), r.integers(0, K), r.integers(24, 70); c = tuple(int(v) for v in a * .86 + b * .14)
        for ox in (-K, 0, K):
            for oy in (-K, 0, K): d.ellipse([x + ox - q, y + oy - q // 2, x + ox + q, y + oy + q // 2], fill=c)
    for _ in range(900):
        x, y, h, t = r.integers(0, K), r.integers(0, K), r.integers(10, 26), r.random(); c = tuple(int(min(255, v)) for v in ((a * (1 - t) + b * t) * (1.0 if t < .7 else .92) + (18 if t < .25 else 0)))
        for ox in (-K, 0, K):
            for oy in (-K, 0, K): d.line([x + ox, y + oy, x + ox + r.integers(-6, 7), y + oy - h], fill=c, width=5)
    return [np.dstack([np.asarray(im.resize((128 >> i, 128 >> i), Image.BOX)), np.full((128 >> i,) * 2, 255, np.uint8)]) for i in range(4)]
def pave(c):
    K = 512; im = Image.new("RGB", (K, K), tuple(int(v * .84) for v in c)); d = ImageDraw.Draw(im); r = np.random.default_rng(3); q = K // 8
    for j in range(8):
        for i in range(-1, 8): f = .94 + r.random() * .1; x = i * q + (j % 2) * q // 2; d.rectangle([x + 2, j * q + 2, x + q - 3, j * q + q - 3], fill=tuple(int(min(255, v * f)) for v in c))
    for j in range(8):
        if j % 2: d.rectangle([K - q // 2 + 2, j * q + 2, K, j * q + q - 3], fill=tuple(c))
    return [solid(im.resize((128 >> i, 128 >> i), Image.BOX)) for i in range(4)]
PW, PTOP, PH = 720, 40, 160   # panorama : 180 degres = 720 px, lignes 40 a 199 (horizon en 180)
ti = ti0.resize((360, 240), Image.LANCZOS).crop((20, 36, 340, 240)); title = solid(ti)
hexc = lambda v: ((v >> 16) & 255, (v >> 8) & 255, v & 255)
SURFS = ["sotolina", "polna", "blato", "macky"]

o = RUN.Out(); D = []; cs = RUN.c_str
def cf(x): q = f"{x:.6g}"; return q + ("f" if any(c in q for c in ".e") else ".0f")
arr = lambda t, n, v: D.append(f"static const {t} {n}[{max(1, len(v))}] = {{" + ",".join(v) + "};")
def spans(ix):
    out = bytearray()
    for r in ix: x = np.where(r)[0]; out += bytes((int(x[0]), int(x[-1]) + 1)) if len(x) else b"\0\0"
    return bytes(out)
def pal_c(name, p): D.append(f"static const uint16_t {name}[256] = {{0," + ",".join(str(RUN.rgb565(*map(int, c))) for c in p) + ",0" * (255 - len(p)) + "};")
def spr_rows(names, pals, st):
    L = []
    for n in names:
        s = sprites[n]; ms = []; pid, P = pals[s["group"]]
        for m in s["mips"]: ix = index(m, P); ms.append(f"{{{ix.shape[1]},{ix.shape[0]},{put(ix.tobytes() + spans(ix))}}}")
        L.append(f"  {{{cf(s['x'])},{cf(s['w'])},{cf(s['h'])},{cf(s['b'])},{pid},{len(ms)},{st},{s['big']},{{{','.join(ms)}}}}},  // {n}")
    return "\n".join(L)

# ---- le commun : voiture, sapins, bord de route, public, interface, titre
NC = list(order); P0 = palette([m for n in NC for m in sprites[n]["mips"][:2]]); PT, PU = palette([title]), palette(list(ui.values())); PM, PGA = palette(list(shop.values())), palette([garage])
for n, p in (("pal_common", P0), ("pal_title", PT), ("pal_ui", PU), ("pal_shop", PM), ("pal_garage", PGA)): pal_c(n, p)
D.append(f"const Spr SPR[{len(NC)}] = {{\n" + spr_rows(NC, {"common": (0, P0)}, 0) + "\n};")
D.append("const Pic PICS[] = {\n" + "\n".join(f"  {{{a.shape[1]},{a.shape[0]},{put(index(a, PU).tobytes())}}},  // {k}" for k, a in ui.items()) + "\n};")
D.append("const Pic SHOP[] = {\n" + "\n".join(f"  {{{a.shape[1]},{a.shape[0]},{put(index(a, PM).tobytes())}}},  // {k}" for k, a in shop.items()) + "\n};")
D.append(f"const Pic GARAGE = {{320,240,{put(index(garage, PGA).tobytes())}}};")
FXK, SLOT = ["acc", "vmax", "grip", "brake", "drift", "steer", "off", "mass"], ["strecha", "vnutro", "zadok", "motor"]
arr("Item", "t_items", [f"{{{SLOT.index(i['slot'])},{i['price']},{i.get('cell', -1) if i.get('cell') is not None else -1},{{{','.join(cf(i['fx'].get(k, 1)) for k in FXK)}}},{cs(i['sk'])},{cs(i['fr'])},{cs(i['say'][0])},{cs(i['say'][1])}}}" for i in json.loads(node("--atelier"))]); D.append("const Item* const ITEMS = t_items;")
D.append(f"const Pic COVER = {{320,204,{put(index(title, PT).tobytes())}}};")
for name, ttf, size, thr in [("font_small", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 10, 110), ("font_mid", POP, 13, 120), ("font_big", POP, 17, 120), ("font_title", POP, 26, 120)]: RUN.ImageDraw = _Draw if name == "font_small" else ImageDraw; o.font(name, ttf, size, thr)

# ---- les speciales
songs = list(W["songs"]); stages, data = [], bytearray()
FACE = {"🐰": 10, "🧢": 20, "🐇": 21, "🧭": 22}
for si, (sid, W) in enumerate(zip(IDS, WORLDS)):
    target = bytearray(); X = lambda n: f"t{si}_{n}"; WD = W["world"]; light = np.array(WD.get("light", (1, 1, 1)))
    objs = [p for p in W["put"] if p["n"] not in TREES or abs(p["d"]) < FAR_TREES]; lm = {l["art"]: l for l in W["landmarks"]}; walls = W["walls"]
    own = sorted({p["n"] for p in objs} - set(NC))
    for n in own:
        sh, im = cell(n); sprite(n, im, SCALE["miesta"] if sh.endswith("miesta") else SCALE["okolie"], "stage" if sh in W["sheets"] else "ground", big=1 if n in lm else 0)
    G = {"asfalt": road("asfalt"), "trava": grass(WD.get("grass", (0x8f, 0xb0, 0x4e)), WD.get("grass2", (0x4d, 0x7d, 0x4a))), "pave": pave(WD.get("pave", (0xb9, 0xb3, 0xa6)))}
    surfs = sorted({u["type"] for u in W["surf"]}, key=SURFS.index); G.update({k: road(k) for k in surfs})
    fac = {}   # facades, champs et parapets : rangees colonne par colonne (on les dessine debout)
    for w in walls:
        if w["cell"] in fac: continue
        sh, im = cell(w["cell"]); im = im.crop((6, int(341 * .16), 506, 341)); fac[w["cell"]] = [shrink(im, 192 >> i, 128 >> i) for i in range(4)]
    pano = [solid(Image.open(os.path.join(ART, "tatry" if sid == "tatry" else W["pano"][0][:2], f"panorama_{n}.webp")).convert("RGB").resize((PW, 240), Image.LANCZOS))[PTOP:PTOP + PH] for n in W["pano"]]
    PS = palette([m for n in own if sprites[n]["group"] == "stage" for m in sprites[n]["mips"][:2]] + [m for f in fac.values() for m in f[:2]]) if own or fac else P0
    PG = palette([m[i] for m in G.values() for i in (0, 1, 3)] + [m for n in own if sprites[n]["group"] == "ground" for m in sprites[n]["mips"][:2]]); PP = palette(pano)
    for n, p in (("pal", PS), ("ground", PG), ("sky", PP)): pal_c(X(n), p)
    arr("Pic", X("pano"), [f"{{{PW},{PH},{put(index(a, PP).tobytes())}}}" for a in pano])
    D.append(f"static const Spr {X('spr')}[{max(1, len(own))}] = {{\n" + spr_rows(own, {"stage": (1, PS), "ground": (2, PG)}, 1) + "\n};")
    tx = lambda m: f"{{{len(m)},{{{','.join(str(put(index(x, PG).tobytes())) for x in m)}}}}}"
    arr("Tex", X("tex"), [tx(G[k]) for k in ("asfalt", "trava", "pave")] + [tx(G[k]) if k in G else "{0,{0}}" for k in SURFS])
    ws = {k: f"{{{len(m)},{{{','.join(str(put(index(x, PS).T.tobytes())) for x in m)}}}}}" for k, m in fac.items()}; FI = list(fac)
    arr("Tex", X("face"), list(ws.values()) or ["{0,{0}}"])
    arr("Wall", X("wall"), [f"{{{cf(w['a'])},{cf(w['b'])},{cf(w['d'])},{cf(w['high'])},{cf(w['per'])},{w['side']},{FI.index(w['cell'])}}}" for w in walls] or ["{}"])
    arr("Span", X("city"), [f"{{{cf(a)},{cf(b)}}}" for a, b in W["city"]] or ["{}"])
    arr("River", X("water"), [f"{{{cf(w['a'])},{cf(w['b'])},{cf(w['d0'])},{cf(w['d1'])},{w['side']}}}" for w in W["water"]] or ["{}"])
    arr("Hill", X("hill"), [f"{{{cf(l['s'])},{cf(l['d'])},{cf(min(l['w'] * .5 + l['hill'] * 1.5, abs(l['d']) - 16))},{cf(l['w'] * .3)},{cf(l['hill'])}}}" for l in sorted(W["landmarks"], key=lambda l: l["s"]) if l.get("hill")] or ["{}"])
    arr("Talk", X("talk"), [f"{{{cf(q[0])},{FACE.get(q[1], 22)},{cs(q[2])},{cs(q[3])}}}" for q in W["talk"]] or ["{}"])
    SI = {n: i for i, n in enumerate(NC + own)}
    for k in "XZYHKG": arr("float", X(k), [cf(x) for x in W[k]])
    arr("Obj", X("obj"), [f"{{{round(p['s'] * 10)},{round(p['d'] * 10)},{round(p['w'] * 100)},{round(p['y'])},{SI[p['n']]}}}" for p in sorted(objs + [{"n": "start", "s": 22, "d": 0, "w": 18, "y": 0}, {"n": "ciel", "s": W["finish"], "d": 0, "w": 18, "y": 0}], key=lambda p: p["s"])])
    KIND = lambda n: 1 if n == "balvan" else 2 if n in ("slama", "stoh", "ostrva") else 0 if n in TREES else 3
    arr("Hit", X("hit"), [f"{{{cf(p['s'])},{cf(p['d'])},{cf(p['r'])},{KIND(p['what'])}}}" for p in W["obstacles"]] or ["{}"])
    rails = [f"{{{cf(p['a'])},{cf(p['b'])},{cf(p.get('at', 6))},{p['side']},{2 if p.get('wall') else 0}}}" for p in W["rails"]] + [f"{{{cf(p['a'])},{cf(p['b'])},8.0f,{p['side']},1}}" for p in W["fences"]]; arr("Rail", X("rail"), rails)
    arr("Zone", X("surf"), [f"{{{cf(u['a'])},{cf(u['b'])},{SURFS.index(u['type'])}}}" for u in W["surf"]]); IC = ["crest", "flat", "finish"]
    arr("Note", X("note"), [f"{{{cf(n['s'])},{n['dir']},{n['level']},{IC.index(n['icon']) if n.get('icon') else 0},{cs(n['sk'])},{cs(n['fr'])},{n['far']['m'] if n.get('far') else 0},{cs(n['far']['sk']) if n.get('far') else 'nullptr'},{cs(n['far']['fr']) if n.get('far') else 'nullptr'}}}" for n in W["notes"]])
    arr("Place", X("place"), [f"{{{cf(p['s'])},{cs(p['sk'])},{cs(p['fr'])}}}" for p in W["places"]])
    while len(target) % 0x10000: target.append(0)
    off = len(data); data += target; lake = W["lake"]; L4 = lambda k: len(W[k]); col = lambda k, d: "{" + ",".join(str(v) for v in (WD[k] if isinstance(WD.get(k), list) else hexc(WD.get(k, d)))) + "}"
    stages.append("{" + ",".join([cs(sid), cs(W["name"]), cs(W["fr"]), cs(W["region"]), cs(W["from"]), cs(W["to"]), str(W["gold"]), str(W["silver"]), cf(W["wet"]), cf(W["turnSky"]), str(songs.index(W["first"])), str(W["N"]), cf(W["len"]), cf(W["finish"])] + [X(k) for k in "XZYHKG"]
        + [X("obj"), str(len(objs) + 2), X("hit"), str(L4("obstacles")), X("rail"), str(len(rails)), X("surf"), str(L4("surf")), X("note"), str(L4("notes")), X("place"), str(L4("places")), X("talk"), str(L4("talk"))]
        + ([cf(lake[k]) for k in "xzsr"] if lake else ["0,0,0,0"]) + [X("pano"), X("spr"), X("tex"), X("face"), X("wall"), str(len(walls)), X("city"), str(L4("city")), X("water"), str(L4("water")), X("hill"), str(sum(1 for l in W["landmarks"] if l.get("hill"))), X("pal"), X("ground"), X("sky")]
        + [col("fog", 0xa9cfe6), col("water", 0x4f93ad), col("hill", 0) if "hill" in WD else "{" + ",".join(map(str, WD.get("grass2", (0x4d, 0x7d, 0x4a)))) + "}", cf(WD.get("fog0", 130) * .55), cf(WD.get("fog1", 620) * .5), "{" + ",".join(cf(float(v)) for v in light) + "}", "true" if WD.get("beam") else "false", "true" if WD.get("rain") else "false", str(off), str(len(target))]) + "}")
    print(f"{sid} : {len(target) // 1024} Ko, {len(objs)} objets, {len(own)} dessins a elle")
target = blob; W = WORLDS[0]
D.append("const Stage STAGES[] = {\n" + ",\n".join(stages) + "\n};")

# ---- la radio : quatre voix de console (melodie, accords, basse, batterie)
LEAD, CHORD, BASS = ("lead", "violin", "trumpet", "soft", "flute"), ("piano", "horn", "fiddle", "chip", "pad", "ep"), ("bass", "sub", "saw", "tuba"); DR = {"kick": 0, "stomp": 0, "snare": 1, "clap": 1, "brush": 3, "hat": 2}; meta = []
for i, k in enumerate(songs):
    S = W["songs"][k]; ev = {}
    for t, d, ins, n, v in S["notes"]:
        ch = 0 if ins in LEAD else 1 if ins in CHORD else 2 if ins in BASS else 3 if ins in DR else -1
        if ch < 0: continue
        q = (round(t * 200) if ch == 1 and ins == "ep" and 0 else round(t / .03) if ins == "ep" else round(t * 200), ch)
        e = ev.get(q)
        if ch == 3:
            kd = DR[ins]
            if e and [0, 1, 3, 2].index(e["n"][0]) <= [0, 1, 3, 2].index(kd): continue
            ev[q] = dict(t=t, d=.12, n=[kd], v=v)
        elif not e: ev[q] = dict(t=t, d=d, n=[n], v=v)
        elif ch == 1 and len(e["n"]) < 3 and n not in e["n"]: e["n"].append(n)
        elif ch == 0 and v > e["v"]: e.update(n=[n], v=v, d=d)
    out, last = [], 0
    for (_, ch), e in sorted(ev.items(), key=lambda x: (x[1]["t"], x[0][1])):
        t = round(e["t"] * 1000); n = (e["n"] + [0, 0])[:3]; out.append(f"{{{t - last},{min(60000, round(e['d'] * 1000))},{ch},{n[0]},{n[1]},{n[2]},{min(15, round(e['v'] * 12))}}}"); last = t
    arr("Ev", f"song_{k}", out); meta.append(f"{{{cs(S['sk'])},{cs(S['fr'])},song_{k},{len(out)},{round(S['len'] * 1000)}}}")
D.append(f"const Song SONGS[] = {{{','.join(meta)}}};"); D.append(f"const int NUM_SONGS = {len(songs)}, NUM_STAGES = {len(IDS)};")
D.append("const uint16_t* const PALS[7] = {pal_common, nullptr, nullptr, pal_title, pal_ui, pal_shop, pal_garage};")

os.makedirs(GEN, exist_ok=True)
while len(blob) % 4: blob.append(0)
words = np.frombuffer(bytes(blob), "<u4"); H = "// Genere par tools/build_assets.py, ne pas modifier a la main.\n"
with open(os.path.join(GEN, "data.inc"), "w") as f: f.write(H + "\n".join(D) + "\n" + "\n".join(o.data))
with open(os.path.join(GEN, "blob.inc"), "w") as f: f.write(H + "".join(",".join(f"{x:#x}" for x in words[i:i + 24]) + ",\n" for i in range(0, len(words), 24)))
with open(os.path.join(GEN, "stages.bin"), "wb") as f: f.write(data)
with open(os.path.join(GEN, "ids.h"), "w") as f:
    f.write(H + "#pragma once\nenum SprId { " + ", ".join(f"S_{n}" for n in NC) + f" }};\nconstexpr int NUM_SPR = {len(NC)};\nenum PicId {{ " + ", ".join(f"P_{n}" for n in ui) + f" }};\nconstexpr int PANO_W = {PW}, PANO_HOR = {180 - PTOP};\n")
print(f"commun : {len(blob) // 1024} Ko ; speciales : {len(data) / 1048576:.1f} Mo")
