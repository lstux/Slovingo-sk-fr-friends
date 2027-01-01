/* Orol — jeu de vol arcade : un aigle au-dessus de montagnes inspirées des Tatras.
 * Relief « voxel » (carte de hauteurs 512×512 dessinée colonne par colonne), sans bibliothèque.
 * Version web indépendante du prototype ESP32-P4. */
'use strict';
(() => {
const N = 512, M = N - 1, TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const wrap = d => ((d % N) + N * 1.5) % N - N / 2;          // écart le plus court sur la carte qui boucle
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- relief ---------- */
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function noise(period, seed) {
  const r = rng(seed), g = Float32Array.from({ length: period * period }, r), s = period / N;
  return (x, y) => {
    const fx = x * s, fy = y * s, ix = fx | 0, iy = fy | 0;
    let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const x0 = ix % period, x1 = (ix + 1) % period, y0 = (iy % period) * period, y1 = ((iy + 1) % period) * period;
    const a = g[y0 + x0] + (g[y0 + x1] - g[y0 + x0]) * u, b = g[y1 + x0] + (g[y1 + x1] - g[y1 + x0]) * u;
    return a + (b - a) * v;
  };
}

// la boucle des vallées : le parcours des anneaux la suit
const LOOP = [[100,120],[190,70],[290,110],[390,80],[440,180],[380,260],[440,370],[360,440],[250,390],[150,440],[70,340],[140,240]];
const path = [];
for (let i = 0; i < LOOP.length; i++) {
  const p = k => LOOP[(i + k + LOOP.length) % LOOP.length];
  for (let t = 0; t < 1; t += 1 / 40) {
    const c = j => 0.5 * (2 * p(0)[j] + (p(1)[j] - p(-1)[j]) * t +
      (2 * p(-1)[j] - 5 * p(0)[j] + 4 * p(1)[j] - p(2)[j]) * t * t +
      (3 * p(0)[j] - p(-1)[j] - 3 * p(1)[j] + p(2)[j]) * t * t * t);
    path.push([c(0), c(1)]);
  }
}

const H = new Float32Array(N * N), C = new Uint32Array(N * N);
const WATER = 34;
(function build() {
  const dist = new Float32Array(N * N).fill(999);
  for (const [px, py] of path)
    for (let y = -100; y <= 100; y++) for (let x = -100; x <= 100; x++) {
      const i = (((py + y) | 0) & M) * N + (((px + x) | 0) & M), d = Math.hypot(x, y);
      if (d < dist[i]) dist[i] = d;
    }
  const oct = [noise(5, 11), noise(11, 23), noise(23, 37), noise(48, 41), noise(96, 53)];
  const fine = noise(200, 71), lake = noise(9, 97);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let h = 0, amp = 1, tot = 0;
    for (let o = 0; o < 5; o++) {
      let v = oct[o](x, y);
      if (o < 3) v = 1 - Math.abs(2 * v - 1);               // crêtes
      h += v * amp; tot += amp; amp *= 0.52;
    }
    h = Math.pow(h / tot, 2.2) * 290;
    const t = clamp((dist[y * N + x] - 22) / 72, 0, 1) * clamp(dist[y * N + x] / 110 + 0.35, 0, 1), k = t * t * (3 - 2 * t);
    const floor = 40 + oct[2](x, y) * 22 - (lake(x, y) > 0.68 ? 22 : 0);
    H[y * N + x] = clamp(floor + (h - floor) * k, WATER, 240);
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, h = H[i], n = fine(x, y);
    const dx = H[y * N + ((x + 1) & M)] - H[y * N + ((x - 1) & M)];
    const dy = H[((y + 1) & M) * N + x] - H[((y - 1) & M) * N + x];
    const slope = Math.hypot(dx, dy);
    let c;
    if (h <= WATER) c = [44, 106, 140];
    else if (h > 150 + n * 50 && slope < 22) c = [232, 238, 246];       // neige
    else if (slope > 11 || h > 135) c = [128 + n * 34, 122 + n * 30, 118 + n * 28];  // granite
    else if (h > 62 + n * 45 && h < 118) c = n > 0.45 ? [30, 74, 46] : [48, 96, 54];  // épicéas
    else c = [96 + n * 50, 138 + n * 30, 62];                            // alpages
    const light = h <= WATER ? 1 : clamp(1 - (dx + dy) * 0.028, 0.5, 1.3);
    C[i] = 0xff000000 | (clamp(c[2] * light, 0, 255) << 16) | (clamp(c[1] * light, 0, 255) << 8) | clamp(c[0] * light, 0, 255);
  }
})();
const ground = (x, y) => H[((y | 0) & M) * N + ((x | 0) & M)];

/* ---------- anneaux ---------- */
const RINGS = Array.from({ length: 12 }, (_, i) => {
  const k = Math.round((i + 1) * path.length / 12) % path.length;
  const [x, y] = path[k], [ax, ay] = path[(k + path.length - 6) % path.length], [bx, by] = path[(k + 6) % path.length];
  return { x, y, z: ground(x, y) + 44, a: Math.atan2(by - ay, bx - ax), r: 13 };
});

/* ---------- radio : Andrea et Gab ---------- */
const SAY = {
  start: [['andrea-content', 'Letíme! Drž sa!', "On vole ! Accroche-toi !"], ['gab-content', 'Ja sa držím. Veľmi!', "Je m'accroche. Très fort !"]],
  ring: [['andrea-bravo', 'Super!', 'Super !'], ['andrea-content', 'Výborne!', 'Excellent !'], ['gab-bravo', 'Presne do stredu!', 'En plein milieu !'], ['andrea-content', 'Ďalší krúžok je pred nami.', "L'anneau suivant est devant nous."]],
  miss: [['andrea-think', 'Minul si krúžok.', "Tu as raté l'anneau."], ['gab-content', 'Ten krúžok sa pohol!', "Cet anneau a bougé !"]],
  hit: [['gab-content', 'Au! Skala!', 'Aïe ! Un rocher !'], ['andrea-think', 'Vyššie! Vyššie!', 'Plus haut ! Plus haut !']],
  left: [['andrea-think', 'Doľava!', 'À gauche !']],
  right: [['andrea-think', 'Doprava!', 'À droite !']],
  idle: [['gab-content', 'Kedy bude obed?', 'On mange quand ?'], ['andrea-content', 'Aký krásny výhľad!', 'Quelle belle vue !'], ['gab-content', 'Nepozerám sa dole!', 'Je ne regarde pas en bas !'], ['andrea-think', 'Orly nejedia zajace, však?', "Les aigles ne mangent pas les lièvres, hein ?"]],
  low: [['andrea-bravo', 'Letíš veľmi nízko!', 'Tu voles très bas !']],
  end: [['andrea-bravo', 'Sme v cieli!', "On est à l'arrivée !"]],
};
let radioT = 0, quiet = 0;
const turnOf = {};
function say(key, sec = 3) {
  const list = SAY[key], i = turnOf[key] = ((turnOf[key] ?? -1) + 1) % list.length;
  const [img, sk, fr] = list[i];
  $('face').src = `img/${img}.webp`; $('sk').textContent = sk; $('fr').textContent = fr;
  $('radio').hidden = false; radioT = sec; quiet = 0;
}

/* ---------- réglages (gardés si le navigateur le veut bien) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('orol.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('orol.' + k, JSON.stringify(v)); } catch { /* navigation privée */ } },
};
const opt = { two: store.get('two', true), aid: store.get('aid', true), inv: store.get('inv', false) };
function labels() {
  $('optPad').textContent = opt.two ? '🎮 2 pouces' : '🎮 1 doigt';
  $('optAid').textContent = 'Aide : ' + (opt.aid ? 'oui' : 'non');
  $('optInv').textContent = 'Doigt en haut : ' + (opt.inv ? 'descendre' : 'monter');
}
for (const [id, k] of [['optPad', 'two'], ['optAid', 'aid'], ['optInv', 'inv']])
  $(id).onclick = () => { opt[k] = !opt[k]; store.set(k, opt[k]); labels(); };
