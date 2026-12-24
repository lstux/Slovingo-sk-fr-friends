# Zajko Rally

Le jeu de rallye du cours adulte (roadtrip) : Gab conduit, **Andrea annonce chaque virage en slovaque**, Hugo, Lola et le GPS commentent. Destiné au château du cours Slovingo-sk-fr.

Sept spéciales de 2 à 3 minutes, dans l'ordre du roadtrip :

| Spéciale | Trajet | Ambiance | Décors |
|---|---|---|---|
| Nábrežie Dunaja | Modrý kostolík → Devín | soleil, le Danube | **peints** |
| Hrady a zámky | Piešťany → Bojnice | soleil, villages et tournesols | **peints** |
| Orava v daždi | Istebné → Zuberec | pluie, route glissante | **peints** |
| Cesta slobody | Štrbské Pleso → Tatranská Lomnica | soleil, montagne | **peints** |
| Spišské polia | Levoča → Spišský hrad | plein gaz dans les blés | **peints** |
| Z Jahodnej do mesta | Jahodná → Hlavná ulica (Košice) | descente au coucher du soleil | **peints** |
| Domov k babke (bonus) | Solivar → Prešov | nuit, phares | **peints** |

## Principe

- **On apprend en écoutant** : les annonces utilisent des mots de tous les jours. `Mierne doľava` (légèrement), `Doľava`, `Ostro doľava` (serré), `Pozor, vracák doľava` (épingle), et des distances (`Sto metrov, …`).
- **Les sous-titres se retirent** : slovaque + français, slovaque seul, puis voix seule (ni texte ni flèche).
- **Trois difficultés**, comme Zajko Run : Ľahké (aide au volant), Normálne, Ťažké. Au doigt, on accélère soi-même (« Plyn ») ; l'accélération automatique est une option de l'écran titre. Les pouces peuvent glisser d'une pédale à l'autre.
- **Dérapages** : tourner + frein à main (« Ručná ») lance la glisse, les gaz et le volant la tiennent, contre-braquer ou tout lâcher l'arrête. Bien fait, on gagne du temps dans les épingles.
- **Vitesse ressentie** : caméra qui descend et s'élargit, bornes, herbes, clôtures et glissières tout près de la route, filets d'air, bruit du vent.
- **Quatre revêtements en plus de l'asphalte** (`SURF` dans `js/track.js`, `surf` dans `js/stages.js`) : šotolina (gravier), poľná cesta (terre), blato (boue), mačacie hlavy (pavés). Chacun a son adhérence, son freinage, sa poussière et son bruit, et Andrea l'annonce. Le réglage « hors asphalte » (skis, chaînes à neige) en réduit les effets. Après un changement de `surf`, lancer les tests : ils vérifient que les annonces ne se coupent pas.
- À l'arrivée : médaille, record, et la liste des phrases entendues, à réécouter.
- **L'atelier de Marek**, le blaireau de Friends, qui a quitté le datacentre (`js/garage.js`) : 16 accessoires de tuning familial, payés en šišky (🌰) gagnées à l'arrivée. Un par emplacement (toit, intérieur, arrière, moteur) ; chacun multiplie des réglages de la voiture. Le toit et l'arrière se voient en course.
- **Réglages d'essai** (titre et pause) : un curseur par réglage (`TUNE` dans `js/sim.js`), et un bouton pour copier les valeurs.
- **Des lieux réels et reconnaissables**, dans l'ordre de la vraie route. Licence artistique : les distances sont très raccourcies, et les Tatras sont tournées vers l'est pour rester devant nous (`turnSky`).

## Fichiers

| Fichier | Rôle |
|---|---|
| `js/stages.js` | les spéciales : segments de route, lieux, murs (façades, champs), rivières, météo, phrases de la famille |
| `js/garage.js` | l'atelier et la page des réglages |
| `js/docasne.js` | les dessins et horizons provisoires |
| `js/track.js` | la route et le carnet de notes d'Andrea, calculé à partir des virages |
| `js/sim.js` | la conduite, sans affichage, et le robot de test |
| `js/zvuk.js` | tous les sons, fabriqués par le code : moteur et boîte de vitesses, pneus, revêtements, turbo, fanfare |
| `js/okolo.js` | ce qu'on entend autour : arbres, public, animaux, clochers, trams, d'après la position des décors |
| `js/radio.js` | Rádio Zajko : six morceaux composés pour le jeu (partitions et petit synthétiseur), calculés dans un worker |
| `js/view.js` | la 3D (Three.js 0.170, copié dans `vendor/`, pas de CDN) |
| `js/art.js` | les planches d'images ; un dessin provisoire remplace chaque image pas encore peinte |
| `js/main.js` | écrans, commandes, voix, sons |
| `tools/import_rally.py` | intègre les images nouvelles de `art/sources/` (`<nom>_src.png`) vers `art/<dossier>/` et met à jour `PAINTED` |
| `tools/prompts.py`, `tools/prompts_specialy.py` | les prompts ChatGPT (`art/PROMPTS_*.md` et les pages de suivi) |
| `tools/make_route.mjs` | aide à tracer une route qui ne se croise pas |
| `tools/version.py` | **à lancer avant chaque mise en ligne** : change le numéro de version partout |
| `tests/rally_test.mjs` | `node web-games/zajko-rally/tests/rally_test.mjs` : chaque spéciale se termine dans les trois modes, et il faut vraiment tourner le volant |
| `tests/zvuk.html` | à ouvrir dans un navigateur : mesure chaque son (volume, et part audible sur un téléphone) |

Tester : `python3 -m http.server` dans `web-games/`, puis `http://localhost:8000/zajko-rally/`.

## À faire

- Dernière retouche des casques (`art/PROMPTS_posledna.md`) : `smyk` (la petite lapine est tête nue), et `auto` case 7 si on veut.
- **Slovaque à faire relire par un natif**, surtout `vracák` et `horizont` (jargon de rallye) et `Pomaly ďalej zájdeš`.
- Essais sur un vrai téléphone : fluidité, taille des boutons, moment des annonces.
