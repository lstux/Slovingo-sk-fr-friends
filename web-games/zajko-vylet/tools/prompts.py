#!/usr/bin/env python3
"""Prompts des images de Zajko na výlete : planches de reference (art/refs), art/PROMPTS_spis.md et la page de suivi.

    python3 tools/prompts.py [page.html]

Reprend le gabarit et write() de ../zajko-rally/tools/prompts.py. Une seule source : modifier CARDS ici.
"""
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
RALLY = os.path.join(ROOT, "..", "zajko-rally")
import importlib.util
_s = importlib.util.spec_from_file_location("rally_prompts", os.path.join(RALLY, "tools", "prompts.py")); P = importlib.util.module_from_spec(_s); _s.loader.exec_module(P)
P.ROOT = ROOT; P.RAW = "https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/vylet-3d/web-games/zajko-vylet/art/refs/"


def sheet(name, rows, w=1600):
    """rows : lignes de (image, boite ou None). Numerote et assemble."""
    f = ImageFont.load_default(26); out, n = [], 0; rgb = lambda i: (lambda j: (Image.alpha_composite(Image.new("RGBA", j.size, "#FF00FF"), j).convert("RGB")))(i.convert("RGBA"))
    for row in rows:
        ims = [rgb(Image.open(os.path.join(RALLY, "art", p))) for p, b in row]; ims = [i.crop(b) if b else i for i, (p, b) in zip(ims, row)]
        r = sum(i.width / i.height for i in ims); h = int((w - 8 * (len(ims) - 1)) / r); s = Image.new("RGB", (w, h + 38), "#181c20"); d = ImageDraw.Draw(s); x = 0
        for i in ims:
            n += 1; q = i.resize((int(i.width / i.height * h), h), Image.LANCZOS); s.paste(q, (x, 38)); d.text((x + 8, 4), str(n), fill="#f2d272", font=f); x += q.width + 8
        out.append(s)
    c = Image.new("RGB", (w, sum(s.height for s in out)), "#181c20"); y = 0
    for s in out:
        c.paste(s, (0, y)); y += s.height
    c.save(os.path.join(ROOT, "art", "refs", name + ".jpg"), quality=88)


def cell(p, c, r):   # une case d'une planche 4x2
    return (p, (543 * c, 362 * r, 543 * (c + 1), 362 * (r + 1)))


def refs():
    a, b, h = "refs/sp_2.jpg", "sources/sp_okolie_src.png", "sources/sp_miesta_src.png"
    W, H = Image.open(os.path.join(RALLY, "art", a)).size; sx, sy = W / 1598, H / 1214
    B = lambda *q: (int(q[0] * sx), int(q[1] * sy), int(q[2] * sx), int(q[3] * sy))
    sheet("vy_1", [[(a, B(680, 495, 1590, 960)), (a, B(0, 495, 668, 960))], [cell(h, 1, 1), cell(h, 2, 1), cell(h, 0, 1)]])
    sheet("vy_2", [[("refs/sp_4.jpg", (0, 330, 2172, 724))], [cell(b, 1, 0), cell(b, 2, 0), cell("sources/okraj_src.png", 1, 0)]])
    sheet("vy_3", [[(a, B(495, 40, 1030, 440)), cell(b, 0, 0)], [cell("sources/ba_okolie_src.png", 0, 0), cell("sources/ke_okolie_src.png", 0, 0)]])
    sheet("vy_4", [[(a, B(0, 495, 668, 960)), (a, B(140, 1010, 400, 1214))], [cell(h, 0, 1), cell(h, 3, 1), cell(h, 0, 0)]])
    for n in ("vy_5",):
        Image.open(os.path.join(RALLY, "art", "refs", "01.jpg")).convert("RGB").save(os.path.join(ROOT, "art", "refs", n + ".jpg"), quality=92)
    sheet("vy_6", [[("refs/01.jpg", (0, 40, 990, 578))], [cell("sources/auto_src.png", 0, 0), cell("sources/smyk_src.png", 1, 0), cell("sources/smyk_src.png", 0, 1)]])


