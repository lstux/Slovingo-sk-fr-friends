#!/usr/bin/env python3
"""Decoupe les planches v2 (fond vert #00FF00) en images detourees pour le jeu.

    python3 tools/cut_v2.py            (depuis web-games/aventure)

Chaque planche est une grille de cases egales. Pour un figurant, les deux poses sont recadrees avec le MEME cadre
(pieds alignes), pour qu'elles alternent sans sauter. Prompts : art/PROMPTS_v2.md.
"""
import os
import numpy as np
from PIL import Image

ART = os.path.join(os.path.dirname(__file__), '..', 'art')
SRC = os.path.join(ART, 'sources')
MAX_H = 520   # hauteur maxi des images de sortie (le jeu les met a l'echelle)


def key(im):
    """Fond vert -> transparent. On mesure la « verdeur » relative (g - max(r, b)) / g : le fond est a ~1, un poireau a ~0,35."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = (g - np.maximum(r, b)) / np.maximum(g, 1)
    alpha = np.clip((0.85 - k) / (0.85 - 0.6), 0, 1)
    # despill : sur les bords (alpha partiel), on retire le vert en trop
    spill = alpha < 1
    g2 = np.where(spill, np.minimum(g, np.maximum(r, b) + 10), g)
    out = np.dstack([r, g2, b, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def cells(path, cols, rows):
    im = key(Image.open(path))
    W, H = im.size
    cw, ch = W / cols, H / rows
    return [im.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))) for r in range(rows) for c in range(cols)]


def bbox(im, pad=6):
    a = np.asarray(im)[..., 3] > 24
    # lignes et colonnes avec assez de pixels : on ignore les poussieres isolees
    rows, cols = np.nonzero(a.sum(1) >= 4)[0], np.nonzero(a.sum(0) >= 4)[0]
    if not len(rows) or not len(cols):
        return None
    # le plus gros bloc continu de lignes (une poussiere loin au-dessus ne compte pas)
    def main_run(idx):
        runs, start = [], idx[0]
        for i, j in zip(idx, idx[1:]):
            if j - i > 12:
                runs.append((start, i)); start = j
        runs.append((start, idx[-1]))
        return max(runs, key=lambda r: r[1] - r[0])
    y0, y1 = main_run(rows)
    x0, x1 = main_run(cols)
    return [max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1)]


def union(*bbs):
    bbs = [b for b in bbs if b]
    return [min(b[0] for b in bbs), min(b[1] for b in bbs), max(b[2] for b in bbs), max(b[3] for b in bbs)]


def save(im, name, maxh=MAX_H):
    if im.height > maxh:
        im = im.resize((round(im.width * maxh / im.height), maxh), Image.LANCZOS)
    im.save(os.path.join(ART, name + '.png'), optimize=True)
    print(f'{name}.png {im.size}')
    return im


def single(cell, name, maxh=MAX_H):
    return save(cell.crop(bbox(cell)), name, maxh)


def pair(c1, c2, a, b, maxh=MAX_H):
    bb = union(bbox(c1), bbox(c2))
    save(c1.crop(bb), a, maxh)
    save(c2.crop(bb), b, maxh)


def recolor_green(im, rgb=(120, 90, 60)):
    """Ce qui reste de vert franc (antennes du papillon) devient brun."""
    a = np.asarray(im).copy()
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    m = (g > r + 15) & (g > b + 15) & (a[..., 3] > 0)
    a[m, 0], a[m, 1], a[m, 2] = rgb
    return Image.fromarray(a, 'RGBA')


def feather_x(im, frac=0.18, fy=0.3):
    """Bords fondus (le gravier ne fait plus « tapis rectangulaire ») : gauche, droite, et haut/bas."""
    a = np.asarray(im).copy()
    h, w = a.shape[:2]
    def ramp(n_all, f):
        n = max(1, int(n_all * f))
        r = np.ones(n_all)
        r[:n] = np.linspace(0, 1, n)
        r[-n:] = np.linspace(1, 0, n)
        return r
    a[..., 3] = (a[..., 3] * ramp(w, frac)[None, :] * ramp(h, fy)[:, None]).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def main():
    # 1. objets de la gare (4 x 2)
    c = cells(os.path.join(SRC, 'objets_gare_src.png'), 4, 2)
    for cell, name, mh in zip(c, ['obj_kiosk', 'obj_fotoautomat', 'obj_okienko', 'obj_flasa', 'item_bankovka', 'item_drobne', 'item_flasa', 'item_flasa_prazdna'],
                              [MAX_H, MAX_H, MAX_H, 200, 160, 160, 160, 160]):
        single(cell, name, mh)
    # 2. figurants de la gare : cerf, brebis, pigeons (la vendeuse vient de sa planche a part)
    c = cells(os.path.join(SRC, 'figurants_gare_src.png'), 4, 2)
    pair(c[2], c[3], 'jelen_a', 'jelen_b')
    pair(c[4], c[5], 'ovca_a', 'ovca_b')
    pair(c[6], c[7], 'holuby_a', 'holuby_b', 260)
    c = cells(os.path.join(SRC, 'figurants_gare_vendeuse_src.png'), 2, 1)
    pair(c[0], c[1], 'predavacka_a', 'predavacka_b')
    # 3. figurants du chapitre 1 : babicka, herisson (lynx et chat : planche refaite)
    c = cells(os.path.join(SRC, 'figurants_ch1_src.png'), 4, 2)
    pair(c[0], c[1], 'babka_a', 'babka_b')
    # la babicka sans son cabas : le cabas devient un objet a part (il bloque l'allee du tram)
    for n in ('babka_a', 'babka_b'):
        im = Image.open(os.path.join(ART, n + '.png'))
        a = np.asarray(im).copy()
        a[205:, 196:, 3] = 0
        Image.fromarray(a, 'RGBA').crop((0, 0, 214, im.height)).save(os.path.join(ART, n + '_bez.png'), optimize=True)
    pair(c[6], c[7], 'turisti_a', 'turisti_b')
    c = cells(os.path.join(SRC, 'figurants_ch1_lynx_chat_src.png'), 4, 1)
    pair(c[0], c[1], 'rys_a', 'rys_b')
    pair(c[2], c[3], 'macka_a', 'macka_b', 300)
    c = cells(os.path.join(SRC, 'figurants_ch1_chat_boit_src.png'), 2, 1)
    single(c[0], 'macka_ide', 300)
    single(c[1], 'macka_pije', 300)
    # 4. objets du chapitre 1
    c = cells(os.path.join(SRC, 'objets_ch1_src.png'), 4, 2)
    for cell, name, mh in zip(c, ['obj_oznacovac2', 'obj_taska', 'obj_miska', 'obj_miska_plna', 'obj_kamene', 'obj_strk', 'obj_senzor', 'item_pero'],
                              [MAX_H, 300, 160, 160, 300, 200, 160, 160]):
        im = cell.crop(bbox(cell))
        if name == 'obj_strk':
            im = feather_x(im)
        save(im, name, mh)
    # 5. ambiance : vapeur (1re image seulement, le jeu l'anime), serviette, merle, papillon de nuit
    c = cells(os.path.join(SRC, 'ambiance_ch1_src.png'), 4, 2)
    save(recolor_green(c[0].crop(bbox(c[0])), (236, 236, 228)), 'amb_para', 200)
    pair(c[3], c[4], 'amb_uterak_a', 'amb_uterak_b', 300)
    pair(c[5], c[6], 'amb_kos_a', 'amb_kos_b', 200)
    save(recolor_green(c[7].crop(bbox(c[7]))), 'amb_mol', 160)


def photos(path, names):
    """Les photos du telephone : des rectangles a bord blanc sur fond vert, cote a cote. On coupe sur les colonnes vertes."""
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(int)
    green = (a[..., 1] > 200) & (a[..., 0] < 80) & (a[..., 2] < 80)
    col = (~green).sum(0) > a.shape[0] * 0.3
    runs, x = [], 0
    while x < len(col):
        if col[x]:
            x0 = x
            while x < len(col) and col[x]:
                x += 1
            if x - x0 > 50:
                runs.append((x0, x))
        x += 1
    assert len(runs) == len(names), runs
    for (x0, x1), n in zip(runs, names):
        rows = np.nonzero((~green[:, x0:x1]).sum(1) > (x1 - x0) * 0.3)[0]
        crop = im.crop((x0, rows[0], x1, rows[-1] + 1))
        crop.save(os.path.join(ART, n + '.jpg'), quality=88)
        print(f'{n}.jpg {crop.size}')


def urad_bg():
    """Le decor du bureau sans son ventilateur peint (le jeu l'anime par-dessus) : le plafond a des lattes horizontales,
    on refait chaque ligne en melangeant la couleur prise a gauche et a droite du ventilateur."""
    im = Image.open(os.path.join(SRC, 'urad_wide_src.png')).convert('RGB')
    a = np.asarray(im).astype(np.float32).copy()
    x0, x1, y0, y1 = 1068, 1398, 6, 152
    L, R = a[y0:y1, x0 - 6:x0 - 2].mean(1), a[y0:y1, x1 + 2:x1 + 6].mean(1)
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    a[y0:y1, x0:x1] = L[:, None, :] * (1 - t) + R[:, None, :] * t
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((2160, 720), Image.LANCZOS)
    out.save(os.path.join(ART, 'urad_wide.webp'), quality=88)
    print('urad_wide.webp (ventilateur peint retire)')


def chapter2():
    urad_bg()
    c = cells(os.path.join(SRC, 'figurants_ch2_src.png'), 4, 2)
    pair(c[0], c[1], 'bobor_a', 'bobor_b')
    pair(c[2], c[3], 'veverica_a', 'veverica_b')
    pair(c[6], c[7], 'bocian_a', 'bocian_b')
    c = cells(os.path.join(SRC, 'figurants_ch2_diviak_src.png'), 2, 1)
    pair(c[0], c[1], 'diviak_a', 'diviak_b')
    c = cells(os.path.join(SRC, 'objets_ch2_src.png'), 4, 2)
    for i, name, mh in [(0, 'item_cislo', 160), (1, 'obj_dosier', 260), (3, 'obj_pero_retiazka', 220), (4, 'obj_vedro', 220),
                        (5, 'obj_kohutik', 220), (6, 'obj_hodiny', 260), (7, 'item_listok_0l', 160)]:
        single(c[i], name, mh)
    c = cells(os.path.join(SRC, 'objets_ch2_dossier_src.png'), 1, 1)
    single(c[0], 'obj_dosier_otvoreny', 700)
    photos(os.path.join(SRC, 'fotky_src.png'), ['fotka_1', 'fotka_2', 'fotka_3', 'fotka_4', 'fotka_5'])
    # cette planche ne respecte pas la grille : on decoupe par cadres mesures (meme taille pour les images d'une meme animation)
    am = key(Image.open(os.path.join(SRC, 'ambiance_ch2_src.png')))
    def frames(boxes, names, maxh):
        w = max(x1 - x0 for x0, y0, x1, y1 in boxes) + 12
        h = max(y1 - y0 for x0, y0, x1, y1 in boxes) + 12
        for (x0, y0, x1, y1), n in zip(boxes, names):
            cx, by = (x0 + x1) // 2, y1 + 6   # centre en x, cale en bas
            save(am.crop((cx - w // 2, by - h, cx - w // 2 + w, by)), n, maxh)
    frames([(32, 50, 421, 296), (468, 50, 876, 312), (911, 50, 1311, 314)], ['amb_ventilator_1', 'amb_ventilator_2', 'amb_ventilator_3'], 300)
    frames([(1367, 60, 1707, 319), (1797, 135, 2089, 322)], ['amb_postrekovac_a', 'amb_postrekovac_b'], 200)
    frames([(273, 409, 517, 634), (738, 490, 973, 635)], ['amb_osa_a', 'amb_osa_b'], 120)
    save(am.crop((1160, 422, 1466, 658)), 'obj_jablko', 140)


def chapter3():
    for n in ('raj_chata_wide', 'raj_jazero_wide'):
        im = Image.open(os.path.join(SRC, n + '_src.png')).convert('RGB').resize((2160, 720), Image.LANCZOS)
        im.save(os.path.join(ART, n + '.webp'), quality=88)
        print(n + '.webp')
    # le castor du barrage : chaque pose a son cadre (le jeu donne la hauteur de chaque pose, tools : BOBOR2_POSES dans game.js)
    c = cells(os.path.join(SRC, 'bobor_hradza_sheet_src.png'), 4, 2)
    for cell, name in zip(c, ['nie', 'talk', 'hammer', 'look', 'taste', 'nod', 'point', 'swim']):
        bb = bbox(cell)
        im = cell.crop(bb)
        print('  h', name, bb[3] - bb[1])
        save(im, 'bobor2_' + name, 460)
    c = cells(os.path.join(SRC, 'figurants_ch3_src.png'), 4, 2)
    pair(c[0], c[1], 'jezkovia_a', 'jezkovia_b', 420)
    # la famille de chamois : trois personnages separes par du vide, on prend tout ce qui n'est pas transparent
    full = lambda im: list(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    bb = union(full(c[2]), full(c[3]))
    save(c[2].crop(bb), 'kamzik_a', 440); save(c[3].crop(bb), 'kamzik_b', 440)
    pair(c[4], c[5], 'sojka_a', 'sojka_b', 260)
    pair(c[6], c[7], 'jazvecik_a', 'jazvecik_b', 260)
    c = cells(os.path.join(SRC, 'figurants_ch3b_src.png'), 4, 2)
    pair(c[0], c[1], 'volavka_a', 'volavka_b', 360)
    pair(c[2], c[3], 'bobriky_a', 'bobriky_b', 240)
    pair(c[4], c[5], 'orol_caj', 'orol_hrnok', 460)
    pair(c[6], c[7], 'zaba_a', 'zaba_b', 220)
    c = cells(os.path.join(SRC, 'objets_ch3_src.png'), 4, 2)
    ic = c[1].crop(bbox(c[1]))
    save(ic, 'item_palica', 160)
    lying = ic.rotate(-52, resample=Image.BICUBIC, expand=True)
    save(lying.crop(bbox(lying)), 'obj_palica', 200)
    for i, name, mh in [(2, 'obj_siska', 120), (3, 'item_siska', 160), (4, 'obj_sipka', 200), (5, 'obj_muchotravka', 200),
                        (6, 'obj_register', 300), (7, 'obj_register_otvoreny', 700)]:
        single(c[i], name, mh)
    c = cells(os.path.join(SRC, 'prises_ch3_src.png'), 3, 2)
    for i, name in enumerate(['prisa_skoba', 'prisa_priecka', 'prisa_koren', 'prisa_mach', 'labky_drzia', 'labky_hladaju']):
        single(c[i], name, 360)
    c = cells(os.path.join(SRC, 'ambiance_ch3_src.png'), 4, 2)
    pair(c[0], c[1], 'amb_motyl_a', 'amb_motyl_b', 90)
    pair(c[2].transpose(Image.FLIP_LEFT_RIGHT), c[3], 'amb_vlajka_a', 'amb_vlajka_b', 200)
    single(c[6], 'amb_list', 80)
    single(c[7], 'amb_kruhy', 120)


def chapter4():
    for n, size in (('tatry_chata_vecer', (2160, 720)), ('tatry_chata_rano', (2160, 720)), ('tatry_izba', (2160, 720))):
        im = Image.open(os.path.join(SRC, n + '_src.png')).convert('RGB').resize(size, Image.LANCZOS)
        im.save(os.path.join(ART, n + '.webp'), quality=88)
        print(n + '.webp')
    k = Image.open(os.path.join(SRC, 'tatry_kuchyna_src.png')).convert('RGB').resize((1920, 1080), Image.LANCZOS)
    k.save(os.path.join(ART, 'tatry_kuchyna.webp'), quality=88)
    # les trois photos du mur : trois carres separes par du vert
    ph = Image.open(os.path.join(SRC, 'fotky_chata_src.png')).convert('RGB')
    for x0, n in zip((21, 740, 1459), ('foto_a', 'foto_b', 'foto_c')):
        ph.crop((x0, 22, x0 + 690, 702)).save(os.path.join(ART, n + '.webp'), quality=90)
        print(n + '.webp')
    c = cells(os.path.join(SRC, 'chatar_sheet_src.png'), 4, 2)
    for cell, name in zip(c, ['worry', 'talk', 'laugh', 'frame', 'candle', 'walk', 'cross', 'wink']):
        single(cell, 'chatar_' + name, 460)
    c = cells(os.path.join(SRC, 'pan_mokry_sheet_src.png'), 4, 2)
    for cell, name in zip(c, ['door', 'talk', 'lean', 'look', 'tea', 'sleep', 'card', 'shake']):
        single(cell.transpose(Image.FLIP_LEFT_RIGHT), 'panm_' + name, 460)   # la planche le montre tourne a gauche : on le retourne (le jeu : toujours vers la droite)
    c = cells(os.path.join(SRC, 'figurants_ch4_src.png'), 3, 2)
    pair(c[0], c[3], 'bernardin_a', 'bernardin_b', 220)
    pair(c[1], c[4], 'turisti_a', 'turisti_b', 330)
    pair(c[2], c[5], 'svist_a', 'svist_b', 300)
    c = cells(os.path.join(SRC, 'objets_ch4_src.png'), 4, 2)
    for i, name, mh in [(0, 'obj_sviecka', 220), (1, 'obj_zapalky_mokre', 120), (2, 'obj_plechovka', 130), (3, 'item_zapalky', 130),
                        (4, 'obj_kanvica', 200), (5, 'item_salka', 130), (6, 'obj_salky', 220), (7, 'item_poistka', 120)]:
        single(c[i], name, mh)
    c = cells(os.path.join(SRC, 'objets_ch4b_src.png'), 4, 2)
    for i, name, mh in [(0, 'obj_taska_andrea', 160), (1, 'obj_tenisky', 160), (2, 'obj_vizitka', 90), (3, 'obj_ponozky', 200),
                        (4, 'item_lupa', 180), (5, 'obj_bager', 160), (6, 'item_mapa', 180), (7, 'obj_ram', 200)]:
        single(c[i], name, mh)
    c = cells(os.path.join(SRC, 'ambiance_ch4_src.png'), 4, 2)
    pair(c[0], c[1], 'amb_blesk_a', 'amb_blesk_b', 620)
    pair(c[2], c[3], 'amb_dazd_a', 'amb_dazd_b', 360)
    pair(c[4], c[5], 'amb_plamen_a', 'amb_plamen_b', 120)
    pair(c[6], c[7], 'amb_piecka_a', 'amb_piecka_b', 260)
    fix_ch4()


def _load(name):
    return np.asarray(Image.open(os.path.join(ART, name + '.png')).convert('RGBA')).astype(np.float32)


def _store(name, arr):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(ART, name + '.png'), optimize=True)


def fix_ch4():
    """Les halos et la vapeur dessines sur fond vert restent verts apres detourage : on les nettoie."""
    # lueur verte autour d'une flamme : on la fait disparaitre
    for n in ('obj_sviecka', 'chatar_candle', 'amb_plamen_a', 'amb_plamen_b'):
        a = _load(n); r, g, b = a[..., 0], a[..., 1], a[..., 2]
        gr = g - np.maximum(r, b)
        a[..., 3] *= np.clip(1 - (gr - 6) / 30, 0, 1)
        a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
        _store(n, a)
    # eclair : blanc chaud, transparence selon le bleu (le fond vert n'en a pas, le coeur blanc en a beaucoup)
    for n in ('amb_blesk_a', 'amb_blesk_b'):
        a = _load(n); b = a[..., 2]
        al = np.clip((b - 40) / 170, 0, 1) ** 0.8
        a[..., 0], a[..., 1], a[..., 2] = 255, 252, 235
        a[..., 3] = al * 255
        _store(n, a)
    # pluie sur la vitre : bleu-blanc, meme principe
    for n in ('amb_dazd_a', 'amb_dazd_b'):
        a = _load(n); b = a[..., 2]
        al = np.clip((b - 60) / 160, 0, 1)
        a[..., 0], a[..., 1], a[..., 2] = 205, 228, 255
        a[..., 3] = al * 235
        _store(n, a)
    # vapeur des tasses : verte -> blanche
    a = _load('obj_salky'); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (g - np.maximum(r, b)) > 14
    for i, v in enumerate((236, 240, 240)):
        a[..., i] = np.where(m, v, a[..., i])
    a[..., 3] = np.where(m, a[..., 3] * 0.55, a[..., 3])
    _store('obj_salky', a)


def chapter5():
    for n in ('dedina_potok', 'dedina_kuchyna', 'dedina_zadok'):
        im = Image.open(os.path.join(SRC, n + '_wide_src.png')).convert('RGB').resize((2160, 720), Image.LANCZOS)
        im.save(os.path.join(ART, n + '.webp'), quality=88)
        print(n + '.webp')
    def sheet(src, names, h, flip=False):
        c = cells(os.path.join(SRC, src), 4, 2)
        for cell, name in zip(c, names):
            single(cell.transpose(Image.FLIP_LEFT_RIGHT) if flip else cell, name, h)
    sheet('mato_sheet_src.png', ['mato_count', 'mato_scratch', 'mato_pull', 'mato_listen', 'mato_shh', 'mato_eat', 'mato_cheer', 'mato_belly'], 520)
    sheet('katka_sheet_src.png', ['katka_type', 'katka_film', 'katka_call', 'katka_point', 'katka_silent', 'katka_show', 'katka_charge', 'katka_stunned'], 420)
    sheet('babka_dedina_sheet_src.png', ['zuz_stir', 'zuz_spoon', 'zuz_ladle', 'zuz_back', 'zuz_laugh', 'zuz_glass', 'zuz_arms', 'zuz_wave'], 460)
    sheet('starosta_sheet_src.png', ['starosta_open', 'starosta_phone', 'starosta_thumb', 'starosta_pat', 'starosta_walk', 'starosta_wipe', 'starosta_shake', 'starosta_car'], 460, flip=True)   # tourne a gauche sur la planche : le jeu veut toujours vers la droite
    c = cells(os.path.join(SRC, 'figurants_ch5_src.png'), 3, 2)
    pair(c[0], c[3], 'ovca_zvonec_a', 'ovca_zvonec_b', 200)
    pair(c[1], c[4], 'ovca_hneda_a', 'ovca_hneda_b', 200)
    pair(c[2], c[5], 'ovca_uviaznuta', 'ovca_volna', 200)
    c = cells(os.path.join(SRC, 'figurants_ch5b_src.png'), 3, 2)
    pair(c[0], c[3], 'kohut_a', 'kohut_b', 200)
    pair(c[1], c[4], 'kozol_a', 'kozol_b', 300)
    pair(c[2], c[5], 'sliepky_a', 'sliepky_b', 160)
    im = key(Image.open(os.path.join(SRC, 'figurants_ch5c_src.png')))
    W, H = im.size
    cw, ch = W / 3, H / 2
    cl = [im.crop((0, r * round(ch), round(cw), (r + 1) * round(ch))) for r in range(2)]
    pair(cl[0], cl[1], 'pes_a', 'pes_b', 130)
    tr = [recolor_green(im.crop((round(cw), r * round(ch), W, (r + 1) * round(ch)))) for r in range(2)]
    pair(tr[0], tr[1], 'traktor_a', 'traktor_b', 360)
    c = cells(os.path.join(SRC, 'objets_ch5_src.png'), 4, 2)
    for i, name, mh in [(0, 'item_list', 150), (1, 'item_pohar', 170), (2, 'obj_halusky_a', 150), (3, 'obj_halusky_b', 150),
                        (4, 'obj_halusky_c', 150), (5, 'item_uzlik', 120), (6, 'item_nabijacka', 140), (7, 'obj_optika', 90)]:
        single(c[i], name, mh)
    fix_ch5()


def fix_ch5():
    """Le verre et le boitier sont proches du fond : on verifie qu'il ne reste pas de halo vert."""
    for n in ('item_list', 'item_pohar', 'obj_halusky_a', 'obj_halusky_b', 'obj_halusky_c', 'item_uzlik', 'obj_optika', 'zuz_glass'):
        a = _load(n); r, g, b = a[..., 0], a[..., 1], a[..., 2]
        m = (g - np.maximum(r, b)) > 12
        a[..., 1] = np.where(m, np.maximum(r, b) + 4, g)
        _store(n, a)


def chapter5b():
    """Voiture du maire (flip : regarde a gauche sur la planche), fond du site, petites animations."""
    c = cells(os.path.join(SRC, 'auto_starosta_src.png'), 1, 2)
    flip = [x.transpose(Image.FLIP_LEFT_RIGHT) for x in c]
    pair(flip[0], flip[1], 'auto_starosta_a', 'auto_starosta_b', 260)
    im = Image.open(os.path.join(SRC, 'web_fond_src.png')).convert('RGB')
    im.save(os.path.join(ART, 'web_fond.webp'), quality=90)
    c = cells(os.path.join(SRC, 'anim_ch5_src.png'), 4, 2)
    pair(c[0], c[1], 'fum_a', 'fum_b', 200)
    pair(c[2], c[3], 'budka_a', 'budka_b', 220)
    pair(c[4], c[5], 'motyl5_a', 'motyl5_b', 120)
    single(c[6], 'kvapka', 70)
    single(c[7], 'kruhy', 60)


def chapter6():
    """Chapitre 6 « Le portail » : 3 decors, Marek, pompier et gardien, figurants, objets, animations."""
    # la rue inondee : on efface la baignoire du decor (le jeu affiche la sienne) en recopiant la palissade et l'eau d'a cote
    im = Image.open(os.path.join(SRC, 'povoden_ulica_wide_src.png')).convert('RGB')
    blk = im.crop((990, 470, 1061, 562))
    for x in range(1061, 1206, 71):
        im.paste(blk, (x, 470))
    im.resize((2160, 720), Image.LANCZOS).save(os.path.join(ART, 'povoden_ulica.webp'), quality=88)
    for n in ('brana_parkovisko', 'za_budovou'):
        Image.open(os.path.join(SRC, n + '_wide_src.png')).convert('RGB').resize((2160, 720), Image.LANCZOS).save(os.path.join(ART, n + '.webp'), quality=88)
    print('decors ch6')
    c = cells(os.path.join(SRC, 'marek_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['run', 'key', 'point', 'tea', 'blanket', 'shrug', 'tired', 'guilty']):
        single(cell, 'marek_' + n, 520)
    c = cells(os.path.join(SRC, 'hasic_strazca_sheet_src.png'), 4, 2)
    for cell, n in zip(c[:7], ['hasic_wave', 'hasic_point', 'hasic_hook', 'hasic_give', 'strazca_cross', 'strazca_stop', 'strazca_shrug']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'figurants_ch6_src.png'), 3, 2)
    pair(c[0], c[3], 'mys6_a', 'mys6_b', 300)
    pair(c[1], c[4], 'zajace6_a', 'zajace6_b', 300)
    pair(c[2], c[5], 'macka6_a', 'macka6_b', 300)
    c = cells(os.path.join(SRC, 'figurants_ch6b_src.png'), 3, 2)
    pair(c[0], c[3], 'kacica6_a', 'kacica6_b', 300)
    pair(c[1], c[4], 'skupina6_a', 'skupina6_b', 340)
    pair(c[2], c[5], 'jezkovia6_a', 'jezkovia6_b', 300)
    c = cells(os.path.join(SRC, 'objets_ch6_src.png'), 4, 2)
    for i, n, h in [(0, 'obj_chladnicka', 220), (1, 'obj_vana', 200), (2, 'obj_vana_chl', 240), (3, 'item_teplomer', 160),
                    (4, 'item_lano', 140), (5, 'item_hak', 200), (6, 'item_meradlo', 200), (7, 'item_kosik', 160)]:
        single(c[i], n, h)
    c = cells(os.path.join(SRC, 'objets_ch6b_src.png'), 4, 2)
    for i, n, h in [(0, 'obj_termoska', 160), (1, 'item_caj', 160), (2, 'item_deka_l', 150), (3, 'item_deka_m', 130),
                    (4, 'item_deka_s', 110), (5, 'obj_brana', 400), (6, 'obj_beton', 260), (7, 'obj_beton_labka', 260)]:
        single(c[i], n, h)
    c = cells(os.path.join(SRC, 'ambiance_ch6_src.png'), 4, 2)
    for i, n, h in [(0, 'majak_a', 160), (1, 'majak_b', 160), (2, 'plav_vedro', 120), (3, 'plav_stolicka', 140),
                    (4, 'plav_lopta', 110), (5, 'para6_a', 300), (6, 'para6_b', 300), (7, 'voda_spl', 220)]:
        single(c[i], n, h)
    c = cells(os.path.join(SRC, 'ambiance_ch6b_src.png'), 4, 2)
    for i, n, h in [(2, 'kamera_a', 140), (3, 'kamera_b', 140), (4, 'deka_para_a', 160), (5, 'deka_para_b', 160)]:
        single(c[i], n, h)
    # la fenetre : seulement l'interieur (les deux carreaux), redresse en rectangle ; le jet : seulement l'eau, sous le tuyau
    for i, n in [(0, 'okno_svetlo'), (1, 'okno_marek')]:
        cell = c[i]; bb = bbox(cell)
        save(cell.crop((bb[0] + 30, bb[1] + 48, bb[2] - 40, bb[3] - 34)).convert('RGB').convert('RGBA'), n, 200)
    for i, n in [(6, 'rura_voda_a'), (7, 'rura_voda_b')]:
        cell = c[i]; bb = bbox(cell)
        save(cell.crop((bb[0] + 125, bb[1] + 112, bb[2], bb[3])), n, 260)
    fix_ch6()


def fix_ch6():
    """Les vapeurs vert menthe deviennent blanches ; on enleve les restes de vert."""
    for n in ('item_caj', 'deka_para_a', 'deka_para_b', 'para6_a', 'para6_b', 'majak_a', 'majak_b', 'voda_spl', 'rura_voda_a', 'rura_voda_b'):
        a = _load(n); r, g, b = a[..., 0], a[..., 1], a[..., 2]
        m = (g > r + 6) & (g > b + 6) & (a[..., 3] > 0)
        light = (r + g + b) / 3 > 150
        a[..., 0] = np.where(m & light, 236, r); a[..., 1] = np.where(m & light, 240, g); a[..., 2] = np.where(m & light, 244, b)
        a[..., 1] = np.where(m & ~light, np.maximum(r, b) + 4, a[..., 1])
        _store(n, a)


def chapter7():
    """Chapitre 7 « Quatre pompes » : chantier et cabine, chef de chantier et Ferko, figurants, objets, animations."""
    Image.open(os.path.join(SRC, 'stavba_wide_src.png')).convert('RGB').resize((2160, 720), Image.LANCZOS).save(os.path.join(ART, 'stavba.webp'), quality=88)
    for n, o in (('kabina_src', 'kabina'), ('kabina_ticho_src', 'kabina_ticho')):
        Image.open(os.path.join(SRC, n + '.png')).convert('RGB').resize((1280, 720), Image.LANCZOS).save(os.path.join(ART, o + '.webp'), quality=88)
    print('decors ch7')
    c = cells(os.path.join(SRC, 'stavbyveduci_ferko_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['stavbyv_unfold', 'stavbyv_point', 'stavbyv_arms', 'stavbyv_wave', 'ferko_eat', 'ferko_laugh', 'ferko_point', 'ferko_beckon']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'figurants_ch7_src.png'), 3, 2)
    pair(c[0], c[3], 'krt7_a', 'krt7_b', 300)
    pair(c[1], c[4], 'kanec7_a', 'kanec7_b', 330)
    pair(c[2], c[5], 'datel7_a', 'datel7_b', 300)
    c = cells(os.path.join(SRC, 'objets_ch7_src.png'), 4, 2)
    for i, n, h in [(0, 'item_karton', 160), (1, 'item_krieda', 130), (2, 'obj_tabula', 260), (3, 'obj_skatula', 300),
                    (4, 'obj_dodak', 300), (5, 'item_blocik', 150)]:
        single(c[i], n, h)
    pair(c[6], c[7], 'obj_pes_a', 'obj_pes_b', 200)
    c = cells(os.path.join(SRC, 'ambiance_ch7_src.png'), 4, 2)
    pair(c[0], c[1], 'strom_a', 'strom_b', 220)
    single(c[2], 'prach7_a', 160); single(c[3], 'prach7_b', 220)
    pair(c[6], c[7], 'muha_a', 'muha_b', 90)
    c = cells(os.path.join(SRC, 'drapeau_ch7_src.png'), 2, 1)
    pair(c[0], c[1], 'vlajka_a', 'vlajka_b', 300)


def key_magenta(im):
    """Fond magenta #FF00FF -> transparent (pour les elements verts : ballons, diodes)."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b)
    k = (m - g) / np.maximum(m, 1)
    alpha = np.clip((0.85 - k) / (0.85 - 0.6), 0, 1)
    spill = alpha < 1
    r2 = np.where(spill, np.minimum(r, g + 10), r); b2 = np.where(spill, np.minimum(b, g + 10), b)
    out = np.dstack([r2, g, b2, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def grey_out(im):
    """Fumee : le fond magenta l'a teintee de mauve ; on la passe en gris chaud, translucide."""
    a = np.asarray(im).astype(np.float32)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    grey = np.clip(lum * 0.92, 0, 255)
    out = np.dstack([grey, grey * 0.99, grey * 0.97, a[..., 3] * 0.85]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def chapter8():
    """Chapitre 8 « Portes ouvertes » : le datacentre (3 decors + cinematique), guide/agent/hotesse, visiteurs, la bande, objets, Marek, animations."""
    for n, o, size in (('datacentrum_vstup_wide_src', 'dc_vstup', (2160, 720)), ('datacentrum_hala_wide_src', 'dc_hala', (2160, 720)),
                       ('cerpadla_wide_src', 'dc_cerpadla', (2160, 720)), ('stromy_cine_src', 'stromy_cine', (1280, 720))):
        Image.open(os.path.join(SRC, n + '.png')).convert('RGB').resize(size, Image.LANCZOS).save(os.path.join(ART, o + '.webp'), quality=88)
    print('decors ch8')
    c = cells(os.path.join(SRC, 'guide_agent_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['guide_talk', 'guide_point', 'guide_nod', 'agent_arms', 'agent_run', 'agent_sit', 'hostesse_cup', 'hostesse_wave']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'figurants_ch8_src.png'), 4, 2)
    pair(c[0], c[4], 'zajace_a', 'zajace_b', 300)
    pair(c[1], c[5], 'jelen8_a', 'jelen8_b', 330)
    # le ballon de la pose du bas deborde sur la case du haut : on rallonge les deux cases de 30 px vers le haut
    km = key(Image.open(os.path.join(SRC, 'figurants_ch8_src.png')))
    W, H = km.size
    x0, x1, hh, ext = round(2 * W / 4), round(3 * W / 4), round(H / 2), 70
    top = Image.new('RGBA', (x1 - x0, hh + ext), (0, 0, 0, 0)); top.paste(km.crop((x0, 0, x1, hh - 20)), (0, ext))
    ta = np.asarray(top).copy(); ta[ext + hh - 70:, round(W * 299 / 2172):, 3] = 0   # idem : le ballon de l'autre pose n'appartient pas a la pose du haut
    top = Image.fromarray(ta, 'RGBA')
    bot = km.crop((x0, hh - ext, x1, H))
    ba = np.asarray(bot).copy(); ba[:ext, :round(W * 299 / 2172), 3] = 0     # dans la bande ajoutee, on ne garde que le ballon (pas le haut du renardeau de l'autre pose)
    bot = Image.fromarray(ba, 'RGBA')
    def full(im):   # le ballon est detache du renardeau : bbox sur tout ce qui n'est pas transparent
        ys, xs = np.nonzero(np.asarray(im)[..., 3] > 24)
        return [max(0, xs.min() - 6), max(0, ys.min() - 6), min(im.width, xs.max() + 7), min(im.height, ys.max() + 7)]
    bb = union(full(top), full(bot))
    save(top.crop(bb), 'lisiak_a', 300); save(bot.crop(bb), 'lisiak_b', 300)
    pair(c[3], c[7], 'robot_a', 'robot_b', 120)
    c = cells(os.path.join(SRC, 'bande_ch8_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['gab_phone', 'gab_photo', 'gab_wipe', 'gab_sneak', 'katka_ask', 'katka_give']):
        single(cell, n, 520)
    pair(c[6], c[7], 'mato_stuck_a', 'mato_stuck_b', 520)
    c = cells(os.path.join(SRC, 'marek_pan_ch8_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['marek_phone', 'marek_sit', 'marek_refuse', 'marek_moved', 'pan_mic', 'pan_back', 'pan_look', 'pan_clap']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'objets_ch8_src.png'), 4, 2)
    for i, n, h in [(0, 'item_limonada', 160), (1, 'item_pohar_lep', 160), (2, 'item_parok', 160), (3, 'item_servitka', 150), (4, 'item_fotka_hmla', 200), (5, 'item_visacka', 160)]:
        single(c[i], n, h)
    pair(c[6], c[7], 'obj_majak_off', 'obj_majak_on', 200)
    im = Image.open(os.path.join(SRC, 'ambiance_ch8_src.png')).convert('RGB')
    W, H = im.size
    cm = [key_magenta(im.crop((round(col * W / 4), round(r * H / 2), round((col + 1) * W / 4), round((r + 1) * H / 2)))) for r in range(2) for col in range(4)]
    pair(cm[0], cm[1], 'balony_a', 'balony_b', 330)
    pair(grey_out(cm[2]), grey_out(cm[3]), 'dym_a', 'dym_b', 260)
    pair(cm[4], cm[5], 'rack_a', 'rack_b', 330)
    pair(cm[6], cm[7], 'kvapka_a', 'kvapka_b', 130)


def fix_pink(im, tint):
    """Le fond magenta a laisse des reflets roses dans les creux (roseaux, linge) : ils prennent la teinte donnee."""
    a = np.asarray(im).copy()
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    m = (r > g + 22) & (b > g + 22) & (a[..., 3] > 0)
    a[m, 0], a[m, 1], a[m, 2] = tint
    return Image.fromarray(a, 'RGBA')


def water_rings(im):
    """Ondes : le magenta les a teintees de mauve ; on les passe en blanc bleute, translucide."""
    a = np.asarray(im).astype(np.float32)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    al = np.clip(a[..., 3] * 0.9, 0, 255)
    out = np.dstack([np.full_like(lum, 215), np.full_like(lum, 235), np.full_like(lum, 250), al]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def chapter9():
    """Chapitre 9 « Le lac du haut » : la ville, les tajchy, le bureau, Jan, Vydrova, figurants, la bande, objets, roues et source, animations."""
    for n, o, size in (('stiavnica_wide_src', 'st_mesto', (2160, 720)), ('tajchy_wide_src', 'st_jazera', (2160, 720)),
                       ('bureau_wide_src', 'st_kancelaria', (2160, 720)), ('tajchy_panneau_src', 'tajchy_panel', (1280, 720))):
        Image.open(os.path.join(SRC, n + '.png')).convert('RGB').resize(size, Image.LANCZOS).save(os.path.join(ART, o + '.webp'), quality=88)
    print('decors ch9')
    c = cells(os.path.join(SRC, 'jan_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['jan_talk', 'jan_jump', 'jan_nuts', 'jan_wet', 'jan_climb', 'jan_reach', 'jan_sit', 'jan_point']):
        if n == 'jan_reach':   # la main touche la limite de la case : on rallonge la case vers le haut
            km = key(Image.open(os.path.join(SRC, 'jan_sheet_src.png')))
            W, H = km.size
            x0, x1, y0 = round(W / 4), round(2 * W / 4), round(H / 2)
            cell = km.crop((x0, y0 - 14, x1, H))
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'vydrova_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['vydra_ruler', 'vydra_drop', 'vydra_arms', 'vydra_point', 'vydra_read', 'vydra_book', 'vydra_sad', 'vydra_write']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'figurants_ch9_src.png'), 4, 2)
    pair(c[0], c[4], 'jezci_a', 'jezci_b', 320)
    pair(c[1], c[5], 'pekarka_a', 'pekarka_b', 330)
    pair(c[2], c[6], 'kominar_a', 'kominar_b', 340)
    pair(c[3], c[7], 'kacky_a', 'kacky_b', 200)
    c = cells(os.path.join(SRC, 'bande_ch9_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['andrea_breathe', 'gab_bench', 'gab_wind', 'mato_roll', 'mato_wheel', 'mato_boxes', 'katka_dir', 'andrea_book']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'objets_ch9_src.png'), 4, 2)
    for i, n, h in [(0, 'item_orechy', 150), (1, 'item_orech', 120), (2, 'item_pravitko', 150), (3, 'item_rozok', 130), (4, 'item_papier', 170), (5, 'item_papier_orech', 170), (6, 'obj_krabica', 220)]:
        single(c[i], n, h)
    c = cells(os.path.join(SRC, 'roues_ch9_src.png'), 4, 2)
    for i, n in enumerate(['kolo1', 'kolo2', 'kolo2_voda', 'galeria', 'pramen_a', 'pramen_b', 'pramen_c', 'pramen_d']):
        single(c[i], n, 330)
    im = Image.open(os.path.join(SRC, 'ambiance_ch9_src.png')).convert('RGB')
    W, H = im.size
    cm = [key_magenta(im.crop((round(col * W / 4), round(r * H / 2), round((col + 1) * W / 4), round((r + 1) * H / 2)))) for r in range(2) for col in range(4)]
    pair(cm[0], cm[1], 'holub_a', 'holub_b', 150)
    pair(fix_pink(cm[2], (120, 150, 200)), fix_pink(cm[3], (120, 150, 200)), 'pradlo_a', 'pradlo_b', 200)
    pair(fix_pink(cm[4], (110, 150, 50)), fix_pink(cm[5], (110, 150, 50)), 'trstina_a', 'trstina_b', 260)
    pair(water_rings(cm[6]), water_rings(cm[7]), 'kruhy_a', 'kruhy_b', 150)


def chapter10():
    """Chapitre 10 « L'offre » : le compartiment (sans le couloir, vitres transparentes), le paysage en boucle,
    le monsieur au sourire, la bande assise, figurants, loutre endormie, objets, animations, la tablette."""
    im = Image.open(os.path.join(SRC, 'kupe_wide_src.png')).convert('RGB')
    im = im.crop((415, 0, im.width, im.height))          # le couloir (en perspective) est coupe : on commence a la porte vitree
    a = np.asarray(im).astype(int)
    m = (a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200)
    rgba = np.dstack([a, np.where(m, 0, 255)]).astype(np.uint8)
    out = Image.fromarray(rgba, 'RGBA')
    out = out.resize((round(out.width * 720 / out.height), 720), Image.LANCZOS)
    out.save(os.path.join(ART, 'vlak_kupe.webp'), quality=90)
    print('vlak_kupe.webp', out.size)
    # le paysage : on fond le debut dans la fin pour qu'il tourne en boucle
    st = np.asarray(Image.open(os.path.join(SRC, 'krajina_vlak_src.png')).convert('RGB')).astype(float)
    W = st.shape[1]; B = 260; L = W - B
    loop = st[:, :L].copy()
    t = np.linspace(0, 1, B)[None, :, None]
    loop[:, :B] = t * st[:, :B] + (1 - t) * st[:, L:L + B]
    Image.fromarray(loop.astype(np.uint8)).resize((round(L * 720 / st.shape[0]), 720), Image.LANCZOS).save(os.path.join(ART, 'vlak_krajina.webp'), quality=86)
    Image.open(os.path.join(SRC, 'tablette_panel_src.png')).convert('RGB').resize((1280, 720), Image.LANCZOS).save(os.path.join(ART, 'vlak_stolik.webp'), quality=88)
    print('decors ch10')
    c = cells(os.path.join(SRC, 'pan_vlak_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['pan_door', 'pan_sit', 'pan_papers', 'pan_offer', 'pan_finger', 'pan_wrist', 'pan_button', 'pan_leave']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'bande_ch10_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['gab_read', 'gab_joke', 'andrea_paper', 'andrea_ask', 'mato_nut', 'mato_write', 'katka_phone', 'katka_horalka']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'figurants_ch10_src.png'), 4, 2)
    pair(c[0], c[4], 'predavac_a', 'predavac_b', 340)
    pair(c[1], c[5], 'sprievodca_a', 'sprievodca_b', 380)
    pair(c[2], c[6], 'pletie_a', 'pletie_b', 320)
    c = cells(os.path.join(SRC, 'vydra_spi_src.png'), 2, 1)
    pair(c[0], c[1], 'vydra_spi_a', 'vydra_spi_b', 460)
    c = cells(os.path.join(SRC, 'objets_ch10_src.png'), 4, 2)
    for i, n, h in [(0, 'item_studna', 170), (1, 'item_stipendium', 170), (2, 'item_ceruzka', 120), (3, 'item_horalka', 120),
                    (4, 'item_horalky', 150), (5, 'item_orech_puk', 130), (6, 'obj_stitok', 120), (7, 'item_mobil', 160)]:
        single(c[i], n, h)
    im = Image.open(os.path.join(SRC, 'ambiance_ch10_src.png')).convert('RGB')
    W, H = im.size
    cm = [key_magenta(im.crop((round(col * W / 4), round(r * H / 2), round((col + 1) * W / 4), round((r + 1) * H / 2)))) for r in range(2) for col in range(4)]
    single(cm[0], 'zaves', 260)                    # un seul rideau : il ondule par le code (la tringle change de cote d'une case a l'autre)
    pair(cm[2], cm[3], 'pohar_caj_a', 'pohar_caj_b', 110)
    pair(cm[4], cm[5], 'popruh_a', 'popruh_b', 220)
    single(cm[6], 'stlp', 420)
    single(cm[7], 'breza', 420)


def chapter11():
    """Chapitre 11 « La voiture noire » : le parvis de la television (phares avant repeints), le portier, la redactrice,
    le chauffeur, figurants, la bande au parking, objets, le carnet ouvert, animations, figurants du tram n° 9."""
    im = Image.open(os.path.join(SRC, 'televizia_wide_src.png')).convert('RGB')
    a = np.asarray(im).copy()
    # la voiture de droite : ses phares avant etaient rouges comme des feux arriere -> blanc chaud
    zone = a[512:540, 1838:1878].astype(int)
    red = (zone[..., 0] > 140) & (zone[..., 0] - zone[..., 1] > 30)
    zone[red] = [246, 240, 214]
    a[512:540, 1838:1878] = zone.astype(np.uint8)
    Image.fromarray(a).resize((2160, 720), Image.LANCZOS).save(os.path.join(ART, 'tv_parvis.webp'), quality=88)
    Image.open(os.path.join(SRC, 'zapisnik_panel_src.png')).convert('RGB').resize((1280, 720), Image.LANCZOS).save(os.path.join(ART, 'tram_zapisnik.webp'), quality=88)
    print('decors ch11')
    c = cells(os.path.join(SRC, 'tv_ludia_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['vratnik_ask', 'vratnik_no', 'vratnik_point', 'vratnik_phone', 'redaktorka_watch', 'redaktorka_arms', 'redaktorka_two', 'redaktorka_five']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'figurants_ch11_src.png'), 4, 2)
    # la voiture dessinee derriere lui : on coupe a gauche, puis on retire la carrosserie bleu nuit et le feu sous ses bras
    q = np.asarray(c[0]).copy().astype(int); h, w = q.shape[:2]
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    yy, xx = np.mgrid[0:h, 0:w]
    zone = (xx < w * 0.56) & (yy > h * 0.40)
    q[..., 3] = np.where((xx < w * 0.37) | (zone & (((b - r > 6) & (r + g + b < 330)) | ((r > 150) & (g < 110)))), 0, q[..., 3])
    single(Image.fromarray(q.astype(np.uint8), 'RGBA'), 'sofer_lean', 520)
    sl = np.asarray(Image.open(os.path.join(ART, 'sofer_lean.png')).convert('RGBA')).copy()
    sh, sw = sl.shape[:2]; sl[int(sh * 0.49):, :int(sw * 0.32), 3] = 0     # la roue et le contour du feu, a gauche des jambes
    Image.fromarray(sl, 'RGBA').save(os.path.join(ART, 'sofer_lean.png'))
    single(c[4], 'sofer_up', 520)
    single(c[1], 'sofer_left', 520)
    single(c[5], 'sofer_back', 520)
    pair(c[2], c[6], 'technik_a', 'technik_b', 360)
    pair(c[3], c[7], 'meteo_a', 'meteo_b', 360)
    c = cells(os.path.join(SRC, 'bande_ch11_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['gab_map', 'gab_left', 'gab_stuck', 'mato_tie', 'mato_finger', 'katka_reach', 'andrea_zapisnik', 'andrea_hug']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'objets_ch11_src.png'), 4, 2)
    for i, n, h in [(0, 'item_plan', 150), (1, 'item_stopky', 140), (2, 'obj_zlty_papier', 200), (3, 'item_zapisnik_z', 150),
                    (4, 'item_listky4', 140), (5, 'obj_mobil_drziak', 150), (6, 'item_preukaz', 150), (7, 'obj_parkovacia', 120)]:
        single(c[i], n, h)
    im = Image.open(os.path.join(SRC, 'ambiance_ch11_src.png')).convert('RGB')
    W, H = im.size
    cm = [key_magenta(im.crop((round(col * W / 4), round(r * H / 2), round((col + 1) * W / 4), round((r + 1) * H / 2)))) for r in range(2) for col in range(4)]
    pair(cm[0], cm[1], 'tv_vlajka_a', 'tv_vlajka_b', 220)
    pair(cm[2], cm[3], 'anten_a', 'anten_b', 200)
    pair(cm[4], cm[5], 'lesk_a', 'lesk_b', 90)
    pair(cm[6], cm[7], 'drzadlo_a', 'drzadlo_b', 200)
    c = cells(os.path.join(SRC, 'figurants_ch11b_src.png'), 4, 2)
    pair(c[0], c[4], 'korytnacka_a', 'korytnacka_b', 330)
    pair(c[1], c[5], 'kozel_a', 'kozel_b', 330)
    single(c[2], 'pan_form', 520)
    single(c[6], 'pan_cold', 520)
    pair(c[3], c[7], 'holuby2_a', 'holuby2_b', 160)


def chapter12():
    """Chapitre 12 « Cinq minutes » : coulisses, plateau, terrasse de nuit, regie (recadree sans la prise 220 V), Babka en visio,
    la directrice et la presentatrice (cheveux fonces pour les distinguer), figurants, la bande, objets, animations."""
    for src, out in [('zakulisie_wide_src.png', 'zakulisie.webp'), ('plateau_wide_src.png', 'plateau.webp'), ('terasa_noc_src.png', 'terasa_noc.webp')]:
        Image.open(os.path.join(SRC, src)).convert('RGB').resize((2160, 720), Image.LANCZOS).save(os.path.join(ART, out), quality=88)
    rz = Image.open(os.path.join(SRC, 'rezia_panel_src.png')).convert('RGB')
    rz.crop((0, 100, 1440, 910)).resize((1280, 720), Image.LANCZOS).save(os.path.join(ART, 'rezia_panel.webp'), quality=88)   # sans la prise 220 V
    Image.open(os.path.join(SRC, 'babka_visio_src.png')).convert('RGB').resize((1280, 720), Image.LANCZOS).save(os.path.join(ART, 'babka_visio.webp'), quality=88)
    print('decors ch12')
    c = cells(os.path.join(SRC, 'riaditelka_sheet_src.png'), 4, 2)
    for cell, n in zip(c[:4], ['riad_drop', 'riad_talk', 'riad_stop', 'riad_shock']):
        single(cell, n, 520)
    for cell, n in zip(c[4:], ['moderatorka_cam', 'moderatorka_sorry', 'moderatorka_mic', 'moderatorka_shrug']):
        q = np.asarray(cell).copy().astype(int); h = q.shape[0]
        r, g, b = q[..., 0], q[..., 1], q[..., 2]
        hair = (np.arange(h)[:, None] < h * 0.30) & (r > 90) & (r - b > 40) & (r - g > 18) & (r < 215)   # les cheveux bruns -> presque noirs
        for k, f in ((0, 0.32), (1, 0.30), (2, 0.36)):
            q[..., k] = np.where(hair, q[..., k] * f, q[..., k])
        single(Image.fromarray(q.astype(np.uint8), 'RGBA'), n, 520)
    im = Image.open(os.path.join(SRC, 'figurants_ch12_src.png')).convert('RGB')
    a = np.asarray(im).copy().astype(int)
    pale = (a[..., 1] > a[..., 0] + 15) & (a[..., 0] > 110)          # le nuage de poudre vert pale -> blanc
    a[pale] = [244, 242, 236]
    tmp = os.path.join(SRC, '_fig12_tmp.png'); Image.fromarray(a.astype(np.uint8)).save(tmp)
    c = cells(tmp, 4, 2); os.remove(tmp)
    pair(c[0], c[4], 'pudel_a', 'pudel_b', 360)
    q = np.asarray(Image.open(os.path.join(ART, 'pudel_b.png')).convert('RGBA')).copy().astype(int)
    m = (q[..., 1] > q[..., 0] + 8) & (q[..., 3] > 0) & (q[..., 1] > 150); q[m, 0] = 244; q[m, 1] = 242; q[m, 2] = 236   # le reste de vert de la poudre
    Image.fromarray(q.astype(np.uint8)).save(os.path.join(ART, 'pudel_b.png'))
    pair(c[1], c[5], 'technik2_a', 'technik2_b', 360)
    single(c[2], 'marek_sedi', 520)
    single(c[6], 'marek_vstane', 520)
    pair(c[3], c[7], 'mladi_a', 'mladi_b', 300)
    c = cells(os.path.join(SRC, 'bande_ch12_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['gab_puder', 'gab_paper', 'gab_calm', 'andrea_trema', 'andrea_open', 'mato_sandwich', 'mato_read', 'katka_plug']):
        single(cell, n, 520)
    c = cells(os.path.join(SRC, 'objets_ch12_src.png'), 4, 2)
    for i, n, h in [(0, 'obj_pudrenka', 130), (1, 'obj_kvapka', 170), (2, 'kabel_c', 150), (3, 'kabel_hdmi', 150),
                    (4, 'kabel_jack', 150), (5, 'obj_vozik', 170), (6, 'item_sendvic', 130), (7, 'obj_zoznam', 170)]:
        single(c[i], n, h)
    im = Image.open(os.path.join(SRC, 'ambiance_ch12_src.png')).convert('RGB')
    W, H = im.size
    cm = [key_magenta(im.crop((round(col * W / 4), round(r * H / 2), round((col + 1) * W / 4), round((r + 1) * H / 2)))) for r in range(2) for col in range(4)]
    pair(cm[0], cm[1], 'tv_kamera_off', 'tv_kamera_on', 200)
    pair(cm[2], cm[3], 'ledky_a', 'ledky_b', 60)
    pair(cm[4], cm[5], 'opona_a', 'opona_b', 330)
    pair(cm[6], cm[7], 'girlanda_a', 'girlanda_b', 140)


def retouches():
    """Images 110 a 114 (revue du 23 dec. 2026) : sinistres au sec, plateau et terrasse avec le bon chateau, assis et de dos, Mato au repos."""
    import cv2
    # le plateau redessine est un peu plus petit que l'ancien : on le recale dessus (les fauteuils et les chaises ne bougent pas dans le jeu)
    old = cv2.resize(cv2.imread(os.path.join(SRC, 'plateau_wide_src.png')), (2160, 720), interpolation=cv2.INTER_AREA)
    for new_src, ref, out in [('plateau_wide_v2_src.png', old, 'plateau.webp'), ('terasa_noc_v2_src.png', None, 'terasa_noc.webp')]:
        new = cv2.resize(cv2.imread(os.path.join(SRC, new_src)), (2160, 720), interpolation=cv2.INTER_AREA)
        if ref is not None:
            g = lambda q: cv2.GaussianBlur(cv2.cvtColor(q, cv2.COLOR_BGR2GRAY), (0, 0), 2)
            mask = np.zeros((720, 2160), np.uint8); mask[320:, :] = 255          # on compare la scene, pas le chateau
            cc, m = cv2.findTransformECC(g(ref), g(new), np.array([[.98, 0, 0], [0, .98, 0]], np.float32), cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-7), mask, 5)
            print('recalage', round(float(cc), 4), m.round(3).tolist())
            new = cv2.warpAffine(new, m, (2160, 720), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
        cv2.imwrite(os.path.join(ART, out), new, [cv2.IMWRITE_WEBP_QUALITY, 88])
    # les sinistres : _c = au sec mais geles, _d = au chaud sous la couverture
    c = cells(os.path.join(SRC, 'sinistres_sheet_src.png'), 4, 2)
    for i, n in enumerate(['zajace6', 'mys6', 'jezkovia6', 'kacica6']):
        pair(c[i], c[i + 4], n + '_c', n + '_d', 340)
    # le plateau : la doctoresse et Katka assises, Marek et ses petits de dos
    c = cells(os.path.join(SRC, 'assis_ch12_sheet_src.png'), 4, 2)
    pair(c[0], c[1], 'vydra_sedi', 'vydra_sedi_talk', 340)
    pair(c[2], c[3], 'katka_sedi', 'katka_sedi_point', 340)
    single(c[4], 'marek_zad', 340)
    single(c[5], 'marek_zad_up', 340)
    pair(c[6], c[7], 'mladi_zad_a', 'mladi_zad_b', 300)
    # Mato : toutes les poses dans le meme cadre, centre sur ses pieds, pour passer de l'une a l'autre sans sauter
    c = cells(os.path.join(SRC, 'mato_idle_sheet_src.png'), 4, 2)
    for cell, n in zip(c, ['idle', 'blink', 'kuk', 'talk', 'sluch', 'strach', 'smiech', 'palec']):
        a = np.asarray(cell)[..., 3] > 60
        bot = np.nonzero(a.sum(1) > 8)[0].max(); feet = np.nonzero(a[bot - 25:bot].any(0))[0]; cx = (feet.min() + feet.max()) // 2
        box = Image.new('RGBA', (340, 348)); box.paste(cell.crop((cx - 170, bot - 345, cx + 170, bot + 3)), (0, 0)); save(box, 'mato_' + n)
    # derniers restes de vert sur les bords (franges des couvertures, petits traits) ; Mato a une vraie chemise verte : 1 pixel seulement
    names = [n + q for n in ('zajace6', 'mys6', 'jezkovia6', 'kacica6') for q in ('_c', '_d')] + ['vydra_sedi', 'vydra_sedi_talk', 'katka_sedi', 'katka_sedi_point',
             'marek_zad', 'marek_zad_up', 'mladi_zad_a', 'mladi_zad_b'] + ['mato_' + n for n in ('idle', 'blink', 'kuk', 'talk', 'sluch', 'strach', 'smiech', 'palec')]
    for n in names:
        p = os.path.join(ART, n + '.png'); a = np.asarray(Image.open(p)).copy().astype(int); k = 3 if n.startswith('mato') else 13
        near = cv2.dilate((a[..., 3] < 200).astype(np.uint8), np.ones((k, k), np.uint8)) > 0
        mx = np.maximum(a[..., 0], a[..., 2]); m = (a[..., 3] > 0) & (a[..., 1] > mx) & (near | (mx > 170))
        a[..., 1] = np.where(m, mx, a[..., 1]); Image.fromarray(a.astype(np.uint8), 'RGBA').save(p)


if __name__ == '__main__':
    import sys
    if 'retouches' in sys.argv:
        retouches()
    elif 'ch12' in sys.argv:
        chapter12()
    elif 'ch11' in sys.argv:
        chapter11()
    elif 'ch10' in sys.argv:
        chapter10()
    elif 'ch9' in sys.argv:
        chapter9()
    elif 'ch8' in sys.argv:
        chapter8()
    elif 'ch7' in sys.argv:
        chapter7()
    elif 'ch6' in sys.argv:
        chapter6()
    elif 'ch5b' in sys.argv:
        chapter5b()
    elif 'ch5' in sys.argv:
        chapter5()
    elif 'ch4' in sys.argv:
        chapter4()
    elif 'ch3' in sys.argv:
        chapter3()
    elif 'ch2' in sys.argv:
        chapter2()
    else:
        main()
        chapter2()
        chapter3()
