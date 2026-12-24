// Editeur de niveaux de Zajko Run. La carte est dessinee par le vrai moteur du jeu (Game.drawWorld),
// par morceaux de 320 x 240 : ce qu'on voit est ce qu'on aura sur la console.
(function (root) {
  'use strict';
  const C = root.ZajkoCommon, R = root.ZajkoRun, N = R.Niveau;
  const $ = (id) => document.getElementById(id);
  const TILE = 16, W = C.SCREEN_W, H = C.SCREEN_H, KEY = 0xF81F;   // KEY : couleur « rien ici », remplacee par le ciel
  const LIB = 'zajkorun.niveaux', DRAFT = 'zajkorun.editeur';

  // ------------------------------------------------------------ moteur, sans les fonds (dessines a part)
  const A = R.buildAssets(root.ZR_DATA);
  const blank = { w: 1, h: 1, pal: new Uint16Array(1), px: new Uint8Array(1), mirror: 0 };
  const bare = {};
  for (const k in A.themes) bare[k] = { ...A.themes[k], far: blank, mid: blank };
  const mute = { music() {}, play() {}, volume: () => 0, setVolume() {} };
  const game = new R.Game({ ...A, levels: A.levels.map((l, i) => ({ ...l, theme: bare[root.ZR_DATA.levels[i].theme] })) });
  const lut = C.makePaletteLUT();
  const fb = new Uint16Array(W * H), band = new C.Band(fb, 0, H);

  let beams = false;
  function loadGame(l, hard) {
    beams = (l.rows.join('') + (l.hardRows || []).join('')).search(/[1Z]/) >= 0;
    game.setCustom([{ file: '', def: { ...l, theme: bare[l.theme], npc: l.npc ? A['spr_' + l.npc] : null }, error: '' }]);
    game.audio_ = mute;
    game.hard_ = !!hard;
    game.startLevel(-1, true);
    game.state_ = R.S_INTRO;   // les personnages au depart, rien ne bouge
    game.frame_ = 0;
  }
  // dessine la vue en RGBA. Les faisceaux (camera, lampe) eclaircissent ce qu'il y a dessous : sur deux couleurs
  // « rien ici » differentes ils different aussi, c'est ainsi qu'on les reconnait pour les rendre translucides.
  const KEY2 = 0x07E0, fb2 = new Uint16Array(W * H);
  function rgba(x, y, beams) {
    game.camX_ = x; game.camY_ = y;
    if (beams) { fb.fill(KEY2); game.drawWorld(band); fb2.set(fb); }
    fb.fill(KEY); game.drawWorld(band);
    const o = new Uint32Array(W * H);
    for (let i = 0; i < o.length; i++) o[i] = fb[i] === KEY ? 0 : beams && fb[i] !== fb2[i] ? 0x70B0FFFF : lut[fb[i]];
    return o;
  }
  function renderAt(x, y) {
    const px = rgba(x, y, beams);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'), im = ctx.createImageData(W, H);
    new Uint32Array(im.data.buffer).set(px);
    ctx.putImageData(im, 0, 0);
    return c;
  }
  function imageCanvas(im) {   // Image8 -> canvas (le reflet compris, pour les fonds qui bouclent)
    const w = im.mirror ? im.w * 2 : im.w, c = document.createElement('canvas'); c.width = w; c.height = im.h;
    const ctx = c.getContext('2d'), d = ctx.createImageData(w, im.h), o = new Uint32Array(d.data.buffer);
    for (let y = 0; y < im.h; y++) for (let x = 0; x < w; x++) {
      const i = im.px[y * im.w + (x < im.w ? x : w - 1 - x)];
      if (i) o[y * w + x] = lut[im.pal[i]];
    }
    ctx.putImageData(d, 0, 0);
    return c;
  }
  const backs = {};
  function back(theme) {
    return backs[theme] || (backs[theme] = { far: imageCanvas(A.themes[theme].far), mid: imageCanvas(A.themes[theme].mid) });
  }

  // ------------------------------------------------------------ etat
  let lv, file, undo = [], redo = [], dirty = false;
  let tool = 'pen', sym = '#', stamp = null, layer = 0, zoom = 2, ox = 0, oy = 0;
  let chunks = new Map(), sel = null, hover = null, problem = null;
  const cv = $('cv'), ctx = cv.getContext('2d');

  function blankLevel() {
    const w = 120, h = 20, rows = [];
    for (let y = 0; y < h; y++) rows.push(y >= h - 2 ? '#'.repeat(w) : ' '.repeat(w));
    rows[h - 3] = '   S' + ' '.repeat(w - 10) + 'F     ';
    return { name: 'Môj level', subtitle: '', hint: 'Ahoj!', tip: '', next: '', theme: 'kosice', npc: '', music: 0, weather: 0, light: 0,
      gold: 0, cave: 0, flood: 0, limit: 0, comments: [], w, h, rows, hardRows: null };
  }
  const readLib = () => { try { const l = JSON.parse(root.localStorage.getItem(LIB) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  let storageOk = true;
  function writeLib(list) { try { root.localStorage.setItem(LIB, JSON.stringify(list)); storageOk = true; } catch (e) { storageOk = false; } }
  function save() {   // chaque changement est garde dans « Mes niveaux », que le jeu web propose aussi
    const list = readLib(), i = list.findIndex((f) => f.file === file), entry = { file, text: N.serialize(lv) };
    if (i < 0) list.push(entry); else list[i] = entry;
    writeLib(list);
    try { root.localStorage.setItem(DRAFT, file); } catch (e) { /* stockage refuse */ }
  }
  function freeName(base) {
    const used = new Set(readLib().map((f) => f.file));
    let n = base + '.txt';
    for (let i = 2; used.has(n); i++) n = `${base}_${i}.txt`;
    return n;
  }
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 30) || 'niveau';

  function open(level, name) {
    lv = level; file = name; undo = []; redo = []; dirty = false; layer = 0; stamp = null; sel = null;
    refreshSettings();
    rebuildPalette();
    changed(false);
    const s = findS();
    resize();
    ox = Math.max(0, (s ? s.x * TILE : 0) - 60); oy = 1e9; clampView();
    draw();
  }
  function findS() {
    for (let y = 0; y < lv.h; y++) { const x = lv.rows[y].indexOf('S'); if (x >= 0) return { x, y }; }
    return null;
  }
  // avant un changement : on garde l'etat (les lignes sont des chaines, une copie legere suffit)
  const copyOf = () => ({ ...lv, rows: lv.rows.slice(), hardRows: lv.hardRows && lv.hardRows.slice() });
  function remember() { undo.push(copyOf()); if (undo.length > 300) undo.shift(); redo = []; }
  function changed(keep = true) {
    chunks.clear();
    loadGame(lv, layer);
    if (keep) { dirty = true; save(); }
    problem = N.check(lv);
    $('status').textContent = problem ? `⚠ ${problem.error}${problem.hard ? ' (Ťažké)' : ''}` : storageOk ? '✓ Jouable' : '✓ Jouable, mais non enregistré : télécharge le .txt';
    $('status').classList.toggle('bad', !!problem);
    $('b-undo').disabled = !undo.length; $('b-redo').disabled = !redo.length;
    if (document.activeElement !== $('f-name')) $('f-name').value = lv.name;
    for (const b of document.querySelectorAll('[data-layer]')) b.classList.toggle('on', +b.dataset.layer === layer);
    draw();
  }
  function step(from, to) {
    if (!from.length) return;
    to.push(copyOf()); const t = lv.theme; lv = from.pop();
    if (lv.theme !== t) rebuildPalette();
    refreshSettings(); changed(); clampView();
  }

  // ------------------------------------------------------------ dessin de la carte
  const setChar = (s, x, c) => s.slice(0, x) + c + s.slice(x + 1);
  function put(x, y, c) {
    if (x < 0 || y < 0 || x >= lv.w || y >= lv.h) return;
    if (!layer) {
      if (c === 'S') lv.rows = lv.rows.map((r) => r.replace(/S/g, ' '));
      lv.rows[y] = setChar(lv.rows[y], x, c);
      return;
    }
    if (!lv.hardRows) lv.hardRows = lv.rows.map((r) => ' '.repeat(r.length));
    if (c === 'S') {   // un seul depart aussi en Tazke : celui de la carte est efface dans cette couche
      lv.hardRows = lv.hardRows.map((r) => r.replace(/S/g, ' '));
      lv.rows.forEach((r, j) => { const i = r.indexOf('S'); if (i >= 0) lv.hardRows[j] = setChar(lv.hardRows[j], i, '.'); });
    }
    // meme chose que la carte : rien a changer ; vide : '.' efface la case de la carte
    const base = lv.rows[y][x];
    lv.hardRows[y] = setChar(lv.hardRows[y], x, c === base ? ' ' : c === ' ' ? '.' : c);
  }
  function paint(x, y, erase) {
    if (erase) return put(x, y, ' ');
    if (!stamp) return put(x, y, sym);
    stamp.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  const cellHere = (x, y) => N.cellAt(lv, x, y, layer);

  // ------------------------------------------------------------ vue
  const vw = () => cv.clientWidth / zoom, vh = () => cv.clientHeight / zoom;
  function clampView() {
    const mx = lv.w * TILE - vw(), my = lv.h * TILE - vh();
    ox = mx < 0 ? mx / 2 : Math.min(Math.max(ox, 0), mx);
    oy = my < 0 ? my / 2 : Math.min(Math.max(oy, 0), my);
  }
  function setZoom(z, px = cv.clientWidth / 2, py = cv.clientHeight / 2) {
    z = Math.min(6, Math.max(0.5, z));
    const wx = ox + px / zoom, wy = oy + py / zoom;
    zoom = z; ox = wx - px / z; oy = wy - py / z;
    $('z-val').textContent = Math.round(z * 100) + ' %';
    clampView(); draw();
  }
  let queued = false;
  function draw() { if (!queued) { queued = true; root.requestAnimationFrame(() => { queued = false; render(); }); } }
  // symboles que le jeu ne dessine pas (ou pas tout de suite) : on montre leur lettre
  const GHOST = new Set('|GgeKLrxOuz><yEA3Nf');
  function render() {
    if (!lv) return;
    const dpr = root.devicePixelRatio || 1, z = zoom * dpr, PW = lv.w * TILE, PH = lv.h * TILE;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b0b12'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(z, 0, 0, z, Math.round(-ox * z), Math.round(-oy * z));
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, PW, PH); ctx.clip();
    const b = back(lv.theme), x0 = Math.max(0, ox), y0 = Math.max(0, oy), x1 = Math.min(PW, ox + vw()), y1 = Math.min(PH, oy + vh());
    const ground = PH - 2 * TILE, sky = b.far.getContext('2d').getImageData(1, 0, 1, 1).data;
    ctx.fillStyle = `rgb(${sky[0]},${sky[1]},${sky[2]})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (const [im, y] of [[b.far, Math.max(0, PH - H - TILE)], [b.mid, ground - b.mid.height]])
      for (let x = Math.floor(x0 / im.width) * im.width; x < x1; x += im.width) ctx.drawImage(im, x, y);
    ctx.fillStyle = '#ffffff24'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);   // un voile : les objets ressortent
    for (let cy = Math.floor(y0 / H) * H; cy < y1; cy += H) for (let cx = Math.floor(x0 / W) * W; cx < x1; cx += W) {
      const k = cx + ',' + cy;
      if (!chunks.has(k)) chunks.set(k, renderAt(cx, cy));
      ctx.drawImage(chunks.get(k), cx, cy);
    }
    // zones : vent, air, courants
    ctx.lineWidth = 1 / zoom * 1.5; ctx.strokeStyle = '#7fe3ff'; ctx.setLineDash([4, 3]);
    for (let i = 0; i < game.nent_; i++) {
      const e = game.ent_[i];
      if (e.type === R.E_WIND || e.type === R.E_UPDRAFT || e.type === R.E_FLOW) ctx.strokeRect(e.x, e.y, e.w, e.h);
      if (e.type === R.E_SCOOTSPAWN) ctx.strokeRect(e.baseX, e.baseY - TILE, 24 * TILE, 2 * TILE);
    }
    ctx.setLineDash([]);
    const tx0 = Math.floor(x0 / TILE), tx1 = Math.ceil(x1 / TILE), ty0 = Math.floor(y0 / TILE), ty1 = Math.ceil(y1 / TILE);
    const all = $('c-sym').checked;
    ctx.font = 'bold 11px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let y = ty0; y < ty1; y++) for (let x = tx0; x < tx1; x++) {
      if (layer && lv.hardRows && lv.hardRows[y][x] !== ' ') {
        ctx.fillStyle = lv.hardRows[y][x] === '.' ? '#ff503066' : '#ffd04055'; ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
      const c = cellHere(x, y);
      if (c === ' ' || !(GHOST.has(c) || (all && c !== '#'))) continue;
      ctx.fillStyle = '#14141fb0'; ctx.fillRect(x * TILE + 2, y * TILE + 2, 12, 12);
      ctx.fillStyle = '#ffe08a'; ctx.fillText(c, x * TILE + 8, y * TILE + 8.5);
    }
    if ($('c-grid').checked && zoom >= 1) {
      ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = 1 / zoom; ctx.beginPath();
      for (let x = tx0; x <= tx1; x++) { ctx.moveTo(x * TILE, y0); ctx.lineTo(x * TILE, y1); }
      for (let y = ty0; y <= ty1; y++) { ctx.moveTo(x0, y * TILE); ctx.lineTo(x1, y * TILE); }
      ctx.stroke();
    }
    ctx.restore();
    ctx.lineWidth = 2 / zoom;
    const box = (r, col) => { ctx.strokeStyle = col; ctx.strokeRect(r.x * TILE, r.y * TILE, r.w * TILE, r.h * TILE); };
    if (sel) box(sel, '#ffe08a');
    else if (hover && tool !== 'pan') box({ x: hover.x, y: hover.y, w: stamp && tool === 'pen' ? stamp[0].length : 1, h: stamp && tool === 'pen' ? stamp.length : 1 }, '#ffffff');
    if (problem && problem.x !== undefined) box({ x: problem.x, y: problem.y, w: 1, h: 1 }, '#ff5030');
  }
  function resize() {
    const dpr = root.devicePixelRatio || 1;
    cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr);
    if (lv) { clampView(); draw(); }
  }
  new ResizeObserver(resize).observe($('view'));

  // ------------------------------------------------------------ souris, doigts
  const fingers = new Map();
  let act = null, space = false;
  const at = (e) => { const r = cv.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
  const cell = (p) => ({ x: Math.floor((ox + p.px / zoom) / TILE), y: Math.floor((oy + p.py / zoom) / TILE) });
  const rectOf = (a, b) => {
    const x0 = Math.max(0, Math.min(a.x, b.x)), y0 = Math.max(0, Math.min(a.y, b.y));
    return { x: x0, y: y0, w: Math.min(lv.w - 1, Math.max(a.x, b.x)) - x0 + 1, h: Math.min(lv.h - 1, Math.max(a.y, b.y)) - y0 + 1 };
  };
  function line(a, b, f) {   // toutes les cases entre deux points : un trait rapide ne laisse pas de trous
    const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    for (let i = n ? 1 : 0; i <= n; i++) f(Math.round(a.x + (b.x - a.x) * i / (n || 1)), Math.round(a.y + (b.y - a.y) * i / (n || 1)));
  }
  function cancelStroke() {   // un second doigt arrive : ce n'etait pas un trait
    if (act && act.kind === 'draw') { lv = undo.pop(); changed(); }
    act = null; sel = null;
  }
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    const p = at(e), c = cell(p);
    fingers.set(e.pointerId, p);
    if (fingers.size === 2) { cancelStroke(); act = { kind: 'pinch' }; return; }
    if (fingers.size > 2) return;
    if (tool === 'pan' || space || e.button === 1) { act = { kind: 'pan' }; return; }
    if (e.altKey) { if (c.x >= 0 && c.y >= 0 && c.x < lv.w && c.y < lv.h && cellHere(c.x, c.y) !== ' ') pick(cellHere(c.x, c.y)); return; }
    const erase = tool === 'erase' || e.button === 2;
    if (tool === 'copy' || (tool === 'rect' && e.button !== 2)) { act = { kind: tool, from: c }; sel = rectOf(c, c); draw(); return; }
    remember();
    act = { kind: 'draw', erase, last: c };
    // un tampon ou un objet se pose ; le terrain se peint en glissant
    paint(c.x, c.y, erase);
    changed();
  });
  cv.addEventListener('pointermove', (e) => {
    const p = at(e), old = fingers.get(e.pointerId), c = cell(p);
    hover = c;
    $('pos').textContent = c.x >= 0 && c.y >= 0 && c.x < lv.w && c.y < lv.h ? `${c.x}, ${c.y}` : '';
    if (!old || !act) { draw(); return; }
    if (act.kind === 'pinch') {
      const other = [...fingers].find(([id]) => id !== e.pointerId);
      if (!other) return;
      const q = other[1], d0 = Math.hypot(old.px - q.px, old.py - q.py), d1 = Math.hypot(p.px - q.px, p.py - q.py);
      ox -= (p.px - old.px) / 2 / zoom; oy -= (p.py - old.py) / 2 / zoom;
      fingers.set(e.pointerId, p);
      setZoom(zoom * (d0 > 10 ? d1 / d0 : 1), (p.px + q.px) / 2, (p.py + q.py) / 2);
      return;
    }
    fingers.set(e.pointerId, p);
    if (act.kind === 'pan') { ox -= (p.px - old.px) / zoom; oy -= (p.py - old.py) / zoom; clampView(); }
    else if (act.kind === 'draw') {
      if (c.x !== act.last.x || c.y !== act.last.y) {
        if (act.erase || !stamp) { line(act.last, c, (x, y) => paint(x, y, act.erase)); changed(); }
        act.last = c;
      }
    } else sel = rectOf(act.from, c);
    draw();
  });
  function up(e) {
    fingers.delete(e.pointerId);
    if (!act || fingers.size) return;
    const a = act, s = sel;
    act = null; sel = null;
    if (e.type === 'pointercancel' || !s || s.w < 1 || s.h < 1) { draw(); return; }
    if (a.kind === 'rect') {
      remember();
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) put(x, y, sym);
      changed();
    } else if (a.kind === 'copy') {
      stamp = [];
      for (let y = s.y; y < s.y + s.h; y++) { let r = ''; for (let x = s.x; x < s.x + s.w; x++) r += cellHere(x, y); stamp.push(r.replace(/S/g, ' ')); }   // le depart reste unique
      setTool('pen', true);
      $('hint').textContent = `Morceau copié (${s.w} × ${s.h}) : clique pour le poser. Choisis un élément pour revenir au dessin.`;
      draw();
    }
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { hover = null; $('pos').textContent = ''; draw(); });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = at(e);
    if (e.ctrlKey || e.metaKey) { setZoom(zoom * Math.exp(-e.deltaY / 300), p.px, p.py); return; }
    const side = e.shiftKey || lv.h * TILE <= vh() + 1;   // toute la hauteur est visible : la molette avance dans le niveau
    ox += (side && !e.deltaX ? e.deltaY : e.deltaX) / zoom; oy += (side ? 0 : e.deltaY) / zoom;
    clampView(); draw();
  }, { passive: false });
  root.addEventListener('keydown', (e) => {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
    if (!$('play').hidden || $('lib').open) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); if (k === 'y' || e.shiftKey) step(redo, undo); else step(undo, redo); }
    else if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); download(); }
    else if (e.code === 'Space' && e.target === cv) { e.preventDefault(); space = true; cv.classList.add('pan'); }
    else if (e.target === cv && /^Arrow/.test(e.key)) {
      e.preventDefault(); ox += { ArrowLeft: -64, ArrowRight: 64 }[e.key] || 0; oy += { ArrowUp: -64, ArrowDown: 64 }[e.key] || 0; clampView(); draw();
    }
  });
  root.addEventListener('keyup', (e) => { if (e.code === 'Space') { space = false; cv.classList.toggle('pan', tool === 'pan'); } });

  // ------------------------------------------------------------ palette
  function icon(c) {
    if (c === 'S') return crop(() => { game.state_ = R.S_INTRO; });
    return crop(() => { game.state_ = R.S_TITLE; });
    function crop(setup) {
      const rows = Array.from({ length: 15 }, () => ' '.repeat(20));
      rows[10] = setChar(rows[10], 8, c);
      if (c === '^') rows[11] = setChar(rows[11], 8, '#');
      loadGame({ ...blankLevel(), theme: lv.theme, w: 20, h: 15, rows, hardRows: null }, 0);
      if (c !== 'S') { game.p_.x = -999; }
      setup();
      const px = rgba(0, 0, beams);
      const yMax = c === 'U' ? 200 : 176;
      let x0 = 999, y0 = 999, x1 = -1, y1 = -1;
      for (let y = 40; y < yMax; y++) for (let x = 60; x < 260; x++) if (px[y * W + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) return null;
      x1 = Math.min(x1, x0 + 71);
      const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement('canvas');
      o.width = w; o.height = h;
      const g = o.getContext('2d'), im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = px[(y + y0) * W + x + x0];
      g.putImageData(im, 0, 0);
      const k = Math.min(3, 44 / w, 44 / h);
      o.style.width = Math.round(w * k) + 'px'; o.style.height = Math.round(h * k) + 'px';
      return o;
    }
  }
  function rebuildPalette() {
    const pal = $('palette'); pal.textContent = '';
    for (const [title, items] of root.ZR_SYMBOLES) {
      const s = document.createElement('section'), h = document.createElement('h2'), g = document.createElement('div');
      h.textContent = title; g.className = 'items';
      for (const [c, name, help] of items) {
        const b = document.createElement('button'), im = '|xOu'.includes(c) ? null : icon(c);
        b.dataset.sym = c; b.title = name + '.' + (help ? ' ' + help : ''); b.setAttribute('aria-label', name);
        if (!im && 'H~'.includes(c)) b.title += ' Pas dessiné dans ce décor.';
        if (im) { b.append(im); const i = document.createElement('i'); i.textContent = c; b.append(i); }
        else { const t = document.createElement('b'); t.textContent = c; b.append(t); }
        b.onclick = () => pick(c);
        g.append(b);
      }
      s.append(h, g); pal.append(s);
    }
    pick(sym, true);
  }
  function pick(c, quiet) {
    sym = c; stamp = null;
    for (const b of document.querySelectorAll('#palette button')) b.classList.toggle('on', b.dataset.sym === c);
    const it = root.ZR_SYMBOLES.flatMap((g) => g[1]).find((i) => i[0] === c);
    if (it) $('hint').textContent = it[1] + (it[2] ? ' : ' + it[2] : '');
    if (!quiet && tool !== 'rect') setTool('pen');
  }
  function setTool(t, keep) {
    tool = t; if (!keep) stamp = null;
    for (const b of document.querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === t);
    cv.classList.toggle('pan', t === 'pan');
    draw();
  }

  // ------------------------------------------------------------ reglages
  const FIELDS = [
    ['subtitle', 'Sous-titre', 'text'], ['hint', "Phrase dite à l'arrivée", 'text'], ['tip', 'Conseil des panneaux « i »', 'text'],
    ['theme', 'Décor', { kosice: 'Košice', sucho: 'Košice à sec', raj: 'Slovenský raj', tatry: 'Tatras', udolie: 'Vallée', povoden: 'Vallée, la crue', data: 'Datacentre', cerpadla: 'Salle des pompes', bratislava: 'Bratislava', hrad: 'Château, la nuit' }],
    ['npc', "Qui attend à l'arrivée", { '': 'Andrea', orol: 'Pán Orol', bobor: 'Castor', gazda: 'Gardien du refuge', katka: 'Katka', marek: 'Marek', marek2: 'Marek (pompes)', hotesse: 'Hôtesse', gab: 'Gab' }],
    ['music', 'Musique', { 0: '1 · Košice', 1: '2 · Raj', 2: '3 · Tatras', 3: '4 · La crue', 4: '5 · Datacentre' }],
    ['weather', 'Météo', { 0: 'Beau temps', 1: 'Orage qui monte', 2: 'Pluie vers la fin', 3: 'Orage' }],
    ['light', 'Lumière', { 0: 'Jour', 1: 'Soir', 2: 'Nuit noire (avec un orage)' }],
    ['gold', 'Chrono en or (s)', 'number', 999], ['limit', 'Temps limite (s)', 'number', 999],
  ];
  function refreshSettings() {
    const box = $('settings'); box.textContent = '';
    const title = (t) => { const h = document.createElement('h2'); h.textContent = t; box.append(h); };
    const field = (label, el, to = box) => { const l = document.createElement('label'); l.textContent = label; l.append(el); to.append(l); };
    const two = () => { const d = document.createElement('div'); d.className = 'two'; box.append(d); return d; };
    const number = (v, max, f) => {
      const i = document.createElement('input'); i.type = 'number'; i.min = 0; i.max = max; i.value = v;
      i.onchange = () => { const n = Math.min(max, Math.max(0, parseInt(i.value, 10) || 0)); i.value = n; f(n); };
      return i;
    };
    const set = (k, v) => { if (lv[k] === v) return; remember(); lv[k] = v; if (k === 'theme') rebuildPalette(); changed(); };
    title('Le niveau');
    let pair = null;
    for (const [k, label, type, max] of FIELDS) {
      let el;
      if (type === 'number') { el = number(lv[k], max, (n) => set(k, n)); pair = pair || two(); field(label, el, pair); continue; }
      if (type === 'text') { el = document.createElement('input'); el.maxLength = N.MAX_BYTES[k]; el.value = lv[k]; el.onchange = () => set(k, el.value.trim()); }
      else {
        el = document.createElement('select');
        for (const v in type) el.add(new Option(type[v], v));
        el.value = String(lv[k]); el.onchange = () => set(k, typeof lv[k] === 'number' ? +el.value : el.value);
      }
      field(label, el);
    }
    const note = document.createElement('p'); note.textContent = '0 : pas de chrono, pas de limite.'; box.append(note);
    title('La carte');
    const d = two();
    field('Largeur (cases)', number(lv.w, 400, (n) => resizeMap(n, lv.h)), d);
    field('Hauteur (cases)', number(lv.h, 200, (n) => resizeMap(lv.w, n)), d);
    const p = document.createElement('p'); p.textContent = '8000 cases au plus (400 × 20, ou 40 × 200). La largeur change à droite, la hauteur en haut.'; box.append(p);
    title('Particularités');
    field('Sous-sol à partir de la ligne (0 : aucun)', number(lv.cave, 199, (n) => set('cave', n)));
    const f = document.createElement('select'); f.add(new Option('Non', 0)); f.add(new Option("Oui, l'eau monte", 1)); f.value = lv.flood ? 1 : 0; f.onchange = () => set('flood', +f.value);
    field('Crue', f);
  }
  function resizeMap(w, h) {
    w = Math.max(20, w); h = Math.max(15, h);
    if (w * h > N.MAX_CELLS) { $('hint').textContent = `${w} × ${h} dépasse 8000 cases : taille inchangée.`; refreshSettings(); return; }
    remember();
    const fit = (rows, fill) => {
      const wide = rows.map((r) => r.slice(0, w).padEnd(w, fill ? undefined : ' ')).map((r, y) => {
        // le sol se prolonge a droite
        if (!fill || w <= lv.w) return r;
        const last = rows[y][lv.w - 1]; return rows[y] + (last === '#' ? '#' : ' ').repeat(w - lv.w);
      });
      return h <= rows.length ? wide.slice(rows.length - h) : [...Array.from({ length: h - rows.length }, () => ' '.repeat(w)), ...wide];
    };
    const rows = fit(lv.rows, true);
    if (lv.hardRows) lv.hardRows = fit(lv.hardRows, false);
    if (lv.cave) lv.cave = Math.max(1, lv.cave + h - lv.h);
    lv.rows = rows; lv.w = w; lv.h = h;
    refreshSettings(); changed(); clampView();
  }

  // ------------------------------------------------------------ mes niveaux, import, export
  function library() {
    const d = $('lib'); d.textContent = '';
    const el = (t, txt, par = d) => { const e = document.createElement(t); if (txt) e.textContent = txt; par.append(e); return e; };
    const btn = (txt, f, par) => { const b = el('button', txt, par); b.onclick = f; return b; };
    const go = (l, n) => { d.close(); open(l, n); };
    const row = el('div'); row.className = 'row';
    btn('Nouveau niveau', () => go(blankLevel(), freeName('moj_level')), row).className = 'go';
    btn('Importer un .txt', () => { d.close(); $('file').click(); }, row);
    btn('Fermer', () => d.close(), row);
    el('h2', 'Mes niveaux');
    const mine = readLib();
    if (!mine.length) el('p', 'Encore aucun. Ils sont gardés dans ce navigateur, et Zajko Run les propose à gauche du premier niveau.');
    const ul = el('ul');
    for (const m of mine) {
      const li = el('li', '', ul);
      let l = null;
      try { l = N.parse(m.text, false); } catch (e) { /* abime : on peut encore le supprimer */ }
      const b = btn(`${l ? l.name : '⚠ illisible'} — ${m.file}`, () => go(l, m.file), li); b.disabled = !l;
      let sure = false;
      const del = btn('Supprimer', () => {
        if (!sure) { sure = true; del.textContent = 'Vraiment ?'; return; }
        writeLib(readLib().filter((f) => f.file !== m.file));
        if (m.file === file) open(blankLevel(), freeName('moj_level'));
        library();
      }, li);
    }
    el('h2', 'Partir d\'un niveau du jeu');
    el('p', "Une copie : l'original ne change pas.");
    const ul2 = el('ul');
    root.ZR_DATA.levels.forEach((g, i) => {
      const n = `${(i >> 1) + 1}-${i % 2 + 1}`;
      btn(`${n} · ${g.name}`, () => {
        const l = { ...blankLevel(), ...g, npc: (g.npc || '').replace(/^spr_/, ''), rows: g.rows.slice(), hardRows: g.hardRows && g.hardRows.slice(), comments: [] };
        go(l, freeName(`${n}_${slug(g.name)}_copie`));
      }, el('li', '', ul2));
    });
    if (!d.open) d.showModal();
  }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([N.serialize(lv)], { type: 'text/plain;charset=utf-8' }));
    a.download = file; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    $('hint').textContent = `${file} : à poser dans le dossier zajko-run/ de la carte SD.`;
  }
  async function importFiles(files) {
    let last = null;
    for (const f of files) {
      try {
        const l = N.parse(await f.text(), false);
        if (l.w * l.h > N.MAX_CELLS || !l.h) throw new Error('taille de carte impossible');
        last = [l, freeName(f.name.replace(/\.txt$/i, '').replace(/[^\w.-]+/g, '_').slice(0, 38) || 'niveau')];
        open(...last); save();
      } catch (e) { $('hint').textContent = `${f.name} : ${e.message}`; }
    }
  }

  // ------------------------------------------------------------ essai
  function test(here) {
    if (problem) { showProblem(); return; }
    const mode = $('mode').value, t = copyOf();
    if (here) {   // depart au milieu de l'ecran : la premiere case libre posee sur du sol
      const cx = Math.floor((ox + vw() / 2) / TILE), hard = mode === 'tazke', solid = '#=B?X';
      let best = null;
      for (let d = 0; d < 40 && !best; d++) for (const x of [cx + d, cx - d]) {
        if (x < 0 || x >= t.w || best) continue;
        for (let y = Math.max(3, Math.floor(oy / TILE)); y < Math.min(t.h - 1, (oy + vh()) / TILE) && !best; y++)
          if (solid.includes(N.cellAt(t, x, y + 1, hard)) && [0, 1, 2].every((k) => ' oS'.includes(N.cellAt(t, x, y - k, hard)))) best = { x, y };
      }
      if (!best) { $('hint').textContent = 'Pas de place pour se poser ici.'; return; }
      t.rows = t.rows.map((r) => r.replace(/S/g, ' '));
      t.rows[best.y] = setChar(t.rows[best.y], best.x, 'S');
      if (t.hardRows) { t.hardRows = t.hardRows.map((r) => r.replace(/S/g, ' ')); t.hardRows[best.y] = setChar(t.hardRows[best.y], best.x, ' '); }
    }
    const f = document.createElement('iframe');
    f.title = 'Zajko Run';
    f.src = '../zajko-run/index.html?essai-niveau#' + encodeURIComponent(JSON.stringify({ file, text: N.serialize(t), mode }));
    f.onload = () => { f.focus(); try { f.contentWindow.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTest(); }); } catch (e) { /* file:// */ } };
    $('play').append(f); $('play').hidden = false;
  }
  function closeTest() { const f = $('play').querySelector('iframe'); if (f) f.remove(); $('play').hidden = true; cv.focus(); }
  function showProblem() {
    if (!problem) return;
    if (problem.hard !== undefined && !!problem.hard !== !!layer) { layer = problem.hard ? 1 : 0; changed(false); }
    if (problem.x !== undefined) { ox = problem.x * TILE - vw() / 2; oy = problem.y * TILE - vh() / 2; clampView(); }
    draw();
  }

  // ------------------------------------------------------------ boutons
  for (const b of document.querySelectorAll('[data-tool]')) b.onclick = () => setTool(b.dataset.tool);
  for (const b of document.querySelectorAll('[data-layer]')) b.onclick = () => {
    layer = +b.dataset.layer; changed(false);
    $('hint').textContent = layer ? 'Couche Ťažké : jaune = ajouté ou changé, rouge = retiré de la carte.' : '';
  };
  $('b-open').onclick = library;
  $('b-undo').onclick = () => step(undo, redo);
  $('b-redo').onclick = () => step(redo, undo);
  $('b-set').onclick = () => { $('settings').hidden = !$('settings').hidden; $('b-set').classList.toggle('go', !$('settings').hidden); };
  $('b-export').onclick = download;
  $('b-test').onclick = () => test(false);
  $('b-here').onclick = () => test(true);
  $('b-close').onclick = closeTest;
  $('status').onclick = showProblem;
  $('z-in').onclick = () => setZoom(zoom < 1 ? 1 : Math.floor(zoom) + 1);
  $('z-out').onclick = () => setZoom(zoom <= 1 ? 0.5 : Math.ceil(zoom) - 1);
  $('z-val').onclick = () => setZoom(1);
  $('c-grid').onchange = $('c-sym').onchange = draw;
  $('f-name').onchange = () => { remember(); lv.name = $('f-name').value.trim() || '?'; changed(); };
  $('file').onchange = () => { importFiles([...$('file').files]); $('file').value = ''; };
  root.addEventListener('dragover', (e) => e.preventDefault());
  root.addEventListener('drop', (e) => { e.preventDefault(); importFiles([...e.dataTransfer.files]); });

  // ------------------------------------------------------------ demarrage : le dernier niveau ouvert, sinon un neuf
  zoom = root.innerWidth < 700 ? 1.5 : 2;
  $('z-val').textContent = zoom * 100 + ' %';
  setTool('pen');
  let start = null;
  try { start = readLib().find((f) => f.file === root.localStorage.getItem(DRAFT)); } catch (e) { /* stockage refuse */ }
  try { open(start ? N.parse(start.text, false) : blankLevel(), start ? start.file : freeName('moj_level')); }
  catch (e) { open(blankLevel(), freeName('moj_level')); }
  root.__editeur = { get niveau() { return lv; }, get probleme() { return problem; } };   // pour les tests
})(globalThis);
