#!/usr/bin/env python3
"""Facades fideles de Trencin, Bojnice, Orava et Presov : art/refs/vf_*.jpg (photos + planche de style), art/PROMPTS_<ville>_fasady.md et les pages.

    python3 tools/prompts_fasady.py [dossier des pages]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

from prompts import P, ROOT, STYLE  # noqa: E402
from prompts_ba2 import FLAT, FONTE, MAG, REFS, card  # noqa: E402

VILLES = {"tn": "Trenčín", "bo": "Bojnice", "or": "Oravský Podzámok", "po": "Prešov"}


def planche(ville, nom, photos):
    W = 1600
    ims = [Image.open(os.path.join(REFS, ville, p.rsplit("_", 1)[0], p + ".jpg")).convert("RGB") for p in photos]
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


def head(v):
    return (f"The numbered pictures at the top are PHOTOS taken in {VILLES[v]} (Slovakia). The band of house fronts at the bottom comes from our game: ONLY for the drawing style, never copy those houses.\n"
            "Fidelity is the most important thing: people who live there must recognise each building. Keep the true colours, shapes, roof and number of windows of the photo.\n")


def one(v, what, extra="", tall=False):
    size = "2:3 PORTRAIT format (1024x1536)" if tall else "3:2 landscape format (1536x1024)"
    return head(v) + f"REDRAW {what} in our style, one image in {size}, {FLAT}The whole of it, with a small margin all around. {extra}\n" + MAG + STYLE


def many(v, liste, extra=""):
    n = len(liste)
    return (head(v) + f"REDRAW the fronts of these {n} buildings in our style, side by side in one row in one image in 3:2 landscape format (1536x1024), in this order, each one {FLAT}"
            f"All stand on the same ground line, with a clear band of magenta between two neighbours. {extra}\n" + "\n".join(f"{i}: {t}" for i, t in enumerate(liste, 1)) + "\n" + MAG + STYLE)


G1, G2 = "Les monuments", "Les maisons"
# (groupe, titre, fichier, photos, texte de la piece jointe, consigne, a verifier, nombre de facades)
T = {
    "tn": [
        (G1, "L'église des Piaristes", "tn_piaristi", ["piaristi_2", "piaristi_1"], "Deux vues de la façade.", ("one", "the front of the Piarist church of photos 1 and 2, with its two towers", "White walls with yellow pilasters and frames, two black onion domes, the triangular gable between the towers. Leave OUT the three trees: draw the whole ground floor behind them.", True), "Les **deux tours** identiques, la porte visible, **aucun arbre**."),
        (G1, "La maison du comitat (Župný dom)", "tn_zupny", ["zupny_1"], "La façade principale.", ("one", "the front of the pale yellow county house of photo 1", "Keep the baroque door with its wrought-iron balcony, the two-storey bay windows and the red tiled roof. Leave OUT the iron sign hanging in the foreground.", False), "Le **balcon en fer** au-dessus de la porte, pas l'enseigne du premier plan."),
        (G1, "L'hôtel Elizabeth", "tn_elizabeth", ["elizabeth_1"], "La façade de l'hôtel.", ("one", "the front of the yellow and white hotel of photo 1, with its dark mansard roof and the small green dome on the right", "Leave OUT the rock, the glass canopy of the underpass and the billboards. No name on the roof.", False), "Le **petit dôme vert** à droite, ni rocher ni lettres."),
        (G1, "Le clocher de l'église paroissiale", "tn_fara", ["fara_1"], "Le clocher, photo à contre-jour.", ("one", "the church tower of photo 1, with the low church body on its right", "Light cream walls, arched windows, a steep dark pointed roof. The photo is very contrasted: use even daylight colours.", True), "La **flèche entière**, des couleurs claires et sans grande ombre."),
        (G2, "Mierové námestie : les deux jaunes", "tn_nam1", ["namestie_11", "namestie_12"], "Deux maisons de la grand-place.", ("many", ["the long yellow two-storey house of photo 1, with its small iron balcony", "the cream house with ochre window frames of photo 2, with the roof windows on its red roof"], "Shop fronts stay, but with empty signs."), "Deux maisons **séparées**, enseignes **vides**."),
        (G2, "Mierové námestie : la rose et le porche", "tn_nam2", ["namestie_4", "namestie_6"], "Deux maisons de la grand-place.", ("many", ["the salmon-pink house with white decorated window frames of photo 1 (no parasol, no trees)", "the pale beige house of photo 2 with its big open arched passage on the left"], "Shop fronts stay, but with empty signs."), "Le **grand porche** ouvert de la seconde, plus de parasol."),
        (G2, "Mierové námestie : trois petites", "tn_nam3", ["namestie_7", "namestie_9"], "Trois maisons de la grand-place.", ("many", ["the small cream house with a curved gable of photo 1 (on its left)", "the peach house with an arched wooden door of photo 1 (on its right)", "the long mustard-yellow house with a red roof of photo 2 (no trees)"], "Shop fronts stay, but with empty signs."), "Le **pignon** arrondi à gauche, aucun arbre."),
    ],
    "bo": [
        (G1, "Le clocher et sa chapelle", "bo_kostol", ["kostol_4", "kostol_6"], "Le clocher et la chapelle devant lui.", ("one", "the church tower of photos 1 and 2 with the little white and red chapel standing in front of it", "Cream tower with a clock, a gallery and a black onion dome. Leave OUT the trees, the cables and the house on the left.", True), "La **tour entière** avec son bulbe, la **chapelle à toit rouge** devant."),
        (G2, "La maison bleue aux pignons", "bo_modry", ["namestie_10", "namestie_3"], "La même maison, deux vues.", ("one", "the front of the pale blue house of photos 1 and 2, with its two curved gables and red tiled roof", "Straighten it so that it faces us.", False), "Les **deux pignons** découpés, vue bien de face."),
        (G2, "La longue maison à arcades", "bo_arkady", ["namestie_9", "namestie_2"], "La longue maison ocre.", ("one", "the long ochre two-storey house of photos 1 and 2, with its row of white arched openings on the ground floor", "Keep it a little weathered. No road signs.", False), "La rangée d'**arcades blanches**, aucun panneau routier."),
        (G2, "La maison blanche au toit gris", "bo_biely", ["namestie_7", "namestie_4"], "La maison blanche, deux vues.", ("one", "the front of the white house with a steep grey roof and an arched dark red door of photo 1", "Only its wide front, no gable side.", False), "La **porte arrondie** rouge sombre, le **toit gris**."),
        (G1, "La tour de pierre des thermes", "bo_veza", ["kupele_2"], "La tour, vue de près.", ("one", "the round stone tower of photo 1, with its outside spiral stairs, its flower boxes and its pointed red roof", "Leave OUT the fir trees around it.", True), "La tour **ronde**, l'escalier, le toit pointu, **aucun sapin**."),
    ],
    "or": [
        (G1, "L'église du village", "or_kostol", ["kostol_3", "kostol_1"], "La façade, de près et de loin.", ("one", "the front of the village church of photos 1 and 2", "Cream walls, one tower with a clock and a red pyramid roof, the small porch with its red gable. Leave OUT all the trees.", True), "La **tour** au toit rouge et le **porche**, aucun sapin."),
        (G1, "L'ancienne préfecture", "or_prefektura", ["podzamok_8"], "La façade principale.", ("one", "the front of the pale yellow manor house of photo 1, with its grey hipped roof, balcony and statues", "Leave OUT the lamp post, the road and the gate on the left.", False), "Le **balcon**, le **toit gris** à plusieurs pans."),
        (G2, "L'auberge et sa voisine", "or_hostinec", ["podzamok_1", "podzamok_2"], "Deux vues des maisons de la place.", ("many", ["the cream house with a grey ground floor and a dark roof of photo 1, seen from its long side with the red arched door", "the house with dark timber framing on its upper floor of photo 2 (on the left)"], "No parasol, no awning, empty signs."), "Les **colombages** sombres sur la seconde."),
        (G2, "La vieille ferme et la petite brasserie", "or_domy", ["podzamok_4", "podzamok_9"], "Deux maisons basses.", ("many", ["the low white house with a big dark wooden roof of photo 1, with its wooden gate on the left", "the small white house with red window frames and a pyramid tiled roof of photo 2"], "No parasol, no fence, empty signs."), "Le **grand toit de bois** sombre, aucun parasol."),
    ],
    "po": [
        (G1, "La cathédrale Saint-Nicolas", "po_mikulas", ["mikulas_4", "mikulas_2"], "La cathédrale de côté, et sa tour.", ("one", "the cathedral of photo 1, seen from its long side: the tall tower with its green spire on the left, and the nave with its red roof and tall Gothic windows", "Photo 2 shows the tower better. Leave OUT the statue, the trees and the other buildings.", False), "La **flèche verte** entière, les **grandes fenêtres** gothiques."),
        (G1, "Le temple évangélique", "po_evanjelicky", ["evanjelicky_2", "evanjelicky_1"], "Le chevet et un côté.", ("one", "the rounded end of the yellow Lutheran church of photos 1 and 2, with its red roof and small dark turret, seen straight from the front of that end", "No cables.", False), "Murs **jaunes**, toit **rouge**, petit clocheton noir."),
        (G1, "Le théâtre Jonáš Záborský", "po_divadlo", ["divadlo_3", "divadlo_2"], "La rue avec le théâtre, et son entrée.", ("one", "the front of the theatre: the cream two-storey building in the middle of photo 1, whose three arched entrance doors are shown close up on photo 2", "Straighten it so that it faces us. No letters on the wall.", False), "Les **trois portes en arc** au milieu, aucune lettre."),
        (G2, "Le grand palais blanc", "po_biely", ["hlavna_9", "hlavna_10"], "Le palais blanc, deux vues.", ("one", "the front of the large white three-storey palace of photos 1 and 2, with the group of statues on top", "Leave OUT the round trees: draw the whole ground floor behind them, with empty shop signs.", False), "Le **groupe sculpté** au sommet, plus d'arbres."),
        (G2, "La galerie et la maison rouge", "po_galeria", ["hlavna_8", "hlavna_6"], "Les deux maisons, de près et de loin.", ("many", ["the ochre house with a triangular pediment and a statue on top of photo 1 (in the middle)", "the red house with a pointed Gothic doorway of photo 1 (on the right)"], "No letters, no posters."), "La **statue** sur la première, la **porte gothique** sur la seconde."),
        (G2, "Les deux pignons Renaissance", "po_stity", ["hlavna_3", "hlavna_4"], "Deux maisons à grands pignons.", ("many", ["the beige house of photo 1 with its curved gable, bay window and eagle on top", "the salmon house of photo 2 with its curved gable, corner bay window and big wooden door"], "Shop fronts stay, but with empty signs."), "Les **pignons** arrondis et les **oriels** (fenêtres en saillie)."),
        (G2, "La banque en brique", "po_banka", ["hlavna_5"], "Le grand bâtiment à gauche de la photo.", ("one", "the large brown and ochre three-storey building on the LEFT of photo 1", "Straighten it so that it faces us. No letters, no antennas.", False), "Vue **de face**, aucune lettre."),
    ],
}

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else None
    for v, lignes in T.items():
        cards = []
        for n, (g, titre, fichier, photos, att, c, check) in enumerate(lignes, 1):
            ref = f"vf{v}_{n}"
            planche(v, ref, photos)
            if c[0] == "one":
                prompt, kind = one(v, c[1], c[2], c[3]), "1 dessin, fond magenta"
            else:
                prompt, kind = many(v, c[1], c[2]), f"{len(c[1])} façades, fond magenta"
            cards.append(card(g, titre, fichier + "_src.png", ref, att + " Avec le style du jeu.", prompt, check, kind))
        page = os.path.join(out, f"fasady_{v}.html") if out else None
        nom = VILLES[v]
        intro = (f"Les façades fidèles de {nom} : {len(cards)} cartes, dans l'ordre d'utilité. Une image à joindre par carte (les photos et le style réunis). "
                 f"Envoie-les au fur et à mesure. Photos Wikimedia Commons, auteurs dans art/refs/{v}/CREDITS.md.")
        P.write(v + "_fasady", f"{nom}, les façades", intro, cards, page)
        for f in [os.path.join(ROOT, "art", f"PROMPTS_{v}_fasady.md")] + ([page] if page else []):
            t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Na výlete · ").replace("# Zajko Rally :", "# Na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Na výlete so zajačicou").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_fasady.py`")
            open(f, "w", encoding="utf-8").write(t)
