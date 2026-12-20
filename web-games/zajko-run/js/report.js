// Rapport de difficulte (version d'essai seulement) : ou l'on est touche, ou l'on meurt, en combien de temps.
// Tout reste dans ce navigateur ; un bouton copie le texte. Le jeu lui-meme n'est pas modifie : on l'observe.
(function (root) {
  'use strict';
  const R = root.ZajkoRun;
  const KEY = 'zajkorun.rapport.v1';
  // passages des nouveaux niveaux, par case
  const ZONES = { 0: [[0, 'entrée'], [54, 'trottinettes'], [98, 'toits'], [152, 'tram'], [228, 'tour'], [274, 'trous'], [342, 'dernier saut']],
    1: [[0, 'parc'], [58, 'étang de boue'], [104, 'fontaine'], [176, 'vers la gare'], [236, 'quai (train à attraper)'], [290, 'toits du train']],
    2: [[0, 'forêt'], [44, 'torrent'], [94, 'tour aux rondins'], [136, 'les deux chemins'], [198, 'ascenseur'], [236, 'descente']],
    3: [[0, 'lac'], [66, 'chauves-souris'], [118, 'barrage'], [190, 'torrent (sur le tronc)'], [374, 'arrivée']],
    4: [[0, 'pente'], [60, 'vallée'], [90, 'paroi'], [120, 'grand vol'], [210, 'crête aux chamois'], [250, 'descente'], [306, 'dernière montée']],
    5: [[0, 'nuit'], [66, 'lampe'], [150, 'rocher'], [189, 'coulée de boue'], [374, 'matin']],
    6: [[0, 'moutons'], [56, 'premier coq'], [71, 'premier tuyau'], [140, 'lit du ruisseau'], [212, 'tuyau à contre-courant'], [247, 'grilles'], [304, 'bergerie']] };
  // niveau vertical : les passages par hauteur (cases au-dessus du sol)
  const FLOORS = { 7: [[0, 'cours'], [35, 'Maťo et les passerelles'], [77, 'échelle et chauves-souris'], [118, 'derniers toits']] };
  const zone = (lv, x, y) => {
    const tall = FLOORS[lv], tx = tall ? 171 - Math.floor(y / 16) : Math.floor(x / 16), z = tall || ZONES[lv];
    if (!z) return 'case ' + tx;
    let n = z[0][1];
    for (const [a, t] of z) if (tx >= a) n = t;
    return n;
  };
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  class Report {
    constructor(game) {
      this.g = game;
      this.last = game.state();
      this.hp = 0;
      this.d = {};
      try { this.d = JSON.parse(root.localStorage.getItem(KEY)) || {}; } catch (e) { /* rien */ }
    }
    row() {
      const k = this.g.levelIndex_ + (this.g.hard() ? 't' : 'n');
      return this.d[k] || (this.d[k] = { games: 0, over: 0, wins: 0, first: 0, best: 0, played: 0, proof: false, hits: {}, deaths: {} });
    }
    save() { try { root.localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { /* stockage refuse */ } }
    // a appeler apres chaque pas de jeu
    step() {
      const g = this.g, st = g.state(), p = g.player();
      if (st === R.S_PLAY) {
        const r = this.row();
        r.played++;
        if (p.hp < this.hp) { const z = zone(g.levelIndex_, p.x, p.y); r.hits[z] = (r.hits[z] || 0) + 1; }
      }
      this.hp = p.hp;
      if (st === this.last) return;
      const r = this.row();
      if (st === R.S_INTRO && !g.respawn_) r.games++;
      if (st === R.S_DYING) { const z = zone(g.levelIndex_, p.x, p.y); r.deaths[z] = (r.deaths[z] || 0) + 1; }
      if (st === R.S_GAMEOVER) r.over++;
      if (st === R.S_CLEAR) {
        const s = Math.floor(g.levelTime_ / 60);
        r.wins++;
        if (!r.first) r.first = Math.round(r.played / 60);   // tout le temps joue jusqu'a la premiere reussite
        if (!r.best || s < r.best) r.best = s;
        if (g.proof()) r.proof = true;
      }
      this.last = st;
      this.save();
    }
    text() {
      const list = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([z, n]) => `${z} ×${n}`).join(', ') || 'aucun';
      const keys = Object.keys(this.d).sort();
      if (!keys.length) return 'Rien à raconter pour l\'instant : il faut jouer d\'abord !';
      return 'Rapport Zajko Run\n' + keys.map((k) => {
        const r = this.d[k];
        return `\nNiveau ${(parseInt(k, 10) >> 1) + 1}-${parseInt(k, 10) % 2 + 1} (${k.endsWith('t') ? 'Ťažké' : 'normal'})\n`
          + `Parties : ${r.games}, perdues : ${r.over}, réussies : ${r.wins}\n`
          + (r.wins ? `Temps de jeu avant la première réussite : ${clock(r.first)}\nMeilleur temps : ${clock(r.best)}\n`
            : `Temps de jeu : ${clock(Math.round(r.played / 60))}\n`)
          + `Pièce à conviction : ${r.proof ? 'trouvée' : 'pas encore'}\n`
          + `Coups reçus : ${list(r.hits)}\nMorts : ${list(r.deaths)}`;
      }).join('\n');
    }
    clear() { this.d = {}; this.save(); }
  }

  function bootReport(platform) {
    const rep = new Report(platform.game);
    const step = platform.stepOnce.bind(platform);
    platform.stepOnce = () => { step(); rep.step(); };
    const btn = document.createElement('button');
    btn.textContent = 'Rapport';
    const box = document.createElement('div');
    box.id = 'report';
    box.className = 'hidden';
    const pre = document.createElement('pre');
    const copy = document.createElement('button'), wipe = document.createElement('button'), shut = document.createElement('button');
    copy.textContent = 'Copier'; wipe.textContent = 'Effacer'; shut.textContent = 'Fermer';
    box.append(pre, copy, wipe, shut);
    document.getElementById('stage').append(box);
    document.querySelector('header .title').after(btn);
    const show = (on) => { pre.textContent = rep.text(); box.classList.toggle('hidden', !on); copy.textContent = 'Copier'; };
    btn.addEventListener('click', () => {
      if (platform.game.state() === R.S_PLAY) platform.game.state_ = R.S_PAUSE;
      show(box.classList.contains('hidden'));
    });
    shut.addEventListener('click', () => show(false));
    wipe.addEventListener('click', () => { rep.clear(); show(true); });
    copy.addEventListener('click', async () => {
      try { await root.navigator.clipboard.writeText(pre.textContent); copy.textContent = 'Copié'; } catch (e) {
        const r = document.createRange(); r.selectNodeContents(pre);
        const s = root.getSelection(); s.removeAllRanges(); s.addRange(r);
        copy.textContent = 'Sélectionné';
      }
    });
    return rep;
  }
  Object.assign(R, { Report, bootReport });
})(globalThis);
