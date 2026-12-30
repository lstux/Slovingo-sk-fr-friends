#!/usr/bin/env python3
"""Planches de Trenčín et de Bojnice (art/sources/tn_*, bo_*) -> art/tex/trencin.webp, bojnice.webp + data/trencin.json, bojnice.json."""
import json
import numpy as np
import cv2
from import_ke import S, R, cut, soft, up, turned, pack

LAMPA = lambda: up(soft(cut(f"{S}/ba_most_src.png"), 50, .55)[523:971, 1370:1446].copy(), 1.6)


def main():
    c = lambda a, x0, y0, x1, y1: a[y0:y1, x0:x1].copy()
    H, M = [soft(cut(f"{S}/tn_{n}_src.png"), 50, .55) for n in ("hrad", "mesto")]; L, X = [("lampa", LAMPA(), 1)], {}
    for k, a, b, z in [("palac", H, (25, 131, 393, 436), 1.7), ("stary", H, (434, 139, 805, 416), 1.7), ("mur", H, (843, 172, 1237, 409), 1.4), ("veza", H, (1291, 60, 1495, 468), 1.6), ("pavlac", H, (21, 694, 387, 873), 1.4), ("galeria", H, (440, 712, 757, 874), 1), ("brana", H, (811, 573, 1151, 963), 1.4),
                       ("synag", M, (35, 93, 556, 461), 1.7), ("synokno", M, (893, 178, 1081, 402), 1), ("piar", M, (491, 546, 680, 975), 1.4), ("stlp", M, (789, 515, 1069, 971), 1.5), ("vodnik", M, (1171, 568, 1446, 968), 1.4)]: L.append((k, up(c(a, *b), z), 1))
    d = c(M, 1195, 68, 1491, 467); w = d.shape[1]; d = np.hstack([d[:, :62], cv2.resize(d[:, 62:w - 62], (260, d.shape[0]), interpolation=cv2.INTER_CUBIC), d[:, w - 62:]]); L.append(("dole", up(d, 1.4), 1))   # une arche plus large : on roule dessous
    o, p, _ = turned(M, 78, 537, 355, 975, 215, 24); X["hore"] = p; L.append(("hore", up(o, 1.5), 1))
    json.dump({"r": pack(L, 2048, "trencin"), "p": X}, open(f"{R}/data/trencin.json", "w"))
    H, M = [soft(cut(f"{S}/bo_{n}_src.png"), 50, .55) for n in ("zamok", "zoo")]; L, X = [("lampa", LAMPA(), 1)], {}
    for k, a, b, z in [("kridlo", H, (21, 206, 365, 371), 1.8), ("palac", H, (408, 136, 746, 444), 1.7), ("kaplnka", H, (818, 27, 1100, 487), 1.6), ("veza", H, (463, 558, 691, 980), 1.3), ("brana", H, (796, 578, 1123, 967), 1.4), ("okno", H, (1218, 572, 1469, 964), 1),
                       ("lipa", M, (14, 18, 374, 479), 2), ("slon", M, (390, 83, 749, 449), 1.3), ("zirafa", M, (816, 17, 1112, 473), 1.3), ("lev", M, (1167, 69, 1503, 461), 1), ("plamen", M, (45, 545, 321, 994), .8), ("labut", M, (388, 635, 704, 911), .9), ("zoobrana", M, (776, 560, 1139, 970), 1.4), ("stanok", M, (1168, 558, 1521, 980), 1.2)]: L.append((k, up(c(a, *b), z) if z > 1 else cv2.resize(c(a, *b), None, fx=z, fy=z, interpolation=cv2.INTER_AREA), 1))
    for k, b, z in (("okruhla", (1241, 46, 1445, 480, 1343), 1.5), ("kuzel", (67, 555, 322, 969, 195), 1.4)): o, p, _ = turned(H, *b, 24); X[k] = p; L.append((k, up(o, z), 1))
    json.dump({"r": pack(L, 2048, "bojnice"), "p": X}, open(f"{R}/data/bojnice.json", "w"))


if __name__ == "__main__": main()
