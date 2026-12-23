#!/usr/bin/env python3
"""Genere levels/6-1_*.txt et 6-2_*.txt (monde 6 : Bratislava). Relancer apres chaque retouche, puis `make -C sim solve`."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen_world5 import G, base, hole, plat, FL, ROOT

def head(num, name, sub, hint, tip, extra, nxt, gold, theme, legend):
    return f"""# Zajko Run, niveau {num} (version « Circuit ferme », dec. 2026). Genere par tools/gen_world6.py
# Legende des niveaux precedents, plus : {legend}
name: {name}
subtitle: {sub}
hint: {hint}
tip: {tip}
theme: {theme}
music: 4
{extra}gold: {gold}
next: {nxt}
---
"""

def roofs(g, x0, x1, gaps, wagon=15):
    """toits de wagons : trous de 3 cases tous les `wagon` cases (les attelages)"""
    for x in range(x0 + wagon, x1, wagon + 3):
        hole(g, x, x + 2)
    return g

def lvl61():
    W = 330
    g = base(W); hd = G(W, 20)
    g.put(3, FL - 1, 'S'); g.put(7, FL - 1, 'i')
    g.put(2, FL - 1, '3')                                   # le monsieur au sourire attend derriere
    # fils et ponts : au dessus des toits, on reste bas
    roofs(g, 20, 300, None)
    # A : les wagons, premiers fils
    for x in (36, 54, 72): g.put(x, FL - 5, '^'); g.put(x + 1, FL - 5, '^')           # fils (un saut haut les touche)
    g.put(48, FL - 1, '^'); g.put(66, FL - 1, '^')                                      # panneaux
    for x in (24, 28, 42): g.put(x, FL - 2, 'o')
    g.put(60, 9, 'p'); g.put(86, 8, 'p')                                                 # mouettes
    g.put(94, FL - 1, 'C')                                                                # jamais au-dessus d'un attelage
    # B : ponts bas (on ne saute pas haut) et mouettes
    for x0 in (108, 144):
        g.rect(x0, FL - 5, x0 + 6, FL - 4)                                               # un pont, 3 cases de passage dessous
    g.put(126, 8, 'p'); g.put(150, 9, 'p'); g.put(162, FL - 1, '^')
    g.put(121, FL - 3, 'D')
    plat(g, 117, 125, FL - 7)                                                            # carnet vert, sur le pont de metal
    g.put(121, FL - 8, 'D'); g.put(121, FL - 3, ' ')
    g.put(184, FL - 1, 'C')
    # C : wagon par wagon, les toits montent
    g.rect(195, FL - 2, 210, FL - 1); g.rect(213, FL - 3, 226, FL - 1); g.rect(229, FL - 4, 242, FL - 1)
    for x in (200, 216, 232): g.put(x, FL - 9, '^')
    g.put(203, 8, 'p'); g.put(222, 9, 'p'); g.put(238, FL - 5, '^')
    g.put(262, FL - 1, 'C')
    # D : la fin, le controleur ; Gab attend
    g.put(300, FL - 1, '^'); g.put(318, FL - 1, 'F')
    for x, y, c in ((60, 8, 'p'), (130, 9, 'p'), (210, 8, 'p'), (248, FL - 5, '^'), (100, FL - 5, '^'), (286, FL - 5, '^')):
        hd.put(x, y, c)
    txt = head("6-1", "Deviatka", "Bratislava · Soir", "Už sa neusmieva.",
               "Kontrolór je za tebou. Bež!", "npc: gab\nlight: 0\nweather: 0\n", "Päť minút", 90, "bratislava",
               "3 le monsieur au sourire (court derriere nous, 2,3 px par image : on ne le seme qu'en courant)  p mouette")
    return txt + g.text() + "\n--- tazke\n" + hd.text() + "\n"

def lvl62():
    W = 340
    g = base(W); hd = G(W, 20)
    g.put(3, FL - 1, 'S'); g.put(7, FL - 1, 'i')
    # 1 : le vent (0-80)
    g.put(14, 3, '1'); g.put(20, FL - 1, 'Q'); g.put(30, FL - 1, 'z'); g.put(42, FL - 1, '>')
    hole(g, 48, 51); plat(g, 47, 52, FL - 4); g.put(50, FL - 6, 'o'); g.put(58, 3, '1'); g.put(64, FL - 1, 'Q')
    g.rect(72, FL - 2, 84, FL - 1); g.put(78, FL - 3, 'o'); g.put(86, FL - 1, 'C')
    # 2 : l'eau, les vannes (88-170)
    g.rect(88, FL - 2, 170, FL - 1)
    g.put(96, FL - 3, 'J'); g.put(92, FL - 3, 'v'); g.put(110, FL - 3, 'J'); g.put(116, FL - 3, 'v'); g.put(126, FL - 3, 'J')
    g.put(136, 3, '1'); g.put(142, FL - 3, 'Q'); g.put(150, FL - 3, 'E'); g.put(168, FL - 3, 'C')
    # 3 : la vapeur (172-250), les toits montent
    g.rect(172, FL - 4, 200, FL - 1); g.rect(201, FL - 6, 250, FL - 1)
    g.put(180, FL - 5, 'J'); g.put(186, FL - 5, 'v'); g.put(210, FL - 7, 'J'); g.put(216, FL - 7, 'J'); g.put(224, FL - 7, 'v')
    g.put(232, FL - 7, 'J'); g.put(206, 3, '1'); g.put(240, 3, '1'); g.put(244, FL - 7, 'Q'); g.put(248, FL - 7, 'C')
    # 4 : le tram, une passerelle mobile sur le vide (252-300)
    hole(g, 256, 284); g.rect(256, FL - 6, 256, FL - 6, ' ')
    g.put(254, FL - 6, '|'); g.put(255, FL - 6, 'M'); g.put(285, FL - 6, '|')
    g.rect(286, FL - 6, W - 1, FL - 1)                                                    # la terrasse va jusqu'au bout
    g.put(264, 8, 'q'); g.put(276, 9, 'q'); g.put(290, FL - 7, 'C')
    # la terrasse : projecteurs et boites de la doktorka (300-335)
    g.put(304, 3, '1'); g.put(310, FL - 7, 'Q'); g.put(316, 3, '1'); g.put(322, FL - 7, 'Q'); g.put(326, FL - 8, 'D')
    plat(g, 324, 328, FL - 7 - 1, '=')
    g.put(334, FL - 7, 'F')
    for x, y, c in ((24, FL - 1, '2'), (100, FL - 3, 'J'), (220, 3, '1'), (270, 7, 'q'), (314, 8, 'q')):
        hd.put(x, y, c)
    txt = head("6-2", "Päť minút", "Bratislava · Noc", "Uvidíme.",
               "Päť minút! Ideme hore.", "npc: gab\nlight: 0\nweather: 0\nlimit: 300\n", "Koniec", 240, "hrad",
               "limit: chrono a rebours en secondes (a zero : une vie de moins et le niveau recommence)  1 : projecteur de la terrasse")
    return txt + g.text() + "\n--- tazke\n" + hd.text() + "\n"

for fn, t in (("6-1_deviatka.txt", lvl61()), ("6-2_patminut.txt", lvl62())):
    open(os.path.join(ROOT, "levels", fn), "w").write(t)
print("ok")