labels();

/* ---------- état ---------- */
const bird = {};
let mode = null, paused = true, time = 0, score = 0, next = 0, taken = 0, missed = 0, hits = 0, stun = 0, clock = 0, steerCall = 0;
function place() {
  const [x, y] = path[0], [bx, by] = path[8];
  Object.assign(bird, { x, y, z: ground(x, y) + 44, a: Math.atan2(by - y, bx - x), turn: 0, climb: 0, speed: 44, side: null });
}
place();

function start(m) {
  mode = m; paused = false; time = score = next = taken = missed = hits = stun = clock = quiet = 0;
  place(); $('menu').hidden = true; $('hud').hidden = false; $('result').hidden = true; $('resume').hidden = true;
  say('start');
}
function pause() {
  if (!mode || paused) return;
  paused = true; sticks.clear(); keys.clear(); $('menu').hidden = false; $('resume').hidden = false;
}
function finish() {
  const total = time + hits * 3 + missed * 5, best = store.get('best', null);
  const record = best === null || total < best;
  if (record) store.set('best', total);
  $('result').textContent = `Arrivé en ${total.toFixed(1)} s (${taken}/12 anneaux, ${hits} choc${hits > 1 ? 's' : ''}) · ` +
    (record ? 'nouveau record !' : `record : ${best.toFixed(1)} s`);
  say('end'); paused = true; mode = null;
  $('time').textContent = total.toFixed(1); $('rings').textContent = `${taken}/12 ◯`;
  $('result').hidden = false; $('menu').hidden = false; $('resume').hidden = true;
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => start(b.dataset.go));
$('resume').onclick = () => { paused = false; $('menu').hidden = true; };
$('pauseBtn').onclick = pause;
$('mapBtn').onclick = () => { $('map').hidden = !$('map').hidden; };
addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- commandes ---------- */
const keys = new Set(), sticks = new Map(), RANGE = 60;
addEventListener('keydown', e => {
  if (e.code === 'Escape') return paused ? $('resume').click() : pause();
  if (e.code === 'KeyM') return $('mapBtn').click();
  if (e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));
const over = $('over');
over.addEventListener('pointerdown', e => {
  const kind = !opt.two ? 'both' : e.clientX < innerWidth / 2 ? 'climb' : 'turn';
  for (const s of sticks.values()) if (s.kind === kind) return;
  sticks.set(e.pointerId, { kind, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
  try { over.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ }
});
over.addEventListener('pointermove', e => { const s = sticks.get(e.pointerId); if (s) { s.x = e.clientX; s.y = e.clientY; } });
for (const t of ['pointerup', 'pointercancel']) over.addEventListener(t, e => sticks.delete(e.pointerId));

function input() {
  const k = (...c) => c.some(x => keys.has(x)) ? 1 : 0;
  let tx = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA', 'KeyQ');
  let up = k('ArrowUp', 'KeyW', 'KeyZ') - k('ArrowDown', 'KeyS');
  for (const s of sticks.values()) {
    if (s.kind !== 'climb') tx += clamp((s.x - s.x0) / RANGE, -1, 1);
    if (s.kind !== 'turn') up += clamp((s.y0 - s.y) / RANGE, -1, 1) * (opt.inv ? -1 : 1);
  }
  return [clamp(tx, -1, 1), clamp(up, -1, 1)];
}

/* ---------- vol ---------- */
function update(dt) {
  time += dt; clock += dt; quiet += dt; stun = Math.max(0, stun - dt); steerCall += dt;
  let [tx, up] = input();
  const ring = RINGS[next];
  if (opt.aid) {
    // évitement du relief : on regarde devant
    let need = 0;
    for (let d = 6; d <= 46; d += 8)
      need = Math.max(need, ground(bird.x + Math.cos(bird.a) * d, bird.y + Math.sin(bird.a) * d) + 9 - bird.z);
    if (need > 0) up = Math.max(up, clamp(need / 25, 0, 0.85));
    // petit aimant vers l'anneau, quand il est devant et proche
    const dx = wrap(ring.x - bird.x), dy = wrap(ring.y - bird.y), d = Math.hypot(dx, dy), off = angle(Math.atan2(dy, dx) - bird.a);
    if (d < 85 && Math.abs(off) < 0.6) {
      tx = clamp(tx + off * 0.9, -1, 1);
      up = clamp(up + clamp((ring.z - bird.z) / 30, -0.4, 0.4), -1, 1);
    }
  }
  bird.turn += (tx - bird.turn) * Math.min(1, dt * 5);
  bird.climb += (up - bird.climb) * Math.min(1, dt * 5);
  bird.a = angle(bird.a + bird.turn * 1.5 * dt);
  bird.speed += (clamp(44 - bird.climb * 12, 30, 58) - (stun ? 16 : 0) - bird.speed) * Math.min(1, dt * 2);
  bird.x = (bird.x + Math.cos(bird.a) * bird.speed * dt + N) % N;
  bird.y = (bird.y + Math.sin(bird.a) * bird.speed * dt + N) % N;
  bird.z = Math.min(270, bird.z + bird.climb * 34 * dt);

  const clear = bird.z - ground(bird.x, bird.y);
  if (clear < 4) {
    bird.z = ground(bird.x, bird.y) + 9; bird.climb = 0.6;
    if (!stun) { stun = 1.2; hits++; say('hit', 2); navigator.vibrate?.(120); }
  } else if (clear < 18 && !stun) {
    score += dt * 20;
    if (clear < 10 && quiet > 9) say('low', 2.5);
  }

  // franchissement du plan de l'anneau visé
  const dx = wrap(bird.x - ring.x), dy = wrap(bird.y - ring.y);
  const along = dx * Math.cos(ring.a) + dy * Math.sin(ring.a), lat = -dx * Math.sin(ring.a) + dy * Math.cos(ring.a);
  if (bird.side !== null && bird.side < 0 && along >= 0 && Math.hypot(lat, along) < 70) {
    if (Math.hypot(lat, bird.z - ring.z) <= ring.r + 2) { taken++; score += 100; say('ring', 2); }
    else { missed++; say('miss', 2.5); }
    next = (next + 1) % RINGS.length; bird.side = null;
    if (mode === 'race' && taken + missed === RINGS.length) finish();
  } else bird.side = along;

  // la hase donne la direction quand on s'éloigne
  const t = RINGS[next], off = angle(Math.atan2(wrap(t.y - bird.y), wrap(t.x - bird.x)) - bird.a);
  if (Math.abs(off) > 1.2 && steerCall > 6 && quiet > 2.5) { say(off < 0 ? 'left' : 'right', 2); steerCall = 0; }
  if (quiet > 16) say('idle', 3.5);
  if (radioT > 0 && (radioT -= dt) <= 0) $('radio').hidden = true;
}

/* ---------- rendu du relief ---------- */
const land = $('land'), lctx = land.getContext('2d', { alpha: false }), octx = over.getContext('2d');
let W, Hs, img, px, ybuf, sky, focal, ow, oh;
function resize() {
  const ratio = innerWidth / innerHeight;
  Hs = ratio >= 1 ? 300 : 460; W = Math.round(Hs * ratio); if (W > 720) { W = 720; Hs = Math.round(W / ratio); }
  land.width = W; land.height = Hs;
  img = lctx.createImageData(W, Hs); px = new Uint32Array(img.data.buffer); ybuf = new Int32Array(W);
  focal = Math.max(W, Hs) * 0.62;
  const dpr = Math.min(2, devicePixelRatio || 1);
  ow = innerWidth; oh = innerHeight; over.width = ow * dpr; over.height = oh * dpr; octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sky = Array.from({ length: 256 }, (_, i) => { const t = i / 255; return [74 + 118 * t, 128 + 90 * t, 196 + 44 * t]; });
}
addEventListener('resize', resize); resize();
const HAZE = [192, 218, 240], FAR = 420;
const cam = { x: 0, y: 0, z: 0, a: 0, hor: 0, roll: 0 };

function render() {
  cam.a = bird.a;
  cam.x = bird.x - Math.cos(bird.a) * 17; cam.y = bird.y - Math.sin(bird.a) * 17;
  cam.z = Math.max(bird.z + 11, ground(cam.x, cam.y) + 5);
  cam.hor = Hs * 0.40 + bird.climb * Hs * 0.09;
  cam.roll = -bird.turn * 0.13;                              // le paysage penche à l'opposé du virage
  for (let y = 0; y < Hs; y++) {
    const c = sky[clamp(255 - ((cam.hor - y) / Hs * 500) | 0, 0, 255)];
    px.fill(0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0], y * W, (y + 1) * W);
  }
  ybuf.fill(Hs);
  // (coordonnées décalées d'une carte pour rester positives)
  const ca = Math.cos(cam.a), sa = Math.sin(cam.a), half = W / 2;
  for (let z = 2, dz = 0.5; z < FAR; z += dz, dz = 0.35 + z * 0.009) {
    const wide = z * half / focal;
    let mx = N * 4 + cam.x + ca * z + sa * wide, my = N * 4 + cam.y + sa * z - ca * wide;
    const sx = -sa * wide * 2 / W, sy = ca * wide * 2 / W;
    const f = clamp((z - 120) / (FAR - 120), 0, 1), g = 256 - (f * 256 | 0);
    const fr = HAZE[0] * (256 - g), fg = HAZE[1] * (256 - g), fb = HAZE[2] * (256 - g), k = focal / z;
    for (let x = 0; x < W; x++, mx += sx, my += sy) {
      const ix = mx | 0, iy = my | 0, i = ((iy & M) << 9) | (ix & M);
      let h = H[i];
      if (z < 110) {                                          // de près : hauteur interpolée, sans marches
        const u = mx - ix, v = my - iy, j = ((iy & M) << 9) | ((ix + 1) & M), n = (((iy + 1) & M) << 9) | (ix & M), d = (((iy + 1) & M) << 9) | ((ix + 1) & M);
        const a = h + (H[j] - h) * u; h = a + (H[n] + (H[d] - H[n]) * u - a) * v;
      }
      let y = (cam.hor + (x - half) * cam.roll + (cam.z - h) * k) | 0;
      if (y >= ybuf[x]) continue;
      if (y < 0) y = 0;
      let c = C[i];
      if (g < 256) c = 0xff000000 | ((((c >> 16 & 255) * g + fb) >> 8) << 16) | ((((c >> 8 & 255) * g + fg) >> 8) << 8) | (((c & 255) * g + fr) >> 8);
      for (let p = y * W + x, end = ybuf[x] * W; p < end; p += W) px[p] = c;
      ybuf[x] = y;
    }
  }
  lctx.putImageData(img, 0, 0);
}

/* ---------- anneaux, aigle, carte ---------- */
function project(x, y, z) {
  const dx = wrap(x - cam.x), dy = wrap(y - cam.y);
  const f = dx * Math.cos(cam.a) + dy * Math.sin(cam.a), r = -dx * Math.sin(cam.a) + dy * Math.cos(cam.a);
  if (f < 3) return null;
  const sx = W / 2 + r * focal / f, sy = cam.hor + (sx - W / 2) * cam.roll + (cam.z - z) * focal / f;
  return [sx * ow / W, sy * oh / Hs, f];
}
function hidden(x, y, z) {
  const dx = wrap(x - cam.x), dy = wrap(y - cam.y);
  for (let t = 0.1; t < 0.95; t += 0.05) if (ground(cam.x + dx * t + N, cam.y + dy * t + N) > cam.z + (z - cam.z) * t) return true;
  return false;
}
function drawRing(ring, current) {
  const ux = -Math.sin(ring.a), uy = Math.cos(ring.a), pts = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28 * TAU, s = Math.cos(t) * ring.r;
    const p = project(ring.x + ux * s, ring.y + uy * s, ring.z + Math.sin(t) * ring.r);
    if (!p || p[2] > FAR) return;
    pts.push(p);
  }
  octx.globalAlpha = hidden(ring.x, ring.y, ring.z) ? 0.25 : current ? 1 : 0.6;
  octx.beginPath(); pts.forEach((p, i) => i ? octx.lineTo(p[0], p[1]) : octx.moveTo(p[0], p[1]));
  const w = clamp(260 / pts[0][2], 2, 12);
  octx.lineWidth = w + 3; octx.strokeStyle = '#3a2200'; octx.stroke();
  octx.lineWidth = w; octx.strokeStyle = current ? '#ffc928' : '#fff'; octx.stroke();
  octx.globalAlpha = 1;
}

// aigle royal vu de derrière, dessiné à la main (aile droite, puis son miroir)
function drawEagle() {
  const s = Math.min(ow, oh * 1.4) / 520, beat = bird.climb > 0.1 ? 9 : 5;
  const flap = Math.sin(clock * beat) * (bird.climb < -0.3 ? 0.12 : 0.55 + Math.max(0, bird.climb) * 0.35);
  octx.save();
  octx.translate(ow / 2 + bird.turn * 26 * s, oh * 0.72 - bird.climb * 22 * s);
  octx.rotate(bird.turn * 0.45); octx.scale(s, s);
  if (stun && (clock * 12 | 0) % 2) octx.globalAlpha = 0.5;
  const poly = (color, pts) => { octx.fillStyle = color; octx.beginPath(); pts.forEach(([x, y], i) => i ? octx.lineTo(x, y) : octx.moveTo(x, y)); octx.closePath(); octx.fill(); };
  for (const side of [1, -1]) {
    octx.save(); octx.scale(side, 1); octx.translate(14, -4); octx.rotate(-flap * 0.55);
    poly('#4a2f1b', [[-6, -12], [40, -24], [82, -20], [84, 12], [40, 22], [-6, 24]]);
    poly('#8a5a2e', [[0, -10], [40, -20], [80, -17], [60, -5], [20, 0]]);
    octx.translate(80, -4); octx.rotate(-flap * 0.65);
    poly('#3a2415', [[-2, -16], [46, -18], [78, -12], [40, 2], [-2, 16]]);
    for (let i = 0; i < 5; i++)                               // les « doigts » du bout de l'aile
      poly(i % 2 ? '#2a190e' : '#1f120a', [[34 - i * 8, -10 + i * 6], [100 - i * 11, -20 + i * 12], [102 - i * 11, -14 + i * 12], [30 - i * 8, -2 + i * 6]]);
    octx.restore();
  }
  poly('#2a190e', [[-14, 24], [14, 24], [30, 68], [12, 62], [0, 72], [-12, 62], [-30, 68]]);  // queue
  octx.fillStyle = '#4f321d'; octx.beginPath(); octx.ellipse(0, 6, 19, 34, 0, 0, TAU); octx.fill();
  octx.fillStyle = '#c9923f'; octx.beginPath(); octx.ellipse(0, -30, 11, 14, 0, 0, TAU); octx.fill();  // nuque dorée
  poly('#f2b71f', [[-4, -42], [4, -42], [0, -50]]);
  octx.restore();
}

const mapImg = document.createElement('canvas'); mapImg.width = mapImg.height = N;
mapImg.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(C.buffer), N, N), 0, 0);
const mctx = $('map').getContext('2d');
function drawMap() {
  const k = 160 / 260;                                        // 260 cases de large, cap en haut
  mctx.save(); mctx.fillStyle = '#234'; mctx.fillRect(0, 0, 160, 160);
  mctx.translate(80, 80); mctx.rotate(-bird.a - Math.PI / 2); mctx.scale(k, k); mctx.translate(-bird.x, -bird.y);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) mctx.drawImage(mapImg, i * N, j * N);
  mctx.restore();
  RINGS.forEach((r, i) => {
    let dx = wrap(r.x - bird.x) * k, dy = wrap(r.y - bird.y) * k;
    const d = Math.hypot(dx, dy), c = Math.cos(-bird.a - Math.PI / 2), s = Math.sin(-bird.a - Math.PI / 2);
    if (i !== next && d > 74) return;
    if (d > 74) { dx *= 74 / d; dy *= 74 / d; }
    mctx.fillStyle = i === next ? '#ffc928' : '#fffa';
    mctx.beginPath(); mctx.arc(80 + dx * c - dy * s, 80 + dx * s + dy * c, i === next ? 6 : 3, 0, TAU); mctx.fill();
  });
  mctx.fillStyle = '#e33'; mctx.beginPath(); mctx.moveTo(80, 70); mctx.lineTo(86, 88); mctx.lineTo(74, 88); mctx.fill();
}

