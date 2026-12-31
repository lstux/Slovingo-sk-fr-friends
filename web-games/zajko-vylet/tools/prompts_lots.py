#!/usr/bin/env python3
"""Lots 2 a 5 de Kosice (gare et parc, place des Liberateurs, Hrnciarska, Dominicains) : art/PROMPTS_lot<n>.md et les pages de suivi.

    python3 tools/prompts_lots.py [dossier des pages]
"""
import os
import sys
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import P, ROOT, STYLE  # noqa: E402

W = "https://commons.wikimedia.org/wiki/"


def F(name):
    return W + "File:" + urllib.parse.quote(name.replace(" ", "_"))


def C(name):
    return W + "Category:" + urllib.parse.quote(name.replace(" ", "_"))


HEAD = ("Picture 1 is a PHOTO taken in Košice (Slovakia); the other picture shows house fronts of our game: ONLY for the drawing style.\n"
        "Fidelity is the most important thing: people who live in this town must recognise the place. Keep the true colours, shapes and number of windows of the photo.\n")
MAG = ("On a plain flat pure MAGENTA background (#FF00FF). REMOVE people, cars, trees, poles, cables, banners and advertisements, and complete what they hide. "
       "No sky, no ground, no shadow on the magenta, no magenta on the subject. No letters at all.\n")


def face(what, extra=""):
    return (HEAD + f"REDRAW {what} in our style, one image in 3:2 landscape format (1536x1024), seen EXACTLY from the front, perfectly flat, without perspective, "
            "the whole width, straight vertical sides, the foot of the building is the bottom edge, the roof is cut out cleanly. " + extra + MAG + STYLE)


def thing(what, fmt, extra=""):
    return (HEAD + f"REDRAW {what} alone in our style, one image in {fmt}, seen from the front at eye level, whole, its foot on the bottom edge, a small margin at the top. " + extra + MAG + STYLE)


def card(g, title, file, photo, cat, prompt, check, kind="1 dessin, fond magenta"):
    a = f"DEUX images : 1) la photo, à enregistrer depuis {F(photo)} (si elle montre mal le sujet, choisis-en une dans {C(cat)}) ; 2) la planche de style."
    return dict(g=g, title=title, file=file, kind=kind, ref="vh_maraton", attach=a, prompt=prompt, check=check)


FLAT = "Bien **à plat**, sujet **entier**, aucun texte."
LOTS = [
    (2, "Košice, la gare et le parc", "La gare (façade) et la fontaine du Mestský park.", "RickRichards (gare) ; page Commons de la fontaine", [
        card("La gare", "La façade de la gare", "ke_stanica_src.png", "Košice Railway Station.jpg", "Košice (train station)", face("the main building of the railway station"), FLAT),
        card("Le parc", "La fontaine du parc", "ke_park_src.png", "Košice - fontána v Mestskom parku -a.jpg", "Town Park in Košice",
             thing("the fountain of the town park with its basin and its water jets", "3:2 landscape format (1536x1024)", "The water is white and pale blue with clean outlines. "), "La fontaine **entière** avec ses jets."),
    ]),
    (3, "Košice, la place des Libérateurs", "La façade d'Aupark et le mémorial aux soldats.", "RickRichards (Aupark) ; Ladislav Luppa (mémorial)", [
        card("Aupark", "La façade d'Aupark", "ke_aupark_src.png", "Námestie osloboditeľov Košice - západ slnka.jpg", "Aupark Košice",
             face("the front of the Aupark shopping centre", "Daylight colours, even if the photo was taken at sunset. No logo, no shop signs. "), FLAT),
        card("Le mémorial", "Le mémorial aux soldats", "ke_pamatnik_src.png", "Košice - Pamätník vojakov Sovietskej armády.jpg", "Soviet soldiers monument in Košice",
             thing("the war memorial", "2:3 portrait format (1024x1536)", "Keep the stone shape and the figures, calm and respectful, but leave OUT every political emblem (hammer and sickle, stars, flags). "),
             "Le monument **entier**, sans aucun emblème."),
    ]),
    (4, "Košice, la ruelle des artisans", "Les ateliers de la Hrnčiarska, la prison de Mikluš et le bastion du bourreau.", "Ladislav Luppa (maisons) ; Viktor Hézsely (bastion, CC BY) ; page Commons de la prison", [
        card("Les ateliers", "Les maisons basses de la Hrnčiarska", "ke_hrn_src.png", "Košice - Hrnčiarska 11 a 13.jpg", "Hrnčiarska (Košice)", face("the low houses of Hrnčiarska street"), FLAT, "façades, fond magenta"),
        card("La prison", "La Miklušova väznica", "ke_miklus_src.png", "Miklusova vaznica.JPG", "Prison of Mikluš", face("the old prison house of Mikluš"), FLAT),
        card("Le bastion", "La Katova bašta", "ke_basta_src.png", "Katova bašta.JPG", "Executioner's Bastion, Košice", face("the old stone bastion"), FLAT),
    ]),
    (5, "Košice, la place des Dominicains", "L'église des Dominicains et les étals du marché.", "Ladislav Luppa (église)", [
        card("L'église", "La façade de l'église des Dominicains", "ke_domin_src.png", "Košice - Kostol Nanebovzatia Panny Márie-1.jpg", "Church of Assumption of the Holy Virgin (Košice)",
             face("the front of the Dominican church", "Format 2:3 PORTRAIT (1024x1536) instead of landscape, tower included up to its tip. "), FLAT),
        dict(g="Le marché", title="Quatre étals de marché", file="ke_trh_src.png", kind="4 étals, fond magenta", ref="vh_maraton", attach="la planche de style seule (pas de photo : dessin libre).",
             prompt=("The attached picture shows house fronts of our game: ONLY for the drawing style.\nDraw FOUR small market stalls of a Slovak town square, side by side in one row, "
                     "each with a striped canvas roof: fruit and vegetables; flowers; honey and jars; wooden toys and baskets. One image 3:2 (1536x1024), seen from the front, flat, "
                     "well separated, feet on the same line.\n" + MAG + STYLE), check="Quatre étals **bien séparés**, sans vendeurs ni texte."),
    ]),
]

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else None
    for n, title, what, credit, cards in LOTS:
        intro = what + " Les photos sont sur Wikimedia Commons (liens dans chaque carte) : ouvre-les, enregistre-les et joins-les à ChatGPT. Photos : " + credit + "."
        page = os.path.join(out, f"lot{n}.html") if out else None
        P.write(f"lot{n}", title, intro, cards, page)
        for f in [os.path.join(ROOT, "art", f"PROMPTS_lot{n}.md")] + ([page] if page else []):
            t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Na výlete · ").replace("# Zajko Rally :", "# Na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Lišiak a zajačica na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_lots.py`")
            open(f, "w", encoding="utf-8").write(t)
