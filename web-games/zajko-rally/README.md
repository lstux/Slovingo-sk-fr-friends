# Zajko Rally — prototype

## Intention

Un petit jeu de rallye arcade en navigateur, pensé d'abord pour être amusant et immédiatement jouable, pas pour simuler fidèlement une voiture de rallye.

- **Pilote :** le joueur conduit une voiture sur une route sinueuse.
- **Copilote :** Andrea, la hase, annonce les virages à venir en slovaque. La synthèse vocale du navigateur est utilisée lorsqu'une voix slovaque est disponible.
- **Décor :** des routes et paysages inspirés de lieux réels de Slovaquie. Le prototype commence volontairement avec un décor forestier procédural, sans illustrations définitives.
- **Cibles :** navigateur desktop et mobile, notamment Android.

## Choix techniques

Le prototype utilise Three.js et WebGL pour construire une petite scène 3D :
- route sinueuse générée par code ;
- voiture et éléments de décor provisoires en géométrie low-poly ;
- caméra en poursuite ;
- commandes clavier et commandes tactiles ;
- vitesse et chronomètre ;
- indications de virage calculées à partir de la courbure de la route.

Les images générées par IA pourront ensuite servir aux textures, aux éléments de décor ou à des arrière-plans. Elles ne remplacent pas le moteur 3D : la route, la conduite, les collisions et la caméra doivent rester des éléments interactifs calculés en temps réel.

## État actuel

C'est un **prototype technique**, pas une version finalisée :
- la voiture et les éléments de décor restent des modèles provisoires ;
- Andrea a maintenant un petit portrait vectoriel original dans le panneau copilote ;
- l'objectif visuel est un contraste entre interface/personnages dessinés et paysages slovaques très réalistes ;
- les panoramas réalistes générés pour les paysages ne sont pas encore intégrés au moteur ;
- Three.js est chargé depuis jsDelivr (connexion Internet nécessaire) ;
- le rendu et les performances sur mobile doivent encore être vérifiés.

## Tester

### Test local

Depuis la racine du dépôt :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite :

```
http://localhost:8000/web-games/zajko-rally/
```

Il faut utiliser un serveur HTTP local plutôt que d'ouvrir directement le fichier HTML.

### Test sur GitHub Pages

Le workflow `.github/workflows/pages.yml` permet un déploiement manuel depuis une branche :

1. Ouvrir **Actions → GitHub Pages**.
2. Cliquer sur **Run workflow**.
3. Choisir la branche à tester dans le champ `content_ref` (par exemple `prototype/zajko-rally`).
4. Laisser `slovingo_ref` sur `main`, sauf besoin particulier.
5. Lancer le workflow et attendre la fin du job **deploy**.
6. Ouvrir l'URL publiée, puis ajouter `games/zajko-rally/`.

**Attention :** ce déploiement manuel remplace le contenu du site GitHub Pages actuellement publié. Il faut donc éviter de le lancer si une autre publication est en cours ou si l'on souhaite conserver le site public inchangé. Pour un aperçu isolé, il faudra ensuite prévoir un environnement de prévisualisation séparé.
