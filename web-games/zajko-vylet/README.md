# Lišiak a zajačica na výlete (alpha)

Balade libre en 3D (Three.js) autour de Spišský hrad. PC : clavier, souris, manette ; tactile de secours.

- `js/svet.js` relief, routes, champs, herbe, horizon ; `js/stavby.js` maisons, églises, château ; `js/ulice.js` clôtures, panneaux, voie ferrée ; `js/priroda.js` arbres, rochers, moutons, ciel ;
  `js/auto.js` voiture et conduite ; `js/miesta.js` lieux et répliques ; `js/hra.js` boucle, caméra, carte, cartes postales.
- `data/` est fabriqué par `tools/` (mosaic → contours → relief ; routes_mask → svet ; hrad) à partir de captures d'OpenTopoMap (courbes de niveau tous les 10 m).
  Pour un relief plus fin : remplacer `Z.npy` par le modèle national DMR 5.0 (1 m, CC-BY 4.0).
- Repère : mètres, x vers l'est, z vers le sud, origine au château. Relief en différences horizontales sur 16 bits dans `relief.png`.
- Images peintes : `art/sources/vy_*_src.png` → `tools/import_vylet.py` (matières, façades) et `tools/objemy.py` (voiture et famille en volume, d'après leurs silhouettes).
- Arbres et plantes : planches `vy_stromy`, `vy_kriky` et `vy_zima`, `tools/import_ke.py` → `art/tex/stromy.webp` (et `stromy_zima.webp` à Noël), dressés face à la caméra.
- Crédits à garder à l'écran : © contributeurs OpenStreetMap (ODbL), relief SRTM et Sonny, carte OpenTopoMap (CC-BY-SA).
- En ligne dans `/games/zajko-vylet/` (page des jeux) et à la fin du cours adulte Slovingo-sk-fr.
- Suite prévue pour la bêta : retours d'essai, slovaque relu par un natif, films de la page de départ.

## Košice

- Régions : `js/kraje.js` (départ, lieux, répliques). `ke` = Košice, `kez` = Košice à Noël (`js/zima.js` : neige, lumières, sapin, marché). `?m=ke` ouvre directement une région.
- Données : `data/ke/`, fabriquées par `tools/mapa_ke.py` puis `tools/svet_ke.py` à partir de vues OpenStreetMap (Overpass turbo). Murs et toits des 2953 bâtiments dans `domy.bin`, dessinés par `js/mesto.js`.
- Rues de Košice et de Bratislava : les vrais axes d’OpenStreetMap, `tools/rues_osm.py ke|ba export.json` (export Overpass « données brutes ») remplace les rues relevées sur image, recule les murs qui les bouchent, raccorde les ponts ; relancer `tools/preteky.py ke` ou `ba` ensuite.
- Monuments, façades et marché de Noël : planches `ke_*`, découpées par `tools/import_ke.py` → `kosice.webp`, `hlavna.webp`, `panel.webp`, `verejne.webp`, `vianoce.webp`. `js/mesto.js` les colle sur des volumes (`pic`) ou les tourne en volume (`turned`). Prompts : `python3 tools/prompts_ke.py page.html`.

## Bratislava, courses et passants

- `ba` = Bratislava. Données `data/ba/` fabriquées par `tools/mapa_ba.py` puis `tools/svet_ba.py`. Monuments, ponts, tram et bateaux dans `js/bratislava.js`, d'après les planches `ba_*` découpées par `tools/import_ba.py` → `bratislava.webp`, `hlavna_ba.webp`. Le tram du vieux pont recule si on lui bloque le passage, et disparaît pendant la course.
- Ponts : un deuxième niveau de sol (`W.na` = pont sous la voiture, `W.deckAt`). `bas` sur un obstacle = on passe dessous. Voiture à l'eau : retour à la route sèche la plus proche.
- Courses (`js/preteky.js`, bouton « Preteky » ou touche T) : un circuit par région, calculé sur les vraies rues par `tools/preteky.py` → `data/preteky.json`. À Noël, celui de Košice est couru à l'envers. Médailles : `medaily` dans `js/kraje.js`, calées sur un pilote automatique (il finit à peu près en argent).
- Passants (`js/chodci.js`) : personnages du jeu d'aventure, assemblés par `tools/chodci.py`. Ils marchent sur les trottoirs, sautent de côté, et parlent si on s'arrête près d'eux.

## Orava

- `or` = Oravský Podzámok, monde « campagne » comme Spiš. Données `data/or/` : `tools/mapa_or.py` (assemble les vues de carte et les tuiles d'altitude rangées dans `shots/`), puis `tools/svet_or.py` (relief, rivière, ponts, rails, champs, maisons ; paliers du rocher dans `tools/hrad_or.json`). À lancer dans un dossier de travail, puis copier `out/` dans `data/or/`.
- Château, ponts, viaduc et train dans `js/orava.js`. Le train s'arrête et klaxonne si la voiture est sur les rails.
- Une région « campagne » se règle dans `js/kraje.js` avec `vidiek` (panneaux des villages, gare, moutons, cigognes) et `pamiatky` (la fonction qui construit les monuments).
- Planches `or_*` découpées par `tools/import_or.py` → `orava.webp` (château, train, radeau, objets), `drevo.webp` / `drevo2.webp` (maisons en rondins), `skala_or.webp` (rocher). Montagnards : `tools/chodci.py`, réservés à Orava par `kraj: 'or'` dans `js/chodci.js`. Prompts : `tools/prompts_or.py`.

## Trenčín

- `tn` = Trenčín, monde « ville » comme Bratislava. Données `data/tn/` : `tools/mapa_tn.py` (assemble les vues de carte et les tuiles d'altitude), puis `tools/svet_tn.py` (relief réel, Váh, rocher et montée du château, bâtiments). À lancer dans un dossier de travail voisin de `site/` ; le dossier de sortie est la variable `O`.
- Château, tour de ville (la rue passe dessous), synagogue, fontaines et ponts dans `js/trencin.js`.
- `skala` dans `js/kraje.js` donne une vraie matière de rocher aux pentes d'une ville.
- Planches `tn_*` découpées par `tools/import_tnbo.py` → `trencin.webp`. Prompts : `art/PROMPTS_trencin.md` (`tools/prompts_tn.py`).

## Bojnice

- `bo` : données `data/bo/` par `tools/mapa_bo.py` puis `tools/svet_bo.py` (étangs mis bien à plat, parc du château planté) ; château, zoo, piscine et pont dans `js/bojnice.js`. Fenêtres, remparts et ponts communs avec Trenčín : `js/nastroje.js`.
- `vrch: true` dans `js/kraje.js` = ville en pente (murs prolongés sous le sol, horizon à la hauteur `hill`).
- Planches `bo_*` découpées par `tools/import_tnbo.py` → `bojnice.webp`.
- Prompts : `art/PROMPTS_bojnice.md` (`tools/prompts_bo.py`). Personnages de Noël : `art/PROMPTS_vianoce_postavy.md` (`tools/prompts_zima.py`).

## Prešov

La grande rue en fuseau, la cathédrale Saint-Nicolas, Neptune, le palais Rákoczi, le 49ᵉ parallèle, la porte Saint-Florian (on passe dessous), Preško le cheval en fleurs et le calvaire sur sa colline. Carte de 2 080 × 1 800 m, origine 48,9978 N 21,2345 E.
`tools/mapa_po.py` (vues de la carte OpenStreetMap et relief) → `tools/svet_po.py` → `data/po/` → `js/presov.js`. Les six petites chapelles du calvaire sont retirées de la carte des maisons (`kap` dans `svet.json`) et dressées par `js/presov.js`.
`volno` dans `js/kraje.js` : les ronds sans arbres autour des monuments. Course : « Od Neptúna až na Kalváriu », 3 km. Images : `tools/prompts_po.py` (prompts), `tools/import_tnbo.py presov` et `tools/chodci.py` (découpe).

## Musique

`hudba/*.mp3` : huit morceaux et la boîte à musique du cadeau, enregistrés d'avance par `tools/hudba/` (`python3 kusy.py csardas noc`, `python3 kusy2.py ticha krabicka rolnicky tanec vracak polka dazd`, puis `ffmpeg -c:a libmp3lame -q:a 4`). `js/radio.js` les lit au fil de l'eau.

`hudba/motor/` : deux moteurs (balade et course), huit régimes en boucles parfaites, calculés par `tools/hudba/motor.py` (explosions, collecteur, ligne d'échappement, pot). `js/zvuk.js` fond de l'un à l'autre ; en balade il reste une dizaine de décibels sous la radio.

`hudba/zvuky.mp3` + `zvuky.json` : voix des passants (un modèle de bouche, à la taille du personnage), glockenspiel et cloches (vraies notes CC0), par `tools/hudba/zvuky.py`. Les cloches ne sonnent qu'à moins de 170 m d'une église.

En course, la voiture devient la Zajačicomobil (`AUTA.zajka` dans `js/auto.js`) : plus de 250 km/h, nitro (E, Maj ou bouton), et Sputnik au-delà de 240 km/h. Pas de prénoms dans les répliques.
Vraies notes enregistrées : VSCO 2 CE et VCSL (Versilian Studios, CC0), à cloner à côté des scripts ; accordéon, cymbalum, guitares, basse électrique, batterie et boîte à musique : FluidR3 GM (Frank Wen, licence MIT), jouée par FluidSynth. `noty2.py` contrôle la justesse, `kontrola.py` les niveaux.
Mélodies originales, sauf *Tichá noc* (F. X. Gruber, 1818) et *Rolničky* (J. Pierpont, 1857), du domaine public.

## Image et réglages

- `js/obraz.js` : trois niveaux, Léger (rendu direct), Beau et Superbe (petites ombres dans les coins, halos, reflets dans l'eau, retouche des couleurs). Choix dans le jeu (bouton curseurs ou touche G), ou `?q=0|1|2`.
- « Auto » choisit selon l'appareil, puis baisse la finesse et le niveau si ça saccade (`js/hra.js`).
- Reflet : la scène est redessinée depuis une caméra sous l'eau. Ce qui est sur le calque 1 (herbe, petites plantes, poussière) n'y figure pas.
- Herbe (`svet.js`, `trava` et `hustota`) : nombre de brins selon le niveau, plantés devant la caméra ; ombre du décor lue dans la carte d'ombre du soleil ; couchés sous la voiture. Vent commun à l'herbe et aux arbres : `VIETOR`.
- Arbres (`priroda.js`, `LIST`) : côté clair et côté sombre selon le soleil, feuillage qui frémit, lumière à contre-jour. Vaut pour tout dessin dont le balancement dépasse .11.
- Carrosserie (`auto.js`, `lesk`) : une petite vue à 360° autour de la voiture, refaite face par face (`zrkadlo` dans `obraz.js`). Brume, ombres des nuages et rayons du soleil : passe finale `kon` et `luc`.
- « Fin de journée » (`svetlo`) change le soleil, le ciel et le brouillard ; ignoré à Noël. `?vecer` pour forcer.
- À Noël, la famille en manteaux vient de `objemy_zima` et `rodina_zima` (planches `vz_*`), les passants de `chodci_zima`.

- Pour tout le monde (Košice à Noël) : s’arrêter trois secondes près du grand sapin lance un feu d’artifice (`js/ohnostroj.js`).

## Le mode cadeau (Košice à Noël)

- `python3 tools/darcek.py conf.json dossier` fabrique une page à part : un paquet à ouvrir, un petit mot, un survol de Košice, huit paquets cachés, un feu d'artifice à la fin. Interface en slovaque.
- `conf.json` = `{"meno": "prénom", "slovo": ["ligne 1", "ligne 2"], "od": "signature"}`. **À garder hors du dépôt** : c'est personnel.
- L'accueil (`js/vitanie.js`) : le hérisson reconnaît la personne, les passants accourent et l'accompagnent, puis feu d'artifice au marché (ou après une vingtaine de secondes, même à l'arrêt). Les huit paquets sont un bonus.
- Page dans `darcek.html`, jeu dans `js/darcek.js` (chargé seulement si `window.DARCEK` existe).
- Polices Baloo 2 et Caveat dans `vendor/fonts` (licence OFL).

## La page de départ

- `js/uvod.js` : les sept cartes postales ; celle qu'on choisit s'affiche en grand (`art/film/<région>.webp`). Les films ont été retirés en attendant la bêta : à refaire avec `tools/film.mjs` et une conduite plus souple (le pilote donnait des petits coups de volant).
- Les films sont tournés dans le jeu par `tools/film.mjs` (plan de chaque région en tête de fichier), puis assemblés par `tools/film.sh`. Nouvelle région : ajouter un plan, tourner, et une ligne dans `MIESTA` de `js/uvod.js`.
