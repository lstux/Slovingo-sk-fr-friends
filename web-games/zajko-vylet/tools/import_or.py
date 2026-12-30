#!/usr/bin/env python3
"""Planches d'Orava (art/sources/or_*) -> art/tex/orava.webp + data/orava.json, drevo.webp (facades), drevo2.webp (cotes), skala_or.webp (rocher)."""
import json
import cv2
import numpy as np
import import_vylet as v
from import_ke import S, R, O, cut, soft, up, pack




def main():
    H = soft(cut(f"{S}/or_hrad_src.png"), 50, .55); raw = cv2.imread(f"{S}/or_veci_src.png")[:, :, :3].astype(np.float32)
    # le train : les vitres roses et transparentes deviennent bleutees et pleines
    m = np.zeros(raw.shape[:2], np.uint8)
    for x0, y0, x1, y1 in ((30, 222, 60, 274), (118, 224, 328, 276), (374, 222, 396, 274), (484, 190, 617, 258), (828, 212, 858, 254)): m[y0:y1, x0:x1] = 1
    pk = (np.minimum(raw[..., 0], raw[..., 2]) - raw[..., 1] > 14) & (m > 0); lum = raw[..., 1:2] / 255; raw[pk] = (np.array([[[205, 178, 150]]]) * (.62 + .5 * lum))[pk].clip(0, 255)
    cv2.imwrite("/tmp/or_veci.png", raw.astype(np.uint8)); V = soft(cut("/tmp/or_veci.png"), 50, .55); c = lambda a, x0, y0, x1, y1: a[y0:y1, x0:x1].copy(); L = []
    for k, a, q, z in [
        ("palac", H, (38, 236, 388, 402), 2.6), ("horny", H, (484, 232, 738, 398), 2.6), ("dolny", H, (850, 242, 1174, 400), 2.6), ("brana", H, (1236, 182, 1488, 468), 2), ("basta", H, (84, 742, 332, 934), 2),
        ("kaplnka", H, (508, 741, 646, 976), 2), ("mreza", H, (788, 572, 1076, 938), .8),
        ("vlak", V, (12, 193, 421, 363), 2.4), ("vlak_celo", V, (466, 138, 638, 386), 1.6), ("lesna", V, (678, 186, 1111, 357), 2.2), ("plt", V, (1130, 181, 1524, 371), 2),
        ("seno", V, (30, 616, 378, 918), 1), ("ule", V, (418, 662, 746, 915), 1), ("studna", V, (796, 573, 1106, 922), 1), ("polena", V, (1158, 658, 1509, 919), 1)]: L.append((k, up(c(a, *q), z) if z > 1 else c(a, *q), 1))
    json.dump({"r": pack(L, 2048, "orava")}, open(f"{R}/data/orava.json", "w"))
    v.load = lambda n: cv2.imread(f"{S}/{n}_src.png")[:, :, :3]; C = v.cells("or_drevenice"); top = (.26, .26, .17, .24, .17, .27); v.atlas("drevo", [q[int(t * q.shape[0]):] for q, t in zip(C, top)])
    # les autres murs : une fenetre, puis des rondins sans rien
    side = []
    for q, t, (a, b), (e, f) in zip(C, top, ((26, 158), (22, 162), (22, 162), (22, 134), (22, 164), (4, 182)), ((163, 172), (163, 172), (168, 178), (133, 139), (164, 170), (178, 183))):
        q = q[int(t * q.shape[0]):]; h = q.shape[0]; logs = cv2.resize(q[:, e:f], (92, h), interpolation=cv2.INTER_LINEAR); side.append(np.hstack([logs, q[:, a:b], logs]))
    v.atlas("drevo2", side)
    r = cv2.imread(f"{S}/or_hrad_src.png")[612:938, 1158:1498, :3]; t = v.tile(r, 512, 70); n = cv2.imread(f"{O}/pody.webp").shape[1]; cv2.imwrite(f"{O}/skala_or.webp", cv2.resize(v.grey(t, 128), (n, n), interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])


if __name__ == "__main__":
    main()
