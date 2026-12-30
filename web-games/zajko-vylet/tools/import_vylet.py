#!/usr/bin/env python3
"""Decoupe les planches art/sources/vy_*_src.png vers art/tex : matieres raccordables, facades, monuments."""
import os
import cv2
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.realpath(__file__))); S = os.path.join(R, "art", "sources"); O = os.path.join(R, "art", "tex")


def load(n):
    return cv2.imread(f"{S}/vy_{n}_src.png")[:, :, :3]


def cells(n):
    """Les six cases, sans les traits magenta."""
    i = load(n); f = i.astype(int); mg = (f[..., 0] > 190) & (f[..., 2] > 190) & (f[..., 1] < 90); H, W = mg.shape; o = []
    for r in range(2):
        for c in range(3):
            y0, y1, x0, x1 = r * H // 2, (r + 1) * H // 2, c * W // 3, (c + 1) * W // 3; m = mg[y0:y1, x0:x1]; ry = m.mean(1) > .3; cx = m.mean(0) > .3
            a, b = 0, y1 - y0; h = y1 - y0; w = x1 - x0
            a = max([k + 1 for k in range(h // 8) if ry[k]], default=0); b = min([k for k in range(h - h // 8, h) if ry[k]], default=h); l = max([k + 1 for k in range(w // 8) if cx[k]], default=0); q = min([k for k in range(w - w // 8, w) if cx[k]], default=w)
            o.append(i[y0 + a + 2:y0 + b - 2, x0 + l + 2:x0 + q - 2])
    return o


def tile(im, n=512, k=56, cut=True):
    """Raccord : on recouvre les bords opposes en cherchant la meilleure couture (chemin le moins visible)."""
    im = im.astype(np.float32)
    for ax in (0, 1):
        a = im if ax == 1 else im.transpose(1, 0, 2); w = a.shape[1]; L, Q = a[:, :k], a[:, w - k:]; d = ((L - Q) ** 2).sum(2)
        d = cv2.GaussianBlur(d, (0, 0), 1.2); c = d.copy()
        for y in range(1, len(c)):
            p = np.pad(c[y - 1], 1, constant_values=1e18); c[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
        x = int(c[-1].argmin()); m = np.zeros(d.shape, np.float32)
        for y in range(len(c) - 1, -1, -1):
            m[y, x:] = 1
            if y: lo = max(0, x - 1); x = lo + int(c[y - 1, lo:x + 2].argmin())
        m = cv2.GaussianBlur(m, (0, 0), 1.3)[..., None]; J = Q * (1 - m) + L * m; a = np.concatenate([J, a[:, k:w - k]], 1); im = a if ax == 1 else a.transpose(1, 0, 2)
    im = cv2.resize(im, (n, n), interpolation=cv2.INTER_AREA if im.shape[0] > n else cv2.INTER_CUBIC)
    lo = cv2.GaussianBlur(np.tile(im, (3, 3, 1)), (0, 0), n / 5)[n:2 * n, n:2 * n]; return np.clip(im - (lo - lo.mean((0, 1))) * .8, 0, 255)


def grey(t, k=205):   # la teinte vient du jeu : on ne garde que le dessin
    return np.clip(t / t.mean((0, 1)) * k, 0, 255)


def save(n, i, q=88):
    cv2.imwrite(f"{O}/{n}.webp", np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])


def atlas(n, C, w=512):
    """2 x 3 cases sur une image 1536 x 1024."""
    A = np.zeros((2 * w, 3 * w, 3), np.uint8)
    for i, c in enumerate(C):
        A[i // 3 * w:(i // 3 + 1) * w, i % 3 * w:(i % 3 + 1) * w] = cv2.resize(c, (w, w), interpolation=cv2.INTER_AREA)
    save(n, A, 90)


def main():
    os.makedirs(O, exist_ok=True); m, s, p = cells("mury"), cells("strechy"), cells("polia"); print([c.shape for c in m + s + p])
    save("mur", tile(m[0])); save("mur2", tile(m[1])); save("skala", tile(m[2], k=90)); cool = lambda i: i * .72 + i.mean(2, keepdims=True) * .28 + np.array([6, 2, 0]); save("kvader", cool(tile(m[3]).astype(np.float32))); save("omietka", grey(tile(m[4]), 238))
    save("skridla", grey(tile(s[0]), 200)); save("sindel", grey(tile(s[1]), 200)); save("bridlica", grey(tile(s[2]), 200)); save("strk", tile(p[5]))
    # sols : une bande verticale de 9 matieres, chacune ramenee a une moyenne de 128 (le jeu multiplie par 2)
    G = [s[3], s[4], s[5], p[0], p[1], p[2], p[3], p[4], m[5], m[2]]; T = [grey(tile(g), 128) for g in G]; save("pody", np.concatenate(T), 86)
    atlas("mesto", cells("mesto")); D = cells("dedina"); top = [.365, .375, .075, .065, .03, .135]; atlas("dedina", [c[int(t * c.shape[0]):] for c, t in zip(D, top)]); atlas("obchody", cells("obchody")); P = cells("pamiatky"); P[:3] = [np.clip(cool(c.astype(np.float32)), 0, 255).astype(np.uint8) for c in P[:3]]; atlas("pamiatky", P)
    # fenetre gothique detouree, pour les eglises blanches
    w = P[2]; H, W = w.shape[:2]; k = W / 505; pts = np.array([(253, 16), (290, 48), (330, 100), (355, 150), (368, 200), (368, 452), (376, 455), (376, 482), (130, 482), (130, 455), (138, 452), (138, 200), (150, 150), (175, 100), (215, 48)], float) * k
    a = np.zeros((H, W), np.uint8); cv2.fillPoly(a, [np.round(pts).astype(np.int32)], 255, cv2.LINE_AA); x0, x1, y0, y1 = int(128 * k), int(378 * k), int(14 * k), int(484 * k); cv2.imwrite(f"{O}/okno.webp", np.dstack([w, a])[y0:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 90])
    # une fenetre a fronton detouree de la maison verte : elle sert aux cotes de toutes les maisons du bourg
    g = cells("mesto")[1]; k = g.shape[1] / 500; r = g[int(52 * k):int(240 * k), int(196 * k):int(312 * k)]; wall = g[int(262 * k), int(200 * k)].astype(int); d = np.abs(r.astype(int) - wall).sum(2) > 46; f = np.zeros(d.shape, np.uint8); c, _ = cv2.findContours(cv2.morphologyEx(d.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5))), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(f, [max(c, key=cv2.contourArea)], -1, 255, -1); r, f = [cv2.resize(q, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC) for q in (r, f)]; cv2.imwrite(f"{O}/okno2.webp", np.dstack([r, f]), [cv2.IMWRITE_WEBP_QUALITY, 92])
    v = np.hstack([np.tile(cv2.imread(f"{O}/{n}.webp"), (2, 2, 1))[::3, ::3] for n in ("mur", "mur2", "skala", "kvader", "skridla")]); v2 = np.hstack([np.tile(T[i], (2, 2, 1))[::3, ::3] for i in (0, 1, 2, 5, 6)]).astype(np.uint8); cv2.imwrite("/tmp/zr/tuiles.jpg", np.vstack([v, v2]))


if __name__ == "__main__":
    main()
