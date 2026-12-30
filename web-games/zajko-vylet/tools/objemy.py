#!/usr/bin/env python3
"""Des dessins au volume : la famille et la voiture, sculptees par leurs silhouettes (face, profil, dos, dessus), puis repeintes avec les dessins.

Sorties : art/tex/rodina.webp, art/tex/auto.webp, data/objemy.bin + data/objemy.json. Repere : metres, x = gauche du personnage, y = haut, z = avant."""
import json
import os
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter
from skimage.measure import marching_cubes
R = os.path.dirname(os.path.dirname(os.path.realpath(__file__))); S = os.path.join(R, "art", "sources")
mask = lambda i: ~((i[..., 0].astype(int) > 150) & (i[..., 2].astype(int) > 150) & (i[..., 1].astype(int) < 125))
BIN, META = bytearray(), {}


def fill(im, m, e):
    """La couleur deborde du trait : pas de lisere magenta ni noir aux coutures."""
    k = cv2.erode(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * e + 1, 2 * e + 1)), borderValue=1); _, (a, b) = edt(k == 0, return_indices=True); return im[a, b]


def put(name, v, f, n, view, uvf, step=None):
    """Sommets dedoubles par vue ; uvf(vue, points) -> uv en pixels d'atlas."""
    key = np.unique(np.stack([f.ravel(), np.repeat(view, 3)], 1), axis=0, return_inverse=True); K, inv = key[0], key[1].ravel(); p = v[K[:, 0]]; nn = n[K[:, 0]]; uv = np.zeros((len(K), 2))
    for w in np.unique(K[:, 1]):
        q = K[:, 1] == w; uv[q] = uvf(int(w), p[q])
    META[name] = dict(o=len(BIN), v=len(K), i=len(f) * 3); BIN.extend(np.round(p * 8000).astype("<i2").tobytes()); BIN.extend(np.round(uv * 65535).clip(0, 65535).astype("<u2").tobytes()); BIN.extend(np.round(nn * 127).astype(np.int8).tobytes())
    while len(BIN) % 4: BIN.append(0)
    META[name]["x"] = len(BIN); BIN.extend(inv.astype("<u4" if len(K) > 65535 else "<u2").tobytes()); META[name]["w"] = 4 if len(K) > 65535 else 2
    while len(BIN) % 4: BIN.append(0)
    print(name, len(K), "sommets", len(f), "triangles")


def mesh(F, org, st, level=0.):
    F = np.pad(F, 1, constant_values=-1); v, f, n, _ = marching_cubes(F, level, spacing=(st,) * 3); v = v - st + np.array(org); a = v[f[:, 0]]; fn = np.cross(v[f[:, 1]] - a, v[f[:, 2]] - a); g = np.sign((fn * n[f[:, 0]]).sum(1).sum()); n = n if g > 0 else -n
    c = v.mean(0)  # les normales doivent sortir
    if ((v - c) * n).sum() < 0: n = -n
    if (fn * n[f[:, 0]]).sum() < 0: f = f[:, ::-1]; fn = -fn
    return v, f, n, fn / (np.linalg.norm(fn, axis=1, keepdims=True) + 1e-12)


# --- la famille : (nom, planche, ligne, hauteur en m, haut du crane, bas du crane, museau [(y0, y1, demi-largeur)], front en px depuis le bord gauche du profil)
FAM = [("gab", "gab_andrea", 0, 1.02, 42, 146, [(76, 150, 33)], 41, 25), ("andrea", "gab_andrea", 1, 1.06, 110, 205, [(140, 190, 27)], 24, 22),
       ("hugo", "hugo_lola", 0, .80, 16, 172, [(98, 150, 31), (36, 78, 62)], 34, 25), ("lola", "hugo_lola", 1, .84, 100, 205, [(130, 188, 26)], 22, 22)]
