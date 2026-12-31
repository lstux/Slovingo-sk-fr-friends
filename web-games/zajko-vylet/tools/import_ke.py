#!/usr/bin/env python3
"""Planches de Košice (art/sources/ke_*, vy_stromy, vy_kriky, vy_zima) -> arbres, monuments, facades, marche de Noel (art/tex)."""
import json, os
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt as edt
R = os.path.dirname(os.path.dirname(os.path.realpath(__file__))); S = os.path.join(R, "art", "sources"); V = os.path.join(R, "..", "zajko-rally", "art", "sources"); O = os.path.join(R, "art", "tex")


def cut(f, kind="", K=(25, 170)):
    """Detourage doux du magenta, reflets roses retires. Rend BGR + alpha en flottants."""
    i = cv2.imread(f)[:, :, :3].astype(np.float32); b, g, r = i[..., 0], i[..., 1], i[..., 2]; ex = np.minimum(r, b) - g; al = np.clip(1 - (ex - K[0]) / K[1], 0, 1)
    c = (i - (1 - al[..., None]) * np.array([255, 0, 255])) / np.maximum(al[..., None], .15); _, (y, x) = edt(al <= .85, return_indices=True); c = np.where((al < .5)[..., None], i[y, x], c); c = np.clip(c, 0, 255); B, G, Q = [c[..., k].copy() for k in range(3)]; lum = c.mean(2)
    # reflets roses : on reprend la couleur du voisin propre le plus proche, a la meme clarte
    if kind:
        pink = (np.minimum(Q, B) - G > (5 if kind == "zelen" else 16)) | ((Q - G > (28 if kind == "sneh" else 40)) & (B > G * (.82 if kind == "sneh" else .72))) | ((al < .97) & (al > .02) & (lum < 210)); clean = ~pink & (al > .98); _, (y, x) = edt(~clean, return_indices=True); n = np.dstack([B, G, Q])[y, x]; k = np.clip((G + 8) / (n[..., 1] + 8), .7, 1.25); B, G, Q = [np.where(pink, n[..., t] * k, q) for t, q in enumerate((B, G, Q))]
        if kind == "zelen": w = np.clip((G - B * 1.25) / 20, 0, 1) * np.clip((1.22 - Q / np.maximum(G, 1)) / .14, 0, 1); Q *= 1 - .15 * w; G *= 1 - .02 * w; B += .10 * G * w   # verts un peu moins jaunes, comme l'herbe du jeu
        if kind == "sneh": L2 = .114 * B + .587 * G + .299 * Q; w = np.clip((L2 - 125) / 40, 0, 1) * .85; w = np.where(Q > B + 14, 0, w); B, G, Q = [q * (1 - w) + np.minimum(255, L2 * t) * w for q, t in ((B, 1.07), (G, 1.0), (Q, .95))]
    else: s = np.maximum(0, np.minimum(Q, B) - G - 2); B -= s; Q -= s
    return np.dstack([np.clip(np.dstack([B, G, Q]), 0, 255), np.clip((al - .15) / .7, 0, 1) * 255])


def boxes(a, big=2500, dil=5):
    k, l, s, c = cv2.connectedComponentsWithStats(cv2.dilate((a[..., 3] > 128).astype(np.uint8), np.ones((dil, dil)))); return l, [(t, s[t], c[t]) for t in range(1, k) if s[t][4] > big]


def pick(a, col, row, cols=4):
    """La figure de la case (col, row), avec ses petits morceaux detaches."""
    H, W = a.shape[:2]; l, B = boxes(a); X, Y = (col + .5) * W / cols, (row + .5) * H / 2; t, s, _ = min(B, key=lambda q: abs(q[1][0] + q[1][2] / 2 - X) + abs(q[1][1] + q[1][3] / 2 - Y)); x, y, w, h = s[:4]; o = a[y:y + h, x:x + w].copy(); m = l[y:y + h, x:x + w]
    o[..., 3] *= (m == t) | (np.isin(m, [q[0] for q in B], invert=True) & (m > 0)); m = o[..., 3] > 100; ys, xs = np.nonzero(m); return o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def spread(o):   # la couleur deborde sous le contour : pas de lisere aux reductions
    _, (y, x) = edt(o[..., 3] < 200, return_indices=True); q = o.copy(); q[..., :3] = o[y, x, :3]; q[..., :3] = np.where(o[..., 3:] < 200, q[..., :3], o[..., :3]); return q


