#!/usr/bin/env python3
"""Prompts des six autres speciales et de l'atelier : art/PROMPTS_<id>.md et les pages de suivi.

    python3 tools/prompts_specialy.py [dossier des pages]      -> rally_<n>_<id>.html

L'ordre des cases est celui de SHEETS dans js/art.js : ne pas le changer ici sans le changer la-bas.
"""
import os
import sys

from prompts import GAME, GRID, MAG, REF, write

LINE = ("Style: Classic 2D hand-drawn animated-film style (not 3D, not pixel art, not a photo): clean ink outlines, flat colours with soft cel shading, {}. "
        "No text, no letters, no numbers, no logos, no watermark.")
LIGHT = {
    "sun": "warm clear summer light",
    "rain": "the soft grey light of a rainy day, wet and shiny roofs and leaves, but rich colours; do not draw the raindrops, the game adds them",
    "dusk": "the golden light of a summer sunset, warm orange highlights, soft bluish shadows (never pink, never magenta)",
    "night": "a clear summer NIGHT: everything in deep blue moonlight, but the windows and the lamps are lit in warm yellow, and the shapes stay easy to read, not black",
}
SIGN = "If a flag appears, it is the real flag of Slovakia: white, blue and red stripes WITH the coat of arms (red shield, white double cross on three blue hills) on the left."
WHOLE = "Every place is seen from the front, from the road, whole, WITHOUT any car, tree, street or people around it, unless I ask for them."
STRIP = ("The cells marked STRIP are pieces that the game repeats side by side like wallpaper: drawn exactly from the front, without perspective, one continuous piece from left to right, "
         "cut straight and vertical at both ends, with the same height and the same colours at the left end and at the right end; keep a narrow magenta margin on both sides, "
         "the strips never touch the neighbouring cells.")
PLACES = "Each numbered photo shows a REAL place. Draw it so that people who know it recognise it at once: same silhouette, same colours, same roof, but simplified."


def pano_a(L, what, ends, top):
    return f"""Draw the horizon of a driving game, a very wide panorama in 3:1 format (3072x1024 pixels), covering half a turn of the horizon. {what} {REF}

Composition: the horizon line is at ONE QUARTER of the height from the bottom; below it, only soft land, calm and hazy. All the upper half is sky, and the very top edge is one flat even colour: {top}. At the left edge and at the right edge: {ends}, at the same height and with the same colours on both sides.
Slightly pale and hazy, with less contrast than the characters of the game. No road, no car, no characters.

{LINE.format(LIGHT[L])}"""


def pano_b(L, what, ends):
    return f"""Same game, same drawing style, same light, same sky colours and same haze as the panorama you just drew: this is the OTHER half of the horizon, and the two images will be joined edge to edge in a circle. {REF}

A very wide panorama in 3:1 format (3072x1024 pixels). {what}
Composition: the horizon line is at ONE QUARTER of the height from the bottom, exactly as in the first panorama. Everything above is sky, and the very top edge is the same flat colour as before. At the left edge and at the right edge: {ends}, the same height and colours as at the edges of the first panorama.
No road, no car, no characters.

{LINE.format(LIGHT[L])}"""


def sheet(L, intro, cells, extra=""):
    lines = "\n".join(f"{i} {c}{';' if i < 8 else '.'}" for i, c in enumerate(cells, 1))
    return f"""{intro} {REF}

{GRID} {extra}
{lines}

{GAME} {MAG}

{LINE.format(LIGHT[L])}"""


G1, G2 = "L'horizon", "Le décor de la spéciale"
KP, KS = "panorama 3:1, image pleine", "planche 4×2, fond magenta"


def stage(i, L, a, b, places, near):
    """Quatre cartes : deux panoramas, les lieux, les alentours."""
    return [
        dict(g=G1, title=a[0], file=f"panorama_{i}_a_src.png", kind=KP, ref=f"{i}_1", attach=a[1], prompt=pano_a(L, *a[2]), check=a[3]),
        dict(g=G1, title=b[0], file=f"panorama_{i}_b_src.png", kind=KP, ref=f"{i}_1", attach="la même planche que la carte 1. À faire juste après, dans la même conversation.", prompt=pano_b(L, *b[1]), check=b[2]),
        dict(g=G2, title=places[0], file=f"{i}_miesta_src.png", kind=KS, ref=f"{i}_2", attach=places[1], prompt=sheet(L, PLACES, places[2], WHOLE + " " + SIGN), check=places[3]),
        dict(g=G2, title=near[0], file=f"{i}_okolie_src.png", kind=KS, ref=f"{i}_3", attach=near[1], prompt=sheet(L, near[2], near[3], STRIP), check=near[4]),
    ]


HILLS = "low, gentle, wooded hills"
SAME = "le **même ciel** et le même horizon que la carte 1, des bords **bas** des deux côtés."
CASTLE = "standing on a low band of grey rock and green bushes that ends flat at the bottom"
SETS = []

SETS.append(("ba", "1 · Bratislava", "les quais du Danube, du Modrý kostolík au château de Devín, en plein soleil", stage(
    "ba", "sun",
    ("Les Petites Carpates", "1 à 3 = le Danube et ses rives, 4 = le style et la composition (sans ces hautes montagnes).",
     ("The photos show the real country around Bratislava, on the Danube; the last picture is a panorama already drawn for this game: same style and same composition, but NOT those high mountains. Here we see the LITTLE CARPATHIANS (Malé Karpaty): long, low, rounded ridges covered with green leafy forest, the highest a little right of the middle, only about one eighth of the image above the horizon. On the top of the highest ridge stands the slim white TELEVISION TOWER of Kamzík, tall and thin, with a wider part in the middle like a spindle and a red and white mast. On the lower slopes: small vineyards in neat rows and a few red roofs.",
      HILLS, "a clean light blue"), "des collines **basses et rondes**, la **tour de Kamzík** bien visible, aucun château, le haut en **bleu uni**."),
    ("L'autre rive du Danube", ("On the left half, far away behind a band of trees, a few long rows of the pale PANEL BLOCKS of Petržalka, small and hazy. In the middle and on the right, the wide flat country towards Austria: riverside poplar and willow forest, a line of tiny white wind turbines on the horizon, and near the right end the small steep wooded hill of Hainburg.", HILLS), SAME),
    ("Les lieux de Bratislava", "les photos 1 à 8 (le prompt dit laquelle va avec quelle case), 9 = le style.", [
        "the BLUE CHURCH, Modrý kostolík (photo 1): pale blue walls with white decoration, a slim round tower, a glazed blue roof, soft rounded shapes",
        "the REDUTA concert hall (photo 2): cream yellow, rounded corner front with a big arched door, stone garlands and urns, dark roof",
        "MICHAEL'S GATE, Michalská brána (photo 3, the tower at the end of the street): a tall slim white tower with a green copper onion top in several steps, and an arched gate at its foot",
        "SAINT MARTIN'S CATHEDRAL (photo 4): a grey-white Gothic church, steep dark red roof, one high square tower with a green copper top; on the very point a small golden crown on a cushion",
        f"BRATISLAVA CASTLE (photo 5): the big white square palace with four corner towers and red roofs, {CASTLE}",
        "the SNP BRIDGE (photos 6 and 7), whole and exactly from the side: one single leaning double pylon at the right end, carrying the round flying saucer restaurant on its top, a few long straight cables and the thin flat deck crossing the whole cell",
        "a white Danube RIVER BOAT, exactly from the side, two decks with many windows, a small Slovak flag at the back, no name",
        "DEVÍN CASTLE (photo 8): the ruined stone castle on the top of its big grey cliff, broken walls going down the slope, and at the left the small lonely Maiden Tower on its own thin rock; the base ends flat",
     ], "chaque lieu **reconnaissable**, la **soucoupe** sur le pont, le blason si un drapeau apparaît, le bas des châteaux **plat**."),
    ("Les quais et la vieille ville", "1 et 2 = les vraies façades, 3 et 4 = des dessins du jeu, pour le style.",
     "Photos 1 and 2 show the real old houses of Bratislava; the last two pictures are drawings of this game, for the style. Draw the things at the side of the road along the Danube.", [
        "STRIP, about one and a half times as wide as high: a row of four old town houses, three floors, pastel yellow, pale green, salmon and cream, red tiled roofs, white window frames",
        "STRIP, about one and a half times as wide as high: a row of two elegant palaces around 1900, cream stone, tall windows, small balconies, grey-green roofs",
        "STRIP, three times as wide as high: the RAILING of the quay, painted dark green iron bars on a low stone kerb, we see through it",
        "a big LINDEN tree, round and dense, light green",
        "a tall narrow POPLAR, like a feather",
        "a WEEPING WILLOW with long hanging branches",
        "an old-fashioned black cast-iron STREET LAMP with two round white globes, thin and tall, alone in the middle of the cell",
        "a red and cream TRAM, exactly from the side, whole, completely blank, no advertising",
     ], "les bandes 1 à 3 **bien de face**, coupées **droit** aux deux bouts et **sans toucher** les voisines, du magenta **entre les barreaux** du 3."))))

