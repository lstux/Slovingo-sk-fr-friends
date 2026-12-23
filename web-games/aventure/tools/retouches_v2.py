#!/usr/bin/env python3
"""Retouches d'images de la revue du 23 décembre 2026 (page « Revue du point & click »).

    python3 web-games/aventure/tools/retouches_v2.py <dossier art d'origine>

Lit les images d'origine dans le dossier donné et écrit le résultat dans web-games/aventure/art : on peut donc relancer sans cumuler.
Les images d'origine sont celles du commit 2919ad3 (git worktree, ou `git archive 2919ad3 web-games/aventure/art`).
Attention : relancer cut_v2.py ou make_sprites.py sur ces images efface les retouches ; relancer ce script ensuite.
"""
import glob, os, sys
import cv2
import numpy as np

SRC = sys.argv[1]
DST = os.path.join(os.path.dirname(__file__), '..', 'art')
rd = lambda n: cv2.imread(os.path.join(SRC, n), cv2.IMREAD_UNCHANGED)
def wr(n, a):
    p = os.path.join(DST, n)
    cv2.imwrite(p, a, [cv2.IMWRITE_WEBP_QUALITY, 90] if n.endswith('.webp') else [])
hsv = lambda a: cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV)


def tshirt(n):
    """Le t-shirt gris-vert d'Andrea devient vert vif, comme dans ses autres poses."""
    a = rd(n); h = hsv(a); H = a.shape[0]
    m = (a[..., 3] > 60) & (h[..., 0] >= 38) & (h[..., 0] <= 100) & (h[..., 1] < 95) & (h[..., 1] > 14) & (h[..., 2] > 52) & (h[..., 2] < 170)
    m[:int(H * .28)] = 0; m[int(H * .68):] = 0
    k, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    keep = np.zeros(m.shape, np.uint8)
    for i in range(1, k):
        if st[i, 4] > 40: keep[lab == i] = 1
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) & (h[..., 1] < 120).astype(np.uint8) & (h[..., 2] > 45).astype(np.uint8)
    w = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), .6)[..., None]
    v = h[..., 2].astype(np.float32)
    ref = np.percentile(v[keep > 0], 60)
    nv = np.clip(v * (200 / ref), 0, 235)
    new = np.dstack([np.full(v.shape, 58), np.full(v.shape, 104), nv]).astype(np.uint8)
    new = cv2.cvtColor(new, cv2.COLOR_HSV2BGR).astype(np.float32)
    o = a.astype(np.float32); o[..., :3] = o[..., :3] * (1 - w) + new * w
    ins = cv2.erode((a[..., 3] > 60).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0   # le détourage avait rendu le tissu à moitié transparent
    o[..., 3] = np.where((keep > 0) & ins, 255, o[..., 3])
    wr(n, o.astype(np.uint8)); print(n, int(keep.sum()))



def put(a, h, m, H=None, S=None, V=1.0):
    """Change la teinte/saturation des pixels de m, sans toucher à la transparence."""
    h = h.copy().astype(np.float32)
    if H is not None: h[..., 0][m] = H
    if S is not None: h[..., 1][m] *= S
    h[..., 2][m] = np.clip(h[..., 2][m] * V, 0, 255)
    o = a.copy(); o[..., :3][m] = cv2.cvtColor(h.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)[m]
    return o


def eau(n, S=.45):
    """L'eau restée turquoise ou verte (fond vert du détourage) redevient bleu pâle."""
    a = rd(n); h = hsv(a); al = a[..., 3] > 0
    m = al & (h[..., 0] >= 74) & (h[..., 0] <= 99) & (h[..., 1] > 40)
    wr(n, put(a, h, m, 102, S, 1.02))


def traits(n, amax=700):
    """Petits traits, gouttes et vapeur restés verts : blancs."""
    a = rd(n); h = hsv(a)
    m = (a[..., 3] > 0) & (h[..., 0] >= 36) & (h[..., 0] <= 98) & (h[..., 1] > 22) & (h[..., 2] > 135)
    k, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    t = np.isin(lab, [i for i in range(1, k) if st[i, 4] < amax]) & m
    wr(n, put(a, h, t, 100, .12, 1.06))


def rose(n):
    """Liseré magenta (fond magenta du détourage) : on l'enlève au bord et on ramène la couleur."""
    a = rd(n); o = a.astype(np.float32); B, G, R = o[..., 0], o[..., 1], o[..., 2]
    ex = np.clip(np.minimum(B, R) - G, 0, None)
    near = cv2.dilate((a[..., 3] < 250).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    ex = np.where(near | (ex > 8), ex, 0)
    o[..., 0] = B - ex; o[..., 2] = R - ex * .9
    o[..., 3] = np.where(near & (ex > 70), o[..., 3] * .35, o[..., 3])
    wr(n, o.clip(0, 255).astype(np.uint8))


EAU = """amb_kruhy kruhy bobor2_swim bobriky_a bobriky_b kacky_a kacky_b volavka_a volavka_b zaba_a zaba_b vydra_drop vydra_ruler jan_wet
panm_card panm_door panm_lean panm_look panm_shake panm_sleep panm_talk panm_tea obj_tenisky obj_zapalky_mokre amb_postrekovac_a amb_postrekovac_b
kacka_drink kacka_hope kacka_thirsty""".split()
TRAITS = """agent_run agent_sit andrea_breathe andrea_book andrea_hug bobor2_look bobor2_point bobor2_talk chatar_wink gab_puder holuby2_b jan_nuts jan_wet
jezkovia6_a jezkovia6_b kacica6_a kacica6_b katka_dir katka_plug lisiak_b macka6_a macka6_b mato_read mato_wheel mys6_a mys6_b pekarka_a pekarka_b
panm_card panm_door panm_lean panm_look panm_shake panm_sleep panm_talk panm_tea predavac_a riad_shock skupina6_a skupina6_b sprievodca_b
turisti_a turisti_b veverica_a vydra_drop vydra_ruler zajace6_a zajace6_b obj_vana obj_vana_chl plav_lopta plav_stolicka plav_vedro""".split()


def pad(a, w, h):
    """Agrandit la toile vers la droite et vers le bas."""
    o = np.zeros((max(h, a.shape[0]), max(w, a.shape[1]), 4), np.uint8); o[:a.shape[0], :a.shape[1]] = a
    return o


def babka(n):
    """Babka sans son cabas : la pelote est entière (elle était coupée au bord de l'image)."""
    full, a = rd('babka_%s.png' % n), pad(rd('babka_%s_bez.png' % n), 222, 0)
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    a[(xx > 196) & (yy > 195) & (yy < 296)] = 0
    c = (xx - 190.5) ** 2 + (yy - 317) ** 2 <= 25.5 ** 2
    a[c] = full[:, :a.shape[1]][c]
    a[(xx > 206) & (yy > 296) & ~c] = 0
    wr('babka_%s_bez.png' % n, a)


def chaussures(n):
    """M. Sourire assis : les jambes s'arrêtaient net, on lui met les chaussures de sa pose « sit »."""
    a, src = rd(n), rd('pan_sit.png')
    shoe = src[306:334, 108:180].copy(); H = a.shape[0]; bot = int(np.where(a[..., 3].max(1) > 200)[0].max())
    o = pad(a, 0, bot + 20)
    for dx in (106, 120):
        y0 = bot + 20 - 28; r = o[y0:y0 + 28, dx:dx + 72]; free = (r[..., 3] < 200) & (shoe[:, :r.shape[1], 3] > 0)
        r[free] = shoe[:, :r.shape[1]][free]
    wr(n, o); print(n, o.shape[0])


def porte(n):
    """M. Sourire à la porte, sans le morceau de porte."""
    a = rd(n); h = hsv(a); xx = np.mgrid[:a.shape[0], :a.shape[1]][1]; yy = np.mgrid[:a.shape[0], :a.shape[1]][0]
    skin = (h[..., 0] < 22) & (h[..., 1] > 50) & (h[..., 2] > 150)
    skin = cv2.dilate((skin & (xx > 140) & (yy > 80) & (yy < 135)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    a[(xx >= 157) & ~skin] = 0; a[(xx > 112) & (yy < 72)] = 0
    wr(n, a[:, :172])


def compartiment():
    """Le décor du train : le liseré magenta autour des vitres devient gris."""
    a = rd('vlak_kupe.webp'); h = hsv(a)
    m = (a[..., 3] > 0) & (h[..., 0] >= 135) & (h[..., 0] <= 172) & (h[..., 1] > 115)
    m &= cv2.dilate((a[..., 3] < 200).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0
    print('compartiment', int(m.sum()), a.shape); wr('vlak_kupe.webp', put(a, h, m, 130, .18, .9))



def opaque(n):
    """L'intérieur redevient opaque (les verts avaient été rendus à moitié transparents)."""
    p = os.path.join(DST, n); a = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    ins = cv2.erode((a[..., 3] > 40).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    a[..., 3] = np.where(ins, 255, a[..., 3]); cv2.imwrite(p, a)



def rambarde():
    """La gorge : la rambarde du pont et de la plateforme, à part, pour la dessiner devant les personnages (scene.front)."""
    a = cv2.resize(rd('raj_rokle_wide.webp')[..., :3], (2160, 720), interpolation=cv2.INTER_AREA)
    z = np.zeros((720, 2160), np.uint8)
    quad = lambda *p: cv2.fillPoly(z, [np.array(p, np.int32)], 1)
    for y0, y1 in ((305, 321), (353, 370)): quad((672, y0), (1572, y0 + 2), (1572, y1 + 2), (672, y1))
    for x0, x1 in ((664, 679), (820, 835), (992, 1007), (1141, 1155), (1286, 1301), (1428, 1442), (1564, 1579)): quad((x0, 302), (x1, 302), (x1, 393), (x0, 393))
    for x0, x1, y0, y1 in ((431, 448, 195, 317), (541, 560, 200, 332), (620, 636, 230, 352), (657, 673, 268, 312)): quad((x0, y0), (x1, y0), (x1, y1), (x0, y1))
    quad((431, 194), (545, 200), (545, 214), (431, 211)); quad((446, 241), (545, 249), (545, 263), (446, 258))
    quad((558, 199), (631, 226), (631, 242), (558, 214)); quad((558, 251), (624, 276), (624, 291), (558, 268))
    quad((634, 227), (675, 266), (675, 279), (634, 243)); quad((634, 285), (665, 303), (665, 318), (634, 301))
    m = cv2.GaussianBlur((z * 255).astype(np.float32), (0, 0), .7)
    wr('rokle_zabradlie.png', np.dstack([a, m.astype(np.uint8)])[180:400, 420:1590])



def galerie():
    """La galerie du lac : seulement l'ouverture et l'eau, avec un bord fondu (le mur du décor reste celui du décor)."""
    a = rd('galeria.png'); m = np.zeros(a.shape[:2], np.uint8)
    cv2.ellipse(m, (270, 262), (84, 104), 0, 180, 360, 255, -1); cv2.rectangle(m, (186, 260), (354, 268), 255, -1)
    h = hsv(a); eau = ((h[..., 0] > 80) & (h[..., 0] < 115) & (h[..., 1] > 40)) | ((h[..., 1] < 40) & (h[..., 2] > 190))
    z = np.zeros_like(m); cv2.fillPoly(z, [np.array([[190, 215], [330, 240], [478, 318], [478, 330], [250, 330], [190, 262]])], 255)
    eau = cv2.morphologyEx((eau & (z > 0)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    m = np.maximum(m, eau * 255)
    a[..., 3] = np.minimum(a[..., 3], cv2.GaussianBlur(m, (0, 0), 2.5))
    wr('galeria.png', put(a, h, (a[..., 3] > 0) & (h[..., 0] >= 80) & (h[..., 0] <= 100), 102, .8))



def mato_debout():
    """Maťo debout et détendu : sa pose à la cravate (chapitre 11), sans la cravate. C'est sa pose par défaut."""
    a = rd('mato_tie.png'); h = hsv(a); H, W = a.shape[:2]
    red = (a[..., 3] > 0) & ((h[..., 0] > 168) | (h[..., 0] < 4)) & (h[..., 1] > 130)
    red[:int(H * .25)] = 0; red[int(H * .62):] = 0; red[:, :int(W * .35)] = 0; red[:, int(W * .85):] = 0
    m = cv2.dilate(red.astype(np.uint8), np.ones((7, 7), np.uint8))
    o = a.copy(); o[..., :3] = cv2.inpaint(a[..., :3], m * 255, 5, cv2.INPAINT_TELEA)
    wr('mato_idle.png', o); print('mato_idle', o.shape, int(red.sum()))


def tram_bratislava():
    """Le tram 9 : par les vitres, le château de Bratislava à la place de la cathédrale de Košice."""
    t = rd('tram_wide.webp')[..., :3].copy(); p = cv2.resize(rd('tv_parvis.webp')[..., :3], (2160, 720), interpolation=cv2.INTER_AREA)
    jaune = lambda z: cv2.dilate(((z[..., 0] > 15) & (z[..., 0] < 32) & (z[..., 1] > 130)).astype(np.uint8), np.ones((5, 5), np.uint8))   # les poignées restent
    x0, x1, y0, y1 = 777, 1013, 184, 392
    old = t[y0:y1, x0:x1].astype(np.float32); h = hsv(t[y0:y1, x0:x1]); n = y1 - y0
    src = np.zeros_like(old)
    src[52:] = cv2.resize(p[214:352, 1652:1862], (x1 - x0, n - 52), interpolation=cv2.INTER_CUBIC); src[:52] = src[52:56].mean((0, 1))
    src = cv2.GaussianBlur(src, (0, 0), 2.6) * .82 + 255 * .18
    bleu = np.median(old[4:30, 40:60], axis=(0, 1)); clair = np.array([250, 226, 200], np.float32)
    g = np.clip(1 - (np.arange(n) - 50) / 60, 0, 1)[:, None, None]; q = np.clip(np.arange(n) / 110, 0, 1)[:, None, None]
    src = src * (1 - g) + (bleu * (1 - q) + clair * q) * g                                    # le ciel, bleu en haut comme dans les autres vitres
    w = np.ones((n, x1 - x0), np.float32); w[-46:] *= np.linspace(1, 0, 46)[:, None]; w[:3] = 0
    w[160:, 140:] = 0                                                                         # les dossiers des sièges
    w = cv2.GaussianBlur(w * (1 - jaune(h)), (0, 0), 1.5)[..., None]
    t[y0:y1, x0:x1] = (old * (1 - w) + src * w).astype(np.uint8)
    wr('tram9_wide.webp', t)


if __name__ == '__main__':
    for f in sorted(glob.glob(os.path.join(SRC, 'andrea2_*.png'))): tshirt(os.path.basename(f))
    for n in EAU: eau(n + '.png')
    for n in TRAITS:
        src = SRC
        if n in EAU: SRC = DST          # on enchaîne sur le résultat précédent
        traits(n + '.png', 110 if n.startswith('andrea') else 700); SRC = src
    for n in ('majak_a.png', 'majak_b.png'):   # le gyrophare des pompiers : bleu franc
        a = rd(n); h = hsv(a); wr(n, put(a, h, (a[..., 3] > 0) & (h[..., 0] >= 70) & (h[..., 0] <= 100), 107, 1, 1))
    for n in ('lesk_a.png', 'lesk_b.png'):     # le reflet : blanc
        a = rd(n); h = hsv(a); wr(n, put(a, h, a[..., 3] > 0, 100, .12, 1.1))
    a = rd('amb_kruhy.png'); wr('amb_kruhy.png', put(a, hsv(a), a[..., 3] > 0, 102, .35, 1))
    for n in ('breza.png', 'stlp.png'): rose(n)
    babka('a'); babka('b')
    chaussures('pan_offer.png'); chaussures('pan_wrist.png'); porte('pan_door.png'); compartiment()
    for n in 'kacka_drink kacka_happy kacka_hope kacka_point kacka_talk kacka_thirsty andrea_hug andrea_zapisnik'.split():
        if n not in EAU + TRAITS: wr(n + '.png', rd(n + '.png'))
        opaque(n + '.png')
    rambarde()
    galerie()
    mato_debout(); tram_bratislava()
