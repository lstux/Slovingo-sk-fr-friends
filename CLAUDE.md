# Consignes pour les sessions Claude

- Réponses en français, ton détendu (voir les instructions du projet « Slovak »).
- Les guides de test (`guide/aventure/index.html` pour le point & click, `guide/run/index.html` pour Zajko Run, `guide/index.html` pour l'accueil)
  sont **générés** par `python3 tools/guide.py` : modifier le script, pas les pages.
- Quand tu modifies le jeu concerné : mets à jour dans `tools/guide.py` le statut des parties, le bloc « Maintenant » (tâche > sous-tâche > action),
  les cases de test, `pending` et `sessions` (ajoute ta session si elle n'y est pas), puis régénère et commite aussi `guide/`.
- Principe et marche à suivre pour un autre projet : `docs/Guide-de-test-modele.md`.
- Les `.html` sont ignorés par git : `git add -f guide/...`.
