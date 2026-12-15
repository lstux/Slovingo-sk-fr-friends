# Sons : instructions pour la session Claude Code locale (sur l'ordinateur d'Eric)

Ce fichier est tenu à jour par la session claude.ai (celle qui écrit les chapitres du jeu) à chaque nouveau chapitre. Il dit à la session locale **quels sons chercher**, sous **quel nom**, et **comment les livrer**. La session claude.ai ne peut ni télécharger de sons ni voir `audio/_candidats/` (non versionné) : c'est le travail de la session locale.

Eric : colle à ta session locale « Lis `docs/Sons-session-locale.md` et fais ce qui est à faire. »

## Ce que fait la session locale

1. **Lire** ce fichier en entier, puis `docs/Sons-a-chercher.md` (sections « Où chercher » et « Format demandé », et la section du chapitre concerné : ce qu'on entend, mots-clés).
2. **Chercher les candidats** pour chaque ligne « à chercher » du tableau plus bas : **2 ou 3 par son**, licence **CC0** ou **Pixabay** de préférence (CC-BY accepté si on note l'auteur ; **pas de NC**). Respecter le format demandé (ambiances bouclables de 20 à 60 s, bruitages de moins de 3 s sans silence au début, pas de voix).
3. **Les télécharger** dans `web-games/aventure/audio/_candidats/<chapitre>/<nom>/` (ex. `_candidats/ch5/coucou/1.mp3`) et **mettre à jour `audio/_candidats/index.html`** : une section par chapitre, un bloc par nom de fichier visé, et pour chaque candidat un lecteur, la durée, la licence, l'auteur, le lien de la page d'origine et un bouton « Je prends celui-ci ». Garder un bouton « Copier mon choix » qui produit la liste `nom → candidat`. Passer la ligne du tableau à « candidats prêts ».
4. **Quand Eric a choisi** : convertir en `.ogg` (ambiances : stéréo, environ 96 kbit/s, moins de 400 Ko ; bruitages : mono, moins de 50 Ko, silence du début coupé), et poser le fichier **sous le nom exact du tableau** dans `audio/amb/` ou `audio/sfx/`. Écouter la jonction de boucle des ambiances.
5. **Crédits** : ajouter une ligne par fichier dans `img/credits.md`, section « Sons » (à créer si elle manque : fichier, source avec lien, auteur, licence). Profiter du passage pour y mettre aussi les sons déjà présents si leurs sources sont connues.
6. **Mettre à jour** ce fichier (statut « dans audio/ ») et la section « État » de `docs/Sons-a-chercher.md`, puis committer (`git add` des `.ogg` et des docs ; **jamais** `_candidats/`), message du genre `sons: chapitre 5 (village, cuisine, coucou…)`, et pousser.

Les sons marqués « **branché** » sont déjà appelés par le jeu : dès que le fichier existe sous ce nom, il joue, sans toucher au code. Les autres (« pas branché ») seront branchés par la session claude.ai ensuite. Un fichier manquant est ignoré sans erreur.

## Sons à trouver

**15 déc. (session locale)** : choix d'Eric reçus et convertis : chapitres 4 à 12 posés dans `audio/` (seul `amb/cuisine.ogg` reste, choix « autre »). Bruitages longs coupés à 4–8 s. Crédits ajoutés. Avant : candidats prêts pour les chapitres 7 à 12 (2 à 4 par son, tous CC0 Freesound, dans `_candidats/amb|sfx/<nom>/`, page `index.html` régénérée), en attente du choix d'Eric. Pas de bon candidat trouvé pour un rouleau compresseur ni pour les poules/pigeons de `ville_matin` précis : le chantier utilise pelleteuse/tracteur. `fete_jardin` : pas de musique douce CC0 trouvée, seulement des foules en plein air. Le chapitre 12 `coulisses`/`plateau` n'a qu'un candidat chacun.

Mis à jour le 30 nov. 2026 (après le chapitre 8 ; les chapitres 7 et 8 sont plus bas). Les mots-clés et la description sont dans `docs/Sons-a-chercher.md`, section du chapitre.

**19 nov. (session locale)** : candidats prêts pour les chapitres 4 à 6 (3 à 8 par son, tous CC0 Freesound), en attente du choix d'Eric. Rangement réel : `_candidats/amb/<nom>/` et `_candidats/sfx/<nom>/` (un dossier par fichier visé, pas par chapitre), liste dans `_candidats/candidats.tsv`. La page présélectionne les choix déjà livrés (`_candidats/choix.txt`) et « Copier » ne sort que les choix nouveaux ou changés. Les outils (recherche, téléchargement, page, conversion) sont dans `_candidats/outils/` (voir `LISEZMOI.txt`).

### Chapitre 4 : Búrka (le refuge sous l'orage) — pas branché

Les candidats faits le 18 nov. pour l'ancien plan « Orage » peuvent servir : les renommer selon ce tableau.

| Fichier visé | Type | Statut |
|---|---|---|
| `amb/orage_dehors.ogg` | ambiance | dans audio/ |
| `amb/orage_dedans.ogg`, `amb/poele.ogg` | ambiances | dans audio/ |
| `sfx/tonnerre_proche.ogg`, `sfx/tonnerre_loin.ogg` | bruitages | dans audio/ |
| `sfx/panne.ogg` | bruitage | dans audio/ |
| `sfx/allumette.ogg`, `sfx/allumette_rate.ogg` | bruitages | dans audio/ |
| `sfx/tiroir.ogg`, `sfx/boite_fer.ogg` | bruitages | dans audio/ |
| `sfx/bouilloire.ogg`, `sfx/the.ogg` | bruitages | dans audio/ |
| `sfx/sac.ogg`, `sfx/coffre.ogg`, `sfx/baskets.ogg` | bruitages | dans audio/ |
| `sfx/coups_porte.ogg`, `sfx/porte.ogg`, `sfx/pas_mouille.ogg` | bruitages | dans audio/ |
| `sfx/pan_secoue.ogg`, `sfx/chien.ogg` | bruitages | dans audio/ |
| `sfx/plancher.ogg`, `sfx/ronfle.ogg`, `sfx/fusible.ogg` | bruitages | dans audio/ |
| `amb/cuisine.ogg` | ambiance | voir chapitre 5 (le même fichier) |
| `amb/matin_tatry.ogg` | ambiance | dans audio/ |

### Chapitre 5 : 42 centimètres (le village) — branché

Les candidats faits le 18 nov. pour l'ancien plan « Domov » (cloches, poules, moutons, cuisine) peuvent servir.

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/village.ogg` | ambiance | village calme à midi : oiseaux, poules au loin, vent léger (sert aussi derrière la bergerie) | dans audio/ |
| `amb/cuisine.ogg` | ambiance | casserole qui mijote, cuillère, horloge (tic-tac) | **à chercher** : Eric a choisi « autre » : sauce qui mijote + vieille horloge de cuisine (à mixer) |
| `sfx/coq.ogg` | bruitage | un cocorico | dans audio/ |
| `sfx/cloche_mouton.ogg` | bruitage | cloche de mouton qui tinte (avec ou sans bêlement) | dans audio/ |
| `sfx/coucou.ogg` | bruitage | « coucou » d'une horloge (toutes les 16 s dans la cuisine : pas trop fort) | dans audio/ |
| `sfx/eau_poklop.ogg` | bruitage (2 à 4 s) | eau qui coule vite dans un tuyau, étouffée, entendue à travers un verre | dans audio/ |
| `sfx/tracteur.ogg` | bruitage (3 à 6 s) | vieux tracteur qui passe au loin (quand on clique dessus) | dans audio/ |
| `sfx/photo.ogg` | bruitage | déclic d'appareil photo de téléphone | dans audio/ |

### Chapitre 6 : Brána (l'inondation, le portail) — branché

Les candidats faits le 18 nov. pour l'ancien plan « Inondation » (pluie, eau qui monte) peuvent servir ; le gymnase, la sirène et la télé ne servent plus.

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/inondation.ogg` | ambiance | pluie forte sur de l'eau, courant, sirène très lointaine | dans audio/ |
| `amb/pluie_nuit.ogg` | ambiance | pluie de nuit sur l'asphalte, bourdonnement de machines au loin | dans audio/ |
| `sfx/eau_tuyau.ogg` | bruitage (2 à 4 s) | gros jet d'eau qui tombe sur des pierres | dans audio/ |
| `sfx/kacatka.ogg` | bruitage | piaillements de canetons | dans audio/ |
| `sfx/eau_pas.ogg` | bruitage | pas qui pataugent dans l'eau | dans audio/ |
| `sfx/eau_monte.ogg` | bruitage | glouglou de l'eau qui monte | dans audio/ |

### Chapitre 7 : Cesta (le chantier, la cabine) — branché

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/chantier.ogg` | ambiance | chantier au loin : moteur de pelleteuse, rouleau compresseur, gravier | dans audio/ |
| `sfx/pic_vert.ogg` | bruitage | pic-vert : coups rapides sur du bois, de temps en temps (joué au hasard) | dans audio/ |
| `amb/cabine_camion.ogg` | ambiance | intérieur de camion : moteur régulier, route, un peu de radio | dans audio/ |
| `sfx/eau_pas.ogg` | bruitage | pas qui pataugent (le même fichier que le chapitre 6) | voir chapitre 6 |

### Chapitre 8 : Deň otvorených dverí (le datacentre) — branché

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/fete_jardin.ogg` | ambiance | fête de jardin au loin : musique douce, voix et rires, oiseaux (l'entrée) | dans audio/ (sans musique : foules et oiseaux, à mixer) |
| `amb/datacentre.ogg` | ambiance | hall de serveurs : bourdonnement grave de ventilateurs, climatisation, écho | dans audio/ |
| `amb/pompes.ogg` | ambiance | salle des pompes : gros ronronnement, eau dans les tuyaux, sifflement de vapeur | dans audio/ |
| `sfx/gril.ogg` | bruitage (2 à 4 s) | saucisses qui grillent | dans audio/ |
| `sfx/portillon.ogg` | bruitage | tourniquet qui bloque avec un clac métallique (déjà prévu au prologue ; sert aussi à l'arrivée de Marek) | voir prologue |
| `sfx/photo.ogg` | bruitage | déclic de photo de téléphone (le même fichier que le chapitre 5) | voir chapitre 5 |
| `amb/foret.ogg` | ambiance | derrière les arbres, fin du chapitre (le fichier du chapitre 3) | déjà livré |

### Chapitre 9 : Le lac du haut (Banská Štiavnica) — branché

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/ville_matin.ogg` | ambiance | matin de petite ville : cloche lointaine, pigeons, pas sur les pavés | dans audio/ |
| `amb/lac.ogg` | ambiance | eau calme, roseaux, canards, oiseaux de forêt | dans audio/ |
| `amb/bureau.ogg` | ambiance | bureau sous le toit : bois qui craque, horloge qui tictaque, papier | dans audio/ |
| `sfx/rez.ogg` | bruitage (2 à 4 s) | roue de vanne rouillée qui grince | dans audio/ |
| `sfx/plesk.ogg` | bruitage | plouf d'une règle ou d'un écureuil dans l'eau | dans audio/ |

### Chapitre 10 : L'offre (le train) — ambiance déjà là

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/train.ogg` | ambiance | (celle du prologue, réutilisée) | existe |
| `sfx/chariot.ogg` | bruitage (2 à 4 s) | roulettes d'un chariot dans un couloir de train | dans audio/ |
| `sfx/ronflement.ogg` | bruitage (4 s, en boucle) | ronflement doux, inspire et expire | dans audio/ |
| `sfx/noix.ogg` | bruitage | craquement de coquille de noix | dans audio/ |

### Chapitre 11 : La voiture noire — ambiances déjà là

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/rue.ogg`, `amb/tram.ogg` | ambiances | (celles du ch. 1, réutilisées) | existent |
| `sfx/sonnerie_auto.ogg` | bruitage (2 à 3 s) | sonnerie de téléphone étouffée, dans une voiture fermée | dans audio/ (à étouffer au filtre) |
| `sfx/chrono.ogg` | bruitage | bip de chronomètre | dans audio/ |

### Chapitre 12 : Cinq minutes (le château) — branché

| Fichier visé | Type | Ce qu'on entend | Statut |
|---|---|---|---|
| `amb/nuit.ogg` | ambiance | ville la nuit vue de haut, grillons, vent léger (la terrasse) | dans audio/ |
| `sfx/poudre.ogg` | bruitage | « pouf » doux d'une houppette de poudre | dans audio/ |
| (plus tard) `amb/coulisses.ogg`, `amb/plateau.ogg` | ambiances | coulisses sous des voûtes ; public en plein air et quatuor au loin (en attendant : `datacentre`, `fete_jardin`) | dans audio/ |

## Déjà livrés (pour mémoire)

Sons communs, prologue, chapitres 1 à 3 : 13 ambiances et 39 bruitages dans `audio/amb/` et `audio/sfx/` (18 nov. 2026). Crédits à compléter dans `img/credits.md`. Musique : rien encore (voir « Musique » dans `docs/Sons-a-chercher.md`).
