#!/usr/bin/env python3
"""Fabrique une page d'essai de Zajko Run en un seul fichier HTML (styles et scripts integres).

    python3 web-games/tools/bundle_run.py /tmp/zajko-run-essai.html

La page d'essai affiche le bouton « Rapport » (voir zajko-run/js/report.js).
"""
import os
import re
import sys

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUN = os.path.join(WEB, "zajko-run")


def read(src):
    return open(os.path.normpath(os.path.join(RUN, src.split("?")[0])), encoding="utf-8").read()


h = open(os.path.join(RUN, "index.html"), encoding="utf-8").read()
h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>\n" + read(m.group(1)) + "</style>", h)
h = re.sub(r'\s*<a href="\.\./[^"]*">[^<]*</a>', "", h)      # liens vers le site
h = h.replace("<title>Zajko Run</title>", """<title>Zajko Run · essai</title>
<meta name="claude:search" content="Version d'essai du jeu de plateforme Zajko Run : un renard saute de toit en toit et sur les trams de Košice. Jeu 2D en pixel art, clavier, manette ou doigts, avec un rapport de difficulté à copier.">""")
first = True


def script(m):
    global first
    pre = "globalThis.ZR_ESSAI = true;\n" if first else ""
    first = False
    return "<script>\n" + pre + read(m.group(1)).replace("</script", "<\\/script") + "</script>"


h = re.sub(r'<script src="([^"]+)"></script>', script, h)
assert 'src="' not in re.sub(r"<script>.*?</script>", "", h, flags=re.S)
open(sys.argv[1], "w", encoding="utf-8").write(h)
print(sys.argv[1], len(h) // 1024, "Ko")
