#!/usr/bin/env python3
"""Zajko Rally pour l'ODROID-GO : images, route et musiques du jeu web -> donnees C (src/game/gen/).

    python3 tools/build_assets.py        (il faut node, Pillow et numpy ; rien de tout ca pour compiler)

Les images viennent de web-games/zajko-rally/art, la route et le decor de son code (tools/world.mjs).
Chaque image est gardee en plusieurs tailles (la moitie, le quart...) : dessinee petite, elle se lit vite.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "..", "..", "web-games", "zajko-rally")
ART, GEN = os.path.join(WEB, "art"), os.path.join(ROOT, "src", "game", "gen")
sys.path.insert(0, os.path.join(ROOT, "..", "zajko-run", "tools"))
import build_assets as RUN   # polices et rgb565 : ceux de Zajko Run
STAGE = "tatry"
class _Draw:   # lettres sans demi-teintes, calees sur les pixels : bien plus lisibles en tout petit
    @staticmethod
    def Draw(im): d = ImageDraw.Draw(im); d.fontmode = "1"; return d
W = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "tools", "world.mjs"), STAGE]))
FAR_TREES = 75      # au-dela, la foret est dans le panorama
SCALE = {"stromy": .45, "krajnica": .32, "divaci": .3, "okraj": .22, "auto": .27, "smyk": .27, "efekty": .2, "miesta": .45}
TREES = ("smrek_a", "smrek_b", "smrek_c", "suchy", "jarabina", "kosodrevina")
CAR = ["rovno", "vlavo", "smyk_l", "vpravo", "smyk_p", "brzda", "naraz", "vyhra", "l25", "l55", "p25", "p55", "skok", "dopad", "plyn", "listie"]
FX = ["prach_a", "prach_b", "prach_c", "prach_d", "strk", "trava_let", "iskry"]

blob = bytearray()
def put(b):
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
def sprite(name, im, scale, group, full=512, base=None):
    """im : la case entiere ; full : sa largeur, qui vaut la largeur en metres dans le jeu."""
    a = np.asarray(im)[..., 3] > 100; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1; im = im.crop((x0, y0, x1, y1)); mips, s = [], scale
    while True:
        w, h = max(2, min(255, round((x1 - x0) * s))), max(2, round((y1 - y0) * s)); mips.append(shrink(im, w, h))
        if max(w, h) <= 14 or len(mips) == 5: break
        s /= 2
    sprites[name] = dict(group=group, mips=mips, x=(x0 - full / 2) / full, w=(x1 - x0) / full, h=(y1 - y0) / full, b=((base or im_h[full]) - y1) / full); order.append(name)
im_h = {512: 341}
sheets = {}
def cell(name):
    if name in ("svist",): pass
    sh, cx, cy = W["cells"][name]
    if sh not in sheets: sheets[sh] = Image.open(next(os.path.join(ART, d, sh + ".webp") for d in os.listdir(ART) if os.path.exists(os.path.join(ART, d, sh + ".webp")))).convert("RGBA")
    return sh, sheets[sh].crop((cx * 512, cy * 341, cx * 512 + 512, cy * 341 + 341))

objs = [p for p in W["put"] if p["n"] not in TREES or abs(p["d"]) < FAR_TREES]
stage_names = [n for n in dict.fromkeys(p["n"] for p in objs) if W["cells"][n][0] == "miesta" or W["cells"][n][0].endswith("_miesta")]
for n in CAR + FX + [n for n in dict.fromkeys(p["n"] for p in objs) if n not in stage_names]:
    sh, im = cell(n); sprite(n, im, SCALE.get(sh, .3), "common")
for n in stage_names:
    sh, im = cell(n); sprite(n, im, .45, "stage")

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
    im = im.crop(im.getchannel("A").getbbox()); s = min(46 / im.width, 44 / im.height); ui[f"{who}_{k}"] = shrink(im, round(im.width * s), round(im.height * s))
OLD = {"gab": ["content", "think", "bravo", "comfort", "comfort", "think", "comfort", "bravo"], "andrea": ["content", "think", "bravo", "comfort"]}
for who in OLD:
    for k, o in enumerate(OLD[who]): face(who, k, k, o)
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

# ---- textures de route : 256 px pour 14 m, avec leurs reductions ; herbe : 128 px pour 9 m
tex = {}
for k in ["asfalt"] + sorted({u["type"] for u in W["surf"]}):
    im = Image.open(os.path.join(ROOT, "art", f"cesta_{k}.png")).convert("RGB")
    tex[k] = [np.dstack([np.asarray(im.resize((256 >> i, 256 >> i), Image.BOX)), np.full((256 >> i,) * 2, 255, np.uint8)]) for i in range(5)]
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
WD = W["world"]; tex["trava"] = grass(WD.get("grass", (0x8f, 0xb0, 0x4e)), WD.get("grass2", (0x4d, 0x7d, 0x4a)))

# ---- grandes images : panoramas (180 degres = 720 px, lignes 40 a 206 : horizon en 180) et titre
PW, PTOP, PH = 720, 40, 160
pano = [np.dstack([np.asarray(Image.open(os.path.join(ART, STAGE, f"panorama_{n}.webp")).convert("RGB").resize((PW, 240), Image.LANCZOS))[PTOP:PTOP + PH], np.full((PH, PW), 255, np.uint8)]) for n in W["pano"]]
ti = Image.open(os.path.join(ART, "tatry", "titul.webp")).convert("RGB").resize((360, 240), Image.LANCZOS).crop((20, 36, 340, 240)); title = np.dstack([np.asarray(ti), np.full((204, 320), 255, np.uint8)])

groups = {"common": [m for s in sprites.values() if s["group"] == "common" for m in s["mips"][:2]] + [m[i] for m in tex.values() for i in (0, 1, 3)], "stage": [m for s in sprites.values() if s["group"] == "stage" for m in s["mips"][:2]], "pano": pano, "title": [title], "ui": list(ui.values())}
pals = {k: palette(v) for k, v in groups.items()}

o = RUN.Out(); D = []; cf = lambda x: f"{x:.5g}f" if any(c in f"{x:.5g}" for c in ".e") else f"{x:.5g}.0f"; cs = RUN.c_str
def spans(ix):
    out = bytearray()
    for r in ix: x = np.where(r)[0]; out += bytes((int(x[0]), int(x[-1]) + 1)) if len(x) else b"\0\0"
    return bytes(out)
for k, p in pals.items(): D.append(f"static const uint16_t pal_{k}[256] = {{0," + ",".join(str(RUN.rgb565(*map(int, c))) for c in p) + "};")
L = []
for n in order:
    s = sprites[n]; ms = []
    for m in s["mips"]: ix = index(m, pals[s["group"]]); ms.append(f"{{{ix.shape[1]},{ix.shape[0]},{put(ix.tobytes() + spans(ix))}}}")
    L.append(f"  {{{cf(s['x'])},{cf(s['w'])},{cf(s['h'])},{cf(s['b'])},{0 if s['group'] == 'common' else 1},{len(ms)},{{{','.join(ms)}}}}},  // {n}")
D.append(f"const Spr SPR[{len(L)}] = {{\n" + "\n".join(L) + "\n};")
D.append("const Pic PICS[] = {\n" + "\n".join(f"  {{{a.shape[1]},{a.shape[0]},{put(index(a, pals['ui']).tobytes())}}},  // {k}" for k, a in ui.items()) + "\n};")
D.append("const Tex TEX[] = {\n" + "\n".join(f"  {{{len(m)},{{{','.join(str(put(index(x, pals['common']).tobytes())) for x in m)}}}}},  // {k}" for k, m in tex.items()) + "\n};")
D.append(f"const Pic PANO[2] = {{" + ",".join(f"{{{PW},{PH},{put(index(a, pals['pano']).tobytes())}}}" for a in pano) + "};"); D.append(f"const Pic COVER = {{320,204,{put(index(title, pals['title']).tobytes())}}};")
for name, ttf, size, thr in [("font_small", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 10, 110), ("font_mid", POP, 13, 120), ("font_big", POP, 17, 120), ("font_title", POP, 26, 120)]: RUN.ImageDraw = _Draw if name == "font_small" else ImageDraw; o.font(name, ttf, size, thr)

# ---- la speciale
SI = {n: i for i, n in enumerate(order)}; TI = {n: i for i, n in enumerate(tex)}; arr = lambda t, n, v: D.append(f"static const {t} {n}[{len(v)}] = {{" + ",".join(v) + "};")
for k in "XZYHKG": arr("float", f"t_{k}", [cf(x) for x in W[k]])
arr("Obj", "t_obj", [f"{{{round(p['s'] * 10)},{round(p['d'] * 10)},{round(p['w'] * 100)},{round(p['y'])},{SI[p['n']]}}}" for p in sorted(objs + [{"n": "start", "s": 22, "d": 0, "w": 18, "y": 0}, {"n": "ciel", "s": W["finish"], "d": 0, "w": 18, "y": 0}], key=lambda p: p["s"])])
KIND = lambda n: 1 if n == "balvan" else 2 if n == "slama" else 0 if n in TREES else 3
arr("Hit", "t_hit", [f"{{{cf(p['s'])},{cf(p['d'])},{cf(p['r'])},{KIND(p['what'])}}}" for p in W["obstacles"]])
arr("Rail", "t_rail", [f"{{{cf(p['a'])},{cf(p['b'])},{cf(p.get('at', 6))},{p['side']},0}}" for p in W["rails"]] + [f"{{{cf(p['a'])},{cf(p['b'])},8.0f,{p['side']},1}}" for p in W["fences"]])
arr("Zone", "t_surf", [f"{{{cf(u['a'])},{cf(u['b'])},{['sotolina', 'polna', 'blato', 'macky'].index(u['type'])},{TI[u['type']]}}}" for u in W["surf"]])
IC = ["crest", "flat", "finish"]
arr("Note", "t_note", [f"{{{cf(n['s'])},{n['dir']},{n['level']},{IC.index(n['icon']) if n.get('icon') else 0},{cs(n['sk'])},{cs(n['fr'])},{n['far']['m'] if n.get('far') else 0},{cs(n['far']['sk']) if n.get('far') else 'nullptr'},{cs(n['far']['fr']) if n.get('far') else 'nullptr'}}}" for n in W["notes"]])
arr("Place", "t_place", [f"{{{cf(p['s'])},{cs(p['sk'])},{cs(p['fr'])}}}" for p in W["places"]])
songs = list(W["songs"]); lake = W["lake"]
D.append(f"const Stage STAGES[] = {{{{{cs(STAGE)},{cs(W['name'])},{cs(W['fr'])},{cs(W['from'])},{cs(W['to'])},{W['gold']},{W['silver']},{cf(W['wet'])},{cf(W['turnSky'])},{songs.index(W['first'])},{W['N']},{cf(W['len'])},{cf(W['finish'])},t_X,t_Z,t_Y,t_H,t_K,t_G,t_obj,{len(objs) + 2},t_hit,{len(W['obstacles'])},t_rail,{len(W['rails']) + len(W['fences'])},t_surf,{len(W['surf'])},t_note,{len(W['notes'])},t_place,{len(W['places'])},{', '.join(cf(lake[k]) for k in 'xzsr') if lake else '0,0,0,0'},PANO}}}};")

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
D.append(f"const Song SONGS[] = {{{','.join(meta)}}};"); D.append(f"const int NUM_SONGS = {len(songs)}, NUM_STAGES = 1;")
D.append("const uint16_t* const PALS[5] = {pal_common, pal_stage, pal_pano, pal_title, pal_ui};")

os.makedirs(GEN, exist_ok=True)
while len(blob) % 4: blob.append(0)
words = np.frombuffer(bytes(blob), "<u4"); H = "// Genere par tools/build_assets.py, ne pas modifier a la main.\n"
with open(os.path.join(GEN, "data.inc"), "w") as f: f.write(H + "\n".join(D) + "\n" + "\n".join(o.data))
with open(os.path.join(GEN, "blob.inc"), "w") as f: f.write(H + "".join(",".join(f"{x:#x}" for x in words[i:i + 24]) + ",\n" for i in range(0, len(words), 24)))
with open(os.path.join(GEN, "ids.h"), "w") as f:
    f.write(H + "#pragma once\nenum SprId { " + ", ".join(f"S_{n}" for n in order) + " };\nenum PicId { " + ", ".join(f"P_{n}" for n in ui) + " };\nenum TexId { " + ", ".join(f"T_{n}" for n in tex) + f" }};\nconstexpr int PANO_W = {PW}, PANO_HOR = {180 - PTOP};\n")
print(f"images : {len(blob) // 1024} Ko, decor : {len(objs)} objets, {len(order)} dessins")