REF = "Do not copy the numbers of the reference sheet."
STYLE = "Style: the same classic 2D hand-drawn animated-film style as the drawings of the reference sheet (not a photo, not pixel art): warm colours, simple painted shapes. No text, no letters, no numbers, no logos, no watermark."
SIX = "One image in 3:2 landscape format (1536x1024 pixels), divided into a grid of 3 columns x 2 rows: six SQUARE cells of exactly the same size, separated by thin straight lines of pure magenta (#FF00FF), and nothing else around them."
TILE = ("These are TEXTURES for a 3D game: each cell is completely filled, edge to edge, by one flat material seen exactly from the front (or exactly from above for the ground), without perspective, without horizon, without any object on it. "
        "The material is even over the whole square, because the game repeats it like wallpaper: no big stain, no single remarkable stone, no darker corner, the same brightness at the left and at the right, at the top and at the bottom. "
        "Flat neutral daylight, NO cast shadows and no sunlight direction: the game adds its own light. Outlines are thin and soft, a little darker than the material, never black.")
FACE = ("These are FACADES for a 3D game: the game glues each one on the front of a simple box. Each cell is completely filled, edge to edge, by ONE house front seen exactly from the front, perfectly flat, without perspective: the wall starts at the left edge and stops at the right edge, the ground line is the bottom edge, the edge of the roof is the top edge. "
        "NO roof, NO sky, NO pavement, NO neighbouring house, NO tree. Straight vertical and horizontal lines. Flat neutral daylight without cast shadows: the game adds its own light. Every wall colour is light and soft, all six different.")
MAG = "Background: one flat, uniform pure magenta colour (#FF00FF) everywhere, no gradient, no ground, no shadow. Do not use magenta or pink on the drawings."
TURN = ("This sheet will be used to build the characters in 3D: accuracy is more important than expression. A very wide image in 3:1 format (3072x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, nothing touching the cell borders, no cell borders drawn. "
        "Each character is drawn from the top of the ears down to the waist, body straight, arms hanging, calm friendly face, mouth closed, ears straight up. In the four drawings of the same character, the size and the height of the eyes, nose, ears and shoulders are EXACTLY the same, as on a technical model sheet.")
KT, KC = "planche 3×2, cases pleines", "planche 4×2, fond magenta"
G1, G2, G3 = "Les matières", "Les maisons et les monuments", "La famille et la voiture"


def six(intro, base, cells):
    return f"{intro} {REF}\n\n{SIX} {base}\n" + "\n".join(f"{i} {c}{';' if i < len(cells) else '.'}" for i, c in enumerate(cells, 1)) + f"\n\n{STYLE}"