# les yeux : on garde ceux du dessin de face, qui debordent sur les cotes, et on efface ceux du profil (sinon il y en a quatre de trois quarts)
OCI = dict(gab=((44, 65, 82, 108), (63, 106), 41), andrea=((30, 117, 76, 164), (117, 162), 46), hugo=((48, 70, 86, 119), (68, 119), 50), lola=((31, 112, 74, 161), (112, 161), 47))
# la planche d'hiver est dessinee a une autre echelle : (agrandissement, decalage du profil en px) mesures sur les tetes
ZOOM, DX, H0 = dict(gab=1.05, andrea=1.06, hugo=1.035, lola=1.005), dict(gab=0, andrea=7, hugo=7, lola=-3), {}


def planche(pre, sh, name):
    im = cv2.imread(f"{S}/{pre}_{sh}_src.png")[:, :, :3]; k = ZOOM[name] if pre == "vz" else 1; return im if k == 1 else cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)


def rodina(pre, out):
    A = np.zeros((760, 1500, 3), np.uint8); CW, CH = 250, 380
    for q, (name, sh, row, hm, top, chin, snout, brow, et) in enumerate(FAM):
        im = planche(pre, sh, name); H, W = im.shape[:2]; m = mask(im); k, lab, st_, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); B = sorted([b for b in st_[1:] if b[4] > 3000 and (b[1] > H / 2 - 20) == bool(row)], key=lambda b: b[0]); V = []
        y0 = min(b[1] for b in B[:3]); y1 = max(b[1] + b[3] for b in B[:3]); h = y1 - y0
        for b in B[:3]:
            c = im[y0:y1, b[0]:b[0] + b[2]]; mm = m[y0:y1, b[0]:b[0] + b[2]]; V.append((c, mm))
        (fi, fm), (si, sm), (bi, bm) = V; (ex0, ey0, ex1, ey1), (vy0, vy1), vw = OCI[name]; dx = DX[name] if pre == 'vz' else 0; ex0 += dx; ex1 += dx; brow += dx; hm = hm * h / H0.setdefault(name, h); em = np.zeros(sm.shape, np.uint8); cv2.rectangle(em, (ex0, ey0), (ex1, ey1), 255, -1); si = cv2.inpaint(si, em & (sm.astype(np.uint8) * 255), 4, cv2.INPAINT_TELEA); V[1] = (si, sm); fw, sw, bw = fm.shape[1], sm.shape[1], bm.shape[1]; px = hm / h; cxf = np.mean([np.nonzero(fm[y])[0][[0, -1]].mean() for y in range(chin - 30, chin)]); sc = np.mean(np.nonzero(sm[chin + 20:h - 60])[1])
        t = 4.0; ys = np.arange(0, h, t); xs = np.arange(-fw / 2 - 8, fw / 2 + 8, t); zs = np.arange(-sw / 2 - 40, sw / 2 + 60, t); F = np.full((len(xs), len(ys), len(zs)), -1.); X, Z = np.meshgrid(xs, zs, indexing="ij")
        for j, y in enumerate(ys):
            y = int(y); r = np.flatnonzero(np.diff(np.r_[0, fm[y].astype(int), 0])); sp = r.reshape(-1, 2); sp = sp[(sp[:, 1] - sp[:, 0]) > 3]; s = np.nonzero(sm[y])[0]
            if not len(sp) or not len(s): continue
            G = np.full(X.shape, -1.); ear = y < top
            if ear or (y < top + 26 and len(sp) > 1):
                zc = sc - (s[-1] - min(26, (s[-1] - s[0]) / 2) if name in ("andrea", "lola") else (s[0] + s[-1]) / 2)
                for a, b in sp:
                    if b - a < fw * .42: G = np.maximum(G, 1 - np.sqrt(((X - (a + b) / 2 + cxf) / ((b - a) / 2 + .5)) ** 2 + ((Z - zc) / min(et * .55, (b - a) * .36)) ** 2))
            if not ear:
                a, b = sp[0][0], sp[-1][1]; f0 = s[0]
                if y < chin: f0 = max(f0, brow)
                z1, z0 = sc - f0, sc - s[-1]; w, d = (b - a) / 2, (z1 - z0) / 2; e = 2.3 if y < chin else 2.6
                if y >= chin + 12: d = min(d, w * .95)
                G = np.maximum(G, 1 - (np.abs((X - (a + b) / 2 + cxf) / w) ** e + np.abs((Z - (z0 + z1) / 2) / d) ** e) ** (1 / e))
                for a0, a1, ws in snout:
                    if a0 <= y <= a1 and s[0] < brow - 1:
                        tip = sc - s[0]; back = sc - brow - 26; zc, d = (tip + back) / 2, (tip - back) / 2; f = np.clip((Z - (sc - brow)) / max(1, tip - (sc - brow)), 0, 1); ww = ws * (1 - (.38 if ws < 50 else .12) * f); G = np.maximum(G, 1 - (np.abs((X) / ww) ** 2.4 + np.abs((Z - zc) / d) ** 2.8) ** (1 / 2.6))
            F[:, j] = G
        F = gaussian_filter(F, (.8, .9, .8)); v, f, n, fn = mesh(F[:, ::-1], (xs[0], 0, zs[0]), t); v[:, 1] += h - ys[-1]
        view = np.where(fn[:, 2] > np.abs(fn[:, 0]) * .75, 0, np.where(fn[:, 2] < -np.abs(fn[:, 0]) * .75, 2, 1)); ox, oy = (q % 2) * 750, (q // 2) * 380
        fy = h - v[f][:, :, 1].mean(1); view[(fy > vy0) & (fy < vy1) & (fn[:, 2] > .1) & (np.abs(v[f][:, :, 0].mean(1)) < vw)] = 0
        # lissage du choix de vue : la vue majoritaire autour
        for i, (c, mm) in enumerate(V): e = fill(c, mm, 4); A[oy:oy + CH, ox + i * CW:ox + (i + 1) * CW] = cv2.copyMakeBorder(e, 0, CH - h, 0, CW - e.shape[1], cv2.BORDER_REPLICATE)
        cxb = np.mean([np.nonzero(bm[y])[0][[0, -1]].mean() for y in range(chin - 30, chin)])

        def uvf(w, p, ox=ox, oy=oy):
            y = h - p[:, 1]; x = [cxf + p[:, 0], sc - p[:, 2], cxb - p[:, 0]][w]; x = np.clip(x, 1, [fw, sw, bw][w] - 2); return np.stack([(ox + w * CW + x) / 1500, 1 - (oy + np.clip(y, 1, h - 2)) / 760], 1)
        P_ = v.copy(); put(name, v, f, n, view, uvf); a = np.frombuffer(bytes(BIN[META[name]["o"]:META[name]["o"] + META[name]["v"] * 6]), "<i2").reshape(-1, 3)
        # en metres : on reecrit les positions
        o = META[name]["o"]; key = np.unique(np.stack([f.ravel(), np.repeat(view, 3)], 1), axis=0); BIN[o:o + len(key) * 6] = np.round((v[key[:, 0]] + [0, H0[name] - h, 0]) * px * 8000).astype("<i2").tobytes()
    cv2.imwrite(os.path.join(R, "art", "tex", out + ".webp"), A, [cv2.IMWRITE_WEBP_QUALITY, 92])


def ecrit(nom):
    open(os.path.join(R, "data", nom + ".bin"), "wb").write(bytes(BIN)); json.dump(META, open(os.path.join(R, "data", nom + ".json"), "w")); print(nom, len(BIN))


rodina("vy", "rodina")

# --- la voiture
im = cv2.imread(f"{S}/vy_auto_src.png")[:, :, :3]; M = mask(im); PX = 1 / 169.; GY = 417; st = .04
xs = np.arange(-1.14, 1.15, st); ys = np.arange(.1, 1.34, st); zs = np.arange(-1.98, 1.99, st); X, Y, Z = np.meshgrid(xs, ys, zs, indexing="ij")


def sdf(poly, pad=60):
    p = np.array(poly, float); a = p.min(0) - pad; w = (p.max(0) - a + pad).astype(int); c = np.zeros((w[1], w[0]), np.uint8); cv2.fillPoly(c, [np.round(p - a).astype(np.int32)], 1); return (edt(c) - edt(1 - c)) * PX, a


def look(D, u, v):
    d, a = D; i = np.clip(np.round(v - a[1]).astype(int), 0, d.shape[0] - 1); j = np.clip(np.round(u - a[0]).astype(int), 0, d.shape[1] - 1); return d[i, j]


CS, CF, CB = 1206, 215, 655.5
side = sdf([(897, 366), (897, 330), (905, 250), (915, 228), (950, 212), (1010, 204), (1095, 202), (1135, 212), (1290, 214), (1330, 216), (1440, 216), (1475, 224), (1498, 255), (1514, 320), (1516, 366)]); front = sdf([(48, 372), (47, 280), (58, 235), (78, 212), (105, 202), (215, 196), (325, 202), (352, 212), (372, 235), (383, 280), (382, 372)])
tm = M[520:1010, 60:330].astype(np.uint8); tm = cv2.morphologyEx(tm, cv2.MORPH_OPEN, np.ones((41, 1), np.uint8)); cols = np.array([np.nonzero(r)[0][[0, -1]] if r.sum() > 60 else (0, 0) for r in tm], float); rows = np.nonzero(cols[:, 1])[0]; T0, T1 = rows[0], rows[-1]; hw = (cols[:, 1] - cols[:, 0]) / 2; hw = gaussian_filter(np.minimum(hw, np.percentile(hw[rows], 85)), 5) / np.percentile(hw[rows], 80)
L = 3.68; tz = T0 + (L / 2 - Z) / L * (T1 - T0); wz = np.interp(tz, np.arange(len(hw)), hw, left=0, right=0); dt = np.minimum(wz * 1.0 - np.abs(X), (L / 2 - np.abs(Z)))
ds = look(side, CS - Z / PX, GY - Y / PX); df = look(front, CF + X / PX, GY - Y / PX); k = .10; F = -k * np.log(np.exp(-ds / k) + np.exp(-df / k) + np.exp(-dt / k)) + k * .55
WY, WR = .44, .435; WZ = [(CS - 1030) * PX, (CS - 1395) * PX]
for z in WZ: F = np.minimum(F, np.maximum(np.hypot(Y - WY, Z - z) - (WR + .035), .60 - np.abs(X)))
box = np.maximum.reduce([np.abs(X) - .70, np.abs(Z + .22) - .92, .46 - Y]); F = np.minimum(F, box)
v, f, n, fn = mesh(gaussian_filter(F, .6), (xs[0], ys[0], zs[0]), st); c = v[f].mean(1); ins = (np.abs(c[:, 0]) < .74) & (np.abs(c[:, 2] + .22) < .96) & (c[:, 1] > .44) & (fn[:, 1] < .8) & ((fn * (np.c_[c[:, 0], c[:, 1] * 0, c[:, 2] + .22])).sum(1) < 0) | (np.abs(c[:, 0]) < .74) & (np.abs(c[:, 2] + .22) < .94) & (c[:, 1] < .6) & (fn[:, 1] > .5)
arch = np.zeros(len(c), bool)
for z in WZ: arch |= (np.hypot(c[:, 1] - WY, c[:, 2] - z) < WR + .055) & (np.abs(c[:, 0]) > .55) & (np.abs(fn[:, 0]) < .3)
view = np.where(fn[:, 1] > .72, 3, np.where(np.abs(fn[:, 2]) > np.abs(fn[:, 0]) * 1.1, np.where(fn[:, 2] > 0, 0, 2), 1)); view[(fn[:, 1] < -.7) | arch] = 4; view[ins] = 5
N = 1024; A = np.zeros((N, N, 3), np.uint8)

def paint(i, r, c=None):   # on efface ce qui est deja en volume ou deja peint sur une autre vue
    x0, y0, x1, y1 = r; m = np.zeros(i.shape[:2], np.uint8); m[y0:y1, x0:x1] = 255
    if c is None: i[:] = cv2.inpaint(i, m, 5, cv2.INPAINT_TELEA)
    else: i[m > 0] = c


im = im.copy(); BL = im[600, 185].tolist()
for r in [(100, 526, 160, 566), (238, 526, 296, 566)]: paint(im, r, BL)
for r in [(92, 946, 142, 1003), (256, 946, 303, 1003)]: paint(im, r, im[958, 200].tolist())
paint(im, (92, 972, 303, 1003), im[958, 200].tolist()); cv2.fillPoly(im, [np.array([(113, 700), (113, 662), (135, 652), (200, 648), (265, 652), (288, 662), (288, 700)])], (70, 92, 122)); 
SB = im[260, 1200].tolist()
for r in [(893, 226, 936, 294), (914, 292, 938, 324), (1484, 246, 1516, 316)]: paint(im, r, SB)
crop = lambda x0, y0, x1, y1, e=5: fill(im[y0:y1, x0:x1], M[y0:y1, x0:x1], e)
SX, SY, FX, FY, BX, TX, TY = 890, 190, 40, 190, 474, 60, 520
A[0:235, 0:634] = crop(SX, SY, SX + 634, SY + 235); A[240:475, 0:350] = crop(FX, FY, FX + 350, FY + 235); A[240:475, 356:720] = crop(BX, FY, BX + 364, FY + 235); A[0:490, 740:1010] = crop(TX, TY, TX + 270, TY + 490)
RIM = im[342 - 74:342 + 74, 1030 - 74:1030 + 74].copy()
for cx in (1030, 1395): cv2.circle(im, (cx, 342), 84, SB, -1)
M[:] = mask(im); A[0:235, 0:634] = crop(SX, SY, SX + 634, SY + 235); A[500:660, 0:160] = cv2.resize(RIM, (160, 160)); d = im[735:905, 1003:1497]; A[500:670, 170:664] = d; A[700:740, 0:40] = (40, 34, 30); A[700:740, 60:100] = (70, 92, 122); A[700:740, 120:160] = (178, 218, 240)
cv2.imwrite(os.path.join(R, "art", "tex", "auto.webp"), A, [cv2.IMWRITE_WEBP_QUALITY, 92])


def uvc(w, p):
    y = np.clip(GY - p[:, 1] / PX - SY, 2, 232); o = np.ones(len(p))
    if w == 1: x = np.clip(CS - p[:, 2] / PX - SX, 9, 624)
    elif w == 0: x = np.clip(CF + p[:, 0] / PX - FX, 10, 340); y = y + 240
    elif w == 2: x = 356 + np.clip(CB - p[:, 0] / PX - BX, 8, 354); y = y + 240
    elif w == 3: x = 740 + (cols[rows].mean(1).mean()) + p[:, 0] / 1.0 * np.percentile((cols[:, 1] - cols[:, 0])[rows] / 2, 80); y = np.clip(T0 + (L / 2 - p[:, 2]) / L * (T1 - T0), 2, 487)
    else: x = o * (20 if w == 4 else 80); y = o * 720
    return np.stack([x / N, 1 - y / N], 1)


put("auto", v, f, n, view, uvc); META["auto"]["wz"] = WZ; META["auto"]["wy"] = WY; META["auto"]["wr"] = WR
ecrit("objemy"); BIN.clear(); META.clear(); rodina("vz", "rodina_zima"); ecrit("objemy_zima")
