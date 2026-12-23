# Zajko Rally

Le jeu de rallye du cours adulte (roadtrip) : Gab conduit, **Andrea annonce chaque virage en slovaque**, Hugo, Lola et le GPS commentent. Pour l'instant une spéciale : la **Cesta slobody**, de Štrbské Pleso à Tatranská Lomnica (4 km dans le jeu, un peu plus de 2 minutes). Destiné au château du cours Slovingo-sk-fr.

## Principe

- **On apprend en écoutant** : les annonces utilisent des mots de tous les jours. `Mierne doľava` (légèrement), `Doľava`, `Ostro doľava` (serré), `Pozor, vracák doľava` (épingle), et des distances (`Sto metrov, …`).
- **Les sous-titres se retirent** : slovaque + français, slovaque seul, puis voix seule (ni texte ni flèche).
- **Trois difficultés**, comme Zajko Run : Ľahké (aide au volant), Normálne, Ťažké. Au doigt, on accélère soi-même (« Plyn ») ; l'accélération automatique est une option de l'écran titre. Les pouces peuvent glisser d'une pédale à l'autre.
- **Dérapages** : tourner + frein à main (« Ručná ») lance la glisse, les gaz et le volant la tiennent, contre-braquer ou tout lâcher l'arrête. Bien fait, on gagne du temps dans les épingles.
- **Vitesse ressentie** : caméra qui descend et s'élargit, bornes, herbes, clôtures et glissières tout près de la route, filets d'air, bruit du vent.
- À l'arrivée : médaille, record, et la liste des phrases entendues, à réécouter.
- **Des lieux réels et reconnaissables**, dans l'ordre de la vraie route. Licence artistique : les distances sont très raccourcies, et les Tatras sont tournées vers l'est pour rester devant nous (`turnSky`).

## Fichiers

| Fichier | Rôle |
|---|---|
| `js/stages.js` | les spéciales : segments de route, lieux, prairies |
| `js/track.js` | la route et le carnet de notes d'Andrea, calculé à partir des virages |
| `js/sim.js` | la conduite, sans affichage, et le robot de test |
| `js/view.js` | la 3D (Three.js 0.170, copié dans `vendor/`, pas de CDN) |
| `js/art.js` | les planches d'images ; un dessin provisoire remplace chaque image pas encore peinte |
| `js/main.js` | écrans, commandes, voix, sons |
| `tools/import_rally.py` | intègre les images peintes : `art/sources/` vers `art/tatry/` |
| `tools/prompts.py` | les prompts ChatGPT (`art/PROMPTS_tatry.md` et la page de suivi) |
| `tools/version.py` | **à lancer avant chaque mise en ligne** : change le numéro de version partout |
| `tests/rally_test.mjs` | `node web-games/zajko-rally/tests/rally_test.mjs` : la spéciale se termine dans les trois modes, et il faut vraiment tourner le volant |

Tester : `python3 -m http.server` dans `web-games/`, puis `http://localhost:8000/zajko-rally/`.

## À faire

- Images peintes (11 cartes, `art/PROMPTS_tatry.md`).
- **Slovaque à faire relire par un natif**, surtout `vracák` et `horizont` (jargon de rallye) et `Pomaly ďalej zájdeš`.
- Essais sur un vrai téléphone : fluidité, taille des boutons, moment des annonces.
- Spéciales suivantes envisagées, dans l'ordre du roadtrip : Bratislava, Trenčín et Bojnice, Orava, Spiš, Košice.
- Idée d'Eric, pour plus tard : un **atelier de tuning familial**, parodie des jeux du genre (coffre de toit aérodynamique, siège enfant en carbone, balle de tennis sur l'attache-remorque…).
- Lien depuis la page des jeux et le château du cours adulte, quand le jeu sera fusionné.