CARDS = [
    dict(g=G1, title="Les murs et le rocher", file="vy_mury_src.png", kind=KT, ref="vy_1", attach="1 et 2 = les vraies pierres (château de Spiš, Spišská Kapitula), 3 à 5 = le style du jeu.",
         prompt=six("Photos 1 and 2 show the real Spiš Castle and the real Spišská Kapitula in Slovakia; pictures 3, 4 and 5 are drawings of our game, for the style and the colours.", TILE, [
             "the wall of Spiš Castle: irregular blocks of pale travertine, light beige and warm grey, thin mortar, stones of different sizes, about fifteen stones across the square",
             "the same wall, older: the same pale blocks but a bit greyer, with small spots of yellow and grey lichen and a few tufts of grass in the joints, spread evenly",
             "the natural travertine CLIFF under the castle: pale cream-grey rock with vertical cracks and small horizontal ledges, a few small holes",
             "the smooth cut stone of a Romanesque cathedral: regular rectangular blocks in even rows, warm sand colour",
             "an old lime PLASTER wall, almost white, with very light unevenness (the game colours it in yellow, pink or green)",
             "a town COBBLESTONE pavement seen exactly from above, small grey rounded stones in neat curved rows"]),
         check="six carrés **pleins**, vus bien **de face**, sans grosse tache ni ombre, des pierres **claires** pour le château, un plâtre **presque blanc**."),
    dict(g=G1, title="Les toits et les sols", file="vy_strechy_src.png", kind=KT, ref="vy_2", attach="1 = la campagne de Spiš du jeu, 2 à 4 = le blé, les fleurs et l'herbe, pour les couleurs.",
         prompt=six("The pictures of the reference sheet are drawings of our game: use them for the style and the colours only, not for the point of view.", TILE, [
             "a roof of old Slovak clay TILES, flat rounded tiles (bobrovka) in regular rows, warm red, some a little darker, seen exactly from the front, about twelve tiles across",
             "a roof of wooden SHINGLES (šindeľ), narrow split boards in regular rows, dark warm brown",
             "a roof of grey SLATE, regular rows, blue-grey",
             "a summer MEADOW seen exactly from above: short green grass with small tufts, a few tiny white and yellow flowers spread evenly",
             "a dry castle hill meadow seen exactly from above: short yellowish-green grass, a few small pale stones spread evenly",
             "a FOREST floor seen exactly from above: brown needles, moss, tiny twigs, a few fern leaves spread evenly"]),
         check="les trois toits en **rangées bien horizontales**, les trois sols vus **d'en haut** (pas d'horizon), rien qui se remarque de loin."),
    dict(g=G1, title="Les champs et les chemins", file="vy_polia_src.png", kind=KT, ref="vy_2", attach="la même planche que la carte 2. À faire juste après, dans la même conversation.",
         prompt=six("Same game, same style, same light and same thin soft outlines as the textures you just drew. The reference sheet gives the colours.", TILE, [
             "a ripe WHEAT field seen exactly from above: golden ears in fine vertical rows",
             "a flowering RAPESEED field seen exactly from above: bright yellow flowers with a little green between them, in fine vertical rows",
             "a freshly PLOUGHED field seen exactly from above: straight vertical furrows of warm brown earth",
             "a dirt and gravel TRACK seen exactly from above: beige packed earth with small stones, no wheel marks",
             "worn country road ASPHALT seen exactly from above: medium grey, fine grain, a few thin repaired cracks, no road markings",
             "crushed stone BALLAST of a railway seen exactly from above: grey-brown angular stones, no rails"]),
         check="des sillons **verticaux et droits** pour 1 à 3, vus **d'en haut**, aucun marquage sur la route."),
    dict(g=G2, title="Maisons bourgeoises de Spišské Podhradie", file="vy_mesto_src.png", kind=KT, ref="vy_3", attach="1 = une vraie place de Spiš (Levoča), 2 à 4 = des façades déjà dessinées pour nos jeux.",
         prompt=six("Photo 1 shows a real town square of the Spiš region in Slovakia; pictures 2, 3 and 4 are houses of our games: same style, same charm.", FACE + " Each house has TWO floors.", [
             "warm yellow Renaissance house: a big arched carriage gate of dark wood in the middle, two windows on each side upstairs with white painted frames, white sgraffito ornaments under the roof",
             "pale green house: an arched wooden door on the left, a barred window on the right, three windows upstairs with small stone lintels",
             "soft salmon Baroque house: a door in the middle with a stone frame, two windows downstairs, three windows upstairs with curved white mouldings",
             "cream house: an arched gate on the right, two small windows on the left, a stone bay window (oriel) in the middle upstairs, drawn flat",
             "light blue-grey house from around 1900: a double door in the middle, tall windows with triangular pediments",
             "white house with grey stone corners: three small arches of an arcade downstairs, dark inside, three windows upstairs with red geraniums"]),
         check="des façades **plates, sans toit ni ciel**, qui vont **d'un bord à l'autre** de leur case, six couleurs différentes, deux étages chacune."),
    dict(g=G2, title="Maisons de village", file="vy_dedina_src.png", kind=KT, ref="vy_3", attach="la même planche que la carte 4, pour le style. À faire dans la même conversation.",
         prompt=six("Same game and same style as the town houses you just drew, but now simple houses of the villages Žehra, Studenec and Hodkovce.", FACE, [
             "ONE floor, old farmhouse: whitewashed wall, blue painted base, two small windows with green shutters, a low wooden door on the right",
             "ONE floor, log house: dark horizontal logs with white lines between them, two small windows with white frames and flower boxes",
             "TWO floors, family house of the 1970s: light beige roughcast, wide windows with brown frames, a brown front door with a small glass pane, a balcony with a metal railing, drawn flat",
             "TWO floors, renovated house: light apricot wall, white modern windows, a white garage door on the left, a grey front door on the right",
             "ONE floor, barn: vertical weathered brown boards, one very big double door in the middle, a small square window above it",
             "ONE floor, back wall of a house: pale plaster, one small window on the left, a wooden ladder hanging on the wall, a pile of firewood along the bottom"]),
         check="les maisons **d'un seul étage** remplissent quand même toute leur case, les portes touchent le **bas**, pas de toit."),
    dict(g=G2, title="Rez-de-chaussée des magasins", file="vy_obchody_src.png", kind=KT, ref="vy_3", attach="la même planche, pour le style. Le jeu écrit lui-même les enseignes en slovaque.",
         prompt=six("Same game, same style, same conversation: now six SHOP FRONTS of a small Slovak town.", FACE + " We see ONLY the ground floor of each shop, from the pavement to the ceiling line. Above each shop window there is a long horizontal shop sign, completely EMPTY, one plain colour, as wide as three quarters of the cell: the game writes on it.", [
             "grocery: dark red sign, striped red and white awning, crates of vegetables behind the glass, a glass door on the right",
             "pastry shop: mint green sign, cakes and cream rolls behind the glass, a green wooden door on the left",
             "book shop: ochre sign, books in the window, a wooden door in the middle",
             "pub: dark green sign, small leaded windows, a heavy wooden door, two barrels",
             "flower shop: white sign, buckets of flowers in front of the glass, a blue door on the right",
             "post office: yellow sign, a plain window with a curtain, a grey door, a small orange letter box on the wall without any writing"]),
         check="des enseignes **vides**, tout le reste du rez-de-chaussée **jusqu'aux bords**, aucune lettre nulle part."),
    dict(g=G2, title="Portes et fenêtres des monuments", file="vy_pamiatky_src.png", kind=KT, ref="vy_4", attach="1 = la vraie cathédrale de Kapitula, 2 = la vraie église de Žehra, 3 à 5 = nos dessins.",
         prompt=six("Photos 1 and 2 show the real cathedral of Spišská Kapitula and the real church of Žehra; pictures 3, 4 and 5 are drawings of our game.",
                    "These are details for the walls of 3D monuments: each cell is completely filled, edge to edge, by a piece of flat wall seen exactly from the front, with ONE detail in the middle. No perspective, no sky, no ground, no cast shadows. The wall around the detail has the same plain colour up to the four edges.", [
             "sand-coloured cut stone wall with a round-arched ROMANESQUE PORTAL, three stepped arches, heavy wooden door, the door touches the bottom edge",
             "the same sand-coloured stone wall with a TWIN WINDOW of a Romanesque tower: two small round arches on a thin column, dark inside",
             "the same sand-coloured wall with a tall narrow GOTHIC WINDOW: pointed arch, stone tracery, small dark blue panes",
             "whitewashed wall with the small church DOOR of Žehra: pointed stone frame, old wood with iron bands, the door touches the bottom edge",
             "pale yellow wall with one tall window of a country MANOR HOUSE: white frame, small curved pediment, twelve panes",
             "pale travertine castle wall with a big double wooden GATE with iron nails under a round arch, the gate touches the bottom edge"]),
         check="un seul détail par case, **au milieu**, les portes touchent le **bas**, le mur a la **même couleur** jusqu'aux bords."),
    dict(g=G3, title="Gab et Andrea, sous tous les angles", file="vy_gab_andrea_src.png", kind=KC, ref="vy_5", attach="1 = la famille en voiture, 2 = la planche des personnages : à suivre à la lettre.",
         prompt=f"""Picture 2 of the attached sheet is the model sheet of our characters. Draw EXACTLY the same two adults, same faces, same clothes, without backpack and without bag. {REF}

{TURN}
Top row, GAB the adult fox, blue hoodie: 1 exactly from the front; 2 exact profile, looking to the LEFT; 3 exactly from behind; 4 three-quarter view from the front, turned to the left.
Bottom row, ANDREA the adult brown hare, white stripe on the forehead, long ears with black tips, mint-green T-shirt: 5 exactly from the front; 6 exact profile, looking to the LEFT; 7 exactly from behind; 8 three-quarter view from the front, turned to the left.

{MAG}

{STYLE}""",
         check="les yeux, le nez et les épaules à la **même hauteur** dans les quatre vues, le profil vraiment **de côté**, bouche fermée, sans sac ni casque."),
    dict(g=G3, title="Hugo et Lola, sous tous les angles", file="vy_hugo_lola_src.png", kind=KC, ref="vy_5", attach="la même planche que la carte 8. À faire juste après, dans la même conversation.",
         prompt=f"""Same sheet as the one you just drew, same rules, same style, now with the two children of the attached model sheet (picture 2): EXACTLY the same faces and clothes, without backpack. {REF}

{TURN}
Top row, HUGO the fox cub, red cap with the visor to the front, striped orange, blue and cream T-shirt: 1 exactly from the front; 2 exact profile, looking to the LEFT; 3 exactly from behind; 4 three-quarter view from the front, turned to the left.
Bottom row, LOLA the little cream hare, yellow sleeveless dress: 5 exactly from the front; 6 exact profile, looking to the LEFT; 7 exactly from behind; 8 three-quarter view from the front, turned to the left.

{MAG}

{STYLE}""",
         check="les mêmes hauteurs d'une vue à l'autre, la casquette **visière vers l'avant** dans les quatre vues de Hugo."),
    dict(g=G3, title="La voiture, sous tous les angles", file="vy_auto_src.png", kind="planche 3×2, fond magenta", ref="vy_6", attach="1 = la voiture de côté, 2 à 4 = nos dessins de dos.",
         prompt=f"""The attached sheet shows the light blue convertible of our game. Draw EXACTLY the same car, EMPTY, without any passenger, as a technical model sheet to build it in 3D: accuracy is more important than atmosphere. {REF}

One image in 3:2 landscape format (1536x1024 pixels), a grid of 3 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. No perspective in cells 1 to 4, the same scale in cells 1, 2 and 3, the cream roof folded.
1 exactly from the front: round headlights, small grille, chrome bumper, blank white number plate;
2 exactly from behind: round boot, round red rear lights, chrome bumper, blank white number plate;
3 exactly from the LEFT side: whole car, both wheels, door, handle, folded roof;
4 exactly from above: bonnet at the top, windscreen, two front seats, back bench, folded roof;
5 three-quarter view from the front, from slightly above;
6 the dashboard and the steering wheel seen by the driver (steering wheel on the LEFT), three round dials without numbers, a small car radio.

{MAG}

{STYLE}""",
         check="la voiture **vide**, les vues 1 à 4 **sans perspective** et à la même échelle, le volant à **gauche**, plaques et cadrans **sans texte**."),
]
INTRO = """Zajko na výlete, habiller Spiš : les matières, les maisons, la famille.

• 10 cartes, dans l'ordre d'utilité. Les 2 premières changent déjà tout le paysage. Tu peux m'envoyer les images au fur et à mesure.
• Une conversation ChatGPT par groupe : les matières ensemble, les maisons ensemble, la famille ensemble. Les traits et les couleurs restent alors les mêmes.
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Les matières et les façades remplissent leur case jusqu'au bord : pas de fond magenta, juste de fines lignes entre les cases. Si les raccords ne sont pas parfaits, je m'en occupe.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Pour la balade, la famille est sans casque.
• Les photos de référence viennent de Wikimedia Commons (auteurs : ../zajko-rally/art/refs/CREDITS.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("spis", "Spiš", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_spis.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko na výlete · ").replace("# Zajko Rally :", "# Zajko na výlete :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko na výlete").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts.py`"); open(f, "w", encoding="utf-8").write(t)
