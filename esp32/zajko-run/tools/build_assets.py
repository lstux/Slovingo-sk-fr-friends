#!/usr/bin/env python3
"""Convertit art/ et levels/ en donnees C pour le firmware (src/game/gen/).

    python3 tools/build_assets.py

Images : PNG RGBA -> 8 bits indexes, palette RGB565 (<= 255 couleurs + 0 = transparent).
Tout PNG de la bonne taille peut remplacer un provisoire (image IA, dessin a la main) :
le script le quantifie tout seul. Les fichiers generes sont commites, la compilation
PlatformIO n'a donc pas besoin de Python/PIL.
"""
import glob
import os
import re

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, "art")
GEN = os.path.join(ROOT, "src", "game", "gen")

# theme : point de passage, decor ('l', 'k') et couleurs sous le sol (fonds de trous)
THEMES = {
    "kosice": {"check": "spr_lampa", "decor": "spr_lavicka", "under": ((0x28, 0x2C, 0x28), (0x18, 0x18, 0x18))},
    "raj": {"check": "spr_rozcestnik", "decor": "spr_les", "under": ((0x20, 0x3a, 0x30), (0x10, 0x20, 0x20))},
    "sucho": {"check": "spr_lampa", "decor": "spr_lavicka", "under": ((0x4a, 0x36, 0x24), (0x2a, 0x1e, 0x16))},
    "udolie": {"check": "spr_rozcestnik", "decor": "spr_lavicka", "under": ((0x3c, 0x30, 0x22), (0x22, 0x1c, 0x16))},
    "tatry": {"check": "spr_rozcestnik", "decor": "spr_hory", "under": ((0x30, 0x34, 0x3a), (0x18, 0x1a, 0x20))},
    "povoden": {"share": "udolie", "check": "spr_rozcestnik", "decor": "spr_lavicka", "under": ((0x3c, 0x30, 0x22), (0x22, 0x1c, 0x16))},
    "bratislava": {"check": "spr_zastavka", "decor": "spr_lavicka", "under": ((0x28, 0x24, 0x2C), (0x14, 0x12, 0x18))},
    "hrad": {"far_night": "bratislava", "check": "spr_lampa", "decor": "spr_lavicka", "under": ((0x18, 0x1C, 0x30), (0x0C, 0x0E, 0x18))},
    "cerpadla": {"share": "data", "check": "spr_lampa", "decor": "spr_lavicka", "under": ((0x1c, 0x24, 0x30), (0x0c, 0x10, 0x18))},
    "data": {"check": "spr_lampa", "decor": "spr_lavicka", "under": ((0x1c, 0x24, 0x30), (0x0c, 0x10, 0x18))},
}
# Lisibilite : un voile de brume sur le plan moyen (moins de couleur, melange au ciel), pour que les objets du
# jeu ressortent ; blocs et corniches assombris la ou ils avaient la couleur des facades.
HAZE = 0.38
HAZE_COLOR = {"hrad": (40, 52, 100)}   # sinon : la couleur moyenne du fond lointain a l'horizon
DARK_TILES = {"kosice": (0.78, 0.66, 0.60), "sucho": (0.78, 0.66, 0.60)}
DARK_INDEX = (7, 10, 11, 12, 18, 19)
SPIKE_OUTLINE = ("raj", "udolie", "tatry", "data", "bratislava", "hrad")


def hazy(th, far):
    m = np.array(Image.open(os.path.join(ART, th, "mid.png")).convert("RGBA")).astype(float)
    f = np.array(Image.open(os.path.join(ART, far, "far.png")).convert("RGB")).astype(float)
    haze = np.array(HAZE_COLOR.get(th) or f[110:190].reshape(-1, 3).mean(0), float)
    c = m[..., :3] * 0.75 + m[..., :3].mean(-1, keepdims=True) * 0.25
    m[..., :3] = c * (1 - HAZE) + haze * HAZE
    return Image.fromarray(m.clip(0, 255).astype(np.uint8))


def readable_tiles(th):
    t = np.array(Image.open(os.path.join(ART, th, "tiles.png")).convert("RGBA"))
    if th in DARK_TILES:
        for i in DARK_INDEX:
            y, x = i // 8 * 16, i % 8 * 16
            t[y:y + 16, x:x + 16, :3] = (t[y:y + 16, x:x + 16, :3] * np.array(DARK_TILES[th])).astype(np.uint8)
    if th in SPIKE_OUTLINE:   # piques : contour sombre
        s = t[16:32, 80:96]
        op = s[..., 3] > 0
        near = np.zeros_like(op)
        near[1:] |= op[:-1]; near[:-1] |= op[1:]; near[:, 1:] |= op[:, :-1]; near[:, :-1] |= op[:, 1:]
        s[near & ~op] = (24, 22, 34, 255)
    return Image.fromarray(t)