SETS.append(("bo", "2 · Trenčín et Bojnice", "de Piešťany au château de Bojnice, l'été, entre villages et tournesols", stage(
    "bo", "sun",
    ("Les collines de Strážov", "1 et 2 = le paysage, 3 = le style et la composition (sans ces hautes montagnes).",
     ("The photos show the real country around Trenčín and Bojnice; the last picture is a panorama already drawn for this game: same style and same composition, but NOT those high mountains. Here we see the STRÁŽOV HILLS (Strážovské vrchy): many round hills covered with leafy forest, one behind the other, paler and bluer with the distance, with white LIMESTONE CLIFFS showing here and there between the trees, and one higher summit with a grassy top at about one third from the left. The hills reach about one sixth of the image above the horizon.",
      HILLS, "a clean light blue"), "des collines **boisées** avec des **falaises claires**, aucun château (le jeu les ajoute), le haut en **bleu uni**."),
    ("La vallée du Váh", ("The wide green valley of the river Váh: yellow, light green and brown fields like a patchwork, rows of poplars, two tiny villages with a church tower, a short shining piece of the river; far behind, low and pale blue, the long soft ridge of the White Carpathians (Biele Karpaty).", HILLS), SAME),
    ("Châteaux et vieilles pierres", "les photos 1 à 8 (dans l'ordre des cases), 9 = le style.", [
        "the COLONNADE BRIDGE of Piešťany (photo 1), exactly from the side, whole: a long low white covered footbridge, very modern lines of the 1930s, a flat roof on slim columns, a few low piers",
        "the BARLOLÁMAČ, symbol of Piešťany (photo 2): a dark bronze statue of a man in a loincloth breaking his crutch in two over his chest, on a low stone base",
        "the SYNAGOGUE of Trenčín (photo 3): cream walls, a big green-blue dome and small domes on the corner towers, pointed arches on the ground floor",
        "the TOWN TOWER of Trenčín, Mestská veža (photo 4): a tall white tower with several edges, a gallery and a clock near the top, a small dark roof, an arched gate at its foot",
        f"TRENČÍN CASTLE (photo 5): the big pale stone castle with its high square Matthew's Tower with a dark wooden top, a long palace with dark roofs, walls in steps, {CASTLE}",
        f"the ruin of UHROVEC CASTLE (photo 6), in summer: high round broken stone walls with empty windows, a wooden bridge to the gate, {CASTLE}",
        "KING MATTHIAS' LINDEN in Bojnice (photo 7), more than seven hundred years old: a gigantic round green tree on an enormous short knotty trunk, with a small wooden fence around it",
        "BOJNICE CASTLE (photo 8), a real fairy-tale castle: cream stone, many pointed towers with blue-grey roofs like in the Loire valley, one high central tower, Gothic windows, on a low band of rock and bushes that ends flat at the bottom",
     ], "chaque lieu **reconnaissable**, le pont **de profil**, le bas des châteaux **plat**, pas d'arbres devant."),
    ("Villages et champs", "1 et 2 = de vraies maisons, 3 et 4 = des dessins du jeu, pour le style.",
     "Photos 1 and 2 show real houses of this region; the last two pictures are drawings of this game, for the style. Draw the things at the side of a country road in summer.", [
        "STRIP, two and a half times as wide as high: three village houses side by side, one floor, cream, pale green and white walls, red-brown tiled roofs, flower boxes, joined by low garden walls with wooden gates",
        "STRIP, three times as wide as high: the edge of a SUNFLOWER field, a dense wall of green leaves and big yellow flowers looking at us",
        "STRIP, two and a half times as wide as high: the edge of a MAIZE field, a dense wall of tall green plants with a few yellow cobs",
        "a tall BEECH tree with a smooth grey trunk and a wide green crown",
        "a small APPLE tree full of red apples",
        "a big traditional HAYSTACK around a wooden pole",
        "a small white roadside CHAPEL with a red roof and a little iron cross, an arched niche with a candle and flowers",
        "a STORK standing in its big round nest on the top of an electricity pole, the pole goes down to the bottom of the cell",
     ], "les bandes 1 à 3 **bien de face**, coupées **droit** aux deux bouts et **sans toucher** les voisines, la cigogne avec son poteau **entier**."))))

