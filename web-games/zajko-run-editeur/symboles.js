// La palette de l'editeur : chaque symbole des fichiers de niveaux, rangé par famille.
(function (root) {
  'use strict';
  root.ZR_SYMBOLES = [
    ['Terrain', [
      ['#', 'Sol'], ['B', 'Bloc'], ['?', 'Bloc bonus', 'Se cogne par en dessous.'], ['=', 'Corniche', 'On la traverse par en dessous.'],
      ['H', 'Échelle'], ['X', 'Sol qui cède', "S'effondre quand on reste dessus."], ['^', 'Pointes', 'Dans le vide, elles deviennent un fil électrique.'], ['~', 'Eau, boue'],
    ]],
    ['Repères', [
      ['S', 'Départ', 'Un seul par niveau, avec du sol dessous.'], ['C', 'Point de passage', 'Avec du sol dessous.'], ['F', 'Arrivée'],
      ['i', 'Panneau', 'Affiche le conseil des réglages.'], ['|', 'Butée invisible', 'Fait demi-tour aux passerelles et aux bêtes.'],
    ]],
    ['À ramasser', [
      ['o', 'Medovník'], ['b', "Bouteille d'eau", 'Rend un cœur.'], ['D', 'Pièce à conviction', 'Une par niveau, bien cachée.'], ['d', 'Caneton'],
    ]],
    ['Secrets', [
      ['x', 'Faux mur', 'Dessiné comme le sol, on le traverse.'], ['O', 'Medovník caché', 'Dans un faux mur.'], ['u', 'Bloc caché', "Invisible jusqu'à ce qu'on le cogne."],
    ]],
    ['Ennemis', [
      ['p', 'Pigeon'], ['q', 'Plongeur', 'Pigeon perché qui plonge (drone au datacentre).'], ['w', 'Guêpe'], ['s', 'Écureuil'], ['f', 'Grenouille', "Posée dans l'eau, elle en jaillit."],
      ['n', 'Chauve-souris'], ['a', 'Chamois'], ['j', 'Corbeau voleur'], ['h', 'Coq'], ['2', 'Robot aspirateur', 'On ne lui saute pas dessus.'],
      ['1', 'Caméra', 'Au plafond ; son faisceau balaie la salle.'], ['3', 'Le monsieur', 'Court derrière nous.'], ['Z', 'Le monsieur et sa lampe'],
      ['K', 'Trottinettes', 'La zone fait 24 cases vers la droite.'], ['L', 'Rondins', "Point de départ."], ['r', 'Chute de pierres'],
    ]],
    ['Mécanismes', [
      ['P', 'Ressort'], ['M', 'Passerelle', 'Va et vient entre deux butées.'], ['V', 'Ascenseur'], ['T', 'Tram'], ['Y', 'Tram express', 'Part quand on monte dessus.'],
      ['J', 'Jet', 'Propulse vers le haut.'], ['c', 'Castor', 'Sa queue nous propulse.'], ['m', 'Mouton', 'On rebondit très haut sur son dos.'], ['t', 'Maťo', 'Il lance depuis une planche === deux lignes au-dessus.'],
      ['U', 'Tronc', 'Descend le torrent avec nous.'], ['Q', 'Cachette', 'On se cache derrière.'], ['I', 'Plaque OPTIKA', "BAS pour l'ouvrir."], ['v', 'Vanne', 'Ouvre les grilles, coupe les jets.'], ['N', 'Grille', '4 cases de haut.'],
      ['y', "Colonne d'air", 'Soulève Andrea.'], ['z', 'Rafales ←'], ['>', 'Vent →'], ['<', 'Aspiration ←'], ['E', 'Courant →', '8 cases.'], ['A', 'Courant ←', '8 cases.'],
      ['W', 'Train', "Dernière voiture ici ; la locomotive sert d'arrivée. Un seul par niveau."], ['G', 'Départ du train', 'Il démarre quand on passe ce repère.'],
      ['g', 'Début de la boue', 'La coulée part quand on passe.'], ['e', 'Fin de la boue'],
    ]],
    ['Décor', [['l', 'Décor 1', 'Banc, fougère… selon le décor.'], ['k', 'Décor 2', 'Fleurs, souche… selon le décor.'], ['R', 'Refuge']]],
  ];
})(globalThis);
