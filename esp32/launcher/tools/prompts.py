#!/usr/bin/env python3
"""Prompts des images du launcher ODROID-GO (meme principe et meme page que esp32/zajko-run/tools/prompts_v2.py).

    python3 tools/prompts.py [page.html]

Ecrit art/PROMPTS.md et, si demande, la page de suivi. Modifier ce script, pas les fichiers produits.
"""
import base64, io, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUN = os.path.join(ROOT, "..", "zajko-run")
sys.path.insert(0, os.path.join(RUN, "tools"))
from prompts_v2 import STYLE, SHEET  # noqa: E402

REPO = os.path.join(ROOT, "..", "..")
RAW = "https://raw.githubusercontent.com/lstux/slovingo-sk-fr-friends/main/"
REFS = {1: "docs/illustrations/planche-heros.jpg", 2: "esp32/zajko-run/art/refs/18.jpg"}

TINY = ("This picture will be shrunk to a TINY thumbnail, only 86x48 pixels: ONE big subject, a strong readable silhouette, thick "
        "outlines, very few big shapes, bright clear colours, strong contrast between the subject and the background. No small details.")
WIDE = "Landscape 16:9 (1536x864 pixels), a full picture right to the edges, no frame, no rounded corners."

G = "Habiller le launcher"
CARDS = [
 dict(title="Le fond d'écran, avec Gab et Andrea", file="fond_src.png", kind="illustration 4:3, image pleine", ref=1,
  attach="La planche des personnages. **Seuls Gab (le renard) et Andrea (la hase) servent** ; l'ours et la marmotte sont à ignorer.",
  prompt=f"""The attached sheet shows several characters. Use ONLY the first two: the fox Gab (royal blue hoodie, yellow backpack, navy jeans, white and blue sneakers, big bushy tail with a cream tip) and the hare Andrea (grey-brown fur, very long upright ears with black tips, slim and tall, green T-shirt, yellow shoulder bag, denim shorts, red sneakers). Draw EXACTLY the same two characters. Do not draw the bear or the marmot.

Draw the wallpaper of the menu of a small handheld game console, landscape 4:3 (1536x1152 pixels). A list of games with white text will be written on top of it, so most of the picture must stay DARK, calm and almost empty.

Night, on the roof of an old house in Košice, Slovakia. Gab and Andrea sit side by side on the ridge of the roof, seen from the front, in the BOTTOM RIGHT corner of the picture. They are small: together they fill about the right half of the width and the lower 40% of the height, ears included. Gab holds a small plain handheld game console in both hands and plays with his tongue sticking out, completely absorbed. Andrea leans towards him to look at the screen, one eyebrow raised, a small amused smile, mouth closed. The screen of the console, which we do not see, lights their faces with a warm orange glow: it is the only bright spot of the picture.

Everything else is quiet: a plain deep navy blue night sky, almost black at the top, with only a few faint stars; very low at the bottom left, the dark, barely visible silhouettes of roofs and of the cathedral of Košice. No moon, no clouds, no bright windows, nothing light in the upper half or on the left side.

It will be shrunk to 320x240 pixels: simple shapes, thick outlines, no tiny details. No logo and no brand on the console.

{STYLE}""",
  check="tout le **haut et la gauche très sombres et vides** (la liste des jeux s'y écrit) ; les deux héros **en bas à droite et assez petits** ; Andrea bouche fermée ; aucune marque sur la console."),
 dict(title="La vignette de Zajko Run", file="zajko-run_src.png", kind="vignette 16:9, image pleine", ref=2,
  attach="1 = les héros (Gab seulement), 2 = le style, 3 = la forme du tram. À la suite de l'image 1, dans la même conversation.",
  prompt=f"""The attached reference sheet contains numbered images: image 1 gives the exact look of the fox Gab, image 2 the drawing style, image 3 the shape and colours of the tram. {SHEET}

Draw the thumbnail of a platform game called Zajko Run, in the same drawing style as before. {WIDE}

EXACTLY the same fox Gab (orange fur, royal blue hoodie, yellow backpack, navy jeans, white and blue sneakers, big bushy tail with a cream tip), alone, seen from the side, running fast towards the RIGHT on the flat roof of a red and cream tram. He is BIG: from his ears to his sneakers he fills about 85% of the height of the picture. Huge happy grin, one knee up, arms swinging, tail flying behind him, a few speed lines.
Under his feet, only the roof and a strip of the red and cream side of the tram along the bottom of the picture. Behind him, a clear light blue sky and the very simple, pale silhouette of a gothic cathedral on the left. Nothing else.

{TINY}

{STYLE}""",
  check="**Gab très grand et reconnaissable** même en plissant les yeux ; ciel clair derrière lui ; rien de coupé en haut des oreilles ; **aucun texte** (le launcher écrit le nom à côté)."),
 dict(n=4, title="La vignette de la manette Bluetooth", file="manette_src.png", kind="vignette 16:9, image pleine", ref=None,
  attach="À la suite de la vignette de Zajko Run, dans la même conversation. Elle remplace le petit dessin provisoire de la dernière ligne de la liste.",
  prompt=f"""Now draw another thumbnail of the same series: same drawing style, same thickness of outlines, same way of filling the picture as the Zajko Run thumbnail. {WIDE}

Close-up of a small white handheld game console, seen from the front, held firmly by the two orange paws of the fox Gab, with the cuffs of his royal blue hoodie visible at the bottom left and right corners. The console is wider than tall, with rounded corners: a black cross-shaped direction pad on the left, a dark blank screen in the middle, two round orange buttons on the right. It is BIG: it fills about 80% of the width. From its top edge, three simple thick white curved radio waves go up, to show that it is a wireless controller. Gab's face is not visible.
Plain warm yellow background, nothing else. No logo, no brand and no letters on the console or its buttons.

{TINY}

{STYLE}""",
  check="on comprend **« manette sans fil »** en un coup d'œil ; écran **vide** ; aucune lettre sur les boutons ; fond jaune, bien différent du bleu de Zajko Run."),
 dict(title="Modèle pour le prochain jeu", file="<id-du-jeu>_src.png", kind="vignette 16:9, image pleine", ref=None,
  attach="**À garder pour plus tard** : rien à générer aujourd'hui. À la suite de la vignette 2, dans la même conversation, pour que toutes se ressemblent. Remplace la phrase entre crochets.",
  prompt=f"""Now draw the thumbnail of another game, as part of the same series: same drawing style, same thickness of outlines, same way of filling the picture as the Zajko Run thumbnail. {WIDE}

[Describe the scene here in one or two sentences: ONE big character or object, what it is doing, and a very simple background in one main colour.]

The main subject fills about 85% of the height. The main colour of the background is clearly different from the light blue of the Zajko Run thumbnail, so that the games are easy to tell apart in a list.

{TINY}

{STYLE}""",
  check="une couleur de fond **différente des autres vignettes** ; un seul sujet, très grand ; aucun texte."),
]
# numeros fixes : la page de suivi garde les cases cochees par numero
for n, c in zip((1, 2, 4, 3), CARDS):
    c.update(n=n, g=G if n != 3 else "Pour plus tard")

