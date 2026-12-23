#!/usr/bin/env python3
"""A lancer avant chaque mise en ligne : python3 tools/version.py

Augmente le numero de version partout (page, style, scripts et leurs imports), pour qu'un telephone ne melange jamais
une ancienne page et un nouveau code. Si cela arrive quand meme, js/main.js le voit et recharge la bonne page.
"""
import glob
import os
import re

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
html = open("index.html", encoding="utf-8").read()
v = max(int(n) for n in re.findall(r"\?v=(\d+)", html)) + 1
html = re.sub(r"\?v=\d+", f"?v={v}", html)
html = re.sub(r'<body( data-v="\d+")?', f'<body data-v="{v}"', html, count=1)
open("index.html", "w", encoding="utf-8").write(html)
for p in glob.glob("js/*.js"):
    s = open(p, encoding="utf-8").read()
    s = re.sub(r"(from '\./\w+\.js)(\?v=\d+)?'", rf"\1?v={v}'", s)
    s = re.sub(r"const VERSION = '\d+'", f"const VERSION = '{v}'", s)
    open(p, "w", encoding="utf-8").write(s)
print("version", v)
