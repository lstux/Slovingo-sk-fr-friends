#!/usr/bin/env python3
"""Planches de références numérotées pour ChatGPT (une seule image à joindre par prompt).

    python3 tools/make_refs.py 63 64 ...   (sans argument : toutes)

Écrit art/sources/refs/NN.jpg : les images empilées, chacune sous une bande sombre portant son numéro.
Chemins relatifs à web-games/aventure ; « img/… » désigne les illustrations du cours, à la racine du repo.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(HERE))
W, BAND = 1800, 100

REFS = {
    # chapitre 8 « Portes ouvertes »
    '63': ['art/sources/stavba_wide_src.png', 'img/illus_08_datacentrum_2.jpg'],
    '64': ['art/sources/brana_parkovisko_wide_src.png', 'img/illus_08_datacentrum.jpg'],
    '65': ['art/sources/za_budovou_wide_src.png', 'img/illus_08_cerpadla.jpg'],
    '66': ['art/sources/stavbyveduci_ferko_sheet_src.png', 'img/illus_08_datacentrum.jpg'],
    '67': ['art/sources/figurants_ch7_src.png'],
    '68': ['art/sources/gab_sheet_src.png', 'art/sources/katka_sheet_src.png', 'art/sources/mato_sheet_src.png'],
    '70': ['art/sources/marek_sheet_src.png', 'art/sources/pan_sheet_src.png'],
    '72': ['img/illus_08_datacentrum_2.jpg', 'art/sources/gab_sheet_src.png', 'art/sources/andrea_sheet_src.png',
           'art/sources/katka_sheet_src.png', 'art/sources/mato_sheet_src.png', 'art/sources/pan_sheet_src.png'],
    # chapitre 9 « Le lac du haut »
    '73': ['art/sources/stavba_wide_src.png', 'img/banska-stiavnica-panorama.jpg'],
    '74': ['art/sources/stavba_wide_src.png', 'img/illus_09_bana_2.jpg', 'img/tajch-stiavnica.jpg'],
    '75': ['art/sources/datacentrum_hala_wide_src.png', 'img/illus_09_krabice.jpg'],
    '76': ['img/illus_09_bana_2.jpg', 'art/sources/gab_sheet_src.png'],
    '77': ['img/illus_09_krabice.jpg', 'art/sources/gab_sheet_src.png'],
    '78': ['art/sources/figurants_ch7_src.png'],
    '79': ['art/sources/gab_sheet_src.png', 'art/sources/andrea_sheet_src.png', 'art/sources/katka_sheet_src.png',
           'art/sources/mato_sheet_src.png'],
    '81': ['art/sources/plan_stavby_ia_src.png'],
    # chapitre 10 « L'offre »
    '84': ['art/sources/tram_wide_src.png', 'img/illus_10_veta.jpg', 'img/illus_10_most.jpg'],
    '85': ['art/sources/stavba_wide_src.png', 'img/illus_10_rozhodnutie_2.jpg', 'img/illus_10_most.jpg'],
    '86': ['art/sources/pan_sheet_src.png'],
    '87': ['art/sources/gab_sheet_src.png', 'art/sources/andrea_sheet_src.png', 'art/sources/katka_sheet_src.png',
           'art/sources/mato_sheet_src.png'],
    '88': ['art/sources/figurants_ch9_src.png', 'art/sources/vydrova_sheet_src.png'],
    '91': ['art/sources/tajchy_panneau_src.png'],
    # chapitre 11 « La voiture noire »
    '92': ['art/sources/rue_wide_src.png', 'img/illus_11_bratislava.jpg', 'img/stvr-mlynska-dolina.jpg'],
    '93': ['art/sources/pan_sheet_src.png', 'img/illus_11_bratislava.jpg'],
    '94': ['art/sources/pan_sheet_src.png', 'art/sources/figurants_ch10_src.png'],
    '95': ['art/sources/gab_sheet_src.png', 'art/sources/andrea_sheet_src.png', 'art/sources/katka_sheet_src.png',
           'art/sources/mato_sheet_src.png'],
    '97': ['art/sources/tablette_panel_src.png'],
    '99': ['art/sources/figurants_ch10_src.png', 'art/sources/pan_sheet_src.png'],
    # chapitre 12 « Cinq minutes »
    '100': ['art/sources/urad_wide_src.png', 'img/stvr-studio-kamera.jpg'],
    '101': ['img/illus_12_mato.jpg', 'img/bratislava-vyhlad-hrad-dunaj.jpg'],
    '103': ['art/sources/pan_sheet_src.png', 'img/illus_12_mato.jpg'],
    '104': ['art/sources/figurants_ch10_src.png', 'art/sources/marek_sheet_src.png', 'img/illus_12_mato.jpg'],
    '105': ['art/sources/gab_sheet_src.png', 'art/sources/andrea_sheet_src.png', 'art/sources/katka_sheet_src.png',
           'art/sources/mato_sheet_src.png'],
    '109': ['art/sources/babka_dedina_sheet_src.png'],
    # retouches de la revue (23 dec. 2026)
    '110': ['art/sources/figurants_ch6_src.png', 'art/sources/figurants_ch6b_src.png'],
    '111': ['art/sources/plateau_wide_src.png', 'art/sources/televizia_wide_src.png'],
    '112': ['art/sources/terasa_noc_src.png'],
    '113': ['art/sources/vydrova_sheet_src.png', 'art/sources/katka_sheet_src.png', 'art/sources/marek_sheet_src.png', 'art/sources/figurants_ch12_src.png'],
    '114': ['art/sources/mato_sheet_src.png'],
    # epilogue « Le pommier »
    '115': ['art/sources/gab_sheet_src.png', 'art/sources/andrea_sheet_src.png', 'img/illus_13_sen.jpg'],
    '116': ['img/illus_13_listok.jpg', 'art/sources/gab_sheet_src.png'],
    '117': ['art/sources/dedina_potok_wide_src.png', 'art/sources/andrea_sheet_src.png'],
}


def path(p):
    return os.path.join(ROOT, p) if p.startswith('img/') else os.path.join(HERE, p)


def font(sz):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, sz)
    return ImageFont.load_default()


def sheet(nn):
    ims = [Image.open(path(p)).convert('RGB') for p in REFS[nn]]
    ims = [im.resize((W, round(W * im.height / im.width)), Image.LANCZOS) for im in ims]
    out = Image.new('RGB', (W, sum(BAND + im.height for im in ims)), (30, 30, 30))
    d, f, y = ImageDraw.Draw(out), font(70), 0
    for i, im in enumerate(ims, 1):
        d.text((24, y + 12), str(i), fill='white', font=f)
        out.paste(im, (0, y + BAND))
        y += BAND + im.height
    os.makedirs(os.path.join(HERE, 'art/sources/refs'), exist_ok=True)
    dst = os.path.join(HERE, f'art/sources/refs/{nn}.jpg')
    out.save(dst, quality=85)
    print(dst, out.size)


if __name__ == '__main__':
    for nn in sys.argv[1:] or REFS:
        sheet(nn)
