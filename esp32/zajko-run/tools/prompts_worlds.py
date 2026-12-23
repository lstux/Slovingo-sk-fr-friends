#!/usr/bin/env python3
"""Prompts des images peintes des mondes 2 à 6 de Zajko Run (meme principe que prompts_v2.py).

    python3 tools/prompts_worlds.py [dossier_pages]

Ecrit art/PROMPTS_monde2.md, _monde3.md, _monde4.md, _monde5.md, _monde6.md, les references art/refs/21..NN.jpg
et, si un dossier est donne, les pages de suivi monde2.html, monde3.html, monde4.html.
Une seule source : modifier ce script, jamais les fichiers produits.
"""
import base64, io, json, os, sys
from PIL import Image
import prompts_v2 as P
from prompts_v2 import ROOT, STYLE, SMALL, GRID, GREEN, MAG, SHEET, CHAR, RAW

AV = os.path.join(os.path.dirname(os.path.dirname(ROOT)), "web-games", "aventure", "art")
SRC = os.path.join(ROOT, "art", "sources")

# numero de reference -> images (point & click ou sources deja peintes) mises cote a cote
REFS = {
 21: ["raj_rokle_wide.webp"], 22: ["raj_foret_wide.webp", "raj_orol_wide.webp"], 23: ["raj_jazero_wide.webp"],
 24: ["@kosice_zem_src.png"], 25: ["zaba_a.png", "zaba_b.png", "volavka_a.png", "kamzik_a.png"],
 26: ["bobor2_hammer.png", "bobor2_look.png", "bobor2_point.png", "bobor2_nod.png"],
 27: ["orol_idle.png", "orol_talk.png", "orol_fly.png", "orol_worry.png", "obj_register.png"],
 28: ["tatry_chata_rano.webp"], 29: ["tatry_izba.webp"],
 30: ["kamzik_a.png", "kamzik_b.png", "sojka_a.png", "kozel_a.png"],
 31: ["chatar_talk.png", "chatar_walk.png", "pan_idle.png", "pan_point.png"],
 32: ["dedina_potok.webp"], 33: ["dedina_zadok.webp"],
 34: ["ovca_a.png", "ovca_b.png", "kohut_a.png", "kohut_b.png"],
 35: ["obj_optika.png", "kacka_happy.png", "obj_vedro.png", "obj_rebrik.png"],
 36: ["mato.png", "katka.png", "marek.png", "katka_phone.png"],
 37: ["@gab_beh_src.png"],
 38: ["@raj_ennemis_src.png"], 39: ["@raj_bobor_src.png"],
 40: ["dc_hala.webp"], 41: ["dc_cerpadla.webp"],
 42: ["robot_a.png", "robot_b.png", "kamera_a.png", "kamera_b.png"],
 43: ["amb_ventilator_1.png", "amb_ventilator_2.png", "amb_ventilator_3.png"],
 44: ["marek.png", "marek_point.png", "marek_phone.png", "katka.png"],
 45: ["rue_wide.webp", "st_mesto.webp"], 46: ["terasa_noc.webp"],
 47: ["holub_a.png", "holub_b.png", "holuby_a.png"],
 49: ["@nepriatelia_src.png"], 50: ["@tatry_ennemis_src.png"],
 48: ["pan_idle.png", "pan_walk.png", "gab_idle.png", "gab_laugh.png", "item_zapisnik_z.png", "obj_skatula.png"],
}


def mkref(n, files):
    p = os.path.join(ROOT, "art", "refs", f"{n:02d}.jpg")
    ims = []
    for f in files:
        path = os.path.join(SRC, f[1:]) if f[0] == "@" else os.path.join(AV, f)
        if not os.path.exists(path):
            print("manque", f); continue
        im = Image.open(path).convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
        ims.append(bg.convert("RGB"))
    h = 700 if len(ims) == 1 else 512
    ims = [i.resize((max(1, round(i.width * h / i.height)), h)) for i in ims]
    w = sum(i.width for i in ims)
    if w > 1800:
        ims = [i.resize((round(i.width * 1800 / w), round(h * 1800 / w))) for i in ims]
        h, w = ims[0].height, 1800
    out = Image.new("RGB", (sum(i.width for i in ims), h), (255, 255, 255))
    x = 0
    for i in ims:
        out.paste(i, (x, 0)); x += i.width
    out.save(p, "JPEG", quality=88)


FAR = ("Draw the FAR background layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): "
       "{what} The upper half is mostly sky, the lower part is calm and low-contrast so that characters stay readable in front. "
       "No characters, no text. The left and right edges must join perfectly: the image repeats endlessly side by side.")
MID = ("Draw the MIDDLE decor layer of a side-scrolling platform game, a very wide image in 3:1 format (3072x1024 pixels): "
       "{what} {side} It will be cut and shrunk into a band, so keep it simple and low-contrast. The sky area is empty. "
       "Do not draw the ground in front, no characters, no text.")
SIDE = ("Seen exactly from the side, at human level, NO perspective: everything stands on the same straight horizontal "
        "line along the bottom.")
REFONLY = ("Use the attached image(s) only for the colours, the light and the drawing style. Do not copy their content. " + SHEET)
CHARREF = ("The attached image(s) show the character(s) as they look in the adventure game: draw EXACTLY the same design, "
           "colours and clothes, simplified for a platform game. ")


def tiles(theme, ground, earth, stone, crate, spikes, crumble, ledge):
    return (f"""Use the attached sheet only for the LAYOUT of the grid (one tile per cell, same order). Do not copy its content or its drawing. {SHEET}

Create a tile sheet for a side-scrolling platform game. {GRID} Every drawing is a flat SQUARE tile (or a long flat plank for cell 6), seen exactly from the front, filling its cell almost entirely, so the tiles can be placed side by side. World theme: {theme}.
1 top of the ground: {ground};
2 plain earth below the ground: {earth};
3 solid stone block: {stone};
4 a bonus crate with a yellow star on it, {crate};
5 the same crate, empty and used, dull and grey;
6 a long thin ledge: {ledge};
7 a row of spikes sticking up from a base: {spikes};
8 a cracked, crumbling block: {crumble}.

{SMALL} {MAG}

{STYLE}""")