SETS.append(("or", "3 · Orava", "sous la pluie, d'Istebné à Zuberec", stage(
    "or", "rain",
    ("Les Roháče dans les nuages", "1 et 2 = la rivière et le lac, 3 = le style et la composition.",
     ("The photos show the real country of ORAVA, in the north of Slovakia (they were taken in good weather, we want RAIN); the last picture is a panorama already drawn for this game: same style and same composition. Here we see dark green spruce hills, one behind the other, with torn strips of white mist rising between them; behind, grey-blue, the sharp jagged ridge of the ROHÁČE (Western Tatras), its summits half hidden in the clouds; and at about one quarter from the left the lonely pointed pyramid of the CHOČ, higher than the hills around. The mountains reach about one quarter of the image above the horizon. Heavy grey clouds in several layers, lighter near the horizon.",
      "low, gentle, spruce-covered hills in the mist", "a flat blue-grey"), "un ciel **gris**, des **bancs de brume** entre les collines, le Choč **pointu**, le haut en **gris-bleu uni**, pas de gouttes de pluie."),
    ("Babia hora", ("Wide wet meadows and dark spruce woods, two tiny villages with smoking chimneys, a far grey piece of lake; behind, the very long, soft and rounded mountain of BABIA HORA (as the mountain behind the lake in photo 2), alone, a bit higher than everything, its bald top touching the clouds. Heavy grey clouds and strips of mist as in the first panorama.", "low, gentle, spruce-covered hills in the mist"), SAME),
    ("Les lieux d'Orava", "les photos 1 à 7 (le prompt dit laquelle va avec quelle case), 8 = le style.", [
        "the wooden CHURCH of ISTEBNÉ (photo 1, the big dark roof behind the trees; without the trees and without the small stone house): a long low church of dark brown planks, an enormous steep shingle roof, tiny windows, and next to it a small separate wooden bell tower",
        "ORAVA CASTLE, Oravský hrad (photo 2): the high white and grey castle climbing in three levels up a narrow vertical rock, the smallest palace at the very top, brown shingle roofs; the rock ends flat at the bottom",
        "a wooden RAFT of the river Orava, exactly from the side, whole: long logs tied together, two benches, two RAFTSMEN, a badger and a fox in white shirts, dark waistcoats and black hats, each with a long pole",
        "three traditional log houses of PODBIEL (they look like photo 3): dark brown beams, steep grey shingle roofs, small white-framed windows with geraniums, gables towards us",
        "the Gothic wooden CHURCH of TVRDOŠÍN (photo 4): a dark wooden church with a very steep shingle roof in two levels, a small pointed turret, a covered gallery all around",
        "the small island of SLANICA in the middle of the Orava lake (photo 5): a low flat wooded island, very wide, with a small white baroque church with a red roof in its middle, half hidden by the trees; a thin line of pale beach at the bottom",
        "the small red FOREST RAILWAY train of Orava (photo 6), exactly from the side, whole: the red diesel engine and two open wooden coaches with a roof",
        "a farm of the open-air museum of ZUBEREC (photo 7): a big log house under an enormous shingle roof, with the little covered well in front",
     ], "chaque lieu **reconnaissable**, le château **en étages** sur son rocher, radeau et train **de profil**, des toits **mouillés**."),
    ("Au bord de la route, sous la pluie", "1 et 2 = de vraies maisons en bois, 3 et 4 = des dessins du jeu, pour le style.",
     "Photos 1 and 2 show real wooden houses of this region; the last two pictures are drawings of this game, for the style of the trees and of the animal spectators. Draw the things at the side of a mountain road in the rain.", [
        "STRIP, two and a half times as wide as high: three log houses side by side, dark brown beams with white lines between them, steep grey shingle roofs, small lit windows, joined by a wooden fence",
        "a BIRCH tree, white trunk with black marks, light green leaves, branches bending under the rain",
        "a big tuft of dark green FERNS, wider than tall",
        "OSTRVA, the traditional wooden pole with side branches on which hay is dried: a shaggy cone of hay on a pole",
        "a small group of three wet white SHEEP with a black one, looking at us, not amused",
        "a SALAŠ, a shepherd's hut: a low dark log cabin with a shingle roof, smoke from the roof, two wooden buckets and white cheeses hanging in front",
        "a BAČA, the head shepherd, a big grey sheepdog standing on two legs in a long white fleece coat, a black hat with small shells and a wide leather belt, waving a carved shepherd's axe (valaška)",
        "a cheering spectator, a HEDGEHOG in a yellow raincoat and rubber boots, jumping under a big red umbrella",
     ], "la bande 1 **bien de face** et coupée **droit** aux deux bouts, le berger et le hérisson **entiers**, les moutons **vexés**."))))

SETS.append(("sp", "4 · Spiš", "pleins gaz dans les champs, de Levoča au château de Spiš", stage(
    "sp", "sun",
    ("Les Tatras au loin", "1 et 2 = le paysage, 3 = le panorama des Tatras déjà dessiné : ici, les mêmes, mais beaucoup plus loin.",
     ("The photos show the real country of SPIŠ; the last picture is a panorama already drawn for this game: same style and same composition. Here we see golden wheat fields and green pastures rolling away to the horizon, a few small dark woods, one tiny village with a white church; behind them the low wooded LEVOČA HILLS; and very far away, on the left half only, the jagged wall of the HIGH TATRAS, small, pale blue, almost the colour of the sky, not higher than one eighth of the image above the horizon.",
      "low, gentle hills with fields and small woods", "a clean bright blue"), "des Tatras **petites et pâles**, à gauche seulement, des champs **dorés**, pas de château (le jeu l'ajoute), le haut en **bleu uni**."),
    ("La crête du Branisko", ("Rolling fields in broad stripes, yellow, green and light brown, with lines of trees between them; behind, the long dark green wooded ridge of the BRANISKO, straight and calm, a little higher in the middle; on the right, blue and far, the soft hills of the Slovak Ore Mountains (Slovenské rudohorie). Big white summer clouds, small and far.", "low, gentle hills with fields and small woods"), SAME),
    ("Levoča et Spišský hrad", "les photos 1 à 7 (le prompt dit laquelle va avec quelle case), 8 = le style.", [
        "the KOŠICE GATE of Levoča (photo 1): a square pink-cream tower with an arched gate, a high pointed dark roof, and a piece of the stone town wall on both sides",
        "the TOWN HALL of Levoča (photo 2, the building on the right): white Renaissance building with two floors of open arcades, small red gables with curved shapes, and its white bell tower with a clock behind it",
        "SAINT JAMES' CHURCH of Levoča (photo 2, on the left): a long Gothic church with a steep red-brown roof and one slim, very high white tower with a pointed dark spire and a clock",
        "the basilica of MARIÁNSKA HORA (photo 3): a yellow neo-Gothic church with brown stone corners, a high pointed grey spire and a big round rose window, on a low band of grass",
        "SPIŠSKÁ KAPITULA (photo 4): the grey stone cathedral with its two square towers with pointed roofs, and in front of it the long low town wall with small white and red-roofed houses behind",
        "SPIŠ CASTLE (photo 5), one of the biggest castles of Europe: an enormous white ruin spread along the top of a wide bare green hill, the round tower and the high palace walls on the rock at the top left, long walls going down to the right; VERY wide, it fills the whole cell",
        "the rocks of DREVENÍK (photo 6): a wide plateau of pale grey limestone cliffs and narrow stone towers with small trees on the top; it fills the whole width of the cell",
        "the church of ŽEHRA (photo 7): a small dazzling white church with a square tower and a big dark brown shingle ONION on top, behind a low round white wall with a shingle roof",
     ], "chaque lieu **reconnaissable**, le château **très large** et blanc, l'oignon de Žehra **énorme**, pas de passants."),
    ("Dans les champs", "1 = les maisons de Levoča, 2 = le sysel (l'écureuil terrestre), 3 et 4 = des dessins du jeu, pour le style.",
     "Photo 1 shows the real town of Levoča, photo 2 a real European ground squirrel (sysel); the last two pictures are drawings of this game, for the style. Draw the things at the side of a fast road through the fields.", [
        "STRIP, about one and a half times as wide as high: a row of three Renaissance merchants' houses of Levoča, two floors, wide arched doors, ochre, pale green and pink-beige walls with white painted decoration, red-brown roofs",
        "STRIP, three times as wide as high: the edge of a ripe WHEAT field, a dense golden wall of ears, almost the same height everywhere",
        "a tuft of red POPPIES and blue cornflowers in green grass, wider than tall; the poppies are orange-red, never pink",
        "an old round PEAR tree full of small yellow pears",
        "a stone roadside CROSS (božia muka) on a high base, with a small tin roof and a jar of wild flowers",
        "a big red COMBINE HARVESTER, exactly from the side, in a small cloud of straw, a mole in overalls at the wheel, completely blank",
        "a family of four European GROUND SQUIRRELS (photo 2) standing upright next to their hole, like little posts, all looking in the same direction, one of them with sunglasses",
        "three brown and white COWS, one lying, one eating, one looking at us with grass in her mouth",
     ], "les bandes 1 et 2 **bien de face** et coupées **droit** aux deux bouts, les coquelicots **rouge orangé** et pas roses."))))