INTRO = """Trois images pour habiller le launcher de l'ODROID-GO, et un modèle pour les jeux à venir.

• Une seule conversation ChatGPT, dans l'ordre : le style suit d'une image à l'autre.
• L'image à joindre s'ouvre avec le bouton « Ouvrir la référence » de chaque carte.
• L'écran de la console fait 320 × 240 points et la vignette 86 × 48 : tout ce qui est petit disparaît.
• Aucun texte dans les images : le launcher l'écrit lui-même.
• Quand c'est prêt, envoie les images à Claude dans la conversation : il les réduit, les pose dans le launcher et te montre le résultat."""


def md():
    out = ["# Launcher ODROID-GO : prompts des images", "", "*Généré par `tools/prompts.py` : modifier le script, pas ce fichier.*", "", INTRO, ""]
    for c in CARDS:
        ref = f"`{REFS[c['ref']]}` ([lien direct]({RAW}{REFS[c['ref']]})). " if c["ref"] else ""
        out += [f"## {c['n']}. {c['title']} : `art/{c['file']}` ({c['kind']})", "", f"**À joindre** : {ref}{c['attach']}", "",
                "```", c["prompt"], "```", "", "À vérifier : " + c["check"], ""]
    open(os.path.join(ROOT, "art", "PROMPTS.md"), "w", encoding="utf-8").write("\n".join(out))


def page(path):
    refs = {}
    for n, p in REFS.items():
        im = Image.open(os.path.join(REPO, p)).convert("RGB")
        im.thumbnail((640, 640))
        b = io.BytesIO(); im.save(b, "JPEG", quality=62)
        refs[n] = {"url": RAW + p, "img": "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()}
    data = {"title": "Launcher ODROID-GO · images", "intro": INTRO, "cards": CARDS, "refs": refs, "state": {"chat": "", "done": {}, "notes": {}, "open": 1}}
    t = open(os.path.join(RUN, "tools", "prompts_v2.html"), encoding="utf-8").read()
    import re
    title = "Launcher ODROID-GO · prompts des images"
    t = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", t, count=1)
    t = re.sub(r'(<meta name="claude:search" content=")[^"]*', r"\1Page de suivi des prompts d'images du launcher ODROID-GO : fond d'écran, vignette de Zajko Run et modèle pour les jeux suivants. Une carte par image, avec la référence à joindre, le prompt à copier, les points à vérifier, une case « générée » et une note.", t, count=1)
    # la premiere ligne de la page parle de l'essai graphique de Zajko Run
    a, b = t.index("el('p', {}, ed < essai.length"), t.index("const root = $('#root')")
    t = t[:a] + "el('p', {}, ed < essai.length ? ed + ' image' + (ed > 1 ? 's' : '') + ' sur ' + essai.length + ' générée' + (ed > 1 ? 's' : '') + '.' : 'Les images sont prêtes : envoie-les à Claude dans la conversation.')));\n  " + t[b:]
    t = t.replace("100 * done / cards.length", "100 * ed / essai.length").replace("}, 'Image à joindre')", "}, c.ref ? 'Image à joindre' : 'Rien à joindre')")
    open(path, "w", encoding="utf-8").write(t.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")))


md()
if len(sys.argv) > 1:
    page(sys.argv[1])