def soft(o, lim=58, k=.62):   # contours noirs -> une teinte plus foncee de la couleur voisine
    lum = o[..., :3].mean(2); d = (lum < lim) & (o[..., 3] > 60); _, (y, x) = edt(d | (o[..., 3] < 60), return_indices=True); t = np.clip((lim + 14 - lum) / 28, 0, 1)[..., None]; q = o.copy(); q[..., :3] = o[..., :3] * (1 - t) + np.maximum(o[y, x, :3] * k, o[..., :3]) * t; return q


def pack(L, W, name):
    """L : (nom, image, hauteur en metres) -> atlas + index [u0, v0, u1, v1, hauteur, largeur]."""
    g = 4; x = y = g; row = 0; P = []
    for n, o, h in sorted(L, key=lambda q: -q[1].shape[0]):
        a, b = o.shape[:2]
        if x + b + g > W: x, y, row = g, y + row + 2 * g, 0
        P.append((n, o, h, x, y)); x += b + 2 * g; row = max(row, a)
    H = -(-(y + row + g) // 64) * 64; A = np.zeros((H, W, 4), np.float32); J = {}
    for n, o, h, x, y in P:
        a, b = o.shape[:2]; o = spread(o); p = np.dstack([cv2.copyMakeBorder(o[..., :3], 3, 3, 3, 3, cv2.BORDER_REPLICATE), cv2.copyMakeBorder(o[..., 3], 3, 3, 3, 3, cv2.BORDER_CONSTANT, value=0)]); A[y - 3:y + a + 3, x - 3:x + b + 3] = p
        J[n] = [round(x / W, 5), round(1 - (y + a) / H, 5), round((x + b) / W, 5), round(1 - y / H, 5), h, round(h * b / a, 2)]
    cv2.imwrite(f"{O}/{name}.webp", np.clip(A, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); print(name, W, H, os.path.getsize(f"{O}/{name}.webp") // 1024, "Ko"); return J


def shrink(o, k): return cv2.resize(o, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)


def trees():
    A, B, Z = cut(f"{S}/vy_stromy_src.png", "zelen"), cut(f"{S}/vy_kriky_src.png", "zelen"), cut(f"{S}/vy_zima_src.png", "sneh")
    L = [(n, pick(a, i % 4, i // 4), h) for a, q in ((A, [("lipa", 11), ("dub", 11), ("gastan", 11.5), ("breza", 11), ("topol", 15), ("vrba", 9), ("smrek", 14), ("mlady", 4.6)]), (B, [("jablon", 4.6), ("hruska", 5.8), ("jarabina", 6), ("ker", 1.6), ("borovica", 2.3), ("papradie", .85), ("mak", .8), ("trava", .85)])) for i, (n, h) in enumerate(q)]
    for n, f, u, v, h in [("kopa", "bo_okolie", .375, .75, 3.4), ("muka", "sp_okolie", .118, .75, 3.6), ("kaplnka", "bo_okolie", .627, .75, 4.0), ("bocian", "bo_okolie", .876, .75, 9), ("sysle", "sp_okolie", .625, .75, .95)]: L.append((n, soft(pick(cut(f"{V}/{f}_src.png", "" if n == "kaplnka" else "zelen"), u * 4 - .5, v * 2 - .5)), h))
    J = pack(L, 2048, "stromy"); J["smrek2"] = J["smrek"][:4] + [12.5, round(J["smrek"][5] * .8, 2)]; J["dubz"] = J["dub"]; J["kvety"] = J["mak"]; J["bodliak"] = J["trava"]; json.dump(J, open(f"{R}/data/stromy.json", "w"))
    L = [(n, pick(Z, i % 4 if i < 5 else [1, 2, 3][i - 5], i // 4), h) for i, (n, h) in enumerate([("lipa", 11), ("dub", 11), ("gastan", 11.5), ("breza", 11), ("topol", 15), ("smrek", 14), ("mlady", 4.6), ("ker", 1.6)])]; J = pack(L, 2048, "stromy_zima"); J["smrek2"] = J["smrek"][:4] + [12.5, round(J["smrek"][5] * .8, 2)]; J["dubz"] = J["dub"]; J["jarabina"] = J["gastan"][:4] + [6, round(J["gastan"][5] * 6 / 11.5, 2)]; json.dump(J, open(f"{R}/data/stromy_zima.json", "w"))


def up(o, k=2.5):   # petits dessins agrandis : contours nets
    q = cv2.resize(spread(o), None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC); c = q[..., :3]; c = np.clip(c + .9 * (c - cv2.GaussianBlur(c, (0, 0), k * .8)), 0, 255); return np.dstack([c, np.clip((cv2.resize(o[..., 3], (q.shape[1], q.shape[0]), interpolation=cv2.INTER_CUBIC) - 128) * 2.2 + 128, 0, 255)])


def full(n, k): i = cv2.imread(f"{S}/ke_{n}_src.png")[:, :, :3].astype(np.float32); return np.dstack([i, np.full(i.shape[:2], 255.)])


def turned(a, x0, y0, x1, y1, cx, n=26):
    """Volume tourne : le dessin, et son profil (rayon et hauteur en fraction de la hauteur) lu a droite de l'axe."""
    o = a[y0:y1, x0:x1].copy(); m = o[..., 3] > 128; H = y1 - y0; w = np.array([(np.nonzero(r)[0].max() + 1 + x0 - cx) if r.any() else 0 for r in m], float); ys = np.unique(np.concatenate([np.linspace(0, H - 1, n).round().astype(int), [t for t in range(3, H - 3) if abs(w[t + 2] - w[t - 2]) > 5]])); keep = []
    for y in ys:
        if not keep or y - keep[-1] >= 3 or y == H - 1: keep.append(int(y))
    P = [[round(float(w[y]) / H, 4), round(1 - y / (H - 1), 4)] for y in keep][::-1]; r = int(np.ceil(w.max())); o = a[y0:y1, cx - r:cx + r].copy(); return o, P, r / H


def city():
    from import_vylet import cells, tile, atlas, save   # memes outils que Spiš
    import import_vylet as v; v.load = lambda n: cv2.imread(f"{S}/ke_{n}_src.png")[:, :, :3]
    D, H, P = cells("dom"), cells("hlavna"), cells("panel")
    save("kamen", tile(D[0])); atlas("hlavna", H); r = D[5].astype(np.float32); g = r.mean(2) - r.mean(); n = g.shape[0]
    def period(g, ax, lo, hi): return max(range(lo, hi), key=lambda d: (np.take(g, range(d, n), ax) * np.take(g, range(n - d), ax)).mean())
    px, py = period(r[..., 1] - r[..., 1].mean(), 1, 120, 260), period(r[..., 1] - r[..., 1].mean(), 0, 370, 440); print("losanges", px, py); q = r[10:10 + py + 40, 40:40 + 2 * px + 40]; save("strecha_dom", tile(q, 512, 40))
    save("panel", np.hstack([cv2.resize(c, (512, 512), interpolation=cv2.INTER_AREA) for c in P[:2]]), 90); save("verejne", np.vstack([np.hstack([cv2.resize(c, (512, 512), interpolation=cv2.INTER_AREA) for c in P[2:4]]), np.hstack([cv2.resize(c, (512, 512), interpolation=cv2.INTER_AREA) for c in P[4:]])]), 90)
    C, A, B = full("dom", 0), cut(f"{S}/ke_dom3d_src.png"), cut(f"{S}/ke_pamiatky_src.png"); A, B = soft(A, 50, .55), soft(B, 50, .55); L, X = [], {}
    for k, (x0, y0, x1, y1) in {"okno": (1163, 10, 1395, 504), "rozeta": (48, 543, 468, 962), "zvon": (596, 526, 940, 1010), "portal": (560, 9, 976, 508), "zabradlie": (602, 882, 934, 974)}.items(): L.append((k, C[y0:y1, x0:x1], 1))
    for k, a, b in (("prilba", A, (112, 566, 384, 892, 256)), ("veza", A, (706, 590, 830, 1008, 767)), ("fiala", A, (1240, 522, 1310, 698, 1272)), ("kupola", B, (845, 196, 1170, 372, 1007))): o, p, r = turned(a, *b, n=22 if k != "fiala" else 12); X[k] = p; L.append((k, up(o, 2 if k != "kupola" else 2.4), round(1 / 1, 3)))
    jf = B[738:957, 172:413].copy(); gr = (jf[..., 1] > jf[..., 2] + 10); gr[34:] = False; jf[gr, 3] = 0; _, lb, st, _ = cv2.connectedComponentsWithStats((jf[..., 3] > 128).astype(np.uint8)); jf[..., 3] *= lb == 1 + st[1:, 4].argmax()
    for k, o in {"div_front": B[148:443, 43:410], "div_bok": B[246:439, 452:640], "socha": B[60:204, 972:1046], "urban": B[126:448, 1305:1413], "arkady": B[372:448, 1211:1303], "jak_front": jf, "jak_veza": B[676:957, 58:177], "jak_bok": B[768:957, 462:754], "imak": B[499:962, 836:1166], "lampa": pick(B, 3, 1)}.items(): L.append((k, up(o.copy(), 2.4 if k not in ("div_front", "div_bok") else 2.2), 1))
    J = pack(L, 2048, "kosice"); json.dump({"r": J, "p": X}, open(f"{R}/data/kosice.json", "w"))
    vianoce()


def vianoce():
    """Le marche de Noel : sapin, creche... (ke_vianoce_src) et les sept chalets + la table haute (ke_trhy2_src), avec la place des enseignes."""
    W = cut(f"{S}/ke_vianoce_src.png"); L = [(k, pick(W, i % 4, i // 4), 1) for i, k in enumerate(["bok", "strom", "betlehem", "snehuliak", "hviezda"], 3)]; b = L[0][1]; h = b.shape[0]; L[0] = ("strecha", b[2:int(h * .27), 14:-14], 1); L.append(("dosky", b[int(h * .36):-4, 34:-36], 1))
    T = cut(f"{S}/ke_trhy2_src.png"); sig = {"s1": (209, 213, 130, "VARENÉ VÍNO"), "s2": (592, 180, 150, "KLOBÁSY"), "s3": (975, 210, 128, "LOKŠE"), "s4": (1351, 206, 140, "OZDOBY"), "s5": (209, 674, 128, "MEDOVINA"), "s6": (605, 668, 126, "HRAČKY"), "s7": (1020, 681, 148, "SYRY")}; N = {}
    for i, k in enumerate(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "stol"]):
        o = pick(T, i % 4, i // 4); L.append((k, o, 1))
        if k in sig:
            x, y, w, m = sig[k]; q = cv2.matchTemplate(T[..., :3].astype(np.float32), o[..., :3].astype(np.float32), cv2.TM_SQDIFF, mask=np.dstack([(o[..., 3] > 200).astype(np.float32)] * 3)); _, _, (x0, y0), _ = cv2.minMaxLoc(q); N[k] = [round((x - x0) / o.shape[1], 4), round((y - y0) / o.shape[0], 4), round(w / o.shape[1], 4), m]
    J = pack(L, 2048, "vianoce"); J["napisy"] = N; json.dump(J, open(f"{R}/data/vianoce.json", "w"), ensure_ascii=False)


if __name__ == "__main__":
    trees(); city()
