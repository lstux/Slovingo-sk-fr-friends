# Zajko na výlete (prototype)

Balade libre en 3D (Three.js) autour de Spišský hrad. PC : clavier, souris, manette ; tactile de secours.

- `js/svet.js` relief, routes, champs, herbe, horizon ; `js/stavby.js` maisons, églises, château ; `js/ulice.js` clôtures, panneaux, voie ferrée ; `js/priroda.js` arbres, rochers, moutons, ciel ;
  `js/auto.js` voiture et conduite ; `js/miesta.js` lieux et répliques ; `js/hra.js` boucle, caméra, carte, cartes postales.
- `data/` est fabriqué par `tools/` (mosaic → contours → relief ; routes_mask → svet ; hrad) à partir de captures d'OpenTopoMap (courbes de niveau tous les 10 m).
  Pour un relief plus fin : remplacer `Z.npy` par le modèle national DMR 5.0 (1 m, CC-BY 4.0).
- Repère : mètres, x vers l'est, z vers le sud, origine au château. Relief en différences horizontales sur 16 bits dans `relief.png`.
- Images peintes : `art/sources/vy_*_src.png` → `tools/import_vylet.py` (matières, façades) et `tools/objemy.py` (voiture et famille en volume, d'après leurs silhouettes).
- Arbres et plantes : planches `vy_stromy`, `vy_kriky` et `vy_zima`, `tools/import_ke.py` → `art/tex/stromy.webp` (et `stromy_zima.webp` à Noël), dressés face à la caméra.
- Crédits à garder à l'écran : © contributeurs OpenStreetMap (ODbL), relief SRTM et Sonny, carte OpenTopoMap (CC-BY-SA).
- Suite prévue : Košice, puis les autres régions (Bratislava plus tard). Slovaque à faire relire par un natif.

## Košice

- Régions : `js/kraje.js` (départ, lieux, répliques). `ke` = Košice, `kez` = Košice à Noël (`js/zima.js` : neige, lumières, sapin, marché). `?m=ke` ouvre directement une région.
- Données : `data/ke/`, fabriquées par `tools/mapa_ke.py` puis `tools/svet_ke.py` à partir de vues OpenStreetMap (Overpass turbo). Murs et toits des 2953 bâtiments dans `domy.bin`, dessinés par `js/mesto.js`.
- Monuments, façades et marché de Noël : planches `ke_*`, découpées par `tools/import_ke.py` → `kosice.webp`, `hlavna.webp`, `panel.webp`, `verejne.webp`, `vianoce.webp`. `js/mesto.js` les colle sur des volumes (`pic`) ou les tourne en volume (`turned`). Prompts : `python3 tools/prompts_ke.py page.html`.
