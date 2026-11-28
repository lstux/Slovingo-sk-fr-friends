# Modèle de guide de test (à réutiliser sur d'autres projets)

Idée reprise de HomePlanner (`tools/guide.py` → `web/guide/index.html`), ici avec un **état des lieux** en tête de page.
Exemples dans ce dépôt : `tools/guide.py` génère `guide/aventure/` (point & click) et `guide/run/` (Zajko Run).

## Ce qu'on demande à Claude

> Fais-moi un guide de test pour [tout le projet | la sous-partie X], sur le modèle de `docs/Guide-de-test-modele.md` :
> une page HTML générée par un script, que je coche depuis mon téléphone, avec l'état des lieux du plus large au plus précis,
> les tests à faire, et ce qu'il faut faire ensuite (quelle sous-tâche de quelle tâche).

Pour une sous-partie, préciser laquelle : le guide ne contient alors que son état des lieux, ses tests et ses suspens
(c'est ce qu'on a fait pour « le point & click » et « Zajko Run », deux guides séparés d'un même dépôt).

## Ce que contient la page

1. **État des lieux en trois niveaux**, repliables :
   - ① *grandes lignes* : 5 à 8 grandes parties avec un statut (fait / en cours / à faire / plus tard) ;
   - ② *partie par partie* : chaque chapitre, niveau ou module, ce qu'il contient, et quel test le couvre ;
   - ③ *maintenant* : la tâche en cours, **ses sous-tâches numérotées** (7.1, 7.2…), et pour chacune l'action concrète et qui la fait (« Eric : … », « Claude : … »).
2. **Sections de cases**, une par partie du projet. Deux sortes de cases :
   - *à faire* : une action (installer, lancer une commande) ;
   - *à tester* : un résultat attendu, écrit pour quelqu'un qui n'a pas lu le code.
   Chaque case a un titre court (en gras) et un détail. Une partie peut s'arrêter n'importe où sans bloquer les suivantes.
3. **Un bouton « ⚠️ Un souci » par case**, avec une zone de texte.
4. **Une barre de progression** collante ; les coches restent dans le navigateur (`localStorage`, une clé par guide).
5. **Un rapport copiable** (faits, soucis, pas encore faits) qu'on colle à Claude pour qu'il corrige.
6. **Dépannage**, **limites connues**, **points en suspens** (ce qui est ouvert, retiré dès que c'est réglé), **conversations** (liens des sessions Claude).

## Règles de fonctionnement

- La page est **générée** : on modifie `tools/guide.py`, jamais le HTML, puis `python3 tools/guide.py`.
- À chaque modification du projet, Claude met à jour : le statut des parties, le bloc « Maintenant », les cases (ajoute celles de ce qu'il vient de faire, retire les obsolètes), les suspens, et ajoute sa session aux conversations.
- Un ID de case ne change jamais (les coches s'y accrochent). Une case obsolète se supprime, une case modifiée garde son ID seulement si elle teste toujours la même chose.
- Pas de données personnelles réelles dans le dépôt public.
- Publication : le dossier `guide/` est copié tel quel par le workflow Pages (`/guide/` sur le site).

## Pour lancer un nouveau guide

1. Copier `tools/guide.py` (ou garder le même et ajouter un dictionnaire à `GUIDES`).
2. Remplir `parts` (niveau ①), `chapters` (②), `now` (③), `sections`, `trouble`, `limits`, `pending`, `sessions`.
3. Ajouter dans `CLAUDE.md` la consigne de mise à jour (voir celui de ce dépôt).
4. Générer, ouvrir la page sur un téléphone, vérifier que les coches et le rapport marchent.
