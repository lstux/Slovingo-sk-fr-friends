#!/usr/bin/env python3
"""Bratislava, facades fideles : art/refs/vbf_*.jpg (photo + planche de style), art/PROMPTS_bratislava2.md et la page de suivi.

    python3 tools/prompts_ba2.py [page.html]
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, STYLE  # noqa: E402

REFS = os.path.join(ROOT, "art", "refs")
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def planche(nom, photos):
    """Les photos numerotees en haut, la planche de style (facades du jeu) en dessous."""
    W = 1600
    ims = [Image.open(os.path.join(REFS, "ba", p.rsplit("_", 1)[0], p + ".jpg")).convert("RGB") for p in photos]
    h = min(760, int((W - 10 * (len(ims) - 1)) / sum(i.width / i.height for i in ims)))
    ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in ims]
    style = Image.open(os.path.join(REFS, "vh_maraton.jpg")).convert("RGB")
    style = style.crop((0, 38, style.width, style.height))
    style = style.resize((W, round(style.height * W / style.width)), Image.LANCZOS)
    out = Image.new("RGB", (W, h + 24 + style.height), (24, 27, 32))
    x = (W - sum(i.width for i in ims) - 10 * (len(ims) - 1)) // 2
    d, f = ImageDraw.Draw(out), ImageFont.truetype(FONTE, 40)
    for n, im in enumerate(ims, 1):
        out.paste(im, (x, 0))
        d.rectangle([x, 0, x + 52, 54], fill=(24, 27, 32))
        d.text((x + 13, 4), str(n), font=f, fill=(255, 214, 90))
        x += im.width + 10
    out.paste(style, (0, h + 24))
    out.save(os.path.join(REFS, nom + ".jpg"), quality=86)


HEAD = ("The numbered pictures at the top are PHOTOS taken in the old town of Bratislava (Slovakia). The band of house fronts at the bottom comes from our game: ONLY for the drawing style, never copy those houses.\n"
        "Fidelity is the most important thing: people who live in this town must recognise each building. Keep the true colours, shapes, roof and number of windows of the photo.\n")
MAG = ("On a plain flat pure MAGENTA background (#FF00FF). REMOVE people, cars, trees, poles, cables, flags, banners, awnings, parasols and advertisements, and complete what they hide. "
       "No sky, no ground, no shadow on the magenta, no magenta on the subject (keep the real soft pinks of the walls, pale and never saturated). No letters at all.\n")
FLAT = ("seen EXACTLY from the front, perfectly flat, without perspective, straight vertical sides, the foot of the building is the bottom edge, the roof is cut out cleanly. ")


def one(what, extra=""):
    return HEAD + f"REDRAW {what} in our style, one image in 3:2 landscape format (1536x1024), {FLAT}The whole width, with a small margin all around. " + extra + "\n" + MAG + STYLE


def many(n, liste, extra=""):
    return (HEAD + f"REDRAW the fronts of these {n} buildings in our style, side by side in one row in one image in 3:2 landscape format (1536x1024), in this order, each one {FLAT}"
            "All stand on the same ground line, with a clear band of magenta between two neighbours. " + extra + "\n" + liste + "\n" + MAG + STYLE)


def card(g, title, file, ref, attach, prompt, check, kind="1 dessin, fond magenta"):
    return dict(g=g, title=title, file=file, kind=kind, ref=ref, attach=attach, prompt=prompt, check=check)


PLANCHES = {"vbf_1": ["opera_2"], "vbf_2": ["primas_2"], "vbf_3": ["reduta_1", "reduta_3"], "vbf_4": ["namestie_6", "namestie_3"],
            "vbf_5": ["namestie_4", "namestie_5", "namestie_7"], "vbf_6": ["radnica_1", "radnica_2"], "vbf_7": ["michalska_2", "michalska_3", "michalska_4"]}
G1, G2 = "Les grands bâtiments", "Les maisons"
CARDS = [
    card(G1, "Le Théâtre national (l'opéra)", "ba_opera_src.png", "vbf_1", "La vraie façade, et le style du jeu.",
         one("the front of the historic Slovak National Theatre of photo 1", "Keep the rounded central part with its columns and balconies, the statues and the silver-grey dome on top. Leave OUT the fountain and the lamp posts in front: draw the whole ground floor behind them."),
         "La façade **entière** avec le **dôme**, sans la fontaine, **symétrique**."),
    card(G1, "Le palais du Primat", "ba_primas_src.png", "vbf_2", "La vraie façade, et le style du jeu.",
         one("the front of the Primate's Palace of photo 1", "Pale pink walls, the triangular pediment with its sculptures, the big red-black cardinal's hat on top, the statues along the roof, the balcony on its columns. Complete the right end hidden by the tree."),
         "Le **chapeau** au sommet, les **statues**, et le bout droit **complété** (plus d'arbre)."),
    card(G1, "La Reduta (salle de concert)", "ba_reduta_src.png", "vbf_3", "Deux vues du même bâtiment, et le style du jeu.",
         one("the MAIN front of the Reduta concert hall shown on photos 1 and 2", "The photos are taken at an angle: unfold this one front (the rounded part with the big arched windows and the curved gable, and the large arched door below) so that it faces us, symmetrical."),
         "Vue **de face** (pas de trois quarts), **symétrique**, sans palissade."),
    card(G2, "Grand-place : Roland et Paluďai", "ba_nam1_src.png", "vbf_4", "Deux maisons voisines de la grand-place, et le style du jeu.",
         many(2, "Left: the yellow and cream Art Nouveau building of photo 1, with its two curved gables.\nRight: the white neo-Baroque palace of photo 2, with its grey mansard roof and iron balconies."),
         "Les **deux pignons** arrondis à gauche, le **toit gris** à droite.", "2 façades, fond magenta"),
    card(G2, "Grand-place : trois palais", "ba_nam2_src.png", "vbf_5", "Trois maisons de la grand-place, et le style du jeu.",
         many(3, "1: the pale grey-pink palace of photo 1, with white pilasters.\n2: the cream-white palace of photo 2, with its red tiled roof and arched carriage door.\n3: ONLY the big green house with dark shutters and a red roof of photo 3 (the left one), seen from its front."),
         "La maison **verte** bien à plat, aucun drapeau.", "3 façades, fond magenta"),
    card(G1, "L'ancien hôtel de ville", "ba_radnica_src.png", "vbf_6", "Deux vues de la façade sur la place, et le style du jeu.",
         one("the Old Town Hall of photos 1 and 2 as seen from the main square: the tall yellow clock tower with its green copper helmet, and the white wing with the steep red tiled roof to its right",
             "Leave OUT the white church on the left. Format 2:3 PORTRAIT (1024x1536) is allowed if the tower needs it."),
         "La **tour entière** jusqu'à la pointe, l'aile à droite, **pas** l'église blanche."),
    card(G2, "Michalská : trois maisons", "ba_michalska_src.png", "vbf_7", "Trois maisons de la rue, et le style du jeu.",
         many(3, "1: the pale grey-violet house of photo 1 with white window frames and a dark wooden shop front.\n2: the pale green house of photo 2 with its two arches and dormer windows on the red roof.\n3: the pale pink house of photo 3 with its dark red door on the left.", "Shop fronts stay, but with empty signs."),
         "Trois maisons **séparées**, enseignes **vides**.", "3 façades, fond magenta"),
]

if __name__ == "__main__":
    for nom, photos in PLANCHES.items():
        planche(nom, photos)
    page = sys.argv[1] if len(sys.argv) > 1 else None
    intro = ("Les façades fidèles de Bratislava : 7 cartes, dans l'ordre d'utilité. Une image à joindre par carte (les photos et le style réunis). "
             "Envoie-les au fur et à mesure. Photos Wikimedia Commons, auteurs dans art/refs/ba/CREDITS.md.")
    P.write("bratislava2", "Bratislava, les façades", intro, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_bratislava2.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Na výlete · ").replace("# Zajko Rally :", "# Na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Lišiak a zajačica na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_ba2.py`")
        open(f, "w", encoding="utf-8").write(t)