SETS.append(("ke", "5 · Košice", "la descente de Jahodná vers la ville, au coucher du soleil", stage(
    "ke", "dusk",
    ("Les collines au-dessus de Košice", "1 et 2 = Jahodná et ses pentes, 3 = le style et la composition (sans ces hautes montagnes).",
     ("The photos show the real hills above KOŠICE; the last picture is a panorama already drawn for this game: same style and same composition, but NOT those high mountains, and here the SUN IS SETTING. We see wooded hills in many layers, dark warm green in front, then brown-violet, then pale orange with the distance, one of them with the light green stripe of a ski slope; the big round orange sun just above the hills at about one third from the left, with a wide golden glow. The hills reach about one sixth of the image above the horizon. The sky goes from bright gold near the horizon, through soft orange, to a calm blue-grey at the top; a few long thin clouds lit from below.",
      HILLS, "a flat soft blue-grey"), "le soleil **une seule fois**, à gauche, un ciel **doré en bas** et **bleu-gris uni** en haut, la piste de ski sur une colline."),
    ("La ville dans la plaine", ("The wide basin of Košice in the evening light: far away, small and hazy, the long pale rows of panel blocks with the first lit windows, one thin tall chimney and the two spires of the cathedral as a tiny silhouette; behind them, low and blue, the dark round old volcanoes of the SLANSKÉ VRCHY hills. The sun is NOT in this image, but the light is the same: the sky is softer, peach near the horizon.", HILLS), "pas de deuxième soleil, " + SAME),
    ("Les lieux de Košice", "les photos 1 à 8 (dans l'ordre des cases), 9 = le style.", [
        "the red wooden mountain CHALET of Jahodná (photo 1), with a wide sloping roof, a terrace and a pair of skis against the wall",
        "the LOOKOUT TOWER of Hradová (photo 2): a white open metal and concrete tower with stairs, each platform wider than the one below, a red railing at the top",
        "JAKAB'S PALACE (photo 3): a small neo-Gothic palace of pale and brown stone, a square corner tower with a pointed green roof and four little turrets, green glazed roofs",
        "the IMMACULATA plague column (photo 4): a high twisted stone column covered with clouds and small angels, a golden halo of stars around the statue on the top, statues of saints on the base",
        "the STATE THEATRE (photo 5, taken at night: we want it at sunset): cream walls with rich white decoration, a row of high arches, a big dark dome with a small statue on the top",
        "SAINT URBAN'S TOWER (photo 6): a square white Renaissance tower, a high four-sided brown roof with a cross, a low gallery of arches at its foot, a big old cracked bell standing in front",
        "SAINT ELIZABETH'S CATHEDRAL (photo 7), the biggest church of Slovakia: pale grey Gothic stone, the rich north side with pointed windows, a steep roof with a COLOURED TILE pattern (green, yellow, red, brown), one tall tower with a rounded copper top and one short tower, a slim spire in the middle",
        "SAINT MICHAEL'S CHAPEL (photo 8): a small Gothic chapel with stone buttresses, a very steep patterned roof and one small slim tower above the front",
     ], "la cathédrale avec son **toit de tuiles colorées**, le théâtre **au soleil couchant**, chaque lieu entier, aucun rose dans les ombres."),
    ("La grande rue et la forêt", "1 et 2 = la vraie Hlavná ulica, 3 et 4 = des dessins du jeu, pour le style.",
     "Photos 1 and 2 show the real main street of Košice; the last two pictures are drawings of this game, for the style. Draw the things at the side of the road.", [
        "STRIP, about one and a half times as wide as high: a row of four old town houses, two or three floors, ochre, pale green, brick red and cream, steep brown roofs, some windows already lit",
        "STRIP, about one and a half times as wide as high: two big palaces around 1900, orange brick and cream stone, tall arched windows, small towers and iron decoration on the roof",
        "an old-fashioned green cast-iron STREET LAMP with three lit lanterns, thin and tall, alone in the middle of the cell",
        "a modern red and white TRAM, exactly from the side, whole, completely blank, no advertising, lit windows",
        "a CHESTNUT tree, round, dark green, with spiky green chestnuts",
        "an OAK tree at the very end of summer, warm yellow-green and light brown",
        "the round stone FOUNTAIN of the main street (photo 1), with several jets of water lit in gold",
        "a CAFÉ TERRACE: two small tables under a big cream parasol, a cat and a dog in love drinking lemonade",
     ], "les bandes 1 et 2 **bien de face** et coupées **droit** aux deux bouts, la lampe **seule**, le tram sans aucune inscription."))))