W = {2: dict(), 3: dict(), 4: dict()}

# ----------------------------------------------------------------- MONDE 2
G2 = "Monde 2 : Slovenský raj"
C2 = [
 dict(title="Le ciel du Paradis slovaque", file="raj_daleko_src.png", kind="fond lointain 3:1, image pleine", ref=21,
  attach="1 = le décor du point & click (la lumière et les couleurs seulement).",
  prompt=f"{REFONLY} Do not draw characters.\n\n" + FAR.format(what="a hot, bright summer sky over the Slovak Paradise national park: far blue-green forested hills in layers of mist, a pale limestone ridge, soft white clouds, light haze.") + f"\n\n{STYLE}",
  check="des couleurs **pâles** (pour voir les personnages), des collines floues, les bords gauche et droit **qui se raccordent**."),
 dict(title="Sous-bois et gorge", file="raj_foret_src.png", kind="décor 3:1, fond magenta", ref=22,
  attach="1 = la forêt et le rocher aux aigles dans le point & click (le style, pas le contenu).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="a lively forest of tall spruces and beeches with a narrow limestone gorge on the left half and a rocky cliff with a small waterfall on the right half, ladders and wooden walkways are NOT drawn.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="un décor **horizontal continu**, pas de sol, les arbres **tous posés sur la même ligne**, fond magenta bien uni."),
 dict(title="Le lac au soir et la hutte", file="raj_soir_src.png", kind="décor 3:1, fond magenta", ref=23,
  attach="1 = le lac dans le point & click (la lumière du soir).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="the same national park at the end of the day, warm golden evening light: a calm lake with reeds, a beaver lodge (a dome of branches) and a small beaver dam, spruces and rocks around.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="une lumière **dorée de fin de journée**, la hutte de castor **bien lisible**, le même style que l'image précédente."),
 dict(title="La planche des blocs du monde 2", file="raj_zem_src.png", kind="planche 4×2, fond magenta", ref=24,
  attach="1 = la planche des blocs du monde 1 (la disposition seulement, pas le dessin).",
  prompt=tiles("a Slovak national park, wet limestone and moss", "mossy grass on top of grey limestone", "dark brown earth with roots and small stones", "pale grey-blue limestone with a few cracks", "made of light wood planks", "thorny branches and sharp splinters of dead wood", "limestone breaking into pieces with dark cracks", "a split log with bark, flat on top"),
  check="les **8 cases dans l'ordre**, chaque bloc **carré et plein** (rien ne dépasse), le dessus de la case 1 **bien net**."),
 dict(title="Grenouille, chauve-souris, rocher, tronc", file="raj_ennemis_src.png", kind="planche 4×2, fond vert", ref=25,
  attach="1 = les bêtes du point & click (grenouille, héron, chamois) pour le style.",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 a green FROG sitting, alert; 2 the same frog jumping, legs stretched, mouth open; 3 the same frog squashed flat and dizzy (hit);\n4 a small BAT with wings up; 5 the same bat with wings down; 6 the same bat upside down and dizzy (hit);\n7 a big round BOULDER of grey rock with moss; 8 a single rolling LOG, seen from its side, bark and a light cut end.\nThe frog is about half the size of the fox, the bat smaller, the boulder as big as the fox.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="chaque bête **lisible en silhouette**, la grenouille identique dans les 3 cases, le rocher et le tronc **sans magenta**."),
 dict(title="Troncs qui roulent, radeau, pierres", file="raj_objets_src.png", kind="planche 4×2, fond magenta", ref=25,
  attach="Pas de référence particulière : même style que la planche précédente.",
  prompt=f"{GRID}\n1 to 4: ONE round log rolling, seen from the front-side, in four rotation steps of a quarter turn each, so that 1-2-3-4-1 loops (bark, a light cut end, a knot that moves from one frame to the next), same size in the four cells;\n5 and 6: a small falling rock, two different jagged shapes;\n7 a long floating LOG used as a raft, flat on top, seen from the side;\n8 a short rope ladder piece hanging straight down, with two wooden rungs visible.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="les **4 étapes du tronc** bouclent bien, la case 7 est **plate sur le dessus**, rien de vert vif (on le confondrait avec le fond)."),
 dict(title="Le castor et sa queue", file="raj_bobor_src.png", kind="planche 4×2, fond vert", ref=26,
  attach="1 = le castor dans le point & click, 2 = ses poses (le style et les couleurs).",
  prompt=f"{CHARREF}{GRID} {CHAR}\nThe BEAVER of the game (the one in the red checked shirt), standing, as tall as the fox:\n1 and 2 standing still, breathing (two slightly different frames); 3 talking, one paw raised; 4 hit and surprised.\n5 to 7: the BEAVER'S FLAT TAIL only, big, seen from the side, lying on the ground: 5 tail down and flat; 6 tail lifted high, ready to slap; 7 tail flattened and dented after a hit.\n8 a beaver TWIG: a piece of dam made of crossed branches.\nSeen from the SIDE, facing RIGHT, same scale.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="le castor **identique** dans les 4 poses, la queue **bien plate et large**, la case 8 sur fond vert aussi."),
 dict(title="Pán Orol, la page du registre et la hutte", file="raj_orol_src.png", kind="planche 4×2, fond vert", ref=27,
  attach="1 = pán Orol et le registre dans le point & click.",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 to 4: PÁN OROL, the eagle man of the adventure, as tall as Gab's father: 1 standing, 2 talking, 3 pointing up, 4 worried.\n5 a single sheet of PAPER from a register, creased, with blank lines (no text), seen from the front, evidence item.\n6 a plastic water BOTTLE, nearly empty, seen from the front.\n7 a wooden signpost with three blank arrows pointing right, seen from the front.\n8 a small mountain HUT of wood and stone with a steep roof, seen from the side, small enough to fit entirely inside its cell.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="Orol **reconnaissable** (même tenue que dans le point & click), la page **sans texte**, la hutte **entière** dans sa case."),
 dict(title="Retouche : grenouille, fougère, souche, panneau, empreinte", file="raj_retouche_src.png", kind="planche 4×2, fond magenta", ref=38,
  attach="1 = ta planche des bêtes du monde 2 : la même grenouille, mais seule.",
  prompt=f"""The attached sheet shows the FROG of the game (top row): draw EXACTLY the same frog, but alone. {SHEET}

{GRID}
1 to 3: the same green FROG, alone, NO rock, NO water, NO splash, NO stars, standing on nothing (its feet on the baseline): 1 sitting, alert; 2 jumping, legs stretched, mouth open; 3 squashed flat and dizzy, eyes closed.
4 a big FERN bush, seen from the side;
5 an old tree STUMP with roots and a small red mushroom;
6 a wooden SIGNPOST: a thin pole with two blank arrow boards pointing right;
7 the SAME signpost with a red ribbon tied at the top, flying in the wind (it means: checkpoint reached);
8 a square patch of mud seen from above with the deep print of a big machine's tyre track across it (evidence item, no text).
Seen from the SIDE, facing RIGHT, same scale for the three frogs.

{SMALL} {MAG}

{STYLE}""",
  check="la grenouille **sans rocher ni eau ni étoiles**, les deux panneaux **identiques sauf le ruban**, aucun rose sur les dessins."),
 dict(title="Retouche : le castor qui donne le coup de queue", file="raj_chvost_src.png", kind="3 images côte à côte, fond vert", ref=39,
  attach="1 = ta planche du castor : le même castor, accroupi.",
  prompt=f"""The attached sheet shows the BEAVER of the game: draw EXACTLY the same beaver (red checked shirt, belt with pouch). {SHEET}

A very wide image in 3:1 format (3072x1024 pixels) with THREE drawings side by side, equal spacing, nothing touching the borders. The same beaver CROUCHING low on all fours, seen exactly from the SIDE, facing RIGHT, his big flat tail behind him on the LEFT, same scale and same baseline in the three drawings:
1 waiting, tail lying flat on the ground behind him;
2 the tail lifted high above his back, ready (a signal);
3 the tail slapped down hard on the ground, with a few short motion lines, the beaver grinning.
The tail must stay attached to the beaver in the three drawings.

{SMALL} {GREEN}

{STYLE}""",
  check="le castor **accroupi et tourné vers la droite**, la queue **attachée** et à gauche, la même taille dans les trois images."),
]
# ----------------------------------------------------------------- MONDE 3
G3 = "Monde 3 : Vysoké Tatry"
C3 = [
 dict(title="Au-dessus des nuages", file="tatry_daleko_src.png", kind="fond lointain 3:1, image pleine", ref=28,
  attach="1 = la cabane des Tatras dans le point & click (la lumière et les couleurs).",
  prompt=f"{REFONLY} Do not draw characters.\n\n" + FAR.format(what="high above the clouds in the Tatra mountains at the end of a bright, cold afternoon: jagged grey granite peaks in layers, a sea of soft clouds below, a few patches of old snow, a hint of a gathering storm far on the right.") + f"\n\n{STYLE}",
  check="les sommets **découpés**, des couleurs froides **mais claires**, les bords gauche et droit **qui se raccordent**."),
 dict(title="Éboulis, pins et paroi", file="tatry_mid_src.png", kind="décor 3:1, fond magenta", ref=29,
  attach="1 = l'intérieur de la cabane (seulement pour la palette du bois et de la pierre).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="a high-mountain slope: scree of grey boulders, a few twisted mountain pines (kosodrevina), a steep granite wall on the right half and a flat rocky shelf on the left half.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="un décor **horizontal**, pas de sol, la paroi **sans fissure énorme** (on doit voir Gab devant), même style que le monde 2."),
 dict(title="La planche des blocs du monde 3", file="tatry_zem_src.png", kind="planche 4×2, fond magenta", ref=24,
  attach="1 = la planche des blocs du monde 1 (la disposition seulement).",
  prompt=tiles("high Tatra mountains, granite and alpine grass", "short yellowish alpine grass with a few tiny flowers on top of grey granite", "grey gravel and stones", "big grey granite with white mineral veins", "carved in a wooden crate with metal corners", "a row of sharp pointed granite shards", "slate-like rock breaking apart with dark cracks", "a flat slab of rock with a thin edge"),
  check="les **8 cases dans l'ordre**, le granit **pas trop sombre**, chaque bloc **plein et carré**."),
 dict(title="Chamois et corbeau", file="tatry_ennemis_src.png", kind="planche 4×2, fond vert", ref=30,
  attach="1 = le chamois et le geai du point & click (le style, les couleurs).",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 to 4: a CHAMOIS (mountain goat-antelope with short hooked horns): 1 scratching the ground with a front hoof; 2 head up, alert, ears straight; 3 charging, head down, legs stretched; 4 hit, dizzy, on its knees.\n5 to 7: a RAVEN, black, shiny, big beak: 5 flying with wings up; 6 wings down; 7 diving fast, wings back.\n8 a blob of thick brown MUD with small stones, splashing.\nThe chamois is about as big as the fox, the raven half its size.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="le chamois **identique** sur les 4 images, le corbeau **bien noir avec des contours clairs**, la boue **sans vert**."),
 dict(title="Le gardien du refuge et le monsieur au sourire", file="tatry_pnj_src.png", kind="planche 4×2, fond vert", ref=31,
  attach="1 et 2 = le gardien du refuge, 3 et 4 = le monsieur au sourire (point & click).",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 to 3: the HUT KEEPER of the adventure: 1 standing, 2 talking, 3 pointing to the sky.\n4 to 6: the SMILING MAN of the adventure, holding a long TORCH in his right hand: 4 standing, 5 the same, a bit leaning, 6 holding the torch up. The torch has a dark stick and NO flame (the game draws the flame).\n7 a PHOTO, seen from the front, a landscape with no readable detail, a white border (evidence item).\n8 a BUSINESS CARD, white with a thin dark line, no text, seen from the front (evidence item).\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="les deux hommes **bien reconnaissables**, la torche **sans flamme**, la photo et la carte **sans aucun texte**."),
 dict(title="Courants d'air, rafales, rochers", file="tatry_objets_src.png", kind="planche 4×2, fond magenta", ref=30,
  attach="Pas de référence particulière.",
  prompt=f"{GRID}\n1 to 3: an UPDRAFT column of rising air, tall and thin, made of three or four soft curved white-blue wind streaks with a few floating light feathers, three slightly different frames so that they loop.\n4 and 5: a horizontal WIND GUST, long white-blue streaks with a swirl at the end, two different frames.\n6 a big round-ish boulder of grey granite;\n7 a small jagged falling rock;\n8 a mud wave, a thick brown wall of mud with a foamy top, seen from the side.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="le courant d'air **lisible même tout petit**, les rafales **sans contour noir épais**, la vague de boue **bien brune**."),
 dict(title="La cabane de montagne", file="tatry_chata_src.png", kind="planche 4×2, fond magenta", ref=28,
  attach="1 = la cabane dans le point & click.",
  prompt=f"{REFONLY}\n\n{GRID}\n1 a mountain HUT of wood and stone with a steep roof, one lit window, seen from the front, as wide as its cell, ground line at the bottom;\n2 the same hut, the window dark;\n3 a wooden signpost with three blank arrows;\n4 a hanging LANTERN, unlit;\n5 the same lantern, lit, warm glow;\n6 a small stack of firewood;\n7 a rock cairn (three stacked stones);\n8 a small alpine flower patch.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="la cabane **entière dans sa case**, les deux lanternes **identiques sauf la lumière**, rien d'écrit sur les panneaux."),
 dict(title="Retouche : le chamois sauvage", file="tatry_kamzik_src.png", kind="planche 4×1, fond vert", ref=38,
  attach="1 = les bêtes du monde 2 (le style seulement : des animaux, pas des personnages habillés).",
  prompt=f"""Use the attached image only for the drawing style: real ANIMALS, not dressed characters. Do not copy its content. {SHEET}

A very wide image in 3:1 format (3072x1024 pixels) with FOUR drawings side by side in one row, equal spacing, nothing touching the borders. A WILD CHAMOIS, a real mountain animal on four legs: NO clothes, NO backpack, NO accessories, brown summer coat, pale face with a dark stripe across the eyes, short black hooked horns. Seen exactly from the SIDE, facing RIGHT, same scale and same baseline in the four drawings:
1 scratching the ground with a front hoof, head low, a few small stones flying;
2 head up, alert, ears straight;
3 charging, head down, horns forward, legs stretched in a gallop;
4 hit and dizzy, kneeling on its front legs, eyes closed. NO stars, NO lines around it.

{SMALL} {GREEN}

{STYLE}""",
  check="un **vrai chamois** à quatre pattes, **sans vêtements ni sac**, le même animal dans les 4 images, pas d'étoiles."),
]
# ----------------------------------------------------------------- MONDE 4
G4 = "Monde 4 : Údolie, le village"
C4 = [
 dict(title="Le ciel de la vallée", file="udolie_daleko_src.png", kind="fond lointain 3:1, image pleine", ref=32,
  attach="1 = le village dans le point & click (la lumière et les couleurs).",
  prompt=f"{REFONLY} Do not draw characters.\n\n" + FAR.format(what="the sky over a quiet Slovak mountain valley village at the end of a dry day: soft green hills in layers, a distant church steeple, pale haze, a few small clouds. A feeling of waiting and silence.") + f"\n\n{STYLE}",
  check="des couleurs **douces et pâles**, un clocher **tout petit au loin**, les bords **qui se raccordent**."),
 dict(title="Le village et le ruisseau à sec", file="udolie_mid_src.png", kind="décor 3:1, fond magenta", ref=33,
  attach="1 = le village et le ruisseau dans le point & click (le style seulement).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="a Slovak village street: small houses with steep roofs, wooden fences, a stone bridge over a DRY stream bed with only a little mud in it, a well, hay stacks. Calm, afternoon.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="le ruisseau **vraiment à sec**, les maisons **toutes posées sur la même ligne**, pas de personnage."),
 dict(title="La paroi de la vallée (niveau vertical)", file="udolie_paroi_src.png", kind="décor 3:1, fond magenta", ref=33,
  attach="1 = le village (la palette).",
  prompt=f"{REFONLY}\n\nDraw the MIDDLE decor layer for a level that climbs UP, a very wide image in 3:1 format (3072x1024 pixels): the stone wall of a valley seen from the front at dusk, rocks and old retaining walls with climbing plants, a few ledges, drainage pipes and rusty grilles sticking out. The sky area stays empty. No characters, no text. Keep it simple and low-contrast. {MAG}\n\n{STYLE}",
  check="une paroi **sans trop de détails**, des tuyaux **bien visibles** mais pas contrastés, fond magenta uni."),
 dict(title="La planche des blocs du monde 4", file="udolie_zem_src.png", kind="planche 4×2, fond magenta", ref=24,
  attach="1 = la planche des blocs du monde 1 (la disposition seulement).",
  prompt=tiles("a Slovak village and its water works, cobblestones and old pipes", "cobblestone path with a little dried earth on top", "packed dry earth with small stones", "old stone wall block with mortar lines", "painted blue, with metal corners", "a row of rusty metal spikes on a pipe base", "an old stone block breaking apart", "a flat wooden plank on iron brackets"),
  check="les **8 cases dans l'ordre**, les pavés **nets sur le dessus**, chaque bloc **carré et plein**."),
 dict(title="Mouton, coq", file="udolie_ennemis_src.png", kind="planche 4×2, fond vert", ref=34,
  attach="1 = les moutons et le coq du point & click (le style, les couleurs).",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 to 3: a woolly SHEEP: 1 walking calmly, 2 head down charging, 3 hit and dizzy, sitting.\n4 to 7: a ROOSTER, big comb, tall tail: 4 standing proud; 5 crowing, beak open; 6 jumping with wings spread; 7 hit, feathers flying.\n8 a single LOST SHEEP bell, seen from the front, brass, a small cord.\nThe sheep is a bit smaller than the fox but wide, the rooster half the fox's size.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="le mouton **lisible tout petit**, le coq **identique** dans les 4 poses, la cloche **sans vert**."),
 dict(title="Plaque OPTIKA, vanne, grille, caneton", file="udolie_objets_src.png", kind="planche 4×2, fond magenta", ref=35,
  attach="1 = la plaque OPTIKA, un caneton, un seau et une échelle dans le point & click.",
  prompt=f"{CHARREF}{GRID}\n1 a round MANHOLE COVER seen from above, flattened, with a plain circular plate in its middle where a name could be (no text);\n2 a VALVE wheel on a short vertical pipe, red wheel, closed;\n3 the same valve, wheel turned, open, a tiny water drop;\n4 a vertical metal GRILLE of thin bars, rusty;\n5 and 6: a yellow DUCKLING, tiny, seen from the side facing right: 5 standing, 6 hopping;\n7 a long wooden PLANK, thick, seen from the side;\n8 a short wooden fence piece.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="les deux canetons **identiques sauf la pose**, la plaque **sans texte**, la vanne **ouverte et fermée bien différentes**."),
 dict(title="Les buses, l'eau qui monte", file="udolie_eau_src.png", kind="planche 4×2, fond magenta", ref=35,
  attach="Pas de référence particulière.",
  prompt=f"{GRID}\n1 to 4: a vertical NOZZLE on the ground, a short thick pipe with a cap: 1 off and dry; 2 sputtering, a few drops; 3 and 4 spraying a tall jet of water and steam straight up, two different frames so that they loop.\n5 a short arrow-like set of WATER CURRENT streaks flowing to the right, blue-white;\n6 to 8: FLOOD water seen from the side, a block of murky blue-brown water with a foamy, wavy top, three different frames of the wave so that they loop.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="le jet **lisible tout petit**, la vague **qui boucle** de 6 à 8, l'eau **opaque** (pas transparente)."),
 dict(title="Maťo, Katka, Marek et les preuves", file="udolie_pnj_src.png", kind="planche 4×2, fond vert", ref=36,
  attach="1 à 3 = Maťo, Katka, Marek, et Katka qui filme (point & click).",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 and 2: MAŤO of the adventure, a boy, standing with a long plank in his hands: 1 standing, 2 pushing the plank.\n3 and 4: KATKA of the adventure: 3 standing, 4 holding her phone out.\n5 and 6: MAREK of the adventure: 5 standing, 6 shrugging.\n7 a PHONE seen from the front, the screen showing a blurry photo of a pipe, no text (evidence);\n8 a short piece of GREY PIPE with a small crack and a drop, seen from the side (evidence).\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="les trois personnages **reconnaissables**, le téléphone **sans texte**, la case 8 **entière**."),
 dict(title="Retouche : le mouton sauvage", file="udolie_mouton_src.png", kind="planche 4×2, fond vert", ref=34,
  attach="1 = le coq et les moutons du point & click : ne garde que le STYLE de dessin, surtout pas la mamie-mouton.",
  prompt=f"Use the attached image(s) only for the drawing style (outline, colours, shading). Do not copy the grandmother sheep.\n\n{GRID} {CHAR}\nDraw a REAL ANIMAL, a woolly SHEEP on four legs, like a farm sheep, NOT a human and NOT a granny: no clothes, no glasses, no bag, no standing on two legs. Thick cream-white wool, a dark grey-brown face and legs, small ears. Seen exactly from the side, FACING RIGHT in all three drawings, wide and low, same size and same ground line:\n1 walking calmly;\n2 charging, head down, legs stretched, a few speed lines;\n3 hit and dizzy, standing but wobbly, little stars above its head (still facing right, still on four legs).\nCells 4 to 8: leave empty.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="un **vrai mouton à quatre pattes**, **sans vêtement**, les 3 poses **tournées vers la droite**, plus large que haut."),
 dict(title="Retouche : les jets de vapeur", file="udolie_jets_src.png", kind="planche 4×2, fond magenta", ref=35,
  attach="Pas de référence particulière (le tuyau OPTIKA donne la couleur).",
  prompt=f"{GRID}\nA vertical STEAM PIPE standing on the ground, seen exactly from the side, the same pipe in the four drawings, centred in its cell: a short thick pipe with a flange at the bottom and a cap on top. The jet always stays in the middle third of the cell.\n1 off and dry, closed cap;\n2 sputtering, a few water drops and a tiny puff of WHITE steam;\n3 and 4 a tall narrow jet of hot water and steam shooting straight up, two different frames so that they loop.\nIMPORTANT: the steam must be pure WHITE and LIGHT GREY only. No pink, no purple, no magenta, no violet tones anywhere in the steam, the drops or the splashes.\nCells 5 to 8: leave empty.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="la vapeur **blanche ou gris clair, aucune trace de rose**, le jet **étroit et centré**, le même tuyau dans les 4 cases."),
]

G5 = "Monde 5 : Datacentrum"
C5 = [
 dict(title="Le ciel de la zone industrielle", file="data_daleko_src.png", kind="fond lointain 3:1, image pleine", ref=40,
  attach="1 = la salle des serveurs dans le point & click (la lumière et les couleurs).",
  prompt=f"{REFONLY} Do not draw characters.\n\n" + FAR.format(what="the sky over an industrial zone at the edge of a Slovak city at the end of the afternoon: a cold blue-grey sky with thin clouds, far away a few flat buildings, cooling towers with a little steam, power lines, a distant tower. Cool, clean, a little cold.") + f"\n\n{STYLE}",
  check="des tons **bleu froid**, des silhouettes **plates et lointaines**, les bords **qui se raccordent**."),
 dict(title="La salle des serveurs (5-1)", file="data_hala_src.png", kind="décor 3:1, fond magenta", ref=40,
  attach="1 = la salle des serveurs dans le point & click (le style seulement).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="the inside of a big data centre hall seen from the side: long rows of tall server cabinets all along the wall, little green, amber and blue lights, cable trays running overhead, a few glass doors, a large wall clock. Clean, cold, open-day look.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="les baies **alignées sur la même ligne**, les petites lumières **lisibles**, pas de personnage, fond magenta uni."),
 dict(title="La salle des pompes (5-2)", file="data_cerpadla_src.png", kind="décor 3:1, fond magenta", ref=41,
  attach="1 = la salle des pompes dans le point & click (le style seulement).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="the pump room under a data centre: big blue pumps on concrete bases, thick pipes in different colours with valve wheels, a huge ventilation fan behind a grille, a pressure gauge on the wall, a hazard stripe at the bottom of the wall. Loud, damp and technical.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="les tuyaux **bien lisibles mais pas trop contrastés**, un grand ventilateur **visible**, rien dans le ciel."),
 dict(title="La planche des blocs du monde 5", file="data_zem_src.png", kind="planche 4×2, fond magenta", ref=24,
  attach="1 = la planche des blocs du monde 1 (la disposition seulement).",
  prompt=tiles("a data centre, raised floor and technical rooms", "grey raised-floor tile with a thin light edge and a small slot", "dark concrete slab with a pipe duct", "grey metal wall panel with rivets", "a blue plastic crate with a handle, stackable", "a row of orange-red hazard spikes on a metal base, like a cable cutter", "a floor tile with cracks, about to fall", "a flat metal cable tray with small holes"),
  check="les **8 cases dans l'ordre**, le dessus du sol **net**, chaque bloc **carré et plein**."),
 dict(title="Robot aspirateur, caméra, baie serveur", file="data_ennemis_src.png", kind="planche 4×2, fond magenta", ref=42,
  attach="1 = le robot aspirateur et la caméra de surveillance dans le point & click (design et couleurs).",
  prompt=f"{CHARREF}{GRID}\n1 and 2: a ROBOT VACUUM CLEANER, round, seen exactly from the side, wide and flat, with two small spinning red brushes in front: 1 and 2 are two different frames of the brushes so that they loop;\n3 and 4: a CEILING SECURITY CAMERA hanging from a short mount, seen from the side, looking down-left: 3 calm, a small grey light; 4 alert, the little light glowing red;\n5: a tall SERVER CABINET seen from the front, dark metal, rows of tiny lights, big enough to hide a fox behind;\n6 to 8: leave empty.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="le robot **plus large que haut**, la caméra **lisible en 16 px**, la baie **pleine et rectangulaire**, cases 6 à 8 vides."),
 dict(title="Le drone, 5 poses", file="data_dron_src.png", kind="planche 4×2, fond magenta", ref=43,
  attach="1 = les ventilateurs du point & click (le style seulement).",
  prompt=f"{GRID}\n1: a small four-rotor DRONE with a little camera, hovering, seen from the front-side, facing left;\n2 and 3: the same drone flying, rotors blurred, two frames so they loop;\n4: the same drone diving, tilted forward, camera pointing down;\n5: the same drone hit and dizzy, one rotor bent, a little spark.\nSame size and same position in every cell. 6 to 8: leave empty.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="le drone **identique** dans les 5 poses, les rotors **flous seulement** en 2 et 3, cases 6 à 8 vides."),
 dict(title="L'hôtesse, Marek et les preuves", file="data_pnj_src.png", kind="planche 4×2, fond vert", ref=44,
  attach="1 = Marek, Marek qui montre du doigt, Marek et son téléphone, et Katka (point & click).",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 and 2: a young HOSTESS of the data centre open day, in a company polo shirt and a lanyard, smiling: 1 standing with a tray of lemonade glasses; 2 holding out one glass.\n3 and 4: MAREK of the adventure, now in a grey work jacket: 3 standing; 4 pointing right.\n5 and 6: leave empty.\n7 a small DELIVERY SLIP, a rectangle of paper with a few blurry lines and a stamp, no readable text (evidence);\n8 a small PHOTO of a round pressure gauge with a needle in the red, no text (evidence).\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="l'hôtesse **reconnaissable dans les deux poses**, Marek **identique à celui du point & click**, les deux preuves **sans texte lisible**."),
 dict(title="Retouche : sol et sous-sol du monde 5", file="data_zem_v2_src.png", kind="planche 4×2, fond magenta", ref=24,
  attach="1 = la planche des blocs du monde 5 que tu viens de générer (reste dans la même conversation).",
  prompt=f"Redraw only two tiles of the tile sheet you just made, with the same style, outline and colours. {GRID} Each tile is a perfect SQUARE seen exactly from the front, flat, NO perspective, no visible top face, straight vertical left and right sides, filling its cell almost entirely:\n1: TOP OF THE GROUND: a grey raised-floor slab: a thin light edge along the top, then plain grey panel. Its left and right edges must join perfectly when copies are placed side by side;\n2: UNDERGROUND: a calm plain dark concrete slab, very little detail, with one thin straight horizontal duct going from the left edge to the right edge. It must repeat in all directions without seams;\n3 to 8: leave empty.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="deux carrés **vus de face**, bords **bien droits**, le sous-sol **sobre**, cases 3 à 8 vides."),
]
G6 = "Monde 6 : Bratislava"
C6 = [
 dict(title="Le ciel de Bratislava, fin de journée", file="bratislava_daleko_src.png", kind="fond lointain 3:1, image pleine", ref=45,
  attach="1 = la rue de Bratislava et la vieille ville dans le point & click (la lumière et les couleurs).",
  prompt=f"{REFONLY} Do not draw characters.\n\n" + FAR.format(what="the sky over Bratislava at the end of the day, just after sunset: a warm pink and orange sky going to violet at the top, long thin clouds, far away the silhouette of the old town with the castle on its hill, the Danube bridge with its tower, a few distant tower blocks, a thin river of lights. Warm, soft, a little nostalgic.") + f"\n\n{STYLE}",
  check="le ciel **rose et orange**, les silhouettes **lointaines et plates**, les bords **qui se raccordent**."),
 dict(title="Les toits de la ville (6-1)", file="bratislava_mid_src.png", kind="décor 3:1, fond magenta", ref=45,
  attach="1 = la rue et la vieille ville dans le point & click (le style seulement).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="the rooftops of Bratislava old town at dusk seen from the tram line: pastel facades with red-tile roofs and chimneys, a church tower, tram overhead wires and poles, a few lit windows, a street lamp, a tram stop shelter. Warm, tidy, evening light.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="les façades **alignées sur la même ligne**, les fils du tram **fins**, rien dans le ciel, fond magenta uni."),
 dict(title="Le château la nuit (6-2)", file="hrad_mid_src.png", kind="décor 3:1, fond magenta", ref=46,
  attach="1 = la terrasse au-dessus du Danube dans le point & click (le style seulement).",
  prompt=f"{REFONLY}\n\n" + MID.format(what="the castle terrace of Bratislava by night: a long stone balustrade with warm lamps, the white castle with its four towers lit up, trees in the dark, the city lights below and a floodlit bridge in the distance. Deep blue and gold, calm and a little tense.", side=SIDE) + f"\n\n{MAG}\n\n{STYLE}",
  check="la balustrade **sur la même ligne**, le château **lisible mais pas trop contrasté**, un ciel **vide**."),
 dict(title="La planche des blocs du monde 6", file="bratislava_zem_src.png", kind="planche 4×2, fond magenta", ref=24,
  attach="1 = la planche des blocs du monde 1 (la disposition seulement).",
  prompt=tiles("Bratislava, tram roofs, old town terraces and castle stone", "red-brown clay roof tile row with a thin light edge, like a tram roof", "dark brick and mortar wall", "pale grey cut stone block, like castle masonry", "a wooden crate with a metal band, stackable", "a row of black iron railing spikes on a stone base", "a slate roof tile with cracks, about to fall", "a thin iron balcony rail with small round bars"),
  check="les **8 cases dans l'ordre**, le dessus **net**, chaque bloc **carré et plein**."),
 dict(title="La mouette et le projecteur", file="bratislava_ennemis_src.png", kind="planche 4×2, fond magenta", ref=47,
  attach="1 = les pigeons du point & click (le style, la taille). Pour le projecteur, la caméra de la carte du monde 5 sert de modèle.",
  prompt=f"{CHARREF}{GRID}\n1 to 3: a SEAGULL flying, seen exactly from the side, facing left, grey and white with yellow beak and legs, 3 frames of the wing beat so that they loop (wings up, middle, down);\n4 and 5: a small STAGE SPOTLIGHT hanging from a short mount, seen from the side, looking down-left: 4 calm, a dim yellow glass; 5 alert, the glass bright white;\n6 to 8: leave empty.\n\n{SMALL} {MAG}\n\n{STYLE}",
  check="la mouette **identique** sur les 3 images, le projecteur **lisible en 16 px**, cases 6 à 8 vides."),
 dict(title="Le monsieur au sourire, Gab et les preuves", file="bratislava_pnj_src.png", kind="planche 4×2, fond vert", ref=48,
  attach="le monsieur au sourire, Gab, le carnet vert et la boîte de relevés (point & click).",
  prompt=f"{CHARREF}{GRID} {CHAR}\n1 and 2: the SMILING MAN of the adventure, in his grey suit, running toward the right with a big fixed smile, arms swinging: 1 and 2 are the two steps of the run, so that they loop. No torch.\n3 and 4: GAB of the adventure: 3 standing, relaxed; 4 laughing with one arm raised.\n5 a small GREEN NOTEBOOK, closed, seen from the front, with an elastic band, no text (evidence);\n6 a small CARDBOARD BOX of old measurements, with a little label and no readable text (evidence);\n7 and 8: leave empty.\n\n{SMALL} {GREEN}\n\n{STYLE}",
  check="le monsieur **reconnaissable en course**, Gab **identique à celui du point & click**, le carnet et la boîte **sans texte lisible**."),
]
C7 = [
 dict(title="Le coursier en trottinette", file="kolobezka_v2_src.png", kind="planche 4×2, fond vert", ref=49,
  attach="1 = la planche actuelle du renard en trottinette (rangée du haut : les poses et la trottinette seulement, PAS l'animal).",
  prompt=f"""Use the attached sheet only for the POSES of its top row, the scooter and the drawing style. Do NOT draw a fox: the hero of the game is a fox and the player confuses them. Do not copy the numbers or the dark bands of the reference sheet. {GRID} Full body, seen exactly from the SIDE, facing LEFT, always at the SAME scale, the wheels on the same baseline near the bottom of each cell.
The character: a young WILD BOAR food courier, stocky, dark brown bristly fur, pink-beige snout, small tusks, a round bright RED helmet, a lime GREEN jacket, black trousers, a big square WHITE delivery bag with no logo on his back. He must look very different from a fox: no orange fur, no bushy tail, no blue clothes, no yellow bag.
1 riding an electric kick scooter very fast, crouched over the handlebar, determined;
2 the same, the scooter jumping over a bump, both wheels off the ground;
3 ringing his bell, mouth wide open, shouting;
4 fallen on his bottom, dazed, little spirals above his head, the scooter lying next to him, all in one compact drawing;
5 to 8: leave empty.

{SMALL} {GREEN}

{STYLE}""",
  check="un **sanglier**, sans rien de roux ni de bleu ; casque rouge ; tourné vers la **gauche** ; cases 5 à 8 vides."),
 dict(title="Corbeau posé, cachettes et fil électrique", file="retouches_src.png", kind="planche 4×2, fond magenta", ref=50,
  attach="1 = la planche des Tatras (rangée du bas : le corbeau, pour garder exactement le même).",
  prompt=f"""The attached sheet shows a black raven in its bottom row: draw EXACTLY the same raven for cells 1 and 2. Ignore the other drawings. Do not copy the numbers or the dark bands of the reference sheet. {GRID} Everything is seen exactly from the side, standing on the same baseline near the bottom of each cell.
1 the RAVEN perched, standing on its two feet, wings folded along the body, head slightly tilted, watching, facing right, with a thin lighter blue-grey edge so that it reads against a dark mountain;
2 the same RAVEN knocked out, lying on its back, feet in the air, eyes as spirals;
3 a big mountain ROCK to hide behind, wider than tall (5:4), irregular angular granite block in grey with two or three flat faces, a little moss on top, NOT round, no pattern of cells;
4 a castle garden STONE PLANTER to hide behind, wider than tall (5:4), pale carved stone box with a dense trimmed green hedge on top;
5 a short piece of thick black electric CABLE, perfectly horizontal, crossing the whole width of the cell, with a bright yellow and white electric ARC crackling above it;
6 the same cable at the same place, the electric arc in another shape, so that 5 and 6 loop;
7 and 8: leave empty.

{SMALL} {MAG}

{STYLE}""",
  check="le corbeau **ailes repliées** ; le rocher **anguleux**, pas rond ; le câble **bien horizontal** et à la même hauteur en 5 et 6 ; cases 7 et 8 vides."),
]
WORLDS = {7: ("Retouches", C7, "Retouches", "Deux planches seulement, après la revue du 23 décembre : tout le reste était déjà peint ou se corrige dans le jeu."),
          2: (G2, C2, "Slovenský raj", "Marcher, sauter, grimper : le monde 2 dans le Paradis slovaque, de jour (2-1) puis le soir (2-2)."),
          3: (G3, C3, "Vysoké Tatry", "Le monde 3 : les Tatras, de jour (3-1) puis la nuit d'orage (3-2). La nuit et les éclairs sont dessinés par le jeu."),
          4: (G4, C4, "Údolie", "Le monde 4 : le village de la vallée, sécheresse (4-1) puis crue (4-2). L'eau animée est un objet à part."),
          5: (G5, C5, "Datacentrum", "Le monde 5 : le data center, journée portes ouvertes (5-1) puis salle des pompes (5-2). Les faisceaux des caméras et les jets de vapeur sont dessinés par le jeu."),
          6: (G6, C6, "Bratislava", "Le monde 6 : Bratislava, sur les toits des trams au crépuscule (6-1) puis la course contre la montre jusqu'au château (6-2). Le compte à rebours, les fils du tram et les faisceaux des projecteurs sont dessinés par le jeu.")}

INTRO = """Zajko Run, nouvelles images : {what}. Conception : docs/Run-conception.md.

• {desc}
• Une seule conversation ChatGPT pour tout le monde, dans l'ordre des numéros ; le style du monde 1 sert de modèle (garde la même conversation que le monde 1 si tu peux).
• Une image de référence à joindre par carte : le bouton « Ouvrir la référence » l'affiche en entier.
• Fond vert pour les personnages et les bêtes, fond magenta pour les décors et les objets.
• Aucun texte dans les images : le jeu l'écrit lui-même.
• Les planches sont en 3072×1024, 4 colonnes × 2 lignes : le jeu découpe les cases dans l'ordre (de gauche à droite, ligne du haut puis ligne du bas)."""


def build(n):
    g, cards, name, desc = WORLDS[n]
    for i, c in enumerate(cards, 1):
        c["n"], c["g"] = i, g
    return g, cards, name, INTRO.format(what="retouches" if n == 7 else f"monde {n} ({name})", desc=desc)


def md(n):
    g, cards, name, intro = build(n)
    out = ["# Zajko Run : prompts des retouches" if n == 7 else f"# Zajko Run : prompts des images du monde {n} ({name})", "",
           "*Généré par `tools/prompts_worlds.py` : modifier le script, pas ce fichier.*", "", intro, ""]
    for c in cards:
        out += [f"## {c['n']}. {c['title']} : `art/sources/{c['file']}` ({c['kind']})", "",
                f"**À joindre** : `art/refs/{c['ref']:02d}.jpg` ([lien direct]({RAW}{c['ref']:02d}.jpg)). " + c["attach"], "",
                "```", c["prompt"], "```", "", "À vérifier : " + c["check"], ""]
    open(os.path.join(ROOT, "art", "PROMPTS_retouches.md" if n == 7 else f"PROMPTS_monde{n}.md"), "w", encoding="utf-8").write("\n".join(out))


def page(n, path):
    g, cards, name, intro = build(n)
    refs = {}
    for r in sorted({c["ref"] for c in cards}):
        im = Image.open(os.path.join(ROOT, "art", "refs", f"{r:02d}.jpg"))
        im.thumbnail((640, 640))
        b = io.BytesIO(); im.save(b, "JPEG", quality=60)
        refs[r] = {"url": f"{RAW}{r:02d}.jpg", "img": "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()}
    data = {"title": "Zajko Run · retouches" if n == 7 else f"Zajko Run · images du monde {n}", "intro": intro, "cards": cards, "refs": refs,
            "state": {"chat": "", "done": {}, "notes": {}, "open": 1}}
    t = open(os.path.join(ROOT, "tools", "prompts_v2.html"), encoding="utf-8").read()
    open(path, "w", encoding="utf-8").write(t.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")))


if __name__ == "__main__":
    for r, f in REFS.items():
        if not os.path.exists(os.path.join(ROOT, "art", "refs", f"{r:02d}.jpg")):
            mkref(r, f)
    for n in WORLDS:
        md(n)
        if len(sys.argv) > 1:
            page(n, os.path.join(sys.argv[1], f"monde{n}.html"))
    print({n: len(WORLDS[n][1]) for n in WORLDS})
