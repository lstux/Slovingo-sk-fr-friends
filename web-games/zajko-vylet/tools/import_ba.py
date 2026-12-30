#!/usr/bin/env python3
"""Planches de Bratislava (art/sources/ba_*) -> art/tex/bratislava.webp + data/bratislava.json, art/tex/hlavna_ba.webp."""
import json, os
import cv2
import numpy as np
from import_ke import S, R, cut, soft, up, turned, pick, pack, full


def main():
    H, M, B = [soft(cut(f"{S}/ba_{n}_src.png"), 50, .55) for n in ("hrad", "mesto", "most")]; P, D = soft(cut(f"{S}/ke_pamiatky_src.png"), 50, .55), full("dom", 0); L, X = [], {}
    c = lambda a, x0, y0, x1, y1: a[y0:y1, x0:x1].copy()
    for k, a, (x0, y0, x1, y1), z in [
        ("hrad_mur", H, (104, 268, 202, 363), 3), ("hrad_veza", H, (558, 104, 692, 475), 2.2), ("hrad_brana", H, (792, 88, 1114, 454), 1.3),
        ("dom_okno", H, (1259, 352, 1304, 458), 4), ("dom_veza", H, (115, 864, 254, 1006), 2.4),
        ("modry_mur", H, (653, 772, 731, 975), 3), ("modry_celo", H, (538, 732, 650, 975), 2.6), ("modry_portal", H, (1170, 578, 1492, 973), 1.2),
        ("mich_telo", M, (157, 292, 268, 536), 2.6), ("rad_veza", M, (893, 142, 1041, 547), 2), ("rolland", M, (1150, 50, 1510, 532), 1.4),
        ("grasa_mur", M, (14, 822, 116, 925), 3.4), ("grasa_stred", M, (517, 598, 824, 1002), 1.9), ("cumil", M, (1130, 696, 1528, 915), 1.1),
        ("elektricka", B, (1066, 228, 1529, 387), 2), ("lod", B, (12, 696, 505, 862), 2), ("ponton", B, (524, 732, 888, 874), 1.2), ("lavica", B, (922, 679, 1280, 899), .9), ("lampa", B, (1370, 523, 1446, 971), 1.6),
        ("div_front", P, (43, 148, 410, 443), 1.9)]: L.append((k, up(c(a, x0, y0, x1, y1), z), 1))
    for k, (x0, y0, x1, y1) in {"okno": (1163, 10, 1395, 504), "zvon": (596, 526, 940, 1010)}.items(): L.append((k, D[y0:y1, x0:x1], 1))
    rad = M.copy(); rad[96:146, :925, 3] = 0; rad[96:146, 1008:, 3] = 0
    for k, a, b, z in (("dom_prilba", H, (100, 536, 270, 862, 183), 2), ("modry_veza", H, (900, 545, 1024, 1000, 962), 2), ("mich_prilba", M, (470, 45, 700, 545, 585), 1.8), ("rad_prilba", rad, (900, 36, 1032, 144, 966), 2.6), ("ufo", B, (672, 205, 1058, 331, 866), 2)):
        o, p, r = turned(a, *b, n=22); X[k] = p; L.append((k, up(o, z), 1))
    J = pack(L, 2048, "bratislava"); json.dump({"r": J, "p": X}, open(f"{R}/data/bratislava.json", "w"))
    import import_vylet as v; v.load = lambda n: cv2.imread(f"{S}/{n}_src.png")[:, :, :3]; v.atlas("hlavna_ba", v.cells("ba_fasady"))


if __name__ == "__main__":
    main()