SETS.append(("po", "6 · Prešov, la spéciale bonus", "de nuit, de Solivar à la rue où Andrea est née", stage(
    "po", "night",
    ("La nuit sur les Slanské vrchy", "1 et 2 = les collines autour de Prešov, 3 = le style et la composition (sans ces hautes montagnes).",
     ("The photos show the real hills around PREŠOV, by day; the last picture is a panorama already drawn for this game: same style and same composition, but NOT those high mountains, and here it is a clear summer NIGHT. We see the dark blue silhouettes of the SLANSKÉ VRCHY, old round volcanoes covered with forest, in three layers, each one paler with the distance; in front, black-blue fields with three or four tiny groups of yellow village lights. A big FULL MOON with a soft halo at about two thirds from the left, many small stars, a pale strip of Milky Way. The hills reach about one sixth of the image above the horizon. The sky goes from a lighter blue near the horizon to deep navy blue at the top.",
      "low, gentle, dark hills", "a flat deep navy blue"), "la lune **une seule fois**, à droite, un bleu nuit **uni** tout en haut, des collines encore **lisibles**, pas noires."),
    ("Les lumières de la ville", ("The valley of the river Torysa by night: in the middle, small and far, the lights of the town of Prešov, hundreds of warm yellow points, a few rows of panel blocks with lit windows, the tiny lit church tower of Saint Nicholas; behind, the dark wooded ridges, and at about one quarter from the left the very regular CONE of a lonely hill (without the castle, the game adds it). Stars, but NO moon in this image.", "low, gentle, dark hills"), "pas de deuxième lune, " + SAME),
    ("Les lieux de Prešov, la nuit", "les photos 1 à 8 (dans l'ordre des cases), 9 = le style. Les photos sont presque toutes de jour : le dessin, lui, est de nuit.", [
        "the SALT STOREHOUSE of Solivar (photo 1): a very long white building with a row of arches on the ground floor, an enormous dark shingle roof and a white clock tower in the middle, lit from below",
        f"the ruin of KAPUŠANY CASTLE (photo 2): high broken grey walls with one square tower, two warm torches at the gate, {CASTLE}",
        f"the ruin of ŠARIŠ CASTLE (photo 3): a massive broken round tower and low long walls with bushes, silver in the moonlight, {CASTLE}",
        "the church of the CALVARY of Prešov (photo 4): a dark red baroque church with white pillars, two front towers and a small middle tower with black pointed roofs, lit windows; next to it two tiny red and white chapels on the grass",
        "the RÁKÓCZI PALACE (photo 5): white Renaissance front, three small bay windows, and on the top the high decorated wall with a row of little stone gables like a crown, some windows lit",
        "the NEPTUNE FOUNTAIN (photo 6): the pale stone statue of Neptune with his crown and his golden trident on a pile of rocks, in a round basin with water, lit from below",
        "the Greek Catholic CATHEDRAL OF SAINT JOHN THE BAPTIST (photo 7): a baroque church with a rich pale front and one slim tower with a dark green onion top, glowing in golden light",
        "SAINT NICHOLAS' CHURCH (photo 8, the high tower behind the trees): a big pale Gothic church with a steep roof and one very high square tower with a gallery, a long pointed green spire and four little spires around it, lit from below",
     ], "des **fenêtres jaunes** partout, des murs encore **lisibles**, la « couronne » sur le palais Rákóczi, le trident **doré**."),
    ("La rue de mamie, la nuit", "1 et 2 = la vraie Hlavná ulica (de jour), 3 = les spectateurs du jeu, 4 = les arbres du jeu, pour le style.",
     "Photos 1 and 2 show the real main street of Prešov, by day: we want it by NIGHT. The last two pictures are drawings of this game, for the style of the animals and of the plants. Draw the things at the side of the road for the last, happy night stage: a family is coming home.", [
        "STRIP, about one and a half times as wide as high: a row of three old town houses, two floors, ochre, white and old rose-brown, dark roofs, about half of the windows lit in warm yellow, one arched passage",
        "an old-fashioned black STREET LAMP with one big lit yellow lantern, thin and tall, alone in the middle of the cell, no halo",
        "FIREWORKS: three big round bursts of thick clean strokes, golden yellow, orange-red and light blue, opaque, no glow, no pink",
        "a small night MARKET STALL with a red and white striped roof and a string of light bulbs, a round hamster lady selling big golden langoše",
        "Andrea's GRANDMOTHER: a small, old, very happy HARE with a flowered headscarf, round glasses and an apron, holding up a lantern in one hand and a steaming plate of dumplings (pirohy) in the other",
        "a small group of cheering animal neighbours, a bear, a goat and a little mouse on the bear's shoulders, with paper lanterns, one of them waving a Slovak flag; it is the real flag, white, blue and red stripes WITH the coat of arms on the left",
        "a black and white CAT sitting on a piece of stone wall, shining yellow eyes, his tail hanging down",
        "an OWL on the top of an old wooden post, big round orange eyes, very surprised",
     ], "la bande 1 **bien de face** et coupée **droit** aux deux bouts, le feu d'artifice **sans halo ni rose**, le **blason** sur le drapeau, mamie bien **reconnaissable en hase**."))))

SETS[3][3].append(dict(g="Retouche", title="Retouche : les Tatras au loin, sans le château", file="panorama_sp_a_src.png", kind=KP, ref="sp_4",
    attach="ton premier panorama de Spiš, celui avec le château. Le jeu ajoute déjà le vrai : ici, il est en double.",
    prompt="""Redraw the attached panorama EXACTLY as it is: same 3:1 format (3072x1024 pixels), same drawing style, same sky, same clouds, same colours, same High Tatras on the left, same fields, same village with the white church, same wheat in front, same left and right edges.

Only ONE change: remove the castle and its walls completely. The hill where it stood becomes lower and softer: a simple rounded green hill with a few bushes, no higher than the wooded hills on its left and on its right. No castle, no ruin and no tower anywhere.

No text, no characters, no road.""",
    check="**plus aucun château**, une colline **basse** à sa place, et tout le reste **identique**, surtout les deux bords gauche et droit."))

INTRO = """Zajko Rally, spéciale {n} : {what}.

• 4 cartes : deux moitiés d'horizon, les lieux, les alentours. Une seule conversation ChatGPT, dans l'ordre.
• La spéciale se joue déjà avec des dessins provisoires : chaque image les remplace dès que tu me l'envoies, même une par une.
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond magenta pour les planches, image pleine pour les panoramas.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les photos de référence viennent de Wikimedia Commons (auteurs : art/refs/CREDITS.md)."""

BUST = ("Every drawing shows him from the waist up, facing us, the same size in every cell, cut flat at the bottom.")
BOSS = ("MAREK, the badger of the attached sheet, who has left his old job and now runs a small village garage. Draw EXACTLY the same character: same head, same black and white stripes, same dark hands, "
        "same proportions, same drawing style. Only his clothes are new: navy blue mechanic's dungarees with a few oil stains over his cream shirt with rolled-up sleeves, a pencil behind his ear, an oily rag on his shoulder, NO badge")
