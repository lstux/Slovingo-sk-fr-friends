#!/usr/bin/env python3
"""Genere levels/5-1_*.txt et 5-2_*.txt (monde 5 : Datacentrum). Relancer apres chaque retouche, puis `make -C sim solve`."""
import os
import os as _o
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class G:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.r = [[' '] * w for _ in range(h)]
    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.r[y][x] = c
    def rect(s, x0, y0, x1, y1, c='#'):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.put(x, y, c)
    def text(s):
        if _o.environ.get('NOCAM'): s.r = [[(' ' if c == '1' else c) for c in r] for r in s.r]
        return "\n".join("".join(r) for r in s.r)

def head(num, name, sub, hint, tip, extra, nxt, gold):
    return f"""# Zajko Run, niveau {num} (version « Circuit ferme », dec. 2026). Genere par tools/gen_world5.py
# Legende des niveaux precedents, plus : 1 camera de surveillance (son faisceau nous fait recommencer au point de passage)
#   2 robot aspirateur (ne se saute pas dessus)  Q baie serveur (on s'y cache)  < aspiration vers la gauche
#   v vanne (coupe les jets J pour un moment)  y colonne d'air  q drone
name: {name}
subtitle: {sub}
hint: {hint}
tip: {tip}
theme: {"cerpadla" if num == "5-2" else "data"}
music: 4
{extra}gold: {gold}
next: {nxt}
---
"""

FL = 16   # ligne du sol
def base(w, h=20):
    g = G(w, h)
    g.rect(0, 0, w - 1, 2)                 # plafond
    g.rect(0, FL, w - 1, h - 1)            # sol
    return g

def hole(g, x0, x1):
    g.rect(x0, FL, x1, g.h - 1, ' ')

def plat(g, x0, x1, y, c='='): 
    for x in range(x0, x1 + 1): g.put(x, y, c)

# ---------------------------------------------------------------- 5-1
import os as _o
def lvl51():
    W = 250
    g = base(W); hd = base(W); hd.r = [[' '] * W for _ in range(20)]
    g.put(3, FL - 1, 'S'); g.put(7, FL - 1, 'i')
    # A : la visite commence, une camera, une baie pour se cacher
    g.put(22, 3, '1'); g.put(27, FL - 1, 'Q')
    for x in (12, 14, 16): g.put(x, FL - 2, 'o')
    g.put(36, FL - 1, '2')
    # B : trous, drone, deux cameras decalees
    hole(g, 46, 48); plat(g, 45, 49, FL - 4); g.put(47, FL - 6, 'o')
    g.put(56, 3, '1'); g.put(60, FL - 1, 'Q'); g.put(66, 3, '1')
    g.put(63, 8, 'q'); hole(g, 70, 72); plat(g, 69, 73, FL - 4); g.put(71, FL - 6, 'o')
    g.put(78, FL - 1, 'C')
    # C : montee par des baies, cameras serrees, robots sur la corniche
    g.rect(84, FL - 2, 88, FL - 1); g.rect(89, FL - 4, 94, FL - 1); g.rect(95, FL - 6, 112, FL - 1)
    g.put(92, 3, '1'); g.put(104, 3, '1'); g.put(99, FL - 7, 'Q')
    g.put(107, FL - 7, '2'); g.put(98, FL - 7, 'o'); g.put(101, FL - 7, 'o'); g.put(103, FL - 8, '?'); 
    g.rect(113, FL - 4, 116, FL - 1); g.rect(117, FL - 2, 120, FL - 1)
    g.put(110, FL - 7, 'o')
    # D : long couloir, cameras toutes les 14 cases, baies toutes les 10
    for i, x in enumerate(range(130, 190, 15)):
        g.put(x, 3, '1')
    for x in (136, 148, 160, 172, 184):
        g.put(x, FL - 1, 'Q')
    for x in (140, 156, 170): g.put(x, FL - 1, '2')
    g.put(150, FL - 6, 'D'); plat(g, 147, 153, FL - 5)
    g.put(165, 8, 'q'); g.put(178, FL - 1, 'C')
    g.put(188, FL - 1, '^'); g.put(189, FL - 1, '^')
    # E : final, trous, drone, deux cameras, hotesse et arrivee
    hole(g, 196, 199); plat(g, 195, 200, FL - 4); g.put(198, FL - 6, 'o')
    g.put(206, 3, '1'); g.put(212, FL - 1, 'Q'); g.put(218, 3, '1')
    g.put(210, 8, 'q'); g.put(226, FL - 1, '2'); hole(g, 232, 234); plat(g, 231, 235, FL - 4)
    g.put(244, FL - 1, 'F')
    # difficile : plus de robots, une camera de plus, un drone
    for x, c in ((20, '2'), (104, '2'), (142, '2'), (200, 'q'), (150, '1'), (180, '1')):
        hd.put(x, FL - 1 if c == '2' else (3 if c == '1' else 8), c)
    txt = head("5-1", "Deň otvorených dverí", "Dátacentrum · Deň", "Skúsme to.",
               "Kamera ťa vidí! Skry sa za skriňu.", "npc: hotesse\nlight: 0\nweather: 0\n", "Čerpadlá", 70)
    return txt + g.text() + "\n--- tazke\n" + hd.text() + "\n"

