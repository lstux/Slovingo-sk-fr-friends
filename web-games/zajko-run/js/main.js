(function (root) {
  'use strict';
  const C = root.ZajkoCommon, R = root.ZajkoRun;
  // Le jeu s'appelait « Zajka » : on recopie une fois les anciennes cles du navigateur
  // (sauvegarde, volume) vers les nouvelles, pour ne pas perdre les parties en cours.
  try {
    for (const [o, n] of [['zajkarun', 'zajkorun'], ['zajkarun.volume', 'zajkorun.volume']]) {
      const v = root.localStorage.getItem(o);
      if (v !== null && root.localStorage.getItem(n) === null) root.localStorage.setItem(n, v);
    }
  } catch (e) { /* stockage refuse */ }
  const assets = R.buildAssets(root.ZR_DATA);
  const audio = new C.Audio(root.ZR_AUDIO, 2);
  const game = new R.Game(assets);
  // les niveaux de l'editeur (web-games/zajko-run-editeur), gardes dans ce navigateur.
  // C'est l'equivalent du dossier zajko-run/ de la carte SD sur la console.
  const params = new URLSearchParams(root.location.search);
  let files = [];
  try { files = JSON.parse(root.localStorage.getItem('zajkorun.niveaux') || '[]'); } catch (e) { /* stockage refuse */ }
  if (!Array.isArray(files)) files = [];
  let essai = null;   // le bouton « Tester » de l'editeur : { file, text, mode } dans l'adresse, apres le #
  if (params.has('essai-niveau')) {
    try { essai = JSON.parse(decodeURIComponent(root.location.hash.slice(1))); } catch (e) { /* adresse abimee : le jeu normal */ }
  }
  if (essai) files = [essai];
  game.setCustom(R.Niveau.customList(files, assets));
  game.begin(audio, essai ? new C.MemoryStorage() : new C.BrowserStorage('zajkorun'));
  game.applySavedDiff();
  if (essai) {
    game.selectLevel(-1);
    if (essai.mode === 'tazke') game.selectHard(true); else game.selectEasy(essai.mode === 'facile');
    game.begin(audio);
  }
  const platform = C.boot({ game, audio, volumeKey: 'zajkorun.volume' });
  // version d'essai (?essai dans l'adresse, ou page fabriquee par tools/bundle_run.py) : rapport de difficulte
  if (root.ZR_ESSAI || /[?&]essai(?![-\w])/.test(root.location.search)) R.bootReport(platform);
})(globalThis);