SHOP = [
    dict(g="Le patron", title="Marek, huit têtes", file="marek_src.png", kind=KS, ref="tu_3", attach="Marek dans le point & click : c'est lui, à garder tel quel, seule la tenue change.",
         prompt=sheet("sun", f"A character for our driving game. {BOSS}. He sells completely useless car accessories with enormous self-confidence, but he is kind.", [
             "welcoming us, both arms wide open, big warm smile",
             "selling: leaning towards us, one hand beside his mouth as if telling a secret, one eyebrow up",
             "selling: thumb and finger making a circle, \"first quality\", one eye closed, very proud",
             "selling: hand on his heart, swearing that it is true, a drop of sweat on his forehead",
             "disappointed: arms hanging, ears down, wet eyes",
             "proud: arms crossed, a big wrench in one hand, chin up",
             "sorry: showing us the empty palm of his hand, eyes on our empty pocket, a bit embarrassed",
             "roaring with laughter, slapping his belly, tears in his eyes",
         ], BUST), check="c'est bien **Marek**, à la même taille partout, en **salopette bleu marine** et sans badge, huit expressions **bien différentes**."),
    dict(g="Le patron", title="L'atelier", file="garaz_src.png", kind="image 2:3 verticale, pleine", ref="tu_1", attach="la même planche, pour le style seulement.",
         prompt=f"""The background of the workshop screen of our driving game, in 2:3 PORTRAIT format (1024x1536 pixels), same style as the attached sheet, but WITHOUT any character and without the car. {REF}

The inside of a small, old, cosy Slovak village garage: a wall of tools with their painted outlines (one is missing), shelves full of absurd car accessories, old tyres, garden gnomes, a radio, a coffee pot on a gas burner, a string of dried mushrooms and garlic, a calendar with a picture of a tractor, an open door at the back with a view of a green meadow and a goat looking in. Warm light of one hanging lamp.
The game writes on top of it: keep it calm and rather DARK, brown and dark green, little contrast, with the most amusing details near the top and near the bottom, the middle quieter.

{LINE.format("warm lamp light")}""", check="plutôt **sombre et calme**, personne dedans, rien d'écrit nulle part (attention au calendrier)."),
    dict(g="Les accessoires", title="La vitrine 1 : le toit et l'intérieur", file="tovar_a_src.png", kind=KS, ref="tu_2", attach="la voiture et des dessins du jeu, pour le style seulement.",
         prompt=sheet("sun", "Shop pictures for a parody of car-tuning games: ridiculous family-car accessories, drawn as proudly as if they were racing parts. The attached sheet is only there for the style: do NOT draw the car or the characters.", [
             "two small SUPPORTER FLAGS for car windows, crossed: the real flag of Slovakia, white, blue and red stripes WITH the coat of arms (red shield, white double cross on three blue hills)",
             "an old pair of wooden SKIS with leather straps, tied together with a string, a tiny bit of snow still on them",
             "an \"aerodynamic\" ROOF BOX: a shiny dark grey roof box shaped like a rocket, with an orange lightning and two small silver fins",
             "a racing SPOILER made from an IRONING BOARD: the board with its flowered cover on two aluminium racing supports",
             "a car seat COVER made of brown WOODEN BEADS, folded over a seat",
             "a steering wheel in long orange-brown FUR, fluffy",
             "a small brown plastic DOG with a NODDING HEAD, on a little base, two small curved lines beside his head",
             "a racing CHILD SEAT in black CARBON fibre, with red belts and a small teddy bear in it",
         ]), check="huit objets **qu'on devine tout de suite** en tout petit, le **blason** sur les drapeaux, rien d'écrit."),
    dict(g="Les accessoires", title="La vitrine 2 : l'arrière et le moteur", file="tovar_b_src.png", kind=KS, ref="tu_2", attach="la même planche. À faire juste après la carte 3.",
         prompt=sheet("sun", "The second sheet of the same shop pictures, same style, same thickness of outlines, same proud presentation. The attached sheet is only there for the style: do NOT draw the car or the characters.", [
             "a yellow diamond-shaped car STICKER with the black silhouette of a baby hare in a racing helmet and a lightning, no text",
             "a yellow-green TENNIS BALL pushed onto a chrome TOW BAR hook",
             "a jute SACK OF POTATOES, open, a few potatoes falling out, tied with a red ribbon",
             "a TURBO COOL BOX: a red and white picnic cool box with two big chrome exhaust pipes and a small fan, cold mist coming out",
             "an AIR FRESHENER: a flat green cardboard spruce tree on a string, with small muscular arms",
             "a big roll of silver ADHESIVE TAPE, shining like a trophy",
             "a music CASSETTE of a brass band: an orange cassette with a small golden trumpet on it and two notes flying out, blank label",
             "a pile of SNOW CHAINS with a little sun hat on top",
         ]), check="huit objets **lisibles en tout petit**, la cassette et l'autocollant **sans texte**."),
    dict(g="Les accessoires", title="Montés sur la voiture", file="doplnky_src.png", kind=KS, ref="tu_2", attach="1 et 2 = la voiture vue de dos : c'est sur elle que le jeu pose ces pièces.",
         prompt=sheet("sun", "The attached sheet shows the car of our game seen from behind (picture 1). The game sticks accessories on it while driving. Draw ONLY the accessories, never the car and never the characters, all seen EXACTLY FROM BEHIND and from slightly above, like the car in picture 1. The car is light blue: no blue on these pieces, except on the flags. Same thick outlines as the car.", [
             "a dark grey rocket-shaped ROOF BOX seen from behind, on two short metal bars: a wide rounded back with an orange lightning and two small silver fins, twice as wide as high",
             "a rear SPOILER made from an IRONING BOARD, seen from behind: the long board with its red flowered cover, horizontal, on two aluminium supports standing at the bottom, very wide",
             "four old wooden SKIS lying flat side by side on two roof bars, seen from behind: we see their ends and a bit of their tops in perspective, wide and low",
             "a roof bar with TWO flags of Slovakia, one at each end, blowing backwards: white, blue and red stripes WITH the coat of arms (red shield, white double cross on three blue hills); the whole width of the cell, nothing between the flags",
             "a chrome tow bar hook pointing towards us, with a yellow-green TENNIS BALL pushed onto it",
             "a red and white COOL BOX seen from behind with two big chrome exhaust pipes, small flames coming out of them",
             "a big jute SACK OF POTATOES lying on the boot, seen from behind, tied with a red and yellow strap, one potato looking out",
             "a yellow diamond-shaped STICKER with the black silhouette of a baby hare in a racing helmet and a lightning, flat, exactly from the front, no text",
         ]), check="**aucune voiture**, tout vu **de dos**, pas de bleu (sauf les drapeaux), le vide **entre les deux drapeaux** bien magenta."),
]
HELM = ("an open-face RALLY HELMET: round, glossy white, open in front so that the whole face stays visible, a short black peak above the forehead, a black chin strap, "
        "two neat holes on top through which BOTH EARS come out completely, and a thin black MICROPHONE arm coming from the left side of the helmet to just in front of the mouth, with a small round foam ball at its end. No logo, no letters, no numbers on the helmet")
