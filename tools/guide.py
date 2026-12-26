#!/usr/bin/env python3
"""Génère les guides de test : guide/index.html (accueil), guide/aventure/index.html (point & click)
et guide/run/index.html (Zajko Run).

Modifier CE SCRIPT, jamais les pages. Puis : python3 tools/guide.py

Chaque guide a :
  - un état des lieux en trois niveaux (grandes lignes → chaque partie → « maintenant » avec la
    sous-tâche et l'action concrète) ;
  - des sections de cases « à faire » / « à tester » (coches gardées dans le navigateur, bouton
    « souci », rapport à coller à Claude) ;
  - dépannage, limites connues, points en suspens, conversations.

Le principe pour un autre projet est décrit dans docs/Guide-de-test-modele.md.
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://lstux.github.io/Slovingo-sk-fr-friends/"
REPO = "https://github.com/lstux/Slovingo-sk-fr-friends"
SESSION = ("Guides de test, point & click et Zajko Run",
           "https://claude.ai/code/session_017uTLcb4ks9ZVtt15isWSWj")


# ---------------------------------------------------------------- petits outils
def do(i, t, d=""): return ("do", i, t, d)
def test(i, t, d=""): return ("test", i, t, d)
def code(*l): return "<pre><code>" + html.escape("\n".join(l)) + "</code></pre>"
def c(s): return "<code>" + html.escape(s) + "</code>"


# statuts : ok = fait, wip = en cours, todo = à faire, skip = reporté
LABEL = {"ok": "fait", "wip": "en cours", "todo": "à faire", "skip": "plus tard"}


# ================================================================ POINT & CLICK
AV = dict(
    slug="aventure",
    title="Zajko — point & click : guide de test",
    h1="Point & click « Circuit fermé » : état des lieux et tests",
    key="slovingo.guide.aventure.v1",
    intro=(f'Le jeu se joue sur <a href="{SITE}games/aventure/jeu.html">{SITE}games/aventure/jeu.html</a> '
           "(souris ou doigt ; Espace montre les zones cliquables). Coche au fur et à mesure ; si quelque chose cloche, "
           "touche « Un souci », note ce que tu vois, puis colle le rapport du bas à Claude."),
)

AV["parts"] = [  # niveau 1 : grandes lignes
    ("Ouverture et prologue (gare)", "ok", "cinématique, distributeur, kiosque"),
    ("Chapitres 1 à 2", "ok", "tram, rue, jardin, bureau, fontaine"),
    ("Chapitres 3 à 4", "ok", "forêt, gorge, cabane, lac, refuge, orage"),
    ("Chapitres 5 à 6", "ok", "ruisseau, cuisine, site web, inondation, portail, tuyau"),
    ("Chapitre 7", "ok", "chantier, plan, panneau en carton, cabine, bon de livraison, silence des 20 km"),
    ("Chapitre 8", "ok", "fête devant le datacentre, hall (guide et agent), salle des pompes, Marek, derrière les arbres"),
    ("Chapitres 9 à 12", "ok", "lac du haut, offre, voiture noire, cinq minutes"),
    ("Revue visuelle", "ok", "35 points relevés et corrigés, cinq nouvelles images intégrées"),
    ("Épilogue", "wip", "le pommier : trois images à générer, puis le code"),
    ("Finitions du jeu entier", "todo", "sons, relecture slovaque, crédits, 🏰 final"),
]

AV["chapters"] = [  # niveau 2 : chaque partie, plus précis
    ("Prologue · gare de Košice", "ok", "ticket de tram : langue (lístok), billet de 20 €, kiosque et bouteille d'eau", "jeu_v2_test.js"),
    ("Ch. 1 · Košice", "ok", "composteur, babička et lynx, Andrea, chat et gamelle, jardin de nuit, cinématique du téléphone", "jeu_v2_test.js"),
    ("Ch. 2 · Zéro litre", "ok", "veľa / veľmi, photos du ruisseau, dossier de 400 pages, stylo, voiture noire", "jeu_v2_test.js"),
    ("Ch. 3 · Le registre", "ok", "forêt, gorge dans le noir, cabane d'Orol, lac des castors", "jeu_ch3_test.js"),
    ("Ch. 4 · L'orage", "ok", "mur de photos, le noir, thé, traces à cacher, cuisine, matin", "jeu_ch4_test.js"),
    ("Ch. 5 · Quarante-deux centimètres", "ok", "Katka et sa batterie, Babka, silence, site web, maire", "jeu_ch5_test.js"),
    ("Ch. 6 · La brána", "ok", "voyages et eau qui monte, baignoire, portail, perche, vidéo, béton", "jeu_ch6_test.js"),
    ("Ch. 7 · Quatre pompes", "ok", "chantier (plan vectoriel, carton + craie), cabine de Ferko, bon de livraison, gaffe de Katka", "jeu_ch7_test.js"),
    ("Ch. 8 · Portes ouvertes", "ok", "entrée et fête, hall (guide, agent, Maťo coincé), salle des pompes (photo, compteur), Marek", "jeu_ch8_test.js"),
    ("Ch. 9 · Le lac du haut", "ok", "ville en escaliers (Ján, chemin), deux lacs (règle, banc, tableau, roues), bureau (boîtes, trou de deux ans)", "jeu_ch9_test.js"),
    ("Ch. 10 · L'offre", "ok", "le train : message de maman, le monsieur et ses deux offres, Babka, horalky et noix, crayon de la loutre, la phrase, la question d'Andrea", "jeu_ch10_test.js"),
    ("Ch. 11 · La voiture noire", "ok", "parvis de la télé : portier, boîtes, rédactrice (trois pièces), la voiture, le bras de Katka, la diversion à deux jauges ; le tram n° 9 : composter, le contrôle, le carnet et le papier jaune", "jeu_ch11_test.js"),
    ("Ch. 12 · Cinq minutes", "ok", "coulisses (houppette, liste : vidéo, boîtes, carnet ; le trac), le direct (neuf pièces contre neuf phrases, cinq minutes), Marek dans le public, la phrase de Maťo, la terrasse de nuit (Babka, Uvidíme)", "jeu_ch12_test.js"),
    ("Épilogue · Le pommier", "wip", "jardin du matin, le rêve, le ticket « 0 litrov? », la question d'Andrea", ""),
]

AV["now"] = [  # niveau 3 : maintenant — tâche > sous-tâche > action
    ("Revue visuelle du jeu entier (terminée)", [
        ("R.1 Réglages", "ok", "Assises du train, eau de l'inondation, t-shirt d'Andrea, objets qui flottaient, panneaux vides, liserés de détourage, points d'arrêt de Gab (23 déc. 2026)."),
        ("R.2 Cinq images", "ok", "Images 110 à 114 générées par Eric, découpées (python3 tools/cut_v2.py retouches) et intégrées (23 déc. 2026)."),
    ]),
    ("Tâche en cours : épilogue et finitions", [
        ("E.0 Chapitre 12", "ok", "Terminé et enchaîné après le ch. 11 : images, découpe (régie recadrée, cheveux de la présentatrice, poudre), ch12.js, jeu_ch12_test.js, docs (14 déc. 2026). Toute l'histoire est jouable du prologue à la terrasse."),
        ("E.1 Épilogue : prompts", "ok", "Eric a dit oui le 23 déc. 2026 ; prompts 115 à 117 écrits (planche du réveil, ticket, photo sur le téléphone). Le décor est celui du matin du ch. 2."),
        ("E.1b Épilogue : images", "wip", "Eric : générer 115 à 117 (page de suivi), puis les envoyer à Claude."),
        ("E.1c Épilogue : code", "todo", "Claude : découpe, scène, test, puis enchaînement après la terrasse."),
        ("E.2 Relecture slovaque", "todo", "Locutrice : relire les textes des ch. 8 à 12 (première écriture)."),
    ]),
    ("Ensuite : l'épilogue et les finitions", [
        ("Pour chacun", "todo", "prompts → images d'Eric → découpe → code → test → docs. Environ 10 à 14 images par chapitre (docs/Jeu-conception-v2.md §9)."),
    ]),
    ("En parallèle (n'importe quand)", [
        ("Sons des ch. 4 à 12", "wip", "À dire à ta session locale (sur ton ordinateur) : « Lis docs/Sons-session-locale.md et fais ce qui est à faire. » Elle prépare les candidats des ch. 7 à 10 (et les ch. 4 à 6 non encore choisis), tu choisis, elle livre les .ogg dans audio/. Suivi : page « Zajko Friends · prompts et sons », onglet Sons."),
        ("Relecture slovaque", "todo", "Tous les textes slovaques sont des brouillons à faire relire par une locutrice (docs/Relecture-locutrice.md)."),
        ("Licences des sons", "todo", "Renseigner img/credits.md, section « Sons »."),
    ]),
    ("À la toute fin", [
        ("Flèche de la cathédrale", "skip", "Retouche facultative sur 4 images du jardin (fiches 01-05, 01-06, 13-02, 13-05)."),
        ("Le final 🏰", "skip", "Décider : court-métrage (décors fixes, sprites, dialogues lus par la synthèse vocale) ou mettre les jeux dans le 🏰 au lieu d'une annexe."),
    ]),
]

AV["sections"] = [
    ("outils", "0 · Avant de commencer", "Tout se fait dans un navigateur ; les tests automatiques sont facultatifs.", [
        do("o1", "Ouvrir le jeu", f'<a href="{SITE}games/aventure/jeu.html">jeu.html</a>. Au besoin, vider le cache (la page porte un numéro de version <code>?v=…</code>).'),
        do("o2", "Lancer les tests automatiques (facultatif)",
           "Depuis la racine du dépôt, avec Node et Chrome :" + code(
               "SHOTS=/tmp/s NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome \\",
               "  timeout 290 node web-games/tests/jeu_ch12_test.js",
               "# jeu_v2_test.js (prologue, ch. 1-2), jeu_ch3_test.js … jeu_ch12_test.js") +
           "Le test du ch. 3 a échoué une fois sans raison : le relancer avant de s'inquiéter."),
    ]),
    ("prologue", "1 · Ouverture, prologue, chapitres 1 et 2", "Partie du début : la gare de Košice jusqu'à la fontaine vide.", [
        test("p1", "Ouverture", "Europe → Slovaquie → train, cartons SK/FR. « Passer » ou un clic raccourcit."),
        test("p2", "Gare : le ticket", "Le distributeur refuse le billet de 20 €, le guichet est fermé, le photomaton ne rend rien. Acheter une bouteille d'eau au kiosque (*Prosím si vodu*) donne la monnaie ; choisir *Jeden lístok*."),
        test("p3", "Tram : valider", "Le composteur de l'avant est hors service ; la babička bloque l'allée tant que son ticket n'est pas retrouvé (sous la chaussure du lynx : épaule, puis *Zdvihni nohu*)."),
        test("p4", "Tram : Andrea", "Livre à l'envers, première pièce au tableau. Par la vitre : la fontaine à sec."),
        test("p5", "Rue : la clé", "Le chat dort sur le pot bleu : verser la bouteille dans la gamelle le fait partir. Fausses pistes (pots rouge et jaune, sonnette, nain) amusantes mais sans blocage."),
        test("p6", "Jardin le soir", "Détecteur de mouvement (couvrir avec la serviette, monter sur la brouette), pierres plates à la place du gravier. Cinématique du téléphone, question « Qu'est-ce qu'Andrea sait ? »."),
        test("p7", "Ch. 2 : jardin du matin", "Choix veľa / veľmi sans traduction ; photos d'Andrea à remettre dans l'ordre ; robinet sans poignée."),
        test("p8", "Ch. 2 : bureau", "Ticket de numéro, dialogue dans l'ordre (se présenter d'abord), dossier de 400 pages en moins de 12 gestes, stylo du monsieur aux mots croisés."),
        test("p9", "Ch. 2 : fontaine", "Se cacher quand le monsieur se tourne ; question « Zéro litre : vrai ou faux ? » qui reste ouverte."),
    ]),
    ("ch34", "2 · Chapitres 3 et 4", "Les Tatras et les premières preuves.", [
        test("a1", "Ch. 3 : forêt", "On ne sort pas sans avoir bu et sans le bâton ; les hérissons ont la carte à l'envers (*Máte mapu hore nohami*)."),
        test("a2", "Ch. 3 : gorge dans le noir", "7 prises de 8 s ; après deux erreurs, Andrea donne un indice en slovaque (jamais traduit)."),
        test("a3", "Ch. 3 : cabane et lac", "Deux vouvoiements, registre 1995-2025, castor devant le barrage. Une 2e pomme de pin existe (jamais bloqué)."),
        test("a4", "Ch. 4 : mur de photos", "20 cadres, la tranchée en 2024, la loupe sur la pelleteuse : pièce n° 3."),
        test("a5", "Ch. 4 : le noir et le thé", "Bougie + allumettes sèches, bouilloire, deux tasses ; halos de lumière et éclairs."),
        test("a6", "Ch. 4 : les coups à la porte", "48 s pour cacher trois traces (sac jaune, tasse, baskets) ; *Nerozumiem, som Francúz* ; *Horí ti chvost!* 3 s sans bouger."),
        test("a7", "Ch. 4 : le matin", "Carte de visite, question « Kábel, alebo rúra ? », fin sur la carte du voyage."),
    ]),
    ("ch56", "3 · Chapitres 5 et 6", "Katka et Maťo rejoignent la bande ; la batterie du téléphone limite les indices.", [
        test("b1", "Ch. 5 : batterie de Katka", "Les indices coûtent 1, 2 ou 3 barres. À zéro : « vybitý ». Le chargeur se branche chez Babka."),
        test("b2", "Ch. 5 : brebis et repas", "Feuille de chou, assiettes qui se resservent, deux sorties (*Ďakujem, bolo to výborné…* ou le chien sous la table). Le verre se demande en vouvoyant."),
        test("b3", "Ch. 5 : silence", "*Pst!*, tracteur à laisser passer, trois sons à nommer, mot OPTIKA."),
        test("b4", "Ch. 5 : site et maire", "Comparaison semaine/semaine, cliquer sur « st » (jeudi), trois façons de retenir Maťo qui échouent."),
        test("b5", "Ch. 6 : les voyages", "L'eau monte après chaque voyage de Maťo ; un noyé fait recommencer. Ordre : l'eau la plus haute d'abord."),
        test("b6", "Ch. 6 : baignoire et portail", "Gaffe demandée en vouvoyant, corde ; au portail *Nerozumiem, som Francúz* échoue ; le panier de canetons fait venir Marek."),
        test("b7", "Ch. 6 : tuyau et vidéo", "Perche = thermomètre + gaffe + corde ; cadrage de la vidéo (tuyau, thermomètre, vapeur, vague verte) coûte 1 barre."),
        test("b8", "Ch. 6 : vendredi matin", "Empreinte dans le béton, site avant/après (12 puis 42), question « Kto varoval sivú budovu? »."),
        test("b9", "Rendre le thermomètre", "À la souris sur le parking, avant de partir ; sinon SMS à Katka."),
    ]),
    ("ch7", "4 · Chapitre 7", "Le chantier, la route et la cabine de Ferko.", [
        test("c1", "Ch. 7 : le plan", "Le chef déplie le plan ; la goutte posée sur la source ou le village : Andrea dit que ce n'est pas ça ; sur le chantier elle coule de l'autre côté de la crête. « Chantier » rayé au tableau."),
        test("c2", "Ch. 7 : carton, craie, panneau", "Carton sous les sacs de ciment, craie sur la table ; les combiner ; Ferko corrige *Do Banská Štiavnica* / *Do Banskú Štiavnicu* jusqu'à *Do Banskej Štiavnice*."),
        test("c3", "Ch. 7 : monter dans le camion", "Sans le reste du carton, Ferko refuse (chaussures boueuses) ; avec, on monte."),
        test("c4", "Ch. 7 : indices et boîte", "Trois questions à Ferko (quand, quel temps, quoi), puis la boîte : predvlani, júl, Č. Les mauvais choix donnent une indication, jamais de punition."),
        test("c5", "Ch. 7 : bon de livraison", "Dire *dvesto litrov za sekundu* (20 et 2000 refusés), pièce n° 6, question « Nula litrov. A 200 litrov za sekundu ? » avec le permis."),
        test("c6", "Ch. 7 : la gaffe et le silence", "Gaffe de Katka, décor silencieux, trois explications de la question du ch. 1, 20 km de « … » avec compteur, *Zastavte, prosím*, *Uvidíme.* dit par Gab, fin de l'aperçu."),
    ]),
    ("ch8", "5 · Chapitre 8", "Le datacentre en fête : Andrea reste derrière les arbres, les indices viennent du téléphone de Katka.", [
        test("d1", "Ch. 8 : l'entrée", "Hôtesse : *Dám si limonádu* puis *Prosím si visačku* (les mauvaises formes sont corrigées par Andrea). *Je zadarmo!* – *Práve preto.* Gril : un párok et une servítka. Programme et plan d'évacuation. Sans badge, on n'entre pas."),
        test("d2", "Ch. 8 : le guide", "Dans le hall, Katka doit occuper le guide : trois questions longues (*Koľko… ? Dokedy… ? A prečo… ?*), mais *Je tu wifi ?* le libère. Deux bonnes questions suffisent."),
        test("d3", "Ch. 8 : l'agent", "Donner le párok à Maťo trop tôt : refusé (« d'abord le guide »). Une fois le guide occupé, Maťo se coince dans le tourniquet et l'agent quitte son poste. La porte grise reste fermée tant que les deux conditions ne sont pas remplies."),
        test("d4", "Ch. 8 : la porte", "Plaquette *Technická miestnosť. Vstup zakázaný.* : choisir le sens de *zakázaný* (interdit, pas gratuit), Katka : *Presne preto ideme dnu.*"),
        test("d5", "Ch. 8 : la photo", "Clic sur le compteur : première photo floue (objectif embué). Utiliser la servítka sur le compteur, puis cadrer : gauche ou droite ne montrent pas le compteur, le centre oui. Dire *stoosemdesiat litrov za sekundu* (18 et 80 refusés). Pièce n° 7 et question « Nula litrov. A 180 litrov za sekundu ? »."),
        test("d6", "Ch. 8 : Marek", "Menu de sujets : *Nerozumiem, som Francúz* (« tu as très bien compris la porte interdite »), la baguette, le permis (circuit fermé jusqu'à 25 °C), les captures d'écran (programme de douze lignes), qui l'a écrit (*Ja.*), *Poďte to povedať* (refus, quatre enfants), puis *Pijú vaše deti vodu?* qui le touche. Question « circuit fermé » (okruh + teplota)."),
        test("d7", "Ch. 8 : la sortie", "Escalier de droite seulement quand Marek s'est confié ; escalier de gauche : le monsieur au micro sourit, on redescend. Derrière les arbres : le monsieur au sourire regarde vers eux, puis la carte du chapitre 9 et la fin de l'aperçu."),
    ]),
    ("ch9", "6 · Chapitre 9", "Banská Štiavnica : la ville en escaliers, les deux lacs, le bureau sous le toit.", [
        test("e1", "Ch. 9 : Ján et le chemin", "Ján parle sans s'arrêter ; choisir *Dýchaj.* (pas *Dýchať*, pas *Dýchajte*). Il donne les noix et le chemin. Cliquer dans l'ordre pekáreň, lekáreň, cukráreň (café et librairie remettent à zéro) ; l'escalier de la boulangerie boucle, celui de la pâtisserie mène au lac."),
        test("e2", "Ch. 9 : la règle et le banc", "Dire à Ján *Prines pravítko!* (impératif), lui rendre la règle à Vydrová. Banc : lester chaque papier avec une noix, puis les ranger de prvý à siedmy. Répondre *Ukážeme vám to.*"),
        test("e3", "Ch. 9 : tableau et roues", "Panneau : ouvrir les vannes 1 et 3 fait baisser le lac et tarir la source. Roues : la 1 (Maťo), la 2 arrose Ján, la 3 vide le lac ; refermer 3 puis 1, sinon Vydrová refuse. Question « Un tuyau, là-haut… »."),
        test("e4", "Ch. 9 : les boîtes", "Guider Ján (vyššie, nižšie, vľavo, vpravo) vers Raj 2021, 2023, 2025 ; Raj n'a rien pour les deux dernières années. Pièce n° 8, question « Čo chýba ? », puis porte et carte du chapitre 10."),
    ]),
    ("ch10", "7 · Chapitre 10", "Le train pour Bratislava : un seul décor, le compartiment.", [
        test("f1", "Ch. 10 : le message et le monsieur", "Rapporter le message de la mère en slovaque : *Píše, že lietadlo letí zajtra o desiatej.* Le monsieur pose deux offres (le puits, la bourse). Lui demander *A výmenou?* et *Inak?* (on peut aussi essayer de signer) : il s'en va."),
        test("f2", "Ch. 10 : Babka, manger", "Recharger Katka à la prise sous la tablette : Babka appelle (« mangez d'abord »). Acheter *štyri horalky* au vendeur (pas *štyri horalka*), faire casser les noix par Maťo, poser les deux sur la tablette."),
        test("f3", "Ch. 10 : le crayon et la phrase", "Prendre le crayon de la loutre quand elle expire (sinon elle marmonne). Tablette : construire *Nechceme zatvoriť budovu. Chceme znova otvoriť potok.* (les distracteurs sont refusés). Puis la question d'Andrea et la carte du chapitre 11."),
    ]),
    ("ch11", "8 · Chapitre 11", "Bratislava : le parvis de la télévision, puis le tram n° 9.", [
        test("g1", "Ch. 11 : le portier", "*Máte pozvánku?* — choisir *Nemáme.* Les tentatives (*som Francúz*, le cousin de Žilina, la cravate de Maťo) échouent. Poser les boîtes sur le portier : *Máme dve veľmi ťažké krabice* (pas *dva*). La loutre parle, la rédactrice sort."),
        test("g2", "Ch. 11 : la rédactrice et la voiture", "Choisir trois pièces fortes (vidéo, bon de livraison, compteur, boîtes) : les copies sont refusées. Donner la carte de visite à Katka : un téléphone s'allume dans la troisième voiture. Qui passe le bras ? Maťo non, Gab non, Katka oui."),
        test("g3", "Ch. 11 : la diversion", "Prendre un plan au présentoir, l'utiliser sur le chauffeur. Trois étapes (*Kde je hrad? — Hore vpravo? — Túto ľavú?*) : trop bête fait baisser la patience, trop malin le fait se retourner (on recommence). *Ďakujem veľmi pekne.*"),
        test("g4", "Ch. 11 : le tram n° 9", "À l'arrêt, choisir le 9. Dans le tram, sans composter, le contrôle donne une amende et on recommence à l'arrêt. Composter au fond : le monsieur sans billet descend, il ne sourit plus. Le carnet : cliquer septembre 2024 (trois mois après le cercle rouge), *správne*, *nešíriť*."),
    ]),
    ("ch12", "9 · Chapitre 12", "Le château : les coulisses, le direct sur la terrasse, la terrasse de nuit.", [
        test("h1", "Ch. 12 : les coulisses", "La maquilleuse : *Nepúdrujte ma!* (pas *Nepúdrujete*, pas *Púdrujte*). La liste de Katka : recharger à la prise sous la régie, trouver le câble qui rentre dans le téléphone (la petite prise plate), le brancher sur la bonne prise du panneau ; le chariot sous la nappe du buffet ; le carnet (Andrea dit « Nie. »). Andrea a le trac : *Dýchaj.* Puis le rideau."),
        test("h2", "Ch. 12 : le direct", "Neuf phrases de la directrice, neuf pièces dans l'ordre (ticket, registre, tranchée, copie, vidéo, bon de livraison, compteur, boîtes, papier jaune). Une erreur : *Prosím?* et quinze secondes de moins. À zéro : la météo, retour aux coulisses."),
        test("h3", "Ch. 12 : le témoin et la fin", "Chercher dans le public : le blaireau du quatuor est un leurre ; les quatre petits, puis leur père. Marek : *Ja.* Maťo lit la phrase (il bute s'il y avait eu des erreurs au ch. 10). La terrasse : trois cartes, Babka en visio, puis Andrea : *Sľubujem* (refusé), *Uvidíme*."),
    ]),
    ("revue", "10 · Revue du 23 décembre", "Les réglages visuels à regarder en passant.", [
        test("r1", "Le train (ch. 10)", "Tout le monde est assis sur les banquettes ; M. Sourire entre sans morceau de porte ; après la phrase de Maťo, le train passe dans un tunnel."),
        test("r2", "L'inondation (ch. 6)", "L'eau monte aux chevilles à gauche, à la taille devant les maisons, sans bord net."),
        test("r3", "Le t-shirt d'Andrea", "Vert vif dans toutes ses poses, du tram à la terrasse."),
        test("r4", "La gorge (ch. 3)", "Gab reste accroché à l'échelle quand il parle ; la rambarde passe devant ceux qui traversent."),
        test("r5", "Les roues du lac (ch. 9)", "Maťo monte sur le muret et tourne la première roue du décor ; l'eau sort de l'arche sans rectangle autour."),
        test("r7", "Le parking (ch. 6)", "Les sinistrés grelottent, puis sourient sous leur couverture ; la souris et la cane aussi."),
        test("r8", "Le plateau télé (ch. 12)", "La doctoresse, Andrea et Katka sont assises ; Marek et ses petits sont vus de dos ; le château est le vrai : rectangulaire, blanc, une tour à chaque coin, le même au coucher du soleil et de nuit."),
        test("r9", "Maťo", "Mains dans les poches, il cligne des yeux et tend la main quand il parle."),
        test("r6", "Points d'arrêt", "Gab s'arrête à côté des personnages, plus devant ni derrière eux."),
    ]),
    ("finitions", "11 · Finitions et son", "Ce qui concerne tout le jeu.", [
        do("f0", "Lancer la session locale pour les sons", "Sur ton ordinateur, dans le dépôt, dis à ta session Claude Code locale : « Lis docs/Sons-session-locale.md et fais ce qui est à faire. » Elle prépare les candidats à écouter (ch. 7 et 8 en plus des ch. 4 à 6) ; tu choisis, puis elle livre les .ogg."),
        test("f1", "Ambiances et bruitages", "Après dépôt des .ogg : les ambiances changent à chaque scène (ch. 4 à 6), pas d'erreur 404 dans la console."),
        test("f2", "Voix", "La synthèse vocale lit les répliques slovaques (Chrome conseillé)."),
        test("f3", "Sauvegarde", "Fermer l'onglet en plein chapitre, rouvrir : la partie reprend."),
        test("f4", "Téléphone", "Le jeu reste jouable au doigt, en paysage."),
    ]),
]

AV["trouble"] = [
    ("Le jeu affiche une ancienne version", "Recharger sans cache (Ctrl+Maj+R) ; le numéro de version est dans jeu.html."),
    ("Pas de son", "Cliquer d'abord dans le jeu (le navigateur bloque le son avant un geste) ; les fichiers manquants sont simplement ignorés."),
    ("Un test automatique échoue", "Relancer une fois : le test du ch. 3 est capricieux. Les 404 de sons sont filtrés."),
    ("Une image est coupée ou mal découpée", "Après tools/cut_v2.py ou tools/make_sprites.py, relancer tools/retouches_v2.py (il corrige couleurs et liserés). Le décor attendu est en webp 2160 × 720 ; relancer python3 tools/cut_v2.py chN depuis web-games/aventure."),
]
AV["limits"] = [
    "Les textes slovaques et français sont des premières écritures, jamais relues par une locutrice native.",
    "Les sons des chapitres 4 à 9 n'existent pas encore : le jeu les ignore.",
    "Pas encore fait dans le jeu : boîte aux lettres de la mairie, rideau qui ondule, linge de la bergerie, pluie animée dans les projecteurs (ch. 5-6).",
    "Les chapitres 1 à 12 sont jouables ; la fin annonce « l'épilogue arrive bientôt ».",
    "Ch. 12 : textes slovaques en première écriture ; les ambiances des coulisses, du plateau et de la nuit sont à chercher.",
    "Ch. 11 : textes slovaques en première écriture ; le tram n° 9 reprend l'intérieur du chapitre 1, avec le château de Bratislava par la vitre.",
    "Ch. 10 : textes slovaques en première écriture ; le couloir du décor est coupé (on commence à la porte vitrée) ; les sons du train sont ceux du prologue.",
    "Ch. 9 : textes slovaques en première écriture.",
    "Ch. 8 : la dernière scène (derrière les arbres) est une image fixe ; le monsieur au sourire n'y est qu'un regard hors champ, il n'est pas animé.",
    "Ch. 7 : pas de chrono de dix minutes (l'horloge est décorative) ; le bon de livraison est dessiné par le jeu sur l'image du papier.",
]
AV["pending"] = [
    "Idée du court-métrage pour le final 🏰 : à trancher à la fin du jeu.",
    "Retouche facultative de la flèche de la cathédrale sur 4 images du jardin.",
    "Sons : licences et crédits à renseigner, ch. 4 à 12 à déposer.",
    "Relecture slovaque complète des chapitres 1 à 12 (ch. 9 à 12 : toute la première écriture ; ch. 8 : limonádu / visačku, questions longues du guide, stoosemdesiat, sujets de Marek).",
    "Chapitre 6 : le SMS de Katka (thermomètre non rendu) arrive toujours à la fin du ch. 6 ; il n'a pas été déplacé dans le ch. 7.",
]
AV["sessions"] = [SESSION]


# ================================================================ ZAJKO RUN
RUN = dict(
    slug="run",
    title="Zajko Run : guide de test",
    h1="Zajko Run : état des lieux et tests",
    key="slovingo.guide.run.v1",
    intro=(f'Jeu de plateforme (renard et Andrea) : version web sur <a href="{SITE}games/zajko-run/">{SITE}games/zajko-run/</a>, '
           "et firmware ODROID-GO dans <code>esp32/zajko-run</code>. Il a été fait avant la réécriture du scénario « Circuit fermé » : "
           "ce guide sert aussi à repérer ce qui ne colle plus."),
)

RUN["parts"] = [
    ("Firmware ODROID-GO", "ok", "8 niveaux, renard et Andrea, sauvegarde, sons"),
    ("Version web", "ok", "portage identique au firmware, comparé par les tests"),
    ("Conception v2 « Circuit fermé »", "ok", "docs/Run-conception.md : 6 mondes de 2 niveaux, validée le 20 déc."),
    ("Réécriture des niveaux et des images", "wip", "mondes 1 à 6 codés et peints ; même moteur, rendu console et rendu web fin"),
    ("Éditeur de niveaux", "wip", "web-games/zajko-run-editeur ; les .txt se jouent sur le web et depuis la carte SD ; à essayer"),
    ("Launcher ODROID-GO", "wip", "esp32/launcher, remplace le firmware d'origine ; 1.1 validée par Eric sur la vraie console le 26 déc. 2026 ; 1.2 (manette Bluetooth) à essayer"),
    ("Finitions", "todo", "tactile, sons de la version web, équilibrage"),
]

RUN["chapters"] = [
    ("Niveau 1 · Košice, rue Hlavná", "ok", "nouveau : trottinettes, toits, tram express, tour, pigeons plongeurs, pièce à conviction, mode Ťažké ; arrivée « Vystupuješ tu. »", "compare_run.sh"),
    ("Niveau 2 · Nula litrov", "ok", "nouveau : parc qui s'effondre, étang à franchir avec Andrea, buses de la fontaine, train à attraper et ses toits ; arrivée « Ideme na vlak. »", "compare_run.sh"),
    ("Niveau 2-1 · Suchá Belá", "ok", "nouveau : grenouilles, tour aux rondins, deux chemins, ascenseur ; pán Orol à l'arrivée", "compare_run.sh"),
    ("Niveau 2-2 · Bobria hrádza", "ok", "nouveau, le soir : castors qui propulsent, chauves-souris, descente du torrent sur un tronc ; le castor à l'arrivée", "compare_run.sh"),
    ("Niveau 3-1 · Nad oblakmi", "ok", "nouveau : chamois, corbeaux voleurs, grand vol d'Andrea dans les courants d'air ; le gardien du refuge à l'arrivée", "compare_run.sh"),
    ("Niveau 3-2 · Búrka", "ok", "nouveau, la nuit : éclairs, lampe du monsieur au sourire, coulée de boue ; arrivée « Uvidíme. »", "compare_run.sh"),
    ("Niveau 4-1 · Suchý potok", "ok", "nouveau : moutons, coqs, plaques OPTIKA, courant dans les tuyaux, vanne et grilles ; Katka à l'arrivée", "compare_run.sh"),
    ("Niveau 4-2 · Povodeň", "ok", "nouveau, tout en hauteur : l'eau monte, Maťo nous lance, cinq canetons ; Marek à l'arrivée", "compare_run.sh"),
    ("Niveau 5-1 · Deň otvorených dverí", "wip", "nouveau : caméras dont le faisceau nous renvoie au point de passage, baies serveur pour se cacher, robots aspirateurs, drones ; l'hôtesse à l'arrivée", "compare_run.sh"),
    ("Niveau 5-2 · Čerpadlá", "wip", "nouveau : jets de vapeur coupés par les vannes, rafales, colonnes d'air, puis la fuite (aspiration continue vers la gauche) ; Marek à l'arrivée", "compare_run.sh"),
    ("Niveau 6-1 · Deviatka", "wip", "nouveau : toits de tram avec trous, fils électriques, mouettes, le monsieur au sourire qui nous court après ; Gab à l'arrivée. Images peintes", "compare_run.sh"),
    ("Niveau 6-2 · Päť minút", "wip", "nouveau : course contre la montre (5 minutes, compte à rebours), vent, eau, vapeur, plateforme mobile, projecteurs ; Gab à l'arrivée. Images peintes", "compare_run.sh"),
]

RUN["now"] = [
    ("Tâche en cours : éditeur de niveaux et launcher", [
        ("L.1 Écrire l'éditeur, la lecture des .txt et le launcher", "ok", "24 déc. 2026. Simulateurs et tests au vert, les deux firmwares compilent."),
        ("L.2 Flasher la vraie console", "ok", "26 déc. 2026, launcher 1.1 : « c'est tout bon »."),
        ("L.3 Essayer la manette Bluetooth", "wip", "Eric : reflasher en 1.2 depuis la page des jeux, sans effacer, puis dernière ligne de la liste."),
        ("L.3 Dessiner un premier niveau et y jouer sur la console", "todo", "Éditeur, « Télécharger .txt », dossier zajko-run/ de la carte SD, puis gauche sur l'écran titre."),
    ]),
    ("En parallèle : réécrire le jeu sur « Circuit fermé »", [
        ("R.1 Relire la conception", "ok", "Décisions en section 11 de docs/Run-conception.md."),
        ("R.2 Niveau 1-1, images actuelles", "ok", "Claude : tram, trottinette, pigeons plongeurs, mode Ťažké, rapport de difficulté."),
        ("R.2c Revue complète", "ok", "Lisibilité, poses, bugs et 2 planches de retouches, le 23 déc. 2026."),
        ("R.2b Images peintes", "ok", "Mondes 1 à 6 importés (monde 6 le 23 déc. 2026)."),
    ]),
    ("Ensuite", [
        ("R.3 Faire jouer les mondes 1 à 6", "todo", "Bouton « Rapport » de la page d'essai. Cible : 3 à 5 minutes à la première réussite, et quelques morts."),
        ("R.4 Essai graphique", "todo", "Le 1-1 en peint, sur le web et sur la vraie console, puis décider de la suite."),
    ]),
]

RUN["sections"] = [
    ("jouer", "1 · Jouer dans le navigateur", f'Ouvre <a href="{SITE}games/zajko-run/">{SITE}games/zajko-run/</a>.', [
        do("r0", "Touches", "Flèches ou ZQSD/WASD : se déplacer ; Espace ou K : sauter (A) ; Maj, J ou X : courir (B) ; Entrée ou P : pause ; Tab, Retour arrière ou C : changer de personnage ; V : volume. Au doigt : boutons à l'écran."),
        test("r1", "Écran titre", "Gauche/droite choisit le niveau ; seuls les niveaux débloqués sont accessibles ; meilleur temps et medovníky affichés."),
        test("r2", "Son", "Musique et bruitages après le premier appui ; « V » change le volume."),
        test("r3", "Sauvegarde", "Finir un niveau, recharger la page : le niveau suivant est débloqué."),
    ]),
    ("niveaux", "2 · Les niveaux", "Un niveau doit pouvoir se finir sans aide en quelques minutes.", [
        test("n1", "Niveau 1 · Košice", "Sept passages : entrée, trottinettes (une sonnette et « ‹‹! » préviennent), toits, tram express (il part quand on monte), tour, trous, dernier saut. 50 medovníky = une vie. Andrea à l'arrêt : « Vystupuješ tu. »."),
        test("n1b", "Niveau 1 en Ťažké", "Finir le niveau 1, revenir à l'écran titre, haut ou bas : deux cœurs, un seul point de passage, plus de plongeurs."),
        test("n1c", "La pièce à conviction", "Le ticket de tram, en haut à gauche de la tour : message « Dôkaz! », icône en haut de l'écran, puis sur l'écran titre."),
        do("n1d", "Rapport de difficulté", "Version d'essai (page d'essai, ou ?essai dans l'adresse) : bouton « Rapport », puis « Copier »."),
        test("n2", "Niveau 2 · Nula litrov", "Le sol fendu s'effondre ; l'étang de boue ne passe qu'avec Andrea (Tab/SELECT, puis A tenu) ; les jets de la fontaine propulsent (A maintenu = plus haut)."),
        test("n2b", "Niveau 2 · le train", "Il démarre quand on arrive sur le quai. Courir, sauter sur un toit, remonter les voitures en sautant les barrières jusqu'à la flèche jaune de la locomotive. Le rater coûte une vie et il revient à quai."),
        test("n2c", "Niveau 2 · la pièce", "Le permis : en haut à droite du plus haut mur de la fontaine."),
        test("n3", "Andrea et le renard", "Andrea plane en tombant (A tenu). Un coup qui tue le personnage contrôlé bascule sur l'autre sans perdre de vie."),
        test("n4", "Niveau 2-1 · Suchá Belá", "Les rondins se sautent (ou on rebondit dessus) ; trois échelles pour sortir de la tour ; ensuite le chemin du haut (planer, la pièce) ou du bas (passerelles). Pán Orol à l'arrivée."),
        test("n4b", "Niveau 2-2 · les castors", "Se placer sur la queue, attendre qu'elle se lève, tenir A : on passe le mur. Le signal est-il assez clair ?"),
        test("n4c", "Niveau 2-2 · le torrent", "Le tronc part quand on monte ; sauter rochers et grenouilles, trois cascades. Vérifier qu'on voit venir les obstacles."),
        test("n4d", "Niveau 2-2 · la pièce", "L'empreinte : depuis le haut du barrage, planer vers la droite avec Andrea."),
        test("n5", "Niveau 3-1 · Nad oblakmi", "Chamois : le « ! » laisse-t-il le temps de sauter ? Corbeau : il vole jusqu'à 5 medovníky, lui sauter dessus les rend."),
        test("n5b", "Niveau 3-1 · le grand vol", "Andrea, A tenu : les colonnes d'air montent, les rafales repoussent. Comprend-on qu'il faut Andrea ? La photo est tout en haut."),
        test("n5c", "Niveau 3-2 · la nuit et la lampe", "Assez lisible sur un téléphone ? Derrière un rocher, la lampe ne voit rien. Pris : « Baguette! », retour au point de passage, pas de vie perdue."),
        test("n5d", "Niveau 3-2 · la coulée de boue", "Elle part au point de passage et s'arrête au matin. Vérifier qu'elle presse sans être injuste."),
        test("n8", "Niveau 4-1 · les moutons", "Comprend-on qu'il faut rebondir dessus pour passer le haut mur ? Le coup de tête amuse, ou agace ?"),
        test("n8b", "Niveau 4-1 · les tuyaux", "BAS sur la plaque. La vanne ouvre deux grilles : a-t-on le temps ? Elles clignotent avant de se refermer."),
        test("n8c", "Niveau 4-1 · la pièce", "Les captures de Katka : sortir du deuxième tuyau et revenir vers la gauche, par-dessus les murs."),
        test("n10", "Niveau 5-1 · les caméras", "Le faisceau est-il lisible ? Pris : « Zamknuté! » et retour au point de passage. Derrière une baie serveur, la caméra ne voit rien. Robots : ne pas sauter dessus, les enjamber."),
        test("n10b", "Niveau 5-2 · vannes et fuite", "Une vanne coupe les jets un moment. À la fin, l'aspiration tire vers la gauche sans arrêt : y a-t-il assez de place pour se rattraper ?"),
        test("n0", "Difficulté · Ľahké / Normálne / Ťažké", "Écran titre : haut / bas change la difficulté (Ťažké seulement après le niveau fini en normal). Facile, c'est : 4 cœurs, pigeons qui préviennent 1 s et visent tout droit, bêtes et pièges environ 25 % plus lents, chrono du 6-2 x1,5, aucun record enregistré. Le 1-1 en facile est-il passable pour un débutant ?"),
        test("n11", "Niveau 6-1 · le monsieur au sourire", "Il attend qu'on soit loin devant puis court derrière nous : « Úsmev! » s'il nous rattrape (retour au point de passage). Se sent-on pressé sans être injuste ? Mouettes et fils sur les toits de tram."),
        test("n11b", "Niveau 6-2 · le chrono", "Compte à rebours en haut à droite (jaune clignotant sous 30 s) ; à zéro : « Čas! », une vie perdue, retour au début. Projecteurs : se cacher derrière les baies. 5 minutes, est-ce trop large ?"),
        test("n9", "Niveau 4-2 · l'eau monte", "Presse-t-elle sans décourager ? Elle repart plus bas au point de passage."),
        test("n9b", "Niveau 4-2 · Maťo et les canetons", "Maťo lance plus haut si on tient A. Les canetons suivent en file, le bilan affiche « Káčatká : n/5 »."),
        test("n6", "Passages secrets", "Faux murs (on les traverse) et blocs cachés (invisibles, révélés par en dessous) : au moins un par niveau doit être trouvable."),
        test("n7", "Mort et vies", "Les vies et medovníky sont communs aux deux personnages ; si les deux tombent, une vie est perdue."),
    ]),
    ("editeur", "2 bis · L'éditeur de niveaux", f'Ouvre <a href="{SITE}games/zajko-run-editeur/">{SITE}games/zajko-run-editeur/</a>.', [
        test("ed1", "Dessiner et tester", "Choisir un élément, dessiner, « Tester ». « D'ici » part du milieu de l'écran. La ligne du bas dit ce qui manque ; un clic dessus montre l'endroit."),
        test("ed2", "Partir d'un niveau du jeu", "« Niveaux », puis un des 12 : c'est une copie. La couche « + Ťažké » se dessine à part (jaune : ajouté, rouge : retiré)."),
        test("ed3", "Au téléphone", "Un doigt dessine, deux doigts déplacent et zooment. Est-ce assez précis ?"),
        test("ed4", "Sur la carte SD", "Le .txt dans le dossier zajko-run/, puis gauche depuis le premier niveau. Un fichier abîmé affiche sa raison en orange."),
    ]),
    ("launcher", "2 ter · Le launcher de l'ODROID-GO", "La 1.1 tourne sur la vraie console. Reste la manette Bluetooth de la 1.2.", [
        test("la1", "Installer", "Page « Installer sur l'ODROID-GO », Chrome ou Edge sur un ordinateur, sans effacer. La console redémarre sur la liste des jeux."),
        test("la2", "Wi-Fi depuis le téléphone", "START : scanner le code, choisir le réseau, le catalogue s'affiche."),
        test("la3", "Télécharger et lancer Zajko Run", "A dans le catalogue, puis A et A. Noter la durée de l'installation. La sauvegarde du jeu est-elle toujours là ?"),
        test("la4", "Revenir au launcher", "MENU tenu une seconde dans Zajko Run ; et B tenu en allumant."),
        test("la5", "Un autre .fw", "Un émulateur ou un autre jeu déjà sur la carte s'installe et démarre."),
        test("la7", "Manette Bluetooth", "Dernière ligne de la liste, A. Sur l'ordinateur ou Android, ajouter « Zajko Pad ». Chaque bouton s'allume à l'écran ; essayer Zajko Run et le rallye en version web."),
        test("la8", "Manette : se reconnecter, puis en sortir", "Éteindre et rallumer : elle se reconnecte seule. Puis MENU tenu deux secondes : le launcher revient, et le Wi-Fi marche toujours."),
        test("la6", "Éteindre pendant une installation", "Au rallumage, le launcher revient et permet de recommencer."),
    ]),
    ("ecarts", "3 · Écarts avec le scénario v2 « Circuit fermé »", "À vérifier en jouant : le jeu suit l'ancienne histoire. Noter ce qui doit changer.", [
        do("e1", "Andrea au niveau 1", "Réglé dans le nouveau niveau 1-1 : « Vystupuješ tu. »."),
        do("e2", "Niveau 2 : fontaine et jardinier", "Réglé dans le nouveau niveau 1-2 : plus de jardinier, « Ideme na vlak. »."),
        do("e3", "Pán Orol et les castors", "Réglé dans le nouveau monde 2."),
        do("e4", "Le gardien du refuge et l'orage", "Réglé dans le nouveau monde 3 : il annonce l'orage pour le soir, et l'orage est le niveau suivant."),
        do("e5", "Enchaînement des niveaux", "Réglé : le dernier niveau codé annonce « Deň otvorených dverí », le 5-1."),
        test("e6", "Personnages absents", "Katka, Maťo et Babka n'existent pas dans le jeu de plateforme : les ajouter, ou assumer un jeu parallèle ?"),
    ]),
    ("tech", "4 · Version web et firmware identiques", "Pour qui modifie le code ou les niveaux.", [
        do("t1", "Comparer web et C++", code("web-games/tests/compare_run.sh") + "Résultat attendu : « 0 lignes différentes, 0 captures différentes, son ok ». Il faut g++ et node ≥ 18."),
        do("t2", "Régénérer les données web", code("python3 web-games/tools/export_run.py", "python3 web-games/tools/export_audio.py run") + "À faire après toute modification de esp32/zajko-run/levels ou des images."),
        do("t3", "Compiler le firmware", "Workflow GitHub « Zajko Run (ODROID-GO) » ou " + c("pio run") + " dans esp32/zajko-run ; le .fw sort dans les Artifacts."),
        test("t4", "Console réelle", "Copier ZajkoRun.fw dans /odroid/firmware/ de la carte SD, démarrer en tenant B : le jeu se lance, la sauvegarde marche."),
    ]),
]

RUN["trouble"] = [
    ("Écran noir dans le navigateur", "Toucher ou appuyer sur une touche : le jeu attend un premier geste (son)."),
    ("Les touches ne répondent pas", "Cliquer sur l'écran de jeu pour lui donner le focus."),
    ("Le .fw ne démarre pas", "Utiliser l'environnement odroid-go-idf (par défaut) : la version Arduino plante sans somme MD5."),
    ("compare_run.sh trouve des différences", "Les données web n'ont pas été régénérées : relancer export_run.py."),
]
RUN["limits"] = [
    "Pas de test automatisé de la « jouabilité » : les robots du simulateur vérifient l'identité web/firmware, pas le plaisir de jeu.",
    "Le jeu suit l'ancienne histoire (jardinier, Ždiar…) ; seul le guide « écarts » (section 3) dit ce qui a changé.",
    "Le firmware n'a pas été revu depuis l'arrivée de la v2 du point & click.",
]
RUN["pending"] = [
    "Manette Bluetooth du launcher 1.2 (24 déc.) : écrite sans la console ; l'appairage est le premier point à vérifier.",
    "Voile sur les décors (23 déc.) : les objets ressortent-ils bien sur la vraie console, dont l'écran est moins contrasté ?",
    "Réapparition : rester immobile à un point de passage (3-1, 4-1), on clignote et rien ne nous touche ; bouger, la partie reprend.",
    "6-1 : perdre une vie après chacun des 3 points de passage et vérifier qu'on repart bien d'un toit (deux étaient au-dessus d'un trou jusqu'au 23 déc.).",
    "5-1 et 5-2 : les pièces à conviction (bon de livraison, photo du manomètre) étaient invisibles jusqu'au 23 déc. : vérifier qu'on les voit.",
    "Difficulté : le mode Ľahké (facile) est réglé au jugé et vérifié seulement par le solveur ; la sauvegarde ne garde pas de records en facile.",
    "Mondes 1 à 6 : chronos en or (75, 85, 100, 100, 100, 95, 100, 80, 70 et 80 s) et difficulté à régler après les premiers rapports.",
    "Niveau 1-1 : jamais essayé sur la vraie console. Mondes 5 et 6 : difficulté jugée seulement par le solveur (6-1 et 6-2 : environ 25 s pour la machine ; le 6-2 a 300 s de chrono).",
    "Tableau d'enquête (Tabuľa) à faire avec le monde 1.",
    "Zajko Quest (esp32/zajko-quest, chapitres 1 à 3) : même question, hors de ce guide pour l'instant.",
    "Textes slovaques du jeu à faire relire.",
]
RUN["sessions"] = [SESSION, ("Éditeur de niveaux et launcher ODROID-GO", "https://claude.ai/code/session_017uTLcYZwU5eDV1cRdsqRiN")]

GUIDES = [AV, RUN]


# ---------------------------------------------------------------- rendu
def md(s): return re.sub(r"\*([^*<>]+)\*", r"<i>\1</i>", s)


def render_item(it):
    kind, i, t, d = it
    t, d = md(t), md(d)
    tag = '<span class="tag">test</span> ' if kind == "test" else ""
    pb = (f'<button type="button" class="pb" data-id="{i}" aria-pressed="false">⚠️ Un souci</button>'
          f'<textarea data-note="{i}" rows="2" placeholder="Qu\'as-tu vu ?" aria-label="Description du souci" hidden></textarea>')
    return (f'<li data-item="{i}"><label><input type="checkbox" id="{i}"><span>{tag}<b>{t}</b></span></label>'
            f'<div class="d">{d}</div>{pb}</li>')


def chip(st): return f'<span class="chip {st}">{LABEL[st]}</span>'


def overview(g):
    parts, chapters, now = g["parts"], g["chapters"], g["now"]
    done = sum(1 for _, s, _ in parts if s == "ok")
    n1 = "".join(f'<li>{chip(s)} <b>{html.escape(t)}</b> <span class="soft">{html.escape(d)}</span></li>' for t, s, d in parts)
    n2 = "".join(
        f'<li>{chip(s)} <b>{html.escape(t)}</b><div class="d2">{html.escape(d)}'
        + (f' <span class="soft">· test : {html.escape(tst)}</span>' if tst else "") + "</div></li>"
        for t, s, d, tst in chapters)
    n3 = ""
    for task, subs in now:
        n3 += f"<h4>{html.escape(task)}</h4><ul class='plain'>" + "".join(
            f'<li>{chip(s)} <b>{html.escape(t)}</b><div class="d2">{html.escape(d)}</div></li>' for t, s, d in subs) + "</ul>"
    return f'''<section id="etat"><h2>État des lieux</h2>
<p class="soft">Du plus large au plus précis. {done} grande(s) partie(s) sur {len(parts)} terminée(s).</p>
<details open><summary>① Les grandes lignes</summary><ul class="plain">{n1}</ul></details>
<details><summary>② Partie par partie</summary><ul class="plain">{n2}</ul></details>
<details open><summary>③ Maintenant : quoi faire, dans quelle sous-tâche</summary>{n3}</details>
</section>'''


CSS = """
:root{--bg:#f3f6ef;--card:#fff;--ink:#243b35;--soft:#5f726a;--line:#dbe4d7;--accent:#2f6b52;--warn:#b4530a;--warnbg:#fdebdc;--code:#eaf0e6;--ok:#2f6b52;--wip:#b4730a;--todo:#6b6f80}
@media (prefers-color-scheme:dark){:root{--bg:#121a17;--card:#1b2521;--ink:#e6efe9;--soft:#9db0a7;--line:#31403a;--accent:#7fd0a8;--warn:#ffb375;--warnbg:#43301f;--code:#101714;--ok:#7fd0a8;--wip:#f0c36d;--todo:#a4a8bb}}
*{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
main{max-width:720px;margin:auto;padding:16px} h1{font-size:26px;line-height:1.2} h2{font-size:20px;margin:32px 0 4px} h4{margin:16px 0 4px}
a{color:var(--accent)} [id]{scroll-margin-top:70px} .soft{color:var(--soft)}
.bar{position:sticky;top:0;background:var(--bg);padding:10px 0;z-index:2;border-bottom:1px solid var(--line)}
progress{width:100%;height:10px;accent-color:var(--accent)}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0} nav a{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none}
ol,ul.plain{list-style:none;padding:0}
li[data-item]{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}
ul.plain>li{margin:8px 0} .d2{margin:2px 0 0 0;color:var(--soft);font-size:15px}
li.ok{opacity:.65} li.bad{border-color:var(--warn);background:var(--warnbg)}
details{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 14px;margin:10px 0} summary{cursor:pointer;font-weight:600}
.chip{font-size:11px;text-transform:uppercase;border-radius:6px;padding:1px 6px;border:1px solid;white-space:nowrap}
.chip.ok{color:var(--ok)} .chip.wip{color:var(--wip)} .chip.todo{color:var(--todo)} .chip.skip{color:var(--todo);border-style:dashed}
label{display:flex;gap:12px;cursor:pointer} input[type=checkbox]{width:24px;height:24px;flex:none;accent-color:var(--accent)}
.d{color:var(--soft);margin:4px 0 0 36px;overflow-wrap:anywhere} .tag{font-size:11px;text-transform:uppercase;border:1px solid var(--accent);color:var(--accent);border-radius:6px;padding:1px 5px}
pre{background:var(--code);color:var(--ink);padding:10px;border-radius:8px;overflow-x:auto;font-size:13px} code{background:var(--code);border-radius:4px;padding:0 3px}
button{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:8px 14px;cursor:pointer}
.pb{font-size:13px;margin:8px 0 0 36px;padding:4px 10px} .pb[aria-pressed=true]{border-color:var(--warn);color:var(--warn)}
textarea{width:100%;margin-top:8px;font:inherit;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px}
.hub a.big{display:block;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:12px 0;text-decoration:none;color:var(--ink)}
.hub a.big b{color:var(--accent)}
"""

SCRIPT = """
(function(){
  var KEY="__KEY__", state={};
  try{state=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  var items=[].slice.call(document.querySelectorAll("li[data-item]"));
  function get(id){return state[id]||(state[id]={})}
  function refresh(){
    var done=0,bad=[],todo=[];
    items.forEach(function(li){
      var id=li.dataset.item,s=get(id),title=li.querySelector("b").textContent;
      li.querySelector("input").checked=!!s.ok;li.classList.toggle("ok",!!s.ok&&!s.bad);li.classList.toggle("bad",!!s.bad);
      li.querySelector(".pb").setAttribute("aria-pressed",String(!!s.bad));li.querySelector("textarea").hidden=!s.bad;
      if(s.ok)done++;
      if(s.bad)bad.push("- "+id+" "+title+" : "+(s.note||"(sans détail)"));else if(!s.ok)todo.push(id);
    });
    document.getElementById("count").textContent=done+" / "+items.length+" faits"+(bad.length?" · "+bad.length+" souci(s)":"");
    document.getElementById("progress").value=100*done/items.length;
    document.getElementById("report").value="Rapport de test __NAME__\\nFaits : "+done+"/"+items.length+"\\nSoucis :\\n"+(bad.join("\\n")||"aucun noté")+"\\nPas encore faits : "+(todo.join(", ")||"aucun");
    try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
  }
  items.forEach(function(li){
    var id=li.dataset.item,note=li.querySelector("textarea");
    note.value=get(id).note||"";
    li.querySelector("input").onchange=function(e){get(id).ok=e.target.checked;refresh()};
    li.querySelector(".pb").onclick=function(){get(id).bad=!get(id).bad;refresh()};
    note.oninput=function(){get(id).note=note.value;refresh()};
  });
  document.getElementById("copy").onclick=function(){
    var area=document.getElementById("report"),out=document.getElementById("copied");
    function manual(){area.focus();area.select();out.textContent="Sélectionné : copie-le à la main."}
    try{navigator.clipboard.writeText(area.value).then(function(){out.textContent="Copié."},manual)}catch(e){manual()}
  };
  refresh();
})();
"""


def page(g):
    S = g["sections"]
    nav = '<a href="#etat">État des lieux</a>' + "".join(
        f'<a href="#{a}">{t.split(" · ")[0]} · {t.split(" · ")[1].split(" (")[0]}</a>' for a, t, _, _ in S
    ) + '<a href="#depannage">Dépannage</a><a href="#suspens">Suspens</a>'
    body = "".join(
        f'<section id="{a}"><h2>{t}</h2><p>{intro}</p><ol>{"".join(map(render_item, items))}</ol></section>'
        for a, t, intro, items in S)
    trouble = "".join(f"<li><p><b>{q}</b><br>{a}</p></li>" for q, a in g["trouble"])
    limits = "".join(f"<li>{l}</li>" for l in g["limits"])
    pending = "".join(f"<li>{l}</li>" for l in g["pending"])
    sessions = "".join(f'<li><a href="{u}">{t}</a></li>' for t, u in g["sessions"])
    js = SCRIPT.replace("__KEY__", g["key"]).replace("__NAME__", g["h1"].split(":")[0])
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{g["title"]}</title>
<style>{CSS}</style>
</head>
<body><main>
<p><a href="../">← Guides</a></p>
<h1>{g["h1"]}</h1>
<p>{g["intro"]}</p>
<div class="bar"><span id="count"></span><progress id="progress" max="100" value="0"></progress></div>
<nav aria-label="Parties">{nav}</nav>
{overview(g)}
{body}
<section id="depannage"><h2>Dépannage</h2><ul class="plain">{trouble}</ul></section>
<section><h2>Limites connues</h2><ul>{limits}</ul></section>
<section id="suspens"><h2>Points en suspens</h2><ul>{pending}</ul></section>
<section id="conversations"><h2>Conversations</h2><p>Sessions Claude qui ont modifié ce projet.</p><ul>{sessions}</ul></section>
<section id="rapport"><h2>Mon rapport</h2><p><button type="button" id="copy">Copier le rapport</button> <span id="copied" role="status"></span></p><textarea id="report" rows="8" readonly aria-label="Rapport"></textarea></section>
</main>
<script>{js}</script>
</body></html>
'''


def hub():
    cards = "".join(
        f'<a class="big" href="{g["slug"]}/"><b>{g["h1"].split(":")[0]}</b><br><span class="soft">{len(g["parts"])} grandes parties, '
        f'{sum(1 for _, s, _ in g["parts"] if s == "ok")} terminée(s)</span></a>' for g in GUIDES)
    return f'''<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Guides de test · Zajko Friends</title><style>{CSS}</style></head>
<body><main class="hub"><h1>Guides de test</h1>
<p class="soft">Un guide par jeu : état des lieux, cases à tester, rapport à renvoyer à Claude.</p>
{cards}
<p><a href="../">← Le cours</a></p></main></body></html>
'''


def main():
    out = ROOT / "guide"
    for g in GUIDES:
        d = out / g["slug"]
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(page(g), encoding="utf-8")
        print(g["slug"], len(page(g)))
    (out / "index.html").write_text(hub(), encoding="utf-8")


if __name__ == "__main__":
    main()
