#!/usr/bin/env python3
"""Planches de France -> art/tex : murs bretons (breton, kamen_fr, kamen_fr2) et l'atlas de Saint-Marc et Pontrieux (bretagne.webp + data/bretagne.json)."""
import json
import cv2
import numpy as np
from import_ke import S, R, O, cut, pick, soft, up, pack, turned

W_ = lambda n, i, q=88: cv2.imwrite(f"{O}/{n}.webp", np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])


def steny():
    """Quatre maisons (volets bleus, volets verts, granit dore, moellons bruns) x etage, rez-de-chaussee, porte : une travee de 3,3 m sur 2,9 m."""
    i = cv2.imread(f"{S}/fr_steny_src.png"); X = (9, 393, 777, 1160); C = lambda c, y0, y1: i[y0:y1, X[c]:X[c] + 367].copy(); T = (448, 392)
    fit = lambda o: cv2.resize(o, T, interpolation=cv2.INTER_AREA if o.shape[1] > T[0] else cv2.INTER_CUBIC)
    hore = [C(0, 92, 416), C(1, 92, 416), C(2, 82, 414), C(3, 88, 412)]
    def dvere(c, y0, y1, k=.92):   # la porte garde ses proportions : le mur continue de chaque cote, en miroir
        o = C(c, y0, y1); p = int((o.shape[0] * T[0] / T[1] * k - o.shape[1]) / 2); return cv2.copyMakeBorder(o, 0, 0, p, p, cv2.BORDER_REFLECT) if p > 0 else o
    modre = dvere(0, 540, 1000); zel = i[540:1000, X[0]:X[0] + 367].copy(); h = cv2.cvtColor(zel, cv2.COLOR_BGR2HSV).astype(int); m = (h[..., 0] > 95) & (h[..., 0] < 118) & (h[..., 1] > 90); m[:, :122] = m[:, 243:] = False; h[..., 0][m] = 52; h[..., 1][m] = h[..., 1][m] * .42; h[..., 2][m] = np.minimum(255, h[..., 2][m] * 1.02); zel = cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2BGR); p = (modre.shape[1] - 367) // 2; zel = cv2.copyMakeBorder(zel, 0, 0, p, p, cv2.BORDER_REFLECT)
    rows = [hore, [C(2, 574, 1002), hore[1], hore[2], hore[3]], [modre, zel, dvere(1, 536, 1000), C(3, 540, 1000)]]
    W_("breton", np.vstack([np.hstack([fit(o) for o in r]) for r in rows]))
    for n, c, a, b in (("kamen_fr", 2, (10, 84), (414, 503)), ("kamen_fr2", 3, (10, 92), (449, 503))):   # la pierre nue, en motif qui se raccorde
        t = np.vstack([C(c, *b), C(c, *a)]).astype(np.float32)
        for ax in (0, 1):
            k = 22; t = t if ax else t.transpose(1, 0, 2); w = np.linspace(0, 1, k)[None, :, None]; e = t[:, -k:] * (1 - w) + t[:, :k] * w; t = np.hstack([e, t[:, k:-k]]); t = t if ax else t.transpose(1, 0, 2)
        W_(n, cv2.resize(np.tile(t, (4, 2, 1)), (640, 512), interpolation=cv2.INTER_AREA)); print(n, t.shape)


