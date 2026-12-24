#!/usr/bin/env python3
"""Reprend les polices de Zajko Run (deja converties en bitmaps) pour le launcher.

    python3 tools/fonts.py      ecrit src/core/fonts.inc
"""
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "..", "zajko-run", "src", "game", "gen", "assets_data.inc")
OUT = os.path.join(HERE, "..", "src", "core", "fonts.inc")
text = open(SRC, encoding="utf-8").read()
out = ["// Genere par tools/fonts.py (DejaVu Sans, licence Bitstream Vera ; Poppins, SIL OFL).\n"]
for name in ("font_small", "font_big"):
    for part in ("cp", "w", "off", "bits"):
        out.append(re.search(rf"static const \w+ {name}_{part}\[.*?\}};\n", text, re.S).group(0))
    out.append(re.search(rf"const Font {name} = .*?;\n", text).group(0))
open(OUT, "w", encoding="utf-8").write("\n".join(out))