function draw() {
  render();
  octx.clearRect(0, 0, ow, oh);
  drawRing(RINGS[(next + 1) % 12], false);
  drawRing(RINGS[next], true);
  drawEagle();
  if (mode) {
    // flèche vers l'anneau quand il n'est pas à l'écran
    const r = RINGS[next], p = project(r.x, r.y, r.z);
    if (!p || p[0] < 0 || p[0] > ow) {
      const off = angle(Math.atan2(wrap(r.y - bird.y), wrap(r.x - bird.x)) - bird.a), dir = off < 0 ? -1 : 1;
      const x = ow / 2 + dir * ow * 0.4, y = oh * 0.45;
      octx.fillStyle = '#ffc928'; octx.beginPath(); octx.moveTo(x + dir * 26, y); octx.lineTo(x - dir * 8, y - 22); octx.lineTo(x - dir * 8, y + 22); octx.fill();
    }
    for (const s of sticks.values()) {
      octx.strokeStyle = '#fff8'; octx.lineWidth = 2; octx.beginPath(); octx.arc(s.x0, s.y0, RANGE, 0, TAU); octx.stroke();
      octx.fillStyle = '#fff9'; octx.beginPath();
      octx.arc(s.x0 + (s.kind === 'climb' ? 0 : clamp(s.x - s.x0, -RANGE, RANGE)), s.y0 + (s.kind === 'turn' ? 0 : clamp(s.y - s.y0, -RANGE, RANGE)), 20, 0, TAU); octx.fill();
    }
    $('time').textContent = (time + hits * 3 + missed * 5).toFixed(1);
    $('rings').textContent = mode === 'race' ? `${taken}/12 ◯` : `${taken} ◯`;
    $('score').textContent = `${score | 0} pt`;
    if (!$('map').hidden) drawMap();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!paused) update(dt); else clock += dt;
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__orol = { bird, RINGS, ground, update, start, state: () => ({ mode, next, taken, missed, hits, time }) };
})();
