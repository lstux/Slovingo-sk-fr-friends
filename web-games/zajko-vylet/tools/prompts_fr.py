#!/usr/bin/env python3
"""Prompts des images de France (Saint-Marc-sur-Mer, Pontrieux, Lyon) : art/refs/vf_*.jpg, art/PROMPTS_france.md et la page de suivi.

    python3 tools/prompts_fr.py [page.html]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))
from prompts import KC, P, REF, ROOT, STYLE, MAG, sheet  # noqa: E402
from prompts_ke import eight  # noqa: E402

V, D = "../../zajko-vylet/art/", "../../aventure/art/"
F = lambda n: (V + f"refs/{n}.jpg", None)
S = lambda n: (V + f"sources/{n}_src.png", None)
KF = "planche 4×2, cases pleines"


def refs():
    sheet("vf_1", [[F("pn_lavoirs"), F("sm_hotel")], [F("hra_pn"), S("vy_mesto")]])
    sheet("vf_2", [[F("sm_hotel"), F("sm_plage")], [F("hra_sm"), S("ba_mesto")]])
    sheet("vf_3", [[F("sm_plage"), F("hra_sm")], [S("or_veci"), S("po_sochy")]])
    sheet("vf_4", [[F("pn_lavoirs"), F("pn_eiffel")], [F("hra_pn"), S("po_mesto")]])
    sheet("vf_5", [[F("hra_vlak"), S("or_veci")]])
    sheet("vf_6", [[(D + n, None) for n in ("mato_idle.png", "veverica_a.png", "jez_a.png", "svist_a.png")]])
    sheet("vf_7", [[F("ly_jean"), F("ly_bartholdi")], [F("ly_jacobins"), F("hra_ly"), S("vy_mesto")]])
    sheet("vf_8", [[F("ly_jean"), F("ly_fourviere")], [F("hra_ly"), S("po_mesto")]])
    sheet("vf_9", [[F("ly_bartholdi"), F("ly_jacobins")], [F("hra_ly"), S("po_sochy")]])
    sheet("vf_10", [[F("hra_vl1"), F("hra_vl2")], [S("vy_mesto")]])


FLAT = "No perspective at all: straight vertical and horizontal lines, as in an architect's drawing. The same thin, soft outlines and the same light as the last picture of the reference sheet."
SIDE = "Objects seen exactly from the side or from the front as said, whole, no perspective. The same thin, soft outlines as the last picture of the reference sheet."
BAY = ("These are WALL PIECES for a 3D game: the game puts them side by side and one above the other, like tiles, to build whole house fronts. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, separated by thin straight lines of pure magenta (#FF00FF). "
       "Each cell is COMPLETELY FILLED, edge to edge, by a flat piece of wall seen exactly from the front, with ONE window (or ONE door) exactly in the middle, taking about half of the width. The wall around it is plain and even, the same colour and the same brightness on the four sides, so that two pieces placed side by side join without a visible line. "
       "NO roof, NO sky, NO pavement, NO half window at the edges, no people. Flat neutral daylight, no cast shadows, no sunlight direction.")
WALK = ("These are little WALKERS for a 3D game: the game shows the two drawings one after the other, so that the character walks. One image in 3:2 landscape format (1536x1024 pixels), a grid of 4 columns x 2 rows of equal cells, ONE drawing per cell, centred, with a margin all around, no cell borders drawn. "
        "Each character is seen exactly from the SIDE, walking to the RIGHT, whole from head to feet, standing on the same invisible ground line. No shadow under it.")
SAME = "In the two drawings of the same character, everything is EXACTLY the same except the legs and the arms: same size, same head, same clothes. In the first drawing the legs are wide apart (a big step), in the second one the legs are CLOSE TOGETHER, one foot lifted behind."


def bay(intro, cells):
    return f"{intro} {REF}\n\n{BAY}\n" + "\n".join(f"{i} {c}{';' if i < len(cells) else '.'}" for i, c in enumerate(cells, 1)) + f"\n\n{STYLE}"


def walk(cells):
    return f"The reference sheet shows four characters of our games: same style, same proportions. Now draw four NEW characters WALKING, two drawings each. {REF}\n\n{WALK}\nRow 1:\n" + "\n".join(f"{i} {c}{';' if i < 8 else '.'}" + ("\nRow 2:" if i == 4 else "") for i, c in enumerate(cells, 1)) + f"\n{SAME}\n\n{MAG}\n\n{STYLE}"


G1, G2, G3 = "Saint-Marc et Pontrieux", "Le train et les gens de Bretagne", "Lyon"
CARDS = [
    dict(g=G1, title="Les murs des maisons bretonnes", file="fr_steny_src.png", kind=KF, ref="vf_1", attach="1 = les vraies maisons de Pontrieux, 2 = Saint-Marc, 3 = notre jeu (premier jet), 4 = le style de nos façades.",
         prompt=bay("Photo 1 shows real houses of Pontrieux in Brittany, France; photo 2 shows Saint-Marc-sur-Mer on the French Atlantic coast; picture 3 is our game with simple walls; picture 4 shows drawings of our game, for the style. Draw better walls for these small towns.", [
             "white lime plaster, a window with small panes and two open BLUE wooden shutters, thin granite frame, a little window box with red geraniums", "white lime plaster, a window with small panes and two open pale GREY-GREEN shutters, granite frame", "warm grey and golden GRANITE stones of different sizes, a window with a big pale granite frame and two open LIGHT BLUE shutters", "irregular brown and beige field stones, a window framed with old red BRICKS, light blue shutters, flowers on the sill, as in photo 1",
             "white lime plaster down to the ground, a BLUE front door with a small glass pane, granite frame, one stone step, a big blue HYDRANGEA bush on each side, the bottom of the cell is the ground line", "granite stones down to the ground, a dark green front door with an arched granite frame, one stone step, a pot of flowers, the bottom of the cell is the ground line", "white lime plaster down to the ground, a wide ground floor window with small panes and blue shutters, blue hydrangeas under it, the bottom of the cell is the ground line", "granite stones down to the ground, a wide wooden barn door painted faded blue, the bottom of the cell is the ground line"]),
         check="chaque case **remplie jusqu’au bord** par le mur, **une seule** fenêtre ou porte **au milieu**, pas de toit, pas de demi-fenêtre sur les côtés."),
    dict(g=G1, title="Saint-Marc : l’hôtel, l’église et les villas", file="sm_mesto_src.png", kind=KC, ref="vf_2", attach="1 et 2 = la vraie plage et son hôtel, 3 = notre jeu, 4 = le style de nos dessins.",
         prompt=eight("Photos 1 and 2 show the real beach of Saint-Marc-sur-Mer, France, and its hotel; picture 3 is our game; the last picture is a sheet of drawings of our game. Draw buildings and parts of buildings as model sheets, to dress 3D models: accuracy is more important than atmosphere.", [
             "the white HOTEL of photo 1 seen from the beach, exactly from the front, wide, WITHOUT the long blue ground floor: two pointed gables with grey slate at the left and at the right, a lower part between them with three small dormers, rows of tall windows, white walls; the place for the name stays empty, without letters", "the long low TERRACE floor of the same hotel, exactly from the front, very wide: grey blue wall, big windows, cream awnings, white railing on top, warm wood at the bottom", "a seaside VILLA front with a pointed gable, white plaster, blue painted wood under the roof edge, a small wooden balcony, tall", "a small coast CHURCH front, exactly from the front: beige granite, a pointed door, a round window, a small square bell tower in the middle with a slate spire",
             "a striped wooden BEACH HUT exactly from the front, blue and white stripes, small pointed roof, closed door", "the same beach hut in red and white, door open, a towel and a bucket inside", "a wooden LIFEGUARD station on short legs, exactly from the front, white and red, a small ladder, a flag pole with a plain green flag", "the front of a small seaside CAFÉ, wide and low: white wood, blue awning, big windows, the sign board stays empty"], FLAT),
         check="les façades **bien plates**, l’hôtel **sans son rez-de-chaussée bleu** (il est à part), aucune lettre sur les enseignes."),
    dict(g=G1, title="La plage, la mer et le vacancier de bronze", file="sm_plaz_src.png", kind=KC, ref="vf_3", attach="1 = la vraie plage à marée basse, 2 = notre jeu, 3 et 4 = le style de nos objets et de nos statues.",
         prompt=eight("Photo 1 shows the real beach of Saint-Marc-sur-Mer at low tide; picture 2 is our game; pictures 3 and 4 are drawings of our game, for the style. Draw things for this beach.", [
             "a green BRONZE STATUE of an original character: a tall thin heron on holiday, wearing long shorts and a straw hat, hands on the hips, leaning forward to look at the sea, on a low stone base, seen from the front, whole", "a striped blue and white BEACH UMBRELLA, open, planted in nothing, seen from the side", "a wooden DECKCHAIR with yellow and white cloth, seen from the side", "a small friendly brown CRAB, claws up, seen from the front",
             "a white and grey SEAGULL standing, seen from the side", "a small SAILING BOAT with a dark blue hull and one white sail and one red sail, seen exactly from the side, no letters on the sail", "a small wooden FISHING BOAT, white and turquoise, with a tiny cabin, nets and buoys, seen exactly from the side", "a group of beige ROCKS with green seaweed and a few shells, wide and low, seen from the front"], SIDE),
         check="chaque objet **entier**, avec une marge ; la statue est un **héron** (un personnage à nous) ; aucune lettre sur les voiles."),
    dict(g=G1, title="Pontrieux : les lavoirs et la maison bleue", file="pn_mesto_src.png", kind=KC, ref="vf_4", attach="1 = les vrais lavoirs, 2 = la maison « Tour Eiffel », 3 = notre jeu, 4 = le style de nos dessins.",
         prompt=eight("Photo 1 shows the wash houses along the river in Pontrieux, Brittany; photo 2 shows an old timber house of the same town; picture 3 is our game; the last picture is a sheet of drawings of our game. Draw parts of these buildings as model sheets, to dress 3D models: accuracy is more important than atmosphere.", [
             "the old TIMBER HOUSE of photo 2 exactly from the front, whole, tall, without its neighbours: blue wooden beams in crosses, white plaster, rows of small arched windows, orange brown wood in the pointed gable, three arched red doors at the bottom; no papers and no signs on the doors", "a WASH HOUSE seen from the river, exactly from the front, wide: open front between two stone walls, a slate roof, dark wooden beams, a wide flat washing stone at the bottom, hanging baskets and boxes full of pink and red flowers, a white cloth drying inside", "another WASH HOUSE, smaller, stone wall with red brick corners, a tiny slate roof on wooden brackets, flower boxes, a wooden wash board and a basket", "a long FLOWER BOX for a bridge railing, very wide and low, overflowing with pink, red and white flowers and green leaves",
             "a big blue HYDRANGEA bush, round, seen from the front", "a WEEPING WILLOW, 9 m high, seen from the front, whole", "a small blue and white electric ROWING BOAT with two benches, empty, seen exactly from the side", "a round stone FOUNTAIN of a Breton village square: a granite basin, a granite column with a small bowl, water falling, flowers around the foot"], FLAT),
         check="la maison bleue **de face, entière**, sans papiers sur les portes ; les lavoirs vus **depuis la rivière** ; les jardinières **très larges**."),
    dict(g=G2, title="Le petit train à vapeur", file="pn_vlak_src.png", kind=KC, ref="vf_5", attach="1 = le train du jeu (premier jet), 2 = le train d’Orava que tu as déjà fait : même manière.",
         prompt=eight("Picture 1 is our game with a simple steam train; picture 2 shows a train that we already drew for the game: same way of drawing. Now draw a small French STEAM TRAIN of the 1920s, as model sheets for a 3D model: accuracy is more important than atmosphere.", [
             "the STEAM LOCOMOTIVE seen exactly from the side, whole, very wide, heading to the RIGHT: black boiler, dark green cab, red wheels and red rods, brass dome, tall chimney; no smoke, no numbers", "its TENDER seen exactly from the side, same scale, same line of wheels: dark green box full of coal, red wheels", "a passenger COACH seen exactly from the side, whole, very wide: dark green below, cream above, a row of nine windows with curtains, a door with a step at both ends, slate grey roof", "a second passenger COACH, the same but dark red below and cream above",
             "the front of the locomotive, exactly from the front: round black boiler door, two lamps, red buffer beam", "the end of the green coach, exactly from the front: a door, two small windows, buffers", "a small railway HALT shelter in granite with a slate roof, a bench inside, exactly from the front, wide; the sign stays empty", "an old French railway SEMAPHORE signal, tall, red and white arm, a ladder"], FLAT),
         check="locomotive, tender et voitures **exactement de profil**, roues sur **la même ligne**, aucun numéro, pas de fumée."),
    dict(g=G2, title="Les passants de Bretagne", file="fr_chodci_src.png", kind=KC, ref="vf_6", attach="4 personnages de ton jeu d’aventure, pour le style.",
         prompt=walk([
             "a FISHERMAN, a sturdy grey seal walking on two legs, with a yellow raincoat, a navy blue striped sweater and high boots, carrying a small crab net on the shoulder, a big step", "the same fisherman, legs close together",
             "a WASHERWOMAN, a white goose with a blue dress, a white apron and a white Breton headdress, carrying a wicker basket of white laundry, a big step", "the same washerwoman, legs close together",
             "a TRAIN DRIVER, a badger with a black cap, round goggles on the forehead, a blue work suit with coal marks and a red scarf, holding an oil can, a big step", "the same train driver, legs close together",
             "a HOLIDAY GIRL, a young otter with a yellow swimming ring around the waist, a striped swimsuit with shorts, a sun hat, a bucket and a spade, a big step", "the same holiday girl, legs close together"]),
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite** ; dans le deuxième, jambes **serrées**, un pied levé."),
    dict(g=G3, title="Les murs des immeubles lyonnais", file="ly_steny_src.png", kind=KF, ref="vf_7", attach="1 à 3 = les vraies façades (regarde derrière les fontaines), 4 = notre jeu (premier jet), 5 = le style de nos façades.",
         prompt=bay("Photos 1, 2 and 3 show real buildings of Lyon, France (look at the house fronts behind the fountains); picture 4 is our game with simple walls; picture 5 shows drawings of our game, for the style. Draw better walls for the buildings of Lyon.", [
             "old town: warm OCHRE plaster, a Renaissance stone window divided in four by a stone cross, small panes", "old town: ROSE plaster, a tall window with two folded grey wooden shutters, a stone frame", "city centre: CREAM stone, a very tall window with a black wrought iron railing and a grey metal valance with a cut-out edge at the top, as in photo 2", "silk weavers' district: pale YELLOW plaster, one extremely tall and plain window with many panes, almost from the bottom to the top of the cell",
             "old town ground floor: ochre plaster, big stone blocks at the bottom, a round arch with a dark wooden double door and an iron fan above it, the bottom of the cell is the ground line", "city centre ground floor: cream stone with horizontal grooves, a tall blue double door with a carved stone frame, the bottom of the cell is the ground line", "old town ground floor: rose plaster, a small RESTAURANT front in dark red wood with checked curtains and a lamp, the sign board stays empty, the bottom of the cell is the ground line", "city centre ground floor: cream stone, a wide BOOKSHOP window in dark green wood with books, the sign board stays empty, the bottom of the cell is the ground line"]),
         check="chaque case **remplie jusqu’au bord**, **une seule** fenêtre, porte ou vitrine **au milieu**, enseignes **vides**."),
    dict(g=G3, title="Les monuments de Lyon", file="ly_mesto_src.png", kind=KC, ref="vf_8", attach="1 = la cathédrale Saint-Jean, 2 = l’entrée de Fourvière, 3 = notre jeu, 4 = le style de nos dessins. ChatGPT connaît bien les autres ; s’il se trompe, ajoute une photo à toi.",
         prompt=eight("Photo 1 shows the cathedral Saint-Jean in Lyon, France, at the right; photo 2 shows the entrance of the basilica of Fourvière in Lyon; picture 3 is our game; the last picture is a sheet of drawings of our game. Draw parts of the famous monuments of Lyon as model sheets, to dress 3D models: accuracy is more important than atmosphere.", [
             "the WEST FRONT of the cathedral Saint-Jean of photo 1, exactly from the front, whole, WITHOUT the upper part of the two towers: three deep pointed portals with red doors, a gallery, the big rose window, the pointed gable; pale gold stone", "one face of a TOWER of the same cathedral, tall and narrow: two high pointed openings, thin columns, a balustrade on top", "the FRONT of the basilica of Fourvière between its towers, exactly from the front: grey granite porch with four columns, a carved band, a row of standing angels as columns, a carved triangular gable; white and grey stone", "one face of an octagonal TOWER of Fourvière, tall and narrow: white stone, narrow windows, a crown of battlements on top",
             "the CITY HALL of Lyon seen from place des Terreaux, exactly from the front, wide: rich 17th century stone front, tall windows, a carved king on horseback in the middle arch, slate roofs, without the bell tower", "one bay of the LAW COURTS of Lyon, tall and narrow: one single huge Corinthian column of pale stone on a base, the wall and one window behind it, the stone band above", "the front of the OPERA of Lyon, exactly from the front, wide: seven stone arches at the bottom, tall windows, a row of statues on the balustrade, WITHOUT the glass roof", "the front of the church SAINT-NIZIER up to the start of the two spires, exactly from the front: a round Renaissance porch in the middle, pointed gothic windows, pale stone"], FLAT),
         check="les façades **bien plates et entières**, la cathédrale **sans le haut des tours**, l’hôtel de ville **sans son beffroi**, l’opéra **sans sa verrière** : le jeu les ajoute en volume."),
    dict(g=G3, title="Les fontaines, le cavalier et les péniches", file="ly_veci_src.png", kind=KC, ref="vf_9", attach="1 = la fontaine Bartholdi, 2 = celle des Jacobins, 3 = notre jeu, 4 = le style de nos statues de Prešov.",
         prompt=eight("Photo 1 shows the fountain of place des Terreaux in Lyon, France; photo 2 shows the fountain of place des Jacobins; picture 3 is our game; picture 4 is a sheet of statues of our game, for the style. Draw statues and things for the squares and the rivers of Lyon, in the same drawing style.", [
             "the HORSES of the fountain of photo 1 alone, whole, wide: four dark grey horses galloping out of brown rocks, water falling, behind them a seated woman in a long draped dress and two children; no basin", "ONE of these horses alone, rearing, seen from the side", "the white marble FOUNTAIN of photo 2, whole, from the front: a small round temple on top, a standing artist with a drawing board under an arch, a wide bowl, two mermaids with shells on the sides; no big basin", "a bronze STATUE of a king on horseback in Roman clothes, calm walking horse, on a high stone base, seen from the side",
             "a HOUSEBOAT barge on the Rhône seen exactly from the side, whole, very wide: long dark blue hull, white cabin with round windows, plants, a bicycle and two chairs on the deck", "one red CABIN of a big wheel, exactly from the front: open sides, small roof, two benches", "an old red FUNICULAR car on a slope, drawn straight and level, seen exactly from the side, windows, two doors, no letters", "a small green newspaper KIOSK with a round roof, from the front, magazines without letters"], SIDE),
         check="les chevaux **entiers**, la péniche et le funiculaire **bien de profil et à plat**, aucune lettre."),
    dict(g=G3, title="Les passants de Lyon", file="ly_chodci_src.png", kind=KC, ref="vf_6", attach="les 4 mêmes personnages, pour le style.",
         prompt=walk([
             "a SILK WEAVER, a grey mouse with round glasses, a white shirt, a dark waistcoat and a leather apron, carrying a roll of shiny blue silk on the shoulder, a big step", "the same silk weaver, legs close together",
             "a restaurant COOK, a round wild boar with a white chef's hat, a checked scarf and a white apron, carrying a steaming covered dish, a big step", "the same cook, legs close together",
             "a PUPPETEER, a slim marten in a long brown coat, holding up one hand with an old wooden glove puppet that wears a black hat and a brown jacket, a big step", "the same puppeteer, legs close together",
             "a LION, elegant, with a grey suit, a red bow tie and a walking stick, proud of the city whose symbol he is, a big step", "the same lion, legs close together"]),
         check="les deux dessins d’un même personnage **identiques sauf les jambes et les bras**, tous **de profil vers la droite** ; dans le deuxième, jambes **serrées**, un pied levé."),
    dict(g=G3, title="Les murs de l’est, jusqu’à Villeurbanne", file="vl_steny_src.png", kind=KF, ref="vf_10", attach="1 et 2 = notre jeu, sur la route de Villeurbanne, 3 = le style de nos façades. Si tu as des photos de la rue où tu vas, ajoute-les : c’est la meilleure référence.",
         prompt=bay("Pictures 1 and 2 are our game: the east side of Lyon, France, and the town of Villeurbanne, with walls that are still too simple; picture 3 shows drawings of our game, for the style. Any extra photo shows the real street. Draw better walls for these 20th century houses.", [
             "1930s apartment house: light OCHRE rendered wall, a wide window with three panes and grey metal shutters folded on the sides, a thin raised band above it", "1960s block of flats: pale GREY concrete, a loggia with a plain sand-coloured railing, a glass door and an orange canvas blind half rolled down", "small suburban house: rough CREAM plaster, a window with two green wooden shutters, a brick arch above it", "workshop: old RED BRICK, a large metal window with many small square panes",
             "1930s ground floor: light ochre wall on a grey stone base, a double door in dark wood and frosted glass with an iron pattern, the bottom of the cell is the ground line", "1960s ground floor: pale grey concrete, a glass entrance door with a flat concrete porch roof, the bottom of the cell is the ground line", "small house ground floor: rough cream plaster, a green wooden front door with a small glass canopy, the bottom of the cell is the ground line", "local shop ground floor: ochre wall, a BAKERY front in pale blue with bread and cakes in the window, the sign board stays empty, the bottom of the cell is the ground line"]),
         check="chaque case **remplie jusqu’au bord**, **une seule** fenêtre, porte ou vitrine **au milieu**, enseigne **vide**."),
]
INTRO = """Zajko en France : Saint-Marc, Pontrieux et Lyon.

• 11 cartes. Si tu veux en faire moins : la 1, la 2, la 4, la 7 et la 8 changent le plus le jeu.
• Une conversation ChatGPT pour la Bretagne (cartes 1 à 4), une pour le train et les passants (5 et 6), une pour Lyon (7 à 11).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Tes photos à toi sont les bienvenues : joins-les en plus de la référence, ce sera plus vrai.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : art/refs/CREDITS_france.md)."""

if __name__ == "__main__":
    refs(); page = sys.argv[1] if len(sys.argv) > 1 else None; P.write("france", "France", INTRO, CARDS, page)
    for f in [os.path.join(ROOT, "art", "PROMPTS_france.md")] + ([page] if page else []):
        t = open(f, encoding="utf-8").read().replace("Zajko Rally · ", "Zajko en France · ").replace("# Zajko Rally :", "# Zajko en France :").replace("du jeu de rallye Zajko Rally", "du jeu Zajko en France").replace("*Généré par `tools/prompts.py` et `tools/prompts_specialy.py`", "*Généré par `tools/prompts_fr.py`"); open(f, "w", encoding="utf-8").write(t)