def atlas():
    A = {n: soft(cut(f"{S}/{n}_src.png"), 50, .55) for n in ("sm_mesto", "sm_plaz", "pn_mesto", "pn_vlak")}; L = [("lampa", up(pick(soft(cut(f"{S}/ke_pamiatky_src.png"), 50, .55), 3, 1), 1.5), 1)]
    N = dict(sm_mesto=[("hotel", 1.5), ("resto", 1.5), ("vila", 1.4), ("kaplnka", 1.3), ("kabinam", .8), ("kabinac", .8), ("strazca", 1), ("krep", 1.4)], sm_plaz=[("volavka", 1), ("slnecnik", .8), ("lehatko", .7), ("krab", .6), ("cajka", .6), ("plachetka", 1), ("rybarka", 1.1), ("skalky", 1)],
             pn_mesto=[("eiffel", 1.5), ("lavoir", 1.2), ("lavoir2", 1.2), ("kvety", .9), ("hortenzia", .8), ("vrba", 1.4), ("clnok", .8), ("fontana", 1.2)], pn_vlak=[("loko", 1.4), ("tender", 1.2), ("vagz", 1.4), ("vagc", 1.4), ("lokop", 1), ("vagk", 1), ("halta", 1.2), ("semafor", 1)])
    A["vrba"] = cut(f"{S}/pn_mesto_src.png", "zelen")
    V = {"volavka": 2.9, "slnecnik": 2.6, "lehatko": 1.15, "krab": .5, "cajka": .62, "skalky": 1.5, "kvety": .8, "hortenzia": 1.4, "vrba": 9, "semafor": 6, "strazca": 5.2}
    for f, q in N.items():
        for k, (n, z) in enumerate(q): 
            o = pick(A.get(n, A[f]), k % 4, k // 4)
            if n == "loko": o[:67, 138:, 3] = 0   # cheminee et dome : en volume dans le jeu
            if n == "lokop": o = o[66:]
            if n == "lavoir": o = o[112:]   # sous le toit : le vrai toit est en volume
            if n == "lavoir2": o = o[64:]
            if n == "kaplnka": o = o[186:]; o[:20, :104, 3] = o[:20, 194:, 3] = 0   # la facade sans son clocheton : l'eglise a deja sa tour
            L.append((n, up(o, z) if z >= 1 else cv2.resize(o, None, fx=z, fy=z, interpolation=cv2.INTER_AREA), V.get(n, 1))); print(n, o.shape[:2], end=" ")
    json.dump({"r": pack(L, 2048, "bretagne"), "p": {}}, open(f"{R}/data/bretagne.json", "w"))


def steny_ly():
    """Huit immeubles (ocre a meneaux, rose, pierre de taille, jaune des soyeux ; puis annees 30, annees 60, petite maison, atelier) x etage, rez-de-chaussee, porte, et une rangee de boutiques."""
    A, B = [cv2.imread(f"{S}/{n}_src.png") for n in ("ly_steny", "vl_steny")]; X = (10, 394, 778, 1161); T = (320, 312)
    def C(i, c, y0, y1, p=0, m=0):   # p : largeur de mur ajoutee de chaque cote, en repetant en miroir les m pixels du bord
        o = i[y0:y1, X[c]:X[c] + 366]
        if not p: return o
        g, d = o[:, :m], o[:, -m:]; k = p // m + 2; G = np.hstack([g[:, ::-1] if (k - j) % 2 else g for j in range(k)])[:, -p:]; D = np.hstack([d[:, ::-1] if j % 2 == 0 else d for j in range(k)])[:, :p]; return np.hstack([G, o, D])
    fit = lambda o: cv2.resize(o, T, interpolation=cv2.INTER_AREA)
    H = [C(A, 0, 20, 462, 38, 36), C(A, 1, 36, 458, 28, 27), C(A, 2, 12, 503, 50, 48), C(A, 3, 10, 497, 60, 58), C(B, 0, 60, 425), C(B, 1, 68, 500), C(B, 2, 80, 450), C(B, 3, 40, 440)]
    D = [C(A, 0, 528, 998, 45, 13), C(A, 1, 520, 998, 55, 17), C(A, 1, 520, 998, 55, 17), C(A, 0, 528, 998, 45, 13), C(B, 0, 535, 993, 45, 36), C(B, 1, 575, 993), C(B, 2, 540, 993, 43, 30), C(B, 3, 540, 995)]
    for k, q in ((1, (1.57, .87, .99)), (3, (1.6, 1.22, 1.0))):   # le meme porche, sur l'enduit rose puis sur le jaune
        D[k] = D[0].copy(); h = cv2.cvtColor(D[k], cv2.COLOR_BGR2HSV); m = (h[..., 0] > 10) & (h[..., 0] < 22) & (h[..., 2] > 200) & (h[..., 1] > 118) & (np.arange(len(h))[:, None] < 350); D[k][m] = np.clip(D[k][m].astype(int) * q, 0, 255).astype(np.uint8)
    D[7] = H[7]
    O_ = [C(A, 2, 540, 1000), C(A, 3, 540, 1000), C(B, 3, 540, 995)]; O_ = O_ + O_ + O_[:2]
    W_("lyon_steny", np.vstack([np.hstack([fit(o) for o in r]) for r in (H, H, D, O_)]))
    print("enduits", ["#%02x%02x%02x" % tuple(int(v) for v in np.median(o[:, :8].reshape(-1, 3), 0)[::-1]) for o in H])


def atlas_ly():
    A = {n: soft(cut(f"{S}/{n}_src.png"), 50, .55) for n in ("ly_mesto", "ly_veci")}; L = [("lampa", up(pick(soft(cut(f"{S}/ke_pamiatky_src.png"), 50, .55), 3, 1), 1.5), 1)]; X = {}
    N = dict(ly_mesto=[("jeanf", 1.6), ("jeanv", 1.3), ("fourf", 1.5), ("fourv", 0), ("radnica", 1.7), ("stlpec", 1.2), ("operaf", 1.6), ("nizierf", 1.5)], ly_veci=[("kone", 1.1), ("kon", .8), ("jacob", 1.2), ("jazdec", 1.1), ("penica", 1.2), ("kabina", .8), ("funi", 1), ("kiosk", 1)]); V = dict(kone=6.4, kon=4, jacob=11.5, jazdec=10.2, funi=3.6, kiosk=4.6)
    for f, q in N.items():
        for k, (n, z) in enumerate(q):
            if n == "fourv": o, p, _ = turned(A[f], 1308, 18, 1470, 508, 1389, 30); X[n] = p; L.append((n, up(o, 1.4), 1)); continue
            o = pick(A[f], k % 4, k // 4); L.append((n, up(o, z) if z >= 1 else cv2.resize(o, None, fx=z, fy=z, interpolation=cv2.INTER_AREA), V.get(n, 1))); print(n, o.shape[:2], end=" ")
    json.dump({"r": pack(L, 2048, "lyon"), "p": X}, open(f"{R}/data/lyon.json", "w"))


if __name__ == "__main__": steny(); atlas(); steny_ly(); atlas_ly()
