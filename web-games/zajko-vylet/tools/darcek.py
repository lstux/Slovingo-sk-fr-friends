#!/usr/bin/env python3
"""Emballe Košice a Noel en cadeau : python3 tools/darcek.py conf.json dossier

conf.json (a garder hors du depot, il contient un prenom et un mot personnel) : {"meno": "...", "slovo": ["...", "..."], "od": "..."}
Le mot part aussi dans slovo.txt, que la page relit : on peut le changer sans refaire le cadeau.
Les .bin partent en .json (base64) : un lien public ne sert pas les fichiers binaires inconnus."""
import base64, html, json, os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.realpath(__file__))); C = json.load(open(sys.argv[1], encoding='utf-8')); O = sys.argv[2]
shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
I = open(f'{R}/index.html', encoding='utf-8').read(); P = open(f'{R}/darcek.html', encoding='utf-8').read(); e = html.escape
hud = I[I.index('<div id="hud"'):I.index('<script type="module"')]
hud = re.sub(r'<main id="uvod".*?</main>', '<div hidden><i id="bar"><i></i></i><p id="err"></p><button id="go"><span></span></button></div>', hud, flags=re.S)
for a, b in [('aria-label="Cartes postales"', 'aria-label="Pohľadnice"'), ('aria-label="Radio"', 'aria-label="Rádio"'), ('<button id="pre" class="card">Preteky</button>', '<div id="dar" class="card" role="status">Darčeky 0/8</div><button id="pre" hidden></button>'), ('aria-label="Ouvrir la carte"', 'aria-label="Otvoriť mapu"'), ('Touche un lieu pour t’y faire déposer.', 'Ťukni na miesto a hneď tam budeš.'), ('Changer d’endroit', 'Začať odznova'), ('>Fermer<', '>Zavrieť<'), ('Chaque photo est prise au moment où tu arrives. Pour la refaire sous un meilleur angle : touche P, puis Entrée.', 'Každá fotka vznikne, keď prídeš na miesto. Lepší záber: kláves P a potom Enter.'), ('Reprendre la balade', 'Ďalej'), ('aria-label="Réglages"', 'aria-label="Nastavenia"'), ('<h2>Réglages</h2><p>Son</p>', '<h2>Nastavenia</h2><p>Zvuk</p>'), ('>Allumé<', '>Zapnutý<'), ('>Coupé<', '>Vypnutý<'), ('Qualité de l’image', 'Kvalita obrazu'), ('>Reprendre<', '>Ďalej<'), ('>Quitter<', '>Skončiť<'), ('>Léger<', '>Ľahká<'), ('>Beau<', '>Pekná<'), ('>Superbe<', '>Nádherná<'), ('Auto choisit selon ton appareil, et baisse tout seul si ça saccade.', 'Auto vyberie podľa tvojho zariadenia, a keď to seká, samo uberie.'), ('Afficher les images par seconde', 'Ukázať počet snímok za sekundu')]:
    assert a in hud, a; hud = hud.replace(a, b)
hud = hud.replace('Mapa</h2><canvas width="1850" height="1475"></canvas>', 'Mapa</h2><canvas width="1850" height="1475"></canvas><p class="note">© prispievatelia OpenStreetMap, OpenTopoMap (CC-BY-SA)</p>')
st = I[I.index('<style>') + 7:I.index('</style>')]
P = P.replace('/*__STYL__*/', st).replace('<!--__HUD__-->', hud).replace('<!--__SLOVO__-->', ''.join(f'<p>{e(x)}</p>' for x in C['slovo'])).replace('/*__CONF__*/{}', json.dumps({'meno': C['meno']}, ensure_ascii=False)).replace('__MENO__', e(C['meno'])).replace('__OD__', e(C['od']))
open(f'{O}/index.html', 'w', encoding='utf-8').write(P)
open(f'{O}/slovo.txt', 'w', encoding='utf-8').write('\n\n'.join(C['slovo']) + '\n\n— ' + C['od'] + '\n')
open(f'{O}/bubliny.txt', 'w', encoding='utf-8').write('\n'.join(['# Les bulles du renard, dans l’ordre. Une ligne = une bulle : slovaque = français', '# Commence une ligne par « hasa: » pour la faire dire à la hase. Une ligne qui commence par # est ignorée.', ''] + C.get('bubliny', ['Nasadať! Ideme na výlet. = En voiture ! On part en balade.'])) + '\n')
def cp(p):
    q = f'{O}/{p}'; os.makedirs(os.path.dirname(q), exist_ok=True)
    if p.endswith('.bin'): json.dump({'b': base64.b64encode(open(f'{R}/{p}', 'rb').read()).decode()}, open(q + '.json', 'w'))
    else: shutil.copy(f'{R}/{p}', q)
VON = {'bratislava', 'trencin', 'bojnice', 'presov', 'chodci_po', 'chodci', 'chodci_or', 'chodci_tn', 'chodci_bo', 'rodina', 'hlavna_ba', 'orava', 'drevo', 'drevo2', 'skala_or', 'stromy', 'bretagne', 'breton', 'lyon', 'lyon_steny', 'chodci_fr', 'chodci_ly', 'kamen_fr', 'kamen_fr2'}
for d in ('js', 'vendor', 'vendor/fonts', 'art', 'art/tex', 'data', 'data/ke'):
    for f in sorted(os.listdir(f'{R}/{d}')):
        if not os.path.isfile(f'{R}/{d}/{f}') or f.endswith('.md') or f.startswith('kraj_') or f.startswith('film') or d == 'art/tex' and f.split('.')[0] in VON or d == 'data' and f.split('.')[0] in ('svet', 'relief', 'cesty', 'plochy', 'lucky', 'polia', 'bratislava', 'orava', 'hrad', 'stromy', 'trencin', 'bojnice', 'chodci', 'chodci_or', 'chodci_tn', 'chodci_bo', 'presov', 'chodci_po', 'bretagne', 'lyon', 'chodci_fr', 'chodci_ly'): continue
        cp(f'{d}/{f}')
for m in ('krabicka2', 'noc', 'polka', 'cardas'): cp(f'hudba/{m}.mp3')
for m in ('kabrio.mp3', 'motor.json'): cp(f'hudba/motor/{m}')
for m in ('zvuky.mp3', 'zvuky.json'): cp(f'hudba/{m}')
n = [(os.path.join(a, f)) for a, _, F in os.walk(O) for f in F]; print(len(n), 'fichiers', round(sum(map(os.path.getsize, n)) / 1e6, 1), 'Mo')