GABH, ANDH = "a wide ROYAL BLUE stripe from front to back", "a wide GREEN stripe from front to back"
CREW = [
    dict(g="Les têtes", title="Gab casqué, huit têtes", file="pilot_src.png", kind=KS, ref="pi_1", attach="Gab tel qu'il est dans le cours et dans la voiture : c'est lui, à garder tel quel, seul le casque est nouveau.",
         prompt=sheet("sun", f"The DRIVER of our rally game: the red fox of the attached sheet. Draw EXACTLY the same character: same face, same muzzle, same eyes, same ears with black tips, same royal blue hoodie, same drawing style, WITHOUT the backpack. New: he wears {HELM}. His helmet has {GABH}.", [
             "calm and happy, small smile", "very concentrated, eyes narrowed, listening, one hand on the microphone", "shouting with joy, mouth wide open, one fist up", "ouch: one eye closed, teeth clenched, two small stars around the helmet",
             "embarrassed: a guilty smile, ears bent, a drop of sweat", "very surprised: huge eyes, mouth like an O, ears straight up", "shaking: teeth chattering, wavy mouth, small vibration lines around the head", "proud: chin up, eyes half closed, big smile, thumb up",
         ], "Every drawing shows him from the chest up, turned a little to the right, the same size in every cell, cut flat at the bottom."), check="c'est bien **Gab**, à la même taille partout, les **deux oreilles sorties** du casque, le **micro** visible sur les huit."),
    dict(g="Les têtes", title="Andrea casquée, huit têtes", file="kopilot_src.png", kind=KS, ref="pi_2", attach="Andrea telle qu'elle est dans le cours et dans la voiture. À faire juste après la carte 1 : même casque, bande verte.",
         prompt=sheet("sun", f"The CO-DRIVER of the same game: the hare of the attached sheet. Draw EXACTLY the same character: same face, same markings, same long ears with black tips, same green T-shirt, same drawing style, WITHOUT the yellow strap. New: she wears {HELM}. Her helmet has {ANDH}. The long ears come out of the helmet completely and stay short enough to fit in the cell (bent backwards if necessary).", [
             "calm, small ironic smile, speaking into the microphone", "warning: serious, one finger up, speaking into the microphone", "very happy, laughing, thumb up", "sorry for him: ears down, a kind sad smile",
             "reading her road book (an open notebook with small arrows, no letters), one eyebrow up", "panic: huge eyes, both hands on her helmet", "rolling her eyes, arms crossed", "winking at us",
         ], "Every drawing shows her from the chest up, turned a little to the right, the same size in every cell, cut flat at the bottom."), check="c'est bien **Andrea**, les **longues oreilles entières** dans la case, le même casque que Gab avec une bande **verte**, rien d'écrit dans le carnet."),
    dict(g="La voiture", title="Retouche : la voiture, avec les casques", file="auto_src.png", kind=KS, ref="pi_3", attach="la planche de la voiture déjà dans le jeu : à refaire à l'identique, avec les casques en plus.",
         prompt=f"""Redraw the attached sheet EXACTLY as it is: same 3:1 format (3072x1024 pixels), same 8 drawings in the same places, at the same size and at the same angles, same blue car, same four characters, same smoke, same lines, same flat pure magenta (#FF00FF) background.

Only ONE change: the two characters in FRONT wear an open-face rally helmet, seen from behind: round, glossy white, both ears coming out completely through two holes on top. The FOX (the driver, always on the left side of the car) has {GABH}; the HARE (the co-driver) has {ANDH}. Where a cheek is visible, a thin black microphone arm. The small fox in the back keeps his red cap, the small hare in the back keeps her bare head.

No text, no logo, no number.""", check="les **mêmes 8 cases** au même endroit et à la même taille, le casque **bleu à gauche**, le **vert à droite**, les oreilles entières."),
    dict(g="La voiture", title="Retouche : les dérapages, avec les casques", file="smyk_src.png", kind=KS, ref="pi_4", attach="la deuxième planche de la voiture. À faire juste après la carte 3, dans la même conversation.",
         prompt=f"""Same work on this second sheet: redraw it EXACTLY as it is, same 3:1 format (3072x1024 pixels), same 8 drawings in the same places, same size, same angles, same car, same characters, same leaves and small bird, same flat pure magenta (#FF00FF) background.

Only ONE change: the same helmets as on the sheet you just drew. The FOX, who drives, has the white helmet with {GABH}; the HARE has the white helmet with {ANDH}; both ears come out completely. Careful, in drawings 2 and 4 the car is seen from the side: keep each helmet on the right character. The two children in the back do not change.

No text, no logo, no number.""", check="les **mêmes 8 cases**, chaque casque sur la **bonne tête**, surtout dans les cases 2 et 4."),
    dict(g="La voiture", title="Retouche : l'image du titre", file="titul_src.png", kind="image 3:2, pleine", ref="pi_5", attach="l'image du titre actuelle.",
         prompt=f"""Redraw the attached picture EXACTLY as it is: same 3:2 format (1536x1024 pixels), same composition, same car, same mountains, same characters, same flying suitcases, same colours.

Only ONE change: the FOX at the steering wheel and the HARE next to him wear {HELM}. The fox's helmet has {GABH}, the hare's helmet has {ANDH}. Their faces and their expressions do not change. The two children in the back do not change.

No text anywhere.""", check="tout le reste **identique**, les deux **micros** visibles, les visages inchangés."),
]
KIDS = ("the SMALL FOX child: the same open-face white helmet, smaller, with a wide RED stripe from front to back (it REPLACES his red cap: no cap any more); and the SMALL HARE child: the same small white helmet with a wide YELLOW stripe from front to back. "
        "Their ears come out completely through two holes on top. No microphone for the children")