# ---------------------------------------------------------------- 5-2
def lvl52():
    W = 250
    g = base(W); hd = base(W); hd.r = [[' '] * W for _ in range(20)]
    g.put(3, FL - 1, 'S'); g.put(7, FL - 1, 'i')
    # A : un jet et une vanne : on tourne la vanne, le jet s'arrete
    g.put(24, FL - 1, 'J'); g.put(16, FL - 1, 'v'); g.put(30, FL - 1, 'o'); g.put(40, FL - 1, '2')
    # B : ventilateurs qui soufflent par rafales vers la gauche, colonne d'air pour monter
    hole(g, 52, 56); plat(g, 51, 57, FL - 3); g.put(46, FL - 1, 'z'); g.put(54, FL - 5, 'o')
    g.rect(62, FL - 2, 70, FL - 1); g.put(66, FL - 1, 'J'); g.put(60, FL - 1, 'v'); g.put(72, FL - 1, 'J')
    g.put(78, FL - 1, 'C')
    # C : tuyaux en hauteur, colonnes d'air
    g.rect(84, FL - 4, 92, FL - 1); g.put(88, FL - 5, 'o'); g.put(96, FL - 1, 'y'); plat(g, 98, 104, FL - 9)
    g.put(100, FL - 10, 'o'); g.put(110, FL - 1, 'q'); g.put(114, FL - 1, '2')
    g.put(124, FL - 1, 'J'); g.put(120, FL - 1, 'v'); g.put(128, FL - 1, 'J'); g.put(135, FL - 1, 'v')
    g.put(140, FL - 1, 'J'); g.put(146, FL - 1, 'C')
    # D : photo du compteur sur une corniche, vent arriere puis la fuite
    plat(g, 150, 156, FL - 5); g.put(153, FL - 6, 'D'); g.put(160, FL - 1, '>')
    g.put(168, FL - 1, 'J'); g.put(172, FL - 1, 'v'); g.put(176, FL - 1, 'J')
    # E : la fuite : aspiration vers la gauche, sans arret, et des ventilateurs qui emballent
    g.put(190, FL - 1, 'C')
    for x in (196, 210, 224): g.put(x, FL - 2, '<')
    hole(g, 204, 206); plat(g, 203, 207, FL - 4); hole(g, 218, 220); plat(g, 217, 221, FL - 4)
    g.put(214, FL - 1, '2'); g.put(240, FL - 1, 'F')
    for x, c in ((30, 'J'), (130, 'J'), (180, '2'), (232, 'J')):
        hd.put(x, FL - 1, c)
    txt = head("5-2", "Čerpadlá", "Dátacentrum · Noc", "Počúvaj.",
               "Zatoč vanou. Prúd sa zastaví.", "npc: marek2\nlight: 0\nweather: 0\n", "Bratislava", 80)
    return txt + g.text() + "\n--- tazke\n" + hd.text() + "\n"

if __name__ == "__main__":
  for fn, t in (("5-1_datacentrum.txt", lvl51()), ("5-2_cerpadla.txt", lvl52())):
    open(os.path.join(ROOT, "levels", fn), "w").write(t)
  print("ok")