FONTS = [
    # nom, fichier, taille, seuil
    ("font_small", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 10, 110),
    ("font_big", "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf", 16, 120),
    ("font_title", "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf", 28, 120),
]
FONT_FALLBACK = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
CHARSET = ("".join(chr(c) for c in range(32, 127))
           + "áäčďéěíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ"
           + "àâçèêëîïùûüÿœÀÂÇÈÊËÎÏÙÛÜŒ«»…×’—–·→›‹")


def rgb565(r, g, b):
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)


def quantize(img, max_colors=255):
    """RGBA -> (indices uint8 avec 0 = transparent, palette [(r,g,b)])."""
    img = img.convert("RGBA")
    a = np.array(img)
    opaque = a[..., 3] >= 128
    rgb = a[..., :3]
    # couleurs reduites a 16 bits avant de compter : evite des doublons inutiles
    r5 = (rgb[..., 0] >> 3).astype(np.uint32)
    g6 = (rgb[..., 1] >> 2).astype(np.uint32)
    b5 = (rgb[..., 2] >> 3).astype(np.uint32)
    key = (r5 << 11) | (g6 << 5) | b5
    uniq = np.unique(key[opaque])
    if len(uniq) <= max_colors:
        lut = {int(k): i + 1 for i, k in enumerate(uniq)}
        idx = np.zeros(key.shape, np.uint8)
        flat = key[opaque]
        idx[opaque] = np.array([lut[int(k)] for k in flat], np.uint8) if flat.size else []
        pal = [(int(k) >> 11 << 3, (int(k) >> 5 & 63) << 2, (int(k) & 31) << 3) for k in uniq]
        return idx, pal
    # trop de couleurs (image IA) : quantification PIL sur les pixels opaques
    rgbimg = Image.fromarray(rgb.astype(np.uint8), "RGB")
    q = rgbimg.quantize(colors=max_colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    qi = np.array(q, np.uint8)
    p = q.getpalette()[: max_colors * 3]
    pal = [tuple(p[i:i + 3]) for i in range(0, len(p), 3)]
    idx = np.where(opaque, qi.astype(np.uint16) + 1, 0).astype(np.uint8)
    return idx, pal


def c_ident(s):
    return re.sub(r"[^a-zA-Z0-9_]", "_", s)


class Out:
    def __init__(self):
        self.data = []    # tableaux (fichier .inc)
        self.decl = []    # declarations (fichier .h)
        self.info = {}    # nom -> (largeur, hauteur, palette, reflet)

    def bytes_array(self, name, data, typ="uint8_t", per_line=24):
        vals = list(data)
        lines = []
        for i in range(0, len(vals), per_line):
            lines.append("  " + ",".join(str(v) for v in vals[i:i + per_line]) + ",")
        self.data.append(f"static const {typ} {name}[{len(vals)}] PROGMEM = {{\n" + "\n".join(lines) + "\n};\n")

    def image(self, name, img, loop=False):
        idx, pal = quantize(img)
        h, w = idx.shape
        # fond qui boucle fait d'une image et de son reflet : on ne garde que la moitie gauche
        mirror = loop and w % 2 == 0 and (idx[:, : w // 2] == idx[:, w // 2:][:, ::-1]).all()
        if mirror:
            idx = idx[:, : w // 2].copy()
            w //= 2
        self.info[name] = (w, h, pal, mirror)
        self.bytes_array(f"{name}_px", idx.flatten())
        self.bytes_array(f"{name}_pal", [0] + [rgb565(*c) for c in pal], "uint16_t", 12)
        tail = ", 1" if mirror else ""
        self.data.append(f"const Image8 {name} = {{ {w}, {h}, {name}_pal, {name}_px{tail} }};\n")
        self.decl.append(f"extern const Image8 {name};")
        return w, h

    def night(self, name, src):
        """Version de nuit d'une image deja ecrite : memes pixels, palette bleu nuit, lumieres gardees."""
        w, h, pal, mirror = self.info[src]
        out = []
        for r, g, b in pal:
            if r > 235 and g > 185 and b < 150:      # fenetres et lampadaires
                out.append((r, g, b))
                continue
            k = (0.30 * r + 0.55 * g + 0.15 * b) / 255
            out.append(tuple(int(lo + (hi - lo) * min(1.0, k * 1.15)) for lo, hi in ((6, 74), (8, 92), (26, 158))))
        self.bytes_array(f"{name}_pal", [0] + [rgb565(*c) for c in out], "uint16_t", 12)
        self.data.append(f"const Image8 {name} = {{ {w}, {h}, {name}_pal, {src}_px{', 1' if mirror else ''} }};\n")
        self.decl.append(f"extern const Image8 {name};")

    def sheet(self, name, path):
        m = re.search(r"_(\d+)x(\d+)\.png$", path)
        fw, fh = int(m.group(1)), int(m.group(2))
        img = Image.open(path)
        w, h = self.image(f"img_{name}", img)
        self.data.append(f"const Sheet {name} = {{ &img_{name}, {fw}, {fh}, {w // fw} }};\n")
        self.decl.append(f"extern const Sheet {name};")

    def font(self, name, ttf, size, thr):
        try:
            ft = ImageFont.truetype(ttf, size)
        except OSError:
            ft = ImageFont.truetype(FONT_FALLBACK, size)
        asc, desc = ft.getmetrics()
        H = asc + desc
        cps, widths, offs, bits = [], [], [], []
        for ch in sorted(set(CHARSET), key=ord):
            adv = int(round(ft.getlength(ch)))
            if ch == " ":
                adv = max(4, int(size * 0.4))
            W = max(1, adv + 2)
            im = Image.new("L", (W + 4, H + 4), 0)
            ImageDraw.Draw(im).text((1, 1), ch, font=ft, fill=255)
            a = (np.array(im) > thr)[1:H + 1, 1:]
            cols = np.where(a.any(0))[0]
            gw = int(cols.max()) + 1 if len(cols) else 0
            adv = max(adv, gw) if ch != " " else adv
            a = a[:, :max(1, adv)]
            if a.shape[1] < adv:
                a = np.pad(a, ((0, 0), (0, adv - a.shape[1])))
            cps.append(ord(ch))
            widths.append(adv)
            offs.append(len(bits))
            rb = (adv + 7) // 8
            for y in range(H):
                for bx in range(rb):
                    v = 0
                    for b in range(8):
                        x = bx * 8 + b
                        if x < adv and a[y, x]:
                            v |= 0x80 >> b
                    bits.append(v)
        self.bytes_array(f"{name}_cp", cps, "uint16_t", 16)
        self.bytes_array(f"{name}_w", widths)
        self.bytes_array(f"{name}_off", offs, "uint16_t", 16)
        self.bytes_array(f"{name}_bits", bits)
        self.data.append(f"const Font {name} = {{ {H}, {len(cps)}, {name}_cp, {name}_w, {name}_off, {name}_bits }};\n")
        self.decl.append(f"extern const Font {name};")


MAX_W, MAX_H, MAX_CELLS, MAX_SPAWNS = 400, 200, 8000, 240   # comme src/game/level.h


def parse_level(path):
    """Renvoie (meta, lignes, lignes du mode Tazke ou None)."""
    meta, rows, hard, in_map = {}, [], None, False
    for line in open(path, encoding="utf-8").read().split("\n"):
        if not in_map:
            if line.strip() == "---":
                in_map = True
            elif ":" in line and not line.startswith("#"):
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        else:
            if line.startswith(";"):
                continue
            if line.strip() == "--- tazke":
                hard = []
                continue
            (rows if hard is None else hard).append(line.rstrip("\n"))
    for part in (rows, hard or []):
        while part and part[-1] == "":
            part.pop()
    w = max(len(r) for r in rows)
    rows = [r.ljust(w) for r in rows]
    name = os.path.basename(path)
    assert w <= MAX_W and len(rows) <= MAX_H and w * len(rows) <= MAX_CELLS, f"{name} : {w} x {len(rows)}, maximum 400 x 20 ou 40 x 200"
    if hard is not None:
        assert len(hard) <= len(rows) and max(map(len, hard)) <= w, f"{name} : la couche Tazke depasse la carte"
        hard = [r.ljust(w) for r in hard] + [" " * w] * (len(rows) - len(hard))
    for layer in ([rows] if hard is None else [rows, [''.join(b if a == " " else a for a, b in zip(h, r))
                                                     for h, r in zip(hard, rows)]]):
        n = sum(c not in " .#x=B?^XHu~|S" for r in layer for c in r)
        assert n <= MAX_SPAWNS, f"{name} : {n} objets, maximum {MAX_SPAWNS}"
    # on reapparait au depart et aux points de passage : il faut un sol dessous
    for y, r in enumerate(rows[:-1]):
        for x, c in enumerate(r):
            assert c not in "SC" or rows[y + 1][x] in "#=xXB?", f"{name} : '{c}' au-dessus du vide (colonne {x}, ligne {y})"
    return meta, rows, hard


def c_str(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def main():
    os.makedirs(GEN, exist_ok=True)
    o = Out()
    for p in sorted(glob.glob(os.path.join(ART, "sprites", "*_*x*.png"))
                    + glob.glob(os.path.join(ART, "objects", "*_*x*.png"))):
        name = "spr_" + c_ident(os.path.basename(p).split("_")[0])
        o.sheet(name, p)
    for th, cfg in THEMES.items():
        sh = cfg.get("share")   # fond lointain et blocs partages avec un autre theme (economise de la flash)
        fn = cfg.get("far_night")   # meme fond qu'un autre theme, la nuit : seule la palette change (0,5 Ko)
        if fn:
            o.night(f"{th}_far", f"{fn}_far")
        elif not sh:
            o.image(f"{th}_far", Image.open(os.path.join(ART, th, "far.png")), loop=True)
        sm = cfg.get("share_mid")   # plan moyen partage aussi (themes encore provisoires)
        if not sm:
            o.image(f"{th}_mid", hazy(th, sh or fn or th), loop=True)
        if not sh:
            o.image(f"{th}_tiles", readable_tiles(th))
        fa, ti = (sh or th) + "_far", (sh or th) + "_tiles"
        u1, u2 = (rgb565(*c) for c in cfg["under"])
        o.data.append(f"const Theme theme_{th} = {{ &{fa}, &{(sm or th)}_mid, &{ti}, &{cfg['check']}, "
                      f"&{cfg['decor']}, {u1}, {u2} }};\n")
        o.decl.append(f"extern const Theme theme_{th};")
    for name, ttf, size, thr in FONTS:
        o.font(name, ttf, size, thr)
    # niveaux
    levels = []
    for p in sorted(glob.glob(os.path.join(ROOT, "levels", "*.txt"))):
        meta, rows, hard = parse_level(p)
        lid = "lv_" + c_ident(os.path.splitext(os.path.basename(p))[0])
        body = ",\n".join("  " + c_str(r) for r in rows)
        o.data.append(f"static const char* const {lid}_rows[{len(rows)}] = {{\n{body}\n}};\n")
        if hard is not None:
            hbody = ",\n".join("  " + c_str(r) for r in hard)
            o.data.append(f"static const char* const {lid}_hard[{len(hard)}] = {{\n{hbody}\n}};\n")
        o.data.append(
            f"const LevelDef level_{lid} = {{ {c_str(meta.get('name', lid))}, {c_str(meta.get('subtitle', ''))}, "
            f"{c_str(meta.get('hint', ''))}, &theme_{meta.get('theme', 'kosice')}, {int(meta.get('music', 0))}, "
            f"{('&spr_' + meta['npc']) if meta.get('npc') else 'nullptr'}, {int(meta.get('weather', 0))}, "
            f"{c_str(meta.get('next', ''))}, "
            f"{len(rows[0])}, {len(rows)}, {lid}_rows, "
            f"{lid + '_hard' if hard is not None else 'nullptr'}, {int(meta.get('light', 0))}, {c_str(meta.get('tip', ''))}, {int(meta.get('gold', 0))}, {int(meta.get('cave', 0))}, {int(meta.get('flood', 0))}, {int(meta.get('limit', 0))} }};\n")
        levels.append(lid)
    o.data.append("const LevelDef* const ALL_LEVELS[] = { " + ", ".join(f"&level_{l}" for l in levels) + " };\n")
    o.data.append(f"const int NUM_LEVELS = {len(levels)};\n")
    o.decl.append("extern const LevelDef* const ALL_LEVELS[];")
    o.decl.append("extern const int NUM_LEVELS;")

    with open(os.path.join(GEN, "assets.h"), "w") as f:
        f.write("// Genere par tools/build_assets.py, ne pas modifier a la main.\n#pragma once\n"
                "#include \"../gfx.h\"\n#include \"../level.h\"\n\n" + "\n".join(o.decl) + "\n")
    with open(os.path.join(GEN, "assets_data.inc"), "w") as f:
        f.write("// Genere par tools/build_assets.py, ne pas modifier a la main.\n\n" + "\n".join(o.data))
    size = os.path.getsize(os.path.join(GEN, "assets_data.inc"))
    print(f"src/game/gen : {len(o.decl)} declarations, {size // 1024} Ko de source")


if __name__ == "__main__":
    main()
