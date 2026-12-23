# Zajko Run : conception v2, « Circuit fermé »

*20 décembre 2026. Validée par Eric. Le moteur reste, le contenu est réécrit. Les 6 mondes sont codés et peints (23 déc.). Histoire de référence : `Scenario-v2.md` et `Histoire-v2.md`.*

## 1. En bref

- Le même moteur de plateforme, pour la console ODROID-GO et le web.
- **6 mondes de 2 niveaux**, qui suivent le voyage de Košice à Bratislava.
- Un jeu d'action, **sans leçon**. Le slovaque reste en décor : noms, panneaux, une réplique à l'arrivée.
- Deux modes : normal et ***Ťažké*** (difficile).
- Deux rendus tirés des mêmes images : réduit pour la console, fin pour le web.

## 2. Pourquoi c'était trop facile

Mesures sur les quatre niveaux actuels :

| Niveau | Longueur | En courant tout droit | Dangers par écran |
|---|---|---|---|
| Košice | 212 cases | 17 s | 1,2 |
| Sucho | 212 cases | 17 s | 1,6 |
| Raj | 232 cases | 18 s | 0,8 |
| Tatry | 236 cases | 19 s | 1,4 |

Le temps est théorique : pleine vitesse, sans obstacle. Les dangers comptent ennemis, pointes, pierres, vent et jets (pas les trous ni l'eau).

Trois autres raisons :

- **Les trous sont petits.** À Košice, le plus large fait 7 cases. En courant, le saut porte à 13 cases.
- **Les erreurs coûtent peu.** Trois cœurs, trois vies, et le deuxième personnage qui prend le relais sans perte de vie, puis revient en 2,5 s.
- **Rien ne presse.** Aucun moment n'oblige à aller vite, et seuls trois ennemis existent.

## 3. Règles de construction

1. **Une idée par niveau.** On la montre sans danger, on la rend risquée, puis on la mélange avec une autre.
2. **Le niveau 2 d'un monde finit par un grand moment** : course, montée des eaux, fuite.
3. **Longueur : 350 à 400 cases** (la limite du moteur est 400), avec de la hauteur et des détours. Objectif : 3 à 5 minutes à la première réussite.
4. **2 à 3 dangers par écran**, avec des pauses entre les passages durs.
5. **Au moins deux passages par niveau demandent le bon personnage**, à partir de 1-2 : Gab court et grimpe, Andrea plane.
6. **On meurt par sa faute.** Chaque danger s'annonce avant de frapper. Pas de piège invisible.
7. **Rien d'utile n'est caché par le décor.** Les échelles et portes peintes au fond ne doivent pas ressembler à celles qu'on utilise.
8. **On ne saute pas sur un personnage de l'histoire.** Ni sur le gardien, ni sur le monsieur au sourire, ni sur les castors.

### Repères de saut (mesurés sur les réglages actuels)

| | Hauteur | Portée |
|---|---|---|
| En marchant, appui bref | 3,3 cases | 4,6 cases |
| En marchant, A tenu | 6 cases | 7 cases |
| En courant, A tenu | 6,5 cases | 13 cases |

Un trou facile fait donc 4 à 6 cases, un trou normal 8 à 9, un trou difficile 10 à 11. Au-delà, il faut Andrea ou un appui.

## 4. Difficulté et récompenses

| | Normal | *Ťažké* |
|---|---|---|
| Cœurs | 3 | 2 |
| Points de passage | 2 ou 3 | 1 |
| Relais du deuxième personnage | oui, retour après 6 s | oui, retour au point de passage seulement |
| Ennemis et pièges | la carte de base | la carte de base, plus une couche de pièges |
| Poursuites et eau | vitesse normale | plus rapides |

*Ťažké* s'ouvre niveau par niveau, quand on l'a fini en normal (haut ou bas sur l'écran titre). Il ne demande pas de redessiner les niveaux : le fichier du niveau gagne une deuxième grille avec les ajouts.

**Trois récompenses par niveau**, gardées dans la sauvegarde :

- **La pièce à conviction** 🔎, bien cachée ou bien gardée. Elle va au tableau d'enquête (*Tabuľa*), visible depuis l'écran titre.
- **Le chrono en or** ⏱️, réglé d'après les temps de nos testeurs.
- **Tous les secrets** (*Tajomstvá*), comme aujourd'hui.

Réunir les 12 pièces ouvre un **niveau bonus** (section 7). On peut finir le jeu sans aucune pièce.

## 5. Les douze niveaux

Les répliques d'arrivée viennent de `Histoire-v2.md`, sauf mention contraire.

### Monde 1 : Košice

**1-1 · Hlavná ulica.** Canicule. Gab est seul.
- **Idée** : le tram, en ascenseur puis en tapis roulant entre les toits.
- **Nouveaux dangers** : la trottinette qui traverse l'écran (sa sonnette prévient), les pigeons qui plongent.
- **Pièce** : le ticket de tram.
- **Arrivée** : Andrea, à l'arrêt. *Vystupuješ tu.*

**1-2 · Nula litrov.** La ville à sec. Andrea rejoint Gab.
- **Idée** : les buses de la fontaine, qui propulsent à tour de rôle. Il faut lire le rythme.
- **Retrouvés** : le sol fendu qui s'effondre, la boue.
- **Grand moment** : *attraper le train*. Il démarre, on court sur le quai puis de wagon en wagon.
- **Pièce** : le permis, « 0 litre ».
- **Arrivée** : à bord. *Ideme na vlak.*

### Monde 2 : Slovenský raj

**2-1 · Suchá Belá.** La gorge, en montée.
- **Idée** : les échelles et passerelles, avec deux chemins : en haut le rapide, en bas le sûr.
- **Nouveaux dangers** : la grenouille qui saute par-dessus, les rondins qui roulent.
- **Pièce** : la page du registre.
- **Arrivée** : pán Orol. *V tomto parku vidím všetko.*

**2-2 · Bobria hrádza.** Le soir, au lac des castors.
- **Idée** : les castors aident. Un coup de queue propulse, si on attend leur signal.
- **Nouveau danger** : les chauves-souris, qui suivent une courbe.
- **Grand moment** : *la descente du torrent* sur un tronc, avec branches et rochers à éviter.
- **Pièce** : l'empreinte d'une grosse machine.
- **Arrivée** : le castor. *V noci tam boli stroje.* (raccourci de sa réplique)

### Monde 3 : Vysoké Tatry

**3-1 · Nad oblakmi.** La montée au refuge, le ciel se couvre.
- **Idée** : le vent, qui repousse puis qui porte Andrea quand elle plane.
- **Nouveaux dangers** : le chamois qui charge, le corbeau qui vole les medovníky.
- **Pièce** : la photo de la tranchée.
- **Arrivée** : le gardien, humain. *Moje koleno hovorí: dnes večer.* (raccourci)

**3-2 · Búrka.** La nuit, l'orage.
- **Idée** : on voit mal, et chaque éclair montre le chemin. La voie sûre reste lisible sans éclair.
- **Deuxième idée** : la lampe du monsieur au sourire balaie le chemin. On se cache derrière les rochers ; s'il nous voit, retour au point de passage.
- **Grand moment** : *la coulée de boue* qui descend la tranchée derrière nous.
- **Pièce** : sa carte de visite.
- **Arrivée** : au matin, Andrea. *Uvidíme.*

### Monde 4 : Údolie

**4-1 · Suchý potok.** Le village et son ruisseau vide.
- **Idée** : passer sous terre. Les plaques OPTIKA ouvrent des tuyaux où coule de l'eau.
- **Nouveaux dangers** : les moutons, qui ne blessent pas mais font rebondir et poussent ; le coq, qui blesse.
- **Pièce** : les captures d'écran de Katka.
- **Arrivée** : Katka. *Optika takto neznie.*

**4-2 · Povodeň.** La nuit, la rivière monte.
- **Idée** : le niveau est **vertical** et l'eau monte. Maťo tient une planche ou une échelle aux étapes.
- **En plus** : cinq canetons à ramener. Ils suivent en file. Aucun n'est obligatoire, et un oublié est récupéré par Maťo.
- **Grand moment** : *les derniers toits* avant le portail, l'eau aux pattes.
- **Pièce** : la vidéo du tuyau.
- **Arrivée** : Marek. *Brána bola pokazená.*

### Monde 5 : Datacentrum

**5-1 · Deň otvorených dverí.** Les salles de serveurs.
- **Idée** : les caméras. Leur faisceau visible ferme les portes quand il nous touche.
- **Nouveaux dangers** : le drone, le robot aspirateur à brosses (on ne saute pas dessus).
- **Pièce** : le bon de livraison, « 4 pompes ».
- **Arrivée** : l'hôtesse et sa limonade. *Je zadarmo!* Gab : *Práve preto.*

**5-2 · Čerpadlá.** Les pompes et les tuyaux.
- **Idée** : les jets de vapeur et les ventilateurs, qui soufflent, aspirent ou soulèvent.
- **En plus** : des vannes à tourner, qui coupent un jet et en ouvrent un autre.
- **Grand moment** : *la fuite*, les ventilateurs s'emballent et l'air nous aspire en arrière.
- **Pièce** : la photo du compteur, « 180 litres par seconde ».
- **Arrivée** : Marek. *Choď po schodoch vpravo. Nič som nevidel.*

### Monde 6 : Bratislava

**6-1 · Deviatka.** La ville, en fin de journée.
- **Idée** : le toit du tram n° 9 en marche, avec fils, panneaux et ponts à éviter.
- **Nouveaux dangers** : les mouettes ; le monsieur au sourire, qui court derrière nous.
- **Grand moment** : *la poursuite de wagon en wagon*, jusqu'au contrôleur.
- **Pièce** : le carnet vert d'Andrea.
- **Arrivée** : Gab. *Už sa neusmieva.*

**6-2 · Päť minút.** Le château, la nuit.
- **Idée** : tout le niveau se joue avec **5 minutes au compteur**, celles du direct.
- **Construction** : une montée en quatre parties, une par grande idée du jeu (vent, eau, vapeur, tram), entre les projecteurs.
- **Grand moment** : la terrasse et les caméras. Pas de combat : on arrive à temps.
- **Pièce** : les boîtes de doktorka Vydrová.
- **Arrivée** : *Teraz si tu.* — *Uvidíme.*

### Entre les mondes

La carte de Slovaquie, un trait qui avance, deux lignes de texte. On y raconte ce que le jeu saute : la route en camion, Banská Štiavnica, l'offre dans le train.

## 6. Les personnages

| Qui | Rôle | Jouable |
|---|---|---|
| Gab | court, grimpe | oui |
| Andrea | plane | oui, à partir de 1-2 |
| Maťo, Katka, Marek | aides et arrivées | non |
| Pán Orol, le castor, le gardien du refuge | arrivées | non |
| Le monsieur au sourire | poursuit, ne blesse pas : s'il attrape, retour au point de passage | non |

On retire le jardinier (un blaireau, à confondre avec Marek) et le gardien de refuge en ours (à confondre avec Maťo).

**À corriger dans le moteur** : à l'arrivée des niveaux 2 à 4, Andrea apparaît deux fois, celle qui suit et celle qui attend.

## 7. Niveau bonus : Tajchy

Banská Štiavnica, ses lacs et ses escaliers. Il s'ouvre avec les 12 pièces. Une énigme de vannes version action, sans vies et au chrono. À faire en dernier, si l'envie est là.

## 8. Images : une source, deux rendus

### Ce que l'essai montre

Les décors du point & click font 2160 × 720, soit **exactement trois fois** la hauteur de l'écran de la console (240). Réduits à 720 × 240 en 255 couleurs, ils restent nets et lisibles. Gab réduit à 44 pixels de haut aussi.

![Essai : deux décors et Gab réduits pour la console, agrandis ici](screenshots/run-essai-reduction.jpg)

**Choix d'Eric (20 déc.) : les décors sont neufs.** On s'inspire du point & click et des illustrations du cours, sans reprendre leurs images. L'essai ci-dessus prouve seulement que le style peint se réduit bien.

- **Deux couches par décor** : un fond lointain pâle, et une bande de bâtiments ou de paysage qui défile plus vite. Les deux se répètent en boucle.
- **Le contraste** : des décors un peu fanés, pour que les personnages ressortent.
- **Les prompts** : `esp32/zajko-run/art/PROMPTS_v2.md` (produit par `tools/prompts_v2.py`, avec la page de suivi « Zajko Run · prompts des images »). Monde 1 d'abord, dont 6 images pour l'essai graphique.

### À créer pour les deux rendus

- **Le sol et les blocs** : une planche par monde, en peint.
- **Les animations de course et de saut** de Gab et d'Andrea, en grand. Le point & click a la marche et l'échelle, pas la course ni le vol plané.
- **Les ennemis et objets** : 2 ou 3 par monde.

### Les deux versions

| | ODROID-GO | Web |
|---|---|---|
| Image | 320 × 240 | 960 × 720 (trois fois plus fin) |
| Personnage | case de 48 px | case de 144 px |
| Couleurs | 255 par image | toutes |
| Effets en plus | aucun au départ | pluie, vapeur et lumières plus fines |
| Physique, niveaux, chronos | identiques | identiques |

Le web garde le format 4:3 de la console : on voit la même chose, donc les chronos se comparent. Il garde aussi un affichage « console », qui sert aux tests de comparaison.

### La mémoire de la console

La partition du jeu fait 4 Mo depuis le 22 déc. (3 Mo au départ ; 4 Mo est à peu près le maximum de données que l'ESP32 peut lire directement en flash). Les images actuelles en prennent environ 1,6 (un octet par pixel).

| Poste | Estimation |
|---|---|
| 8 décors (deux couches chacun) | 1,4 à 2 Mo |
| Personnages, ennemis, objets, sols | 0,6 Mo |
| Code, polices, sons, niveaux | à mesurer au premier build |

**Budget de départ : 8 décors.** Pour varier sans nouvelle image, la console change la palette : le même décor passe au soir, à la nuit ou à l'orage.

## 9. Ce qu'il faut ajouter au moteur

| Ajout | Sert à |
|---|---|
| Caméra et danger qui avancent seuls (horizontal, vertical) | 1-2, 2-2, 3-2, 4-2, 5-2, 6-1 |
| Grille *Ťažké* dans les fichiers de niveaux | tous |
| Pièces à conviction, tableau, nouvelle sauvegarde | tous (l'actuelle s'arrête à 8 niveaux et sera remise à zéro) |
| Ennemis à trajectoire (plongeon, courbe, charge) | tous |
| Zones de souffle dans toutes les directions | 3-1, 5-2 |
| Faisceaux (lampe, caméra, projecteur) | 3-2, 5-1, 6-2 |
| Vannes et portes | 4-1, 5-2 |
| Plateformes qu'on chevauche longtemps (tronc, tram) | 2-2, 6-1 |
| Plusieurs décors par niveau, changement de palette | tous |
| Rendu fin pour le web | web |

Chaque ajout se code en C++ puis se reporte en JavaScript. `compare_run.sh` doit rester à zéro différence.

### Mesurer la difficulté

La version web d'essai note, dans le navigateur seulement, **où on meurt**, le temps et les cœurs perdus. Un bouton copie ce petit rapport. On règle les niveaux avec ça, pas à l'intuition.

## 10. Ordre de travail

1. **Niveau 1-1, avec les images actuelles.** Le tram, la trottinette, les pigeons plongeurs, le mode *Ťažké* et le rapport de difficulté.
2. **Test par nos joueurs**, puis réglages. Cible : 3 à 5 minutes à la première réussite, et au moins quelques morts.
3. **Essai graphique** : le 1-1 en peint, sur le web et sur la vraie console.
4. **Décision** : on garde, on change ou on simplifie.
5. **Les mondes un par un**, niveaux d'abord, images ensuite.
6. Niveau bonus, annexe du cours et finitions.

Le nouveau 1-1 remplace l'ancien. Le nouveau 1-2 remplace l'ancien Sucho. Les nouveaux 2-1 et 2-2 remplacent l'ancien Raj. Les nouveaux 3-1 et 3-2 remplacent l'ancien Tatry. Il ne reste plus aucun ancien niveau.

## 11. Décisions d'Eric (20 déc. 2026)

1. **Une pièce à conviction par niveau**, et le niveau bonus pour qui les a toutes.
2. **Le monsieur au sourire** poursuit mais ne blesse pas. Pas de boss.
3. **Les canetons** de 4-2 sont facultatifs.
4. **Le web garde le format 4:3**, pour comparer les chronos.
5. **Les décors sont refaits**, inspirés du point & click et du cours, sans réutiliser leurs images.

## 12. Le niveau 1-1, tel qu'il est codé

384 cases, sept passages : entrée, trottinettes, toits, tram express, tour de la cathédrale, trous, dernier saut.

- **Nouveautés du moteur** : pigeon plongeur (`q`), zone de trottinettes (`K`), tram express qui part quand on monte (`Y`), pièce à conviction (`D`), couche *Ťažké* (`--- tazke` dans le fichier du niveau), chrono en or (`gold`), sauvegarde v4.
- **Vérifié** : un parcours sans aucun coup existe dans les deux modes (`sim/solve.cpp`), et la pièce s'atteint. Web et console identiques (`compare_run.sh`).
- **Repères** : 33 s pour la machine qui court parfaitement, 68 s en marchant, toujours sans faute. Le chrono en or est à 75 s, à régler après les tests.
- **Trois points de passage** en normal, un seul en *Ťažké*.
- **Pas encore fait** : le tableau d'enquête (*Tabuľa*) ; une icône sur l'écran titre le remplace.

## 13. Le niveau 1-2, tel qu'il est codé

400 cases, six passages : parc, étang de boue, fontaine, chemin de la gare, quai, toits du train.

- **Gab et Andrea jouent enfin différemment.** Andrea plane, et court un peu moins vite que Gab (3 au lieu de 3,4). L'étang de boue est trop large pour Gab : un panneau rappelle la touche SELECT. Pour rattraper le train, Gab est plus à l'aise.
- **Le train** (`W`, et `G` pour le départ) attend à quai. Il démarre quand on passe, accélère, et le quai s'arrête net. On court ensuite sur sept voitures jusqu'à la locomotive. Raté : « Neskoro! », une vie de moins, et il revient à quai.
- **L'élan** : en sautant depuis un toit du train, on garde sa vitesse. Le tram express de 1-1 ne le fait pas.
- **Le relais** : le personnage tombé revient après 6 s (avant : 2,5 s). En *Ťažké*, seulement au point de passage suivant.
- **La pièce** : le permis, au-dessus du plus haut mur de la fontaine.
- **Vérifié** : un parcours sans aucun coup existe dans les deux modes (27 s pour la machine), la pièce s'atteint, un train raté revient. Chrono en or : 85 s, à régler.
- **Pas encore fait** : changer de décor en cours de niveau. Le décor du quai (image 13) en aura besoin.

## 14. Le monde 2, tel qu'il est codé

**2-1, Suchá Belá** (330 cases) : forêt, torrent, tour aux rondins, deux chemins, ascenseur, descente.

- **La tour aux rondins** est obligatoire : trois étages, une échelle à chaque bout, et des rondins qui dévalent d'étage en étage. On saute par-dessus, ou on rebondit dessus.
- **Les grenouilles** bondissent vers nous. Posées dans l'eau, elles en jaillissent à la verticale.
- **Deux chemins** ensuite : en haut, Andrea plane et trouve la page du registre ; en bas, des passerelles lentes et une bouteille d'eau.
- **Arrivée** : pán Orol.

**2-2, Bobria hrádza** (400 cases) : lac, chauves-souris, barrage, torrent.

- **Les castors** : on se place sur la queue, elle se lève (c'est le signal), puis le coup nous propulse. Tenir A pour monter assez haut : un panneau le dit.
- **Les chauves-souris** pendent sous les planches et plongent en courbe.
- **La descente** : le tronc part quand on monte et passe trois cascades. Il n'attend pas, il faut sauter les rochers.
- **Le soir** : même décor que 2-1, teinte changée par le jeu (`light: 1`). Aucune image en plus.
- **Arrivée** : le castor.

**Vérifié** : un parcours sans aucun coup dans les deux modes pour chaque niveau (51 s et 30 s pour la machine), et les deux pièces s'atteignent. Chronos en or : 100 s chacun, à régler.

**Corrigé au passage** : sur le train et le tronc, changer de personnage le place là où est l'autre. Avant, il apparaissait derrière, dans le vide.

## 15. Le monde 3, tel qu'il est codé

**3-1, Nad oblakmi** (352 cases) : pente, vallée, paroi, le grand vol, crête, refuge.

- **Les kamzíky** (chamois) grattent le sol, un « ! », puis ils chargent. On saute, ou on rebondit dessus.
- **Les krkavce** (corbeaux) volent jusqu'à 5 medovníky. « Zlodej! » : on leur saute dessus pour les récupérer.
- **Le grand vol** : Andrea seule peut passer. Des colonnes d'air la soulèvent (A tenu), deux rafales la repoussent.
- **La pièce** (la photo) est tout en haut, au milieu du vol.
- **Arrivée** : le gardien du refuge, « Moje koleno hovorí: dnes večer. »

**3-2, Búrka** (400 cases) : la nuit, la lampe, le rocher, la coulée de boue, le matin.

- **La nuit** (`light: 2`) : on ne voit qu'un halo autour de nous. Chaque éclair montre tout le chemin.
- **La lampe** du monsieur au sourire balaie le sol. On se cache derrière les rochers. Pris : « Baguette! » et retour au point de passage, sans perdre de vie.
- **La coulée de boue** : « Bahno! », et on court jusqu'au matin. Rattrapé, on perd une vie, quel que soit le nombre de cœurs.
- **La pièce** (la carte de visite) est au-dessus du troisième monsieur.
- **Arrivée** : le calme, « Uvidíme. »

**Vérifié** : un parcours sans aucun coup dans les deux modes (environ 30 s par niveau pour la machine), et les deux pièces s'atteignent. Chronos en or : 100 s et 95 s, à régler.

**Même décor pour les deux** : la nuit et l'orage sont calculés par le jeu. Aucune image en plus pour le fond.

## 16. Le monde 4, tel qu'il est codé

**4-1, Suchý potok** (372 cases) : le village, un tuyau, le lit du ruisseau, un deuxième tuyau, la bergerie.

- **Les moutons** ne blessent pas. Ils poussent (parfois vers les pointes), et leur dos est un trampoline : c'est la seule façon de passer les hauts murs.
- **Les coqs** : « Kikirikí! », puis ils nous courent après, et sautent quand on saute.
- **Les plaques OPTIKA** : BAS pour les ouvrir. Dessous, un tuyau où le courant pousse, dans le bon sens d'abord, puis à contre-courant.
- **La vanne** ouvre deux grilles pour 4,7 s (3,7 s en Ťažké). Il faut courir.
- **La pièce** (les captures de Katka) est au-dessus du deuxième tuyau, pour qui revient en arrière.
- **Arrivée** : Katka, « Optika takto neznie. »

**4-2, Povodeň** (40 cases de large, 176 de haut) : le premier niveau vertical.

- **L'eau monte** dès qu'on quitte la cour. Elle n'est jamais à plus de 200 pixels sous nos pattes. Rattrapé, on perd une vie.
- **Maťo** tient une planche : on monte dessus, « Drž sa! », et il nous lance. Tenir A pour aller plus haut.
- **Cinq canetons** suivent en file et donnent 3 medovníky chacun. L'eau les fait flotter, donc un caneton oublié remonte avec elle. Le bilan les compte, aucun n'est obligatoire.
- **La pièce** (la vidéo du tuyau) demande un détour avant les derniers toits.
- **Arrivée** : Marek, « Brána bola pokazená. »

**Vérifié** : un parcours sans aucun coup dans les deux modes (31 s et 27 s pour la machine), et les deux pièces s'atteignent. Chronos en or : 100 s et 80 s, à régler.

**Corrigé au passage** : dans 3-1, on pouvait sauter la paroi sans toucher la chaîne. Plus maintenant.

*À faire relire par une locutrice : les titres de niveaux et les deux répliques raccourcies (2-2 et 3-1), « Neskoro! », « Postav sa na chvost a drž A », « Hore / dole : rebrík », « Zlodej! », « Bahno! », « Otvorené! », « Drž sa! », « Voda stúpa! », « Káčatká », « Poklop OPTIKA: stlač DOLE », « Andrea vo vetre: drž A », « Blesk ukáže cestu. Schovaj sa za skalu! » et le panneau « SELECT : Andrea · A : plachtiť ».*

## 17. Le monde 5, tel qu'il est codé

**5-1, Deň otvorených dverí** (250 cases) : un couloir de salles de serveurs, plafond bas.

- **Les caméras** (`1`) balancent un faisceau (6 s par aller-retour, ±96 px au sol). Touché 14 images (10 en Ťažké) : « Zamknuté! » et retour au point de passage, sans perdre de vie. Une baie serveur (`Q`) cache, comme le rocher du 3-2. Plus on est haut dans le faisceau, plus il est étroit : un saut le dépasse.
- **Les robots aspirateurs** (`2`) patrouillent comme les moutons, mais blessent partout : on les enjambe.
- **Le drone** reprend le plongeur (`q`) avec son propre sprite à partir de ce monde.
- **Arrivée** : l'hôtesse à la limonade.

**5-2, Čerpadlá** (250 cases) :

- **Les jets** (`J`) sont coupés par une vanne (`v`) tant que sa grille est ouverte.
- **Rafales** (`z`), vent arrière (`>`), colonnes d'air (`y`) comme au monde 3.
- **La fuite** : trois zones d'aspiration continue vers la gauche (`<`, plafonnée à 1,6 px/image) dans le dernier tiers.
- **Arrivée** : Marek, « Počúvaj. ».

**Vérifié** : un parcours sans aucun coup dans les deux modes (environ 19 s pour la machine). Le web et le C++ donnent les mêmes images.

**Images** : peintes et importées le 22 déc. (`art/sources/data_*_src.png`, cartes dans `art/PROMPTS_monde5.md`). La salle des serveurs et la salle des pompes (thème `cerpadla`, qui partage le fond et les blocs de `data`) sont chacune une moitié et son reflet, pour la flash. Le 5-2 a son propre Marek en veste grise (`marek2`). Les deux niveaux n'ont plus la teinte du soir (`light: 0`).

**Moteur** : `E_CAMERA`, `E_ROBOT`, vent `dir = -2`, sprites `baie` (rocher des niveaux 5+), `dron`, `kamera`, `robot`, `hotesse`. Les preuves ont 12 images (`dokaz_16x16`), toutes peintes.

## 18. Le monde 6, tel qu'il est codé

**6-1, Deviatka** (330 cases, `tools/gen_world6.py`) : on court sur des toits de tram séparés de trous de 3 cases, avec des fils électriques (`^` à deux hauteurs), des ponts et des mouettes (`p`). **Le monsieur au sourire** (`3`, `E_CHASER`) attend qu'Andrea et le renard soient à 220 px devant lui, puis court derrière à 2,3 px/image (2,6 en Ťažké) ; s'il touche, « Úsmev! » et retour au point de passage (il repart 200 px derrière). Carnet vert en preuve, Gab à l'arrivée.

**6-2, Päť minút** (340 cases) : une **limite de temps** (`limit: 300` dans l'en-tête, en secondes, 0 = aucune). Compte à rebours dans le HUD, jaune clignotant sous 30 s ; à zéro, « Čas! », une vie perdue et on repart du début du niveau. Quatre tronçons (vent, eau, vapeur, plateforme mobile au-dessus d'un trou), projecteurs (`1`, comme les caméras) et baies pour se cacher, terrasse du château. Boîtes de doktorka Vydrová en preuve, Gab à l'arrivée.

**Vérifié** : parcours sans coup dans les deux modes (environ 25 s pour la machine) ; web et C++ identiques (`compare_run.sh`).

**Images** : peintes et importées le 23 déc. (`art/sources/bratislava_*_src.png`, `hrad_mid_src.png`). Le ciel de nuit du 6-2 est celui du 6-1 avec une autre palette (`far_night` dans `tools/build_assets.py`) : 0,5 Ko au lieu de 170. L'arbre coupé au bord des deux décors est complété par son reflet, pour que l'image boucle. Les blocs du 6-2 sont en pierre de château. La mouette bat des ailes en 3 images (+ 1 assommée), le monsieur au sourire est en 48×48. Les deux niveaux sont en `light: 0`. L'arrêt de tram (`zastavka`) a deux images (normal et activé).

**Points de passage** : `build_assets.py` refuse maintenant un départ ou un point de passage au-dessus du vide (deux étaient mal placés dans le 6-1).

**Moteur** : `E_CHASER`, `LevelDef.limit`, `timeOut()`, `resetChasers()` ; sprites `usmev`, `racek` (niveaux 6+), `projektor` (6-2) ; preuves 10 (carnet vert) et 11 (boîtes).

## 19. Les trois difficultés

Choix sur l'écran titre, haut / bas : **Ľahké** (facile), **Normálne**, **Ťažké**. Ťažké reste ouvert seulement après le niveau fini en normal ; facile est toujours ouvert. Le dernier choix facile / normal est gardé dans la sauvegarde (`pad[0]` : 1 facile, 2 normal ; la première fois, c'est facile). Les plateformes appellent `game.applySavedDiff()` après `begin()` ; le simulateur ne le fait pas, donc ses essais restent en normal.

**Facile** (`easy_`, helper `pk(normal, tazke, facile)`) :
- 4 cœurs au lieu de 3 ; le compagnon tombé revient en 2 s au lieu de 6.
- Pigeons plongeurs : alerte 1 s (0,5 s en normal), plongeon à 2,25 px/image (3,0), détection à 70 px (92), ils visent droit sous eux sans anticiper notre course.
- Trottinettes, rondins, boue, crue, train, grenouilles, coqs, chamois, poursuivant, robots, radeaux : environ 25 % plus lents ou plus espacés ; caméras et torche laissent 8 à 10 images de plus avant de nous repérer ; vannes ouvertes plus longtemps (340 images).
- Chrono du 6-2 multiplié par 1,5 (450 s).
- Aucun record n'est enregistré (la sauvegarde garde seulement les niveaux ouverts et les preuves).

Normal et Ťažké sont inchangés. Vérifié : un parcours sans aucun coup en facile pour les 12 niveaux (`web-games/tests/parcours_N-M_facile.txt`, `build/solve LEVEL 2 BEAM -1 0`), web et C++ identiques (`--facile` dans `sim` et `sim_run.js`).

## 20. Revue complète du 23 décembre 2026

**Lisibilité.** Les plans moyens étaient aussi vifs et cernés que les objets. `build_assets.py` leur applique un voile (`HAZE` 38 %, couleur de l'horizon) sans toucher aux PNG, assombrit blocs et corniches des mondes 1-1 et 1-2 (`DARK_TILES`) et cerne les piques. Les piques du monde 1 sont redessinées (un tapis entier était presque invisible sous le tram du 1-1). Le 4-2 n'a plus la teinte du soir.

**Poses.** `tools/import_retouches.py` rebranche des images déjà peintes mais jamais utilisées : pigeon (marche à 3 temps, alerte, vol, piqué, assommé), guêpe assommée, arrêt de tram, passerelle en bois (`plosina`, mondes 2 à 4). Il redécoupe aussi le train et les jets de vapeur, et dessine l'eau, les échelles et les fils électriques (blocs 22 et 23 : une pique `^` sans rien dessous s'affiche en fil).

**Règles.** De retour à un point de passage, rien ne nous blesse tant qu'on n'a pas bougé (`still_`) ; l'eau et la boue continuent. La réplique de fin s'affiche sous les pieds, le panneau des résultats ne la cache plus. 6-2 : la terrasse finale a un sol. 5-2 : le jet pris dans un bloc est posé dessus.

**Retouches peintes** (23 déc., `art/PROMPTS_retouches.md`) : le coursier est un sanglier (il sonne en arrivant), corbeau posé et assommé, rocher du 3-2, bac de pierre (`zahon`) pour se cacher dans le 6-2, câble électrique.