FAMILY = [
    dict(g="La voiture", title="Les enfants casqués : la voiture", file="auto_src.png", kind=KS, ref="de_1", attach="la planche de la voiture que tu viens de faire, déjà dans le jeu.",
         prompt=f"""Redraw the attached sheet EXACTLY as it is: same 3:1 format (3072x1024 pixels), same 8 drawings in the same places, at the same size and at the same angles, same blue car, same driver and co-driver with their white helmets (blue stripe, green stripe), same smoke, same lines, same flat pure magenta (#FF00FF) background.

Only ONE change, in all 8 drawings: the two CHILDREN sitting in the back, seen from behind, now wear a helmet too. {KIDS}.

No text, no logo, no number.""", check="les **quatre casques** dans chaque case (bleu, vert, rouge, jaune), plus de casquette, et les 8 dessins à la même place et à la même taille."),
    dict(g="La voiture", title="Les enfants casqués : les dérapages", file="smyk_src.png", kind=KS, ref="de_2", attach="la deuxième planche de la voiture. Juste après la carte 1, dans la même conversation.",
         prompt=f"""Same work on this second sheet: redraw it EXACTLY as it is, same 3:1 format (3072x1024 pixels), same 8 drawings in the same places, same size, same angles, same car, same driver and co-driver, same leaves and small bird, same flat pure magenta (#FF00FF) background.

Only ONE change, in all 8 drawings: the two children in the back wear the same helmets as on the sheet you just drew. {KIDS}.

Keep a little empty magenta space above the ears: nothing may touch the top edge. No text, no logo, no number.""", check="les **quatre casques** partout, les oreilles d'Andrea **entières** en haut."),
    dict(g="La voiture", title="Les deux dérapages à droite, Gab au volant", file="smyk_p_src.png", kind="planche 3:2, fond magenta", ref="de_3", attach="l'ancienne retouche de ces deux dessins, sans les casques : les places sont les bonnes. Toujours dans la même conversation, après la carte 2.",
         prompt=f"""Redraw the attached picture EXACTLY as it is: same format, the same 2 drawings in the same places, at the same size and at the same angles, same car, everybody in the SAME SEAT, same smoke, same flat pure magenta (#FF00FF) background.

Only ONE change: all four characters wear the helmets of the two sheets you just drew. The FOX who holds the steering wheel (dark blue hoodie) has the white helmet with a wide ROYAL BLUE stripe; the HARE next to him (green T-shirt) has the white helmet with a wide GREEN stripe. In the back, {KIDS}.

Very important: do not swap anybody. The fox stays BEHIND THE STEERING WHEEL, on the left side of the car, further from us; the hare stays in the seat closer to us. Her T-shirt is GREEN. No text, no logo, no number.""", check="**Gab au volant**, côté gauche de la voiture, **Andrea plus près de nous**, T-shirt vert, et les quatre casques."),
    dict(g="Le titre", title="Les enfants casqués : l'image du titre", file="titul_src.png", kind="image 3:2, pleine", ref="de_4", attach="la nouvelle image du titre.",
         prompt=f"""Redraw the attached picture EXACTLY as it is: same 3:2 format (1536x1024 pixels), same composition, same car, same mountains, same driver and co-driver with their helmets, same flying suitcases, same colours.

Only ONE change: the two CHILDREN in the back wear a helmet too, with a short black peak and a black chin strap, their laughing faces completely visible. {KIDS}. The small fox still holds his head with one hand: now he holds his helmet.

No text anywhere.""", check="les enfants **rient toujours**, visages bien visibles, casque **rouge** pour le renardeau et **jaune** pour la petite, tout le reste identique."),
]
LAST = [
    dict(g="La voiture", title="Retouche : le casque de la petite lapine", file="smyk_src.png", kind=KS, ref="po_1", attach="la planche des dérapages, seule, dans une **nouvelle conversation** : dans l'ancienne, ChatGPT la confond avec l'autre planche.",
         prompt="""Redraw the attached sheet EXACTLY as it is: same 3:1 format (3072x1024 pixels), same 8 drawings in the same places, at the same size and at the same angles, same car, same characters, same flat pure magenta (#FF00FF) background.

To be sure you keep the right poses, the 8 drawings of this sheet are: 1. car turned slightly to the left; 2. car seen almost from its LEFT SIDE, two wheels and the door visible; 3. car turned slightly to the right; 4. car seen almost from its RIGHT SIDE; 5. car from behind, the hare's ears straight up, two small fists raised; 6. car from behind, squashed low on its wheels, white impact marks; 7. car from behind, the hare's ears blown to the right; 8. car from behind with green leaves on it and a small blue bird on the hare's ear.

Correct ONLY these points:
1. In ALL 8 drawings, the small beige HARE child in the back is still bareheaded. Put on her a small WHITE helmet with one wide YELLOW stripe from front to back; only her two beige ears come out of it, through two holes on top.
2. In ALL 8 drawings, the stripe on the helmet of the small FOX child is pure RED (it is orange or yellow in some drawings).
3. In drawing 3, remove the white cloud of smoke next to the wheel.
4. In drawing 6, the rear lights are switched off, like in the other drawings (no red glow). Keep the white impact marks near the wheels.

Everything else stays identical. No text, no logo, no number.""", check="dans les **8 cases**, quatre casques : bleu, vert, **rouge** (renardeau) et **jaune** (petite lapine), et plus de fumée dans la case 3."),
    dict(g="La voiture", title="Facultatif : les oreilles, dans le choc", file="auto_src.png", kind=KS, ref="po_2", attach="la planche de la voiture. Seule la case 7 (celle avec les étoiles) est à corriger.",
         prompt="""Redraw the attached sheet EXACTLY as it is: same 3:1 format (3072x1024 pixels), same 8 drawings in the same places, at the same size and at the same angles, same car, same characters, same flat pure magenta (#FF00FF) background.

Correct ONLY drawing 7 (second row, third drawing, with the two yellow stars): the small child with the YELLOW stripe is a HARE, but she has orange fox ears. Give her the same two long beige hare ears as in the other drawings.

Everything else stays identical. No text, no logo, no number.""", check="case 7 : des oreilles de **lapine** au casque jaune, et les 7 autres cases inchangées."),
]
LAST_INTRO = """Zajko Rally, la dernière retouche : il manque un casque !

• Carte 1 : sur la planche des dérapages, la petite lapine est restée tête nue.
• Carte 2, facultative : dans la case du choc, elle a pris des oreilles de renard. Ça se voit une seconde, au moment de l'accident.
• Une image de référence à joindre par carte : bouton « Ouvrir la référence »."""

FAMILY_INTRO = """Zajko Rally, les casques des enfants : toute la famille est en règle, le gendarme peut passer.

• 4 cartes : la voiture, les dérapages, les deux dérapages à droite, l'image du titre.
• Une nouvelle conversation ChatGPT, et les cartes dans l'ordre : les casques resteront pareils d'une image à l'autre.
• La carte 3 corrige aussi une erreur de ma référence d'avant : dans les virages à droite, Gab et Andrea avaient échangé leurs places.
• Une image de référence à joindre par carte : bouton « Ouvrir la référence »."""

CREW_INTRO = """Zajko Rally, les casques : Gab et Andrea en vraie tenue de rallye, casque ouvert et petit micro.

• 5 cartes : huit têtes de Gab, huit têtes d'Andrea, puis trois retouches (les deux planches de la voiture et l'image du titre).
• Gab apparaît déjà dans un coin de l'écran avec ses petites répliques, tête nue en attendant : chaque image prend sa place dès que tu me l'envoies.
• Cartes 1 et 2 dans une conversation ChatGPT, cartes 3 à 5 dans une autre. Une image de référence à joindre par carte : bouton « Ouvrir la référence ».
• Les cartes 1 et 2 sont les plus importantes : les têtes se voient en grand."""

SHOP_INTRO = """Zajko Rally, l'atelier de Marek, le blaireau de Friends reconverti en garagiste, et ses accessoires de tuning familial.

• 5 cartes : le patron, son atelier, deux vitrines de huit objets, puis les pièces montées sur la voiture.
• L'atelier marche déjà, avec des emojis et des dessins provisoires : chaque image les remplace dès que tu me l'envoies.
• Une seule conversation ChatGPT, dans l'ordre. Une image de référence à joindre par carte : bouton « Ouvrir la référence ».
• Fond magenta partout, sauf pour l'atelier (carte 2).
• Aucun texte dans les images : le jeu l'écrit lui-même."""

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else None
    for n, (i, title, what, cards) in enumerate(SETS, 1):
        write(i, title, INTRO.format(n=title.split(" · ")[0], what=what), cards, out and os.path.join(out, f"rally_{n}_{i}.html"))
    write("dielna", "7 · L'atelier de Marek", SHOP_INTRO, SHOP, out and os.path.join(out, "rally_7_dielna.html"))
    write("prilby", "8 · Les casques", CREW_INTRO, CREW, out and os.path.join(out, "rally_8_prilby.html"))
    write("deti", "9 · Les casques des enfants", FAMILY_INTRO, FAMILY, out and os.path.join(out, "rally_9_deti.html"))
    write("posledna", "10 · La dernière retouche", LAST_INTRO, LAST, out and os.path.join(out, "rally_10_posledna.html"))
