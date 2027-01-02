/* Orol — jeu de vol arcade : un aigle au-dessus des Tatras. Décor en Three.js (maillage éclairé).
 * Relief : tatry.js (réel, fabriqué par tools/tatry.py) s'il est là, sinon des montagnes inventées.
 * Version web indépendante du prototype ESP32-P4. */
import * as THREE from './vendor/three.module.min.js';

const N = 512, TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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

// boucle des anneaux : fournie par le relief réel, sinon tracée dans les vallées inventées
const real = window.TATRY;
function spline(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const p = k => pts[(i + k + pts.length) % pts.length];
    for (let t = 0; t < 1; t += 1 / 40) out.push([0, 1].map(j => 0.5 * (2 * p(0)[j] + (p(1)[j] - p(-1)[j]) * t +
      (2 * p(-1)[j] - 5 * p(0)[j] + 4 * p(1)[j] - p(2)[j]) * t * t + (3 * p(0)[j] - p(-1)[j] - 3 * p(1)[j] + p(2)[j]) * t * t * t)));
  }
  return out;
}
const path = real ? real.loop : spline([[100,120],[190,70],[290,110],[390,80],[440,180],[380,260],[440,370],[360,440],[250,390],[150,440],[70,340],[140,240]]);

const H = new Float32Array(N * N), COL = new Uint8Array(N * N * 3), TREE = [];
const WATER = real ? -1 : 6;
const fine = noise(200, 71), patch = noise(60, 83);
(function build() {
  let metres = null;
  if (real) {
    const b = atob(real.data), u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    metres = new Int16Array(u.buffer);
    const low = metres.reduce((a, v) => Math.min(a, v), 1e9), k = 1.9 / (real.side / N);   // relief un peu accentué
    for (let i = 0; i < N * N; i++) H[i] = (metres[i] - low) * k;
  } else {
    const dist = new Float32Array(N * N).fill(999);
    for (const [px, py] of path)
      for (let y = -50; y <= 50; y++) for (let x = -50; x <= 50; x++) {
        const xx = (px + x) | 0, yy = (py + y) | 0;
        if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
        const d = Math.hypot(x, y); if (d < dist[yy * N + xx]) dist[yy * N + xx] = d;
      }
    const oct = [noise(6, 11), noise(12, 23), noise(25, 37), noise(52, 41), noise(104, 53)];
    const wx = noise(14, 5), wy = noise(14, 9), lake = noise(9, 97);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const qx = x + (wx(x, y) - 0.5) * 40 + N, qy = y + (wy(x, y) - 0.5) * 40 + N;      // crêtes tordues, moins régulières
      let h = 0, amp = 1, weight = 1, tot = 0;
      for (const o of oct) {
        let v = 1 - Math.abs(2 * o(qx, qy) - 1); v *= v;
        h += v * amp * weight; tot += amp; weight = clamp(v * 1.6, 0.25, 1); amp *= 0.5;
      }
      h = Math.pow(h / tot, 1.5) * 118;
      const t = clamp((dist[y * N + x] - 7) / 48, 0, 1), k = t * t * (3 - 2 * t);
      const floor = 9 + oct[1](x, y) * 7 - (lake(x, y) > 0.7 ? 9 : 0);
      H[y * N + x] = Math.max(WATER, floor + Math.max(0, h - 6) * k);
    }
  }
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const random = rng(5);
  let top = 0; for (const h of H) top = Math.max(top, h);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, h = H[i], n = fine(x, y), m = patch(x, y);
    const dx = H[y * N + Math.min(N - 1, x + 1)] - H[y * N + Math.max(0, x - 1)];
    const dy = H[Math.min(N - 1, y + 1) * N + x] - H[Math.max(0, y - 1) * N + x];
    const slope = Math.hypot(dx, dy) / 2;
    const alt = metres ? (metres[i] - 700) / 1900 : h / (top * 0.85);              // 0 : fond de vallée, 1 : sommets
    let c = mix([104, 142, 62], [138, 146, 78], m);                                  // prairies
    const forest = (1 - smooth(0.36, 0.48, alt + (n - 0.5) * 0.2)) * smooth(0.34, 0.5, m + (metres ? 0.2 : 0)) * (1 - smooth(1.1, 1.6, slope));
    c = mix(c, [46, 80, 48], forest);
    c = mix(c, [112, 112, 62], smooth(0.38, 0.52, alt) * (1 - forest));             // pins nains
    const rock = Math.max(smooth(0.75, 1.35, slope + (n - 0.5) * 0.5), smooth(0.52, 0.7, alt));
    c = mix(c, mix([136, 130, 126], [184, 172, 156], m), rock);
    c = mix(c, [108, 104, 104], rock * smooth(0.55, 0.9, patch(h * 7 + x * 0.3, h * 7 + y * 0.3)) * 0.6);   // strates
    c = mix(c, [240, 244, 250], smooth(metres ? 0.72 : 0.48, metres ? 0.96 : 0.68, alt + (n - 0.5) * 0.35) * (1 - smooth(1.4, 2.7, slope)));
    if (h <= WATER || real?.lakes.some(([lx, ly, r]) => Math.hypot(x - lx, y - ly) < r)) c = [46, 104, 138];
    const shade = 0.9 + n * 0.2;
    COL.set(c.map(v => clamp(v * shade, 0, 255)), i * 3);
    if (forest > 0.5 && h > WATER && c[2] < c[1] && random() < 0.2 * forest) TREE.push([x + random() - 0.5, y + random() - 0.5, 0.8 + random() * 0.9]);
  }
})();
function ground(x, y) {
  x = clamp(x, 0, N - 1.001); y = clamp(y, 0, N - 1.001);
  const ix = x | 0, iy = y | 0, u = x - ix, v = y - iy, i = iy * N + ix;
  const a = H[i] + (H[i + 1] - H[i]) * u, b = H[i + N] + (H[i + N + 1] - H[i + N]) * u;
  return a + (b - a) * v;
}

/* ---------- anneaux ---------- */
const LIFT = 15;
const RINGS = Array.from({ length: 12 }, (_, i) => {
  const L = path.length, k = Math.round((i + 1) * L / 12) % L, s = Math.max(3, Math.round(L / 80));
  const [x, y] = path[k], [ax, ay] = path[(k + L - s) % L], [bx, by] = path[(k + s) % L];
  return { x, y, z: ground(x, y) + LIFT, a: Math.atan2(by - ay, bx - ax), r: 9 };
});

// les dessins (la version « un seul fichier » les range dans window.IMG)
const src = name => window.IMG?.[name] ?? `img/${name}.webp`;

/* ---------- radio : la hase et le renard ---------- */
const SAY = {
  start: [['zajacica-content', 'Orol štrnásť, štartujeme!', "Orol quatorze, on décolle !", 'gag'], ['zajacica-content', 'Letíme! Drž sa!', "On vole ! Accroche-toi !"], ['lisiak-content', 'Ja sa držím. Veľmi!', "Je m'accroche. Très fort !"]],
  ring: [['zajacica-bravo', 'Super!', 'Super !'], ['zajacica-content', 'Výborne!', 'Excellent !'], ['lisiak-bravo', 'Presne do stredu!', 'En plein milieu !'], ['zajacica-content', 'Ďalší krúžok je pred nami.', "L'anneau suivant est devant nous."]],
  miss: [['zajacica-think', 'Minul si krúžok.', "Tu as raté l'anneau."], ['lisiak-content', 'Ten krúžok sa pohol!', "Cet anneau a bougé !"]],
  hit: [['lisiak-content', 'Au! Skala!', 'Aïe ! Un rocher !'], ['zajacica-think', 'Vyššie! Vyššie!', 'Plus haut ! Plus haut !']],
  left: [['zajacica-think', 'Doľava!', 'À gauche !']],
  right: [['zajacica-think', 'Doprava!', 'À droite !']],
  idle: [['lisiak-content', 'Kedy bude obed?', 'On mange quand ?'], ['zajacica-content', 'Aký krásny výhľad!', 'Quelle belle vue !'], ['lisiak-content', 'Nepozerám sa dole!', 'Je ne regarde pas en bas !'], ['zajacica-think', 'Orly nejedia zajace, však?', "Les aigles ne mangent pas les lièvres, hein ?"]],
  low: [['zajacica-bravo', 'Letíš veľmi nízko!', 'Tu voles très bas !']],
  end: [['zajacica-bravo', 'Sme v cieli!', "On est à l'arrivée !"]],
  roll: [['lisiak-content', 'Výkrut! Točí sa mi hlava!', "Un tonneau ! J'ai la tête qui tourne !"], ['zajacica-bravo', 'Krásny výkrut!', 'Joli tonneau !']],
  loop: [['zajacica-bravo', 'Premet! Ešte raz!', 'Un looping ! Encore !'], ['lisiak-content', 'Môj obed!', 'Mon déjeuner !']],
  upside: [['lisiak-content', 'Letíme dolu hlavou!', 'On vole la tête en bas !']],
  gag: [['lisiak-content', 'A ja som Líška jedna!', 'Et moi, je suis Renard Un !', 'gag2']],
  gag2: [['zajacica-think', 'Nestrieľaj!', 'Ne tire pas !']],
  fire: [['zajacica-think', 'Orol štrnásť, horí les! Naber vodu!', "Orol quatorze, la forêt brûle ! Prends de l'eau !"]],
  full: [['zajacica-content', 'Vedro je plné!', 'Le seau est plein !'], ['lisiak-content', 'Brr, studená voda!', "Brr, elle est froide, l'eau !"]],
  out: [['zajacica-bravo', 'Oheň je uhasený!', 'Le feu est éteint !'], ['lisiak-bravo', 'Som hasič roka!', "Je suis le pompier de l'année !"]],
  wet: [['zajacica-think', 'Vedľa!', 'À côté !'], ['lisiak-content', 'Ten hríb bol smädný.', 'Ce champignon avait soif.']],
  dry: [['zajacica-think', 'Vedro je prázdne.', 'Le seau est vide.']],
  done: [['zajacica-bravo', 'Všetko je uhasené!', 'Tout est éteint !']],
};
let radioT = 0, quiet = 0, reply = null;   // reply : la réplique qui répond à celle-ci
const turnOf = {};
function say(key, sec = 3) {   // en mission Pompier, ils sont en tenue
  if (reply && ['ring', 'miss', 'left', 'right'].includes(key)) return;   // on laisse finir la blague
  const list = SAY[key], i = turnOf[key] = ((turnOf[key] ?? -1) + 1) % list.length;
  const [img, sk, fr, then] = list[i];
  reply = then ?? null;
  $('face').src = src(mode === 'fire' ? `${img}-feu` : img); $('sk').textContent = sk; $('fr').textContent = fr;
  $('radio').hidden = false; radioT = sec; quiet = 0;
}

/* ---------- réglages (gardés si le navigateur le veut bien) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('orol.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('orol.' + k, JSON.stringify(v)); } catch { /* navigation privée */ } },
};
const opt = { aid: store.get('aid', true), inv: store.get('inv', true), invTilt: store.get('invTilt', false), tilt: store.get('tilt', false), sim: store.get('sim', true) };
function labels() {
  $('optSim').textContent = opt.sim ? '✈️ Pilotage : voltige' : '🕊️ Pilotage : facile';
  $('optAid').textContent = 'Aide : ' + (opt.aid ? 'oui' : 'non');
  $('optInv').textContent = (opt.tilt ? 'Pencher vers soi : ' : 'Doigt en haut : ') + ((opt.tilt ? opt.invTilt : opt.inv) ? 'descendre' : 'monter');
  $('optTilt').textContent = opt.tilt ? '📱 Inclinaison' : '👆 Aux doigts';
}
for (const [id, k] of [['optSim', 'sim'], ['optAid', 'aid']])
  $(id).onclick = () => { opt[k] = !opt[k]; store.set(k, opt[k]); labels(); };
$('optInv').onclick = () => { const k = opt.tilt ? 'invTilt' : 'inv'; opt[k] = !opt[k]; store.set(k, opt[k]); labels(); };
labels();

/* ---------- gaz et inclinaison ---------- */
let gas = 0.5, gasFinger = null;
function setGas(v) { gas = clamp(v, 0, 1); $('knob').style.bottom = `${gas * 100}%`; $('gas').setAttribute('aria-valuenow', Math.round(gas * 100)); }
const gasAt = e => { const b = $('track').getBoundingClientRect(); setGas((b.bottom - e.clientY) / b.height); };
$('gas').addEventListener('pointerdown', e => { gasFinger = e.pointerId; try { $('gas').setPointerCapture(e.pointerId); } catch { /* déjà relâché */ } gasAt(e); });
$('gas').addEventListener('pointermove', e => { if (e.pointerId === gasFinger) gasAt(e); });
for (const t of ['pointerup', 'pointercancel']) $('gas').addEventListener(t, () => { gasFinger = null; });   // la manette reste où on la laisse
setGas(gas);

// on lit la gravité dans le repère de l'écran (paysage comme portrait) ; la première mesure sert de neutre
const tilt = { roll: 0, pitch: 0, zero: null, seen: false, guard: 0 }, RAD = Math.PI / 180;
function onTilt(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta * RAD, g = e.gamma * RAD, a = (screen.orientation?.angle ?? window.orientation ?? 0) * RAD;
  const x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), z = Math.cos(b) * Math.cos(g);
  const roll = Math.asin(clamp(-(x * Math.cos(a) - y * Math.sin(a)), -1, 1)) / RAD;
  const pitch = Math.atan2(x * Math.sin(a) + y * Math.cos(a), z) / RAD;
  const k = tilt.seen ? 0.5 : 1;
  tilt.roll += (roll - tilt.roll) * k; tilt.pitch += (pitch - tilt.pitch) * k; tilt.seen = true;
  tilt.zero ??= [tilt.roll, tilt.pitch];
}
const recentre = () => { tilt.zero = tilt.seen ? [tilt.roll, tilt.pitch] : null; };
function tiltOff() { removeEventListener('deviceorientation', onTilt); clearTimeout(tilt.guard); $('centerBtn').hidden = true; }
function noTilt(why) {
  tiltOff(); opt.tilt = false; store.set('tilt', false); labels();
  $('result').textContent = why; $('result').hidden = false;
}
async function tiltOn() {   // à appeler depuis un appui : l'iPhone demande la permission à ce moment-là
  const D = window.DeviceOrientationEvent;
  if (!D) return noTilt('Pas de capteur accessible ici (la page doit être en HTTPS).');
  if (D.requestPermission) { try { if (await D.requestPermission() !== 'granted') return noTilt('Capteur refusé.'); } catch { return noTilt('Capteur refusé.'); } }
  tiltOff(); tilt.seen = false; tilt.zero = null; addEventListener('deviceorientation', onTilt); $('centerBtn').hidden = false;
  tilt.guard = setTimeout(() => { if (!tilt.seen) noTilt('Aucun capteur ne répond : retour aux doigts.'); }, 4000);
}
function tiltInput() {
  if (!opt.tilt || !tilt.zero) return [0, 0];
  const dead = (d, full) => Math.sign(d) * clamp((Math.abs(d) - 2.5) / (full - 2.5), 0, 1);
  return [dead(tilt.roll - tilt.zero[0], 25), dead(tilt.pitch - tilt.zero[1], 18) * (opt.invTilt ? -1 : 1)];
}
$('centerBtn').onclick = recentre;
$('optTilt').onclick = () => { opt.tilt = !opt.tilt; store.set('tilt', opt.tilt); labels(); $('result').hidden = true; if (opt.tilt) tiltOn(); else tiltOff(); };
addEventListener('orientationchange', () => { tilt.seen = false; tilt.zero = null; });

/* ---------- mission pompier : puiser dans un lac, larguer sur les feux ---------- */
const LAKES = (real?.lakes ?? [1, 5, 9].map(i => [...path[Math.round(i * path.length / 12)], 4]))
  .map(([x, y, r]) => ({ x, y, r: r + 7, z: ground(x, y) }));
const FIRES = (() => {
  const rand = rng(29), found = [], far = (a, x, y) => Math.hypot(a.x - x, a.y - y);
  for (let i = 0; i < 20000 && found.length < 6; i++) {
    const t = TREE[(rand() * TREE.length) | 0];
    if (!t) break;
    const [x, y] = t, lake = Math.min(...LAKES.map(l => far(l, x, y)));
    if (Math.min(x, y, N - x, N - y) < 50 || lake < 22 || lake > (i < 10000 ? 90 : 200) || found.some(f => far(f, x, y) < 45)) continue;
    found.push({ x, y, z: ground(x, y), lit: false });
  }
  return found;
})();
const SPLASH = 11, FALL = 30;
let full = false, out = 0, water = null;
const nearest = list => list.reduce((best, p) => !best || Math.hypot(p.x - bird.x, p.y - bird.y) < Math.hypot(best.x - bird.x, best.y - bird.y) ? p : best, null);
// ce que la radio, la flèche et la carte désignent
const target = () => mode !== 'fire' ? RINGS[next] : full ? nearest(FIRES.filter(f => f.lit)) ?? LAKES[0] : nearest(LAKES);
// où tomberait l'eau larguée maintenant
function velocity() {
  if (!opt.sim) return [Math.cos(bird.a) * bird.speed, Math.sin(bird.a) * bird.speed, -4];
  fwd.set(0, 0, -1).applyQuaternion(attitude);
  return [fwd.x * bird.speed, fwd.z * bird.speed, fwd.y * bird.speed - 4];
}
function impact() {
  let [vx, vy, vz] = velocity(), x = bird.x, y = bird.y, z = bird.z - 1.5;
  for (let i = 0; i < 120 && z > ground(x, y); i++) { x += vx * 0.04; y += vy * 0.04; vz -= FALL * 0.04; z += vz * 0.04; }
  return { x, y, z: ground(x, y) };
}
function drop() {
  if (mode !== 'fire' || paused) return;
  if (!full) return say('dry', 2);
  full = false; const [vx, vy, vz] = velocity();
  water = { x: bird.x, y: bird.y, z: bird.z - 1.5, vx, vy, vz, age: 0, down: false };
}
function fireUpdate(dt) {
  if (water) {
    water.age += dt;
    if (!water.down) {
      water.x += water.vx * dt; water.y += water.vy * dt; water.vz -= FALL * dt; water.z += water.vz * dt;
      if (water.z <= ground(water.x, water.y)) {
        water.down = true; water.age = 0;
        const hit = FIRES.filter(f => f.lit && Math.hypot(f.x - water.x, f.y - water.y) <= SPLASH);
        for (const f of hit) { f.lit = false; out++; score += 300; }
        say(hit.length ? 'out' : 'wet', 2.5);
        if (out === FIRES.length) finish();
      }
    } else if (water.age > 0.8) water = null;
  }
  if (mode === 'fire' && !full && LAKES.some(l => Math.hypot(l.x - bird.x, l.y - bird.y) < l.r && bird.z - l.z < 9)) {
    full = true; say('full', 2); navigator.vibrate?.(40);
  }
}
$('drop').addEventListener('pointerdown', e => { e.preventDefault(); drop(); });

$('medal').src = src('medaille');
$('menu').style.setProperty('--art', `url("${src('menu')}")`);

/* ---------- état ---------- */
const bird = {};
let mode = null, paused = true, time = 0, score = 0, next = 0, taken = 0, missed = 0, hits = 0, stun = 0, clock = 0, steerCall = 0;
// l'attitude de l'aigle : il regarde vers -z, comme son dessin ; vers + sur x = son aile droite
const attitude = new THREE.Quaternion(), camQ = new THREE.Quaternion(), dq = new THREE.Quaternion();
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
const fwd = new THREE.Vector3(), side = new THREE.Vector3(), upv = new THREE.Vector3(), angles = new THREE.Euler(0, 0, 0, 'YXZ');
let rolled = 0, looped = 0, upside = 0;
const level = (a, pitch = 0) => attitude.setFromEuler(angles.set(pitch, -a - Math.PI / 2, 0, 'YXZ'));
function place() {
  const [x, y] = path[0], [bx, by] = path[Math.round(path.length / 60)];
  Object.assign(bird, { x, y, z: ground(x, y) + LIFT, a: Math.atan2(by - y, bx - x), turn: 0, climb: 0, speed: 30, side: null });
  level(bird.a); camQ.copy(attitude); rolled = looped = upside = 0;
}
place();

function start(m) {
  $('menu').classList.remove('home'); $('medal').hidden = true; mode = m; paused = false; time = score = next = taken = missed = hits = stun = clock = quiet = out = 0;
  full = false; water = null; FIRES.forEach(f => { f.lit = m === 'fire'; }); $('drop').hidden = m !== 'fire';
  place(); setGas(0.5); if (opt.tilt) tiltOn(); $('menu').hidden = true; $('hud').hidden = false; $('result').hidden = true; $('resume').hidden = true;
  say(m === 'fire' ? 'fire' : 'start', m === 'fire' ? 4 : 3);
}
function pause() {
  if (!mode || paused) return;
  paused = true; sticks.clear(); keys.clear(); $('menu').hidden = false; $('resume').hidden = false;
}
const BEST = real ? 'best3d.tatry' : 'best3d';
function finish() {
  if (mode === 'fire') {
    const total = time + hits * 3, key = real ? 'fire.tatry' : 'fire', best = store.get(key, null), record = best === null || total < best;
    if (record) store.set(key, total);
    $('result').textContent = `Feux éteints en ${total.toFixed(1)} s (${hits} choc${hits > 1 ? 's' : ''}) · ` + (record ? 'nouveau record !' : `record : ${best.toFixed(1)} s`);
    say('done'); $('medal').hidden = false; paused = true; mode = null; $('time').textContent = total.toFixed(1); $('rings').textContent = `🔥 ${out}/${FIRES.length}`;
    $('result').hidden = false; $('menu').hidden = false; $('resume').hidden = true; return;
  }
  const total = time + hits * 3 + missed * 5, best = store.get(BEST, null);
  const record = best === null || total < best;
  if (record) store.set(BEST, total);
  $('result').textContent = `Arrivé en ${total.toFixed(1)} s (${taken}/12 anneaux, ${hits} choc${hits > 1 ? 's' : ''}) · ` +
    (record ? 'nouveau record !' : `record : ${best.toFixed(1)} s`);
  say('end'); $('medal').hidden = false; paused = true; mode = null;
  $('time').textContent = total.toFixed(1); $('rings').textContent = `${taken}/12 ◯`;
  $('result').hidden = false; $('menu').hidden = false; $('resume').hidden = true;
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => start(b.dataset.go));
$('resume').onclick = () => { paused = false; recentre(); $('menu').hidden = true; };
$('pauseBtn').onclick = pause;
$('mapBtn').onclick = () => { $('map').hidden = !$('map').hidden; };
addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- commandes ---------- */
const keys = new Set(), sticks = new Map(), RANGE = 60;
addEventListener('keydown', e => {
  if (e.code === 'Escape') return paused ? $('resume').click() : pause();
  if (e.code === 'KeyM') return $('mapBtn').click();
  if (e.code.startsWith('Arrow') || (e.code === 'Space' && !paused)) e.preventDefault();
  if (e.code === 'Space' && !e.repeat) drop();
  keys.add(e.code);
});
addEventListener('keyup', e => keys.delete(e.code));
const over = $('over');
over.addEventListener('pointerdown', e => {
  if (sticks.size) return;   // un seul manche : il tourne, monte et descend
  sticks.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
  try { over.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ }
});
over.addEventListener('pointermove', e => { const s = sticks.get(e.pointerId); if (s) { s.x = e.clientX; s.y = e.clientY; } });
for (const t of ['pointerup', 'pointercancel']) over.addEventListener(t, e => sticks.delete(e.pointerId));

function input() {
  const k = (...c) => c.some(x => keys.has(x)) ? 1 : 0;
  let tx = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA', 'KeyQ');
  let up = k('ArrowUp', 'KeyW', 'KeyZ') - k('ArrowDown', 'KeyS');
  const [lean, pull] = tiltInput(); tx += lean; up += pull;
  for (const s of opt.tilt ? [] : sticks.values()) {
    tx += clamp((s.x - s.x0) / RANGE, -1, 1);
    up += clamp((s.y0 - s.y) / RANGE, -1, 1) * (opt.inv ? -1 : 1);
  }
  return [clamp(tx, -1, 1), clamp(up, -1, 1)];
}

/* ---------- vol ---------- */
const turnWorld = angle => attitude.premultiply(dq.setFromAxisAngle(AY, angle));
// mode voltige : le manche commande les vitesses de roulis et de tangage ; relâché, l'aigle garde son attitude
function steer(tx, up, dt) {
  attitude.multiply(dq.setFromAxisAngle(AZ, -tx * 2.8 * dt)).multiply(dq.setFromAxisAngle(AX, up * 1.6 * dt));
  side.copy(AX).applyQuaternion(attitude);
  turnWorld(side.y * 1.1 * dt);                  // incliné, on vire
  fwd.set(0, 0, -1).applyQuaternion(attitude);
  if (opt.aid && Math.abs(up) < 0.3) {           // le relief approche et on ne tire pas : le nez remonte
    let need = 0;
    const flat = Math.hypot(fwd.x, fwd.z) || 1;
    for (let d = 0; d <= 30; d += 5) need = Math.max(need, ground(bird.x + fwd.x / flat * d, bird.y + fwd.z / flat * d) + 5 - bird.z);
    if (need > 0 && fwd.y < 0.5) lift(clamp(need / 8, 0, 1) * 1.6 * dt);
  }
  if (bird.z > 165 && fwd.y > -0.2) lift(-1.2 * dt);
  // au bord de la carte, Orol fait demi-tour
  if (Math.min(bird.x, bird.y, N - bird.x, N - bird.y) < 30) {
    const back = angle(Math.atan2(N / 2 - bird.y, N / 2 - bird.x) - bird.a);
    if (Math.abs(back) > 0.4) turnWorld(-Math.sign(back) * 1.6 * dt);
  }
  attitude.normalize(); fwd.set(0, 0, -1).applyQuaternion(attitude);
  bird.speed += (Math.max(6, clamp(10 + gas * 36 - fwd.y * 12, 8, 55) - (stun ? 11 : 0)) - bird.speed) * Math.min(1, dt * 2);
  bird.x = clamp(bird.x + fwd.x * bird.speed * dt, 1, N - 2);
  bird.y = clamp(bird.y + fwd.z * bird.speed * dt, 1, N - 2);
  bird.z += fwd.y * bird.speed * dt;
  if (Math.hypot(fwd.x, fwd.z) > 0.2) bird.a = Math.atan2(fwd.z, fwd.x);
  bird.climb = fwd.y; bird.turn = tx;

  // les figures
  rolled = Math.abs(tx) > 0.4 ? rolled + tx * 2.8 * dt : 0;
  looped = Math.abs(up) > 0.4 ? looped + up * 1.6 * dt : 0;
  if (Math.abs(rolled) >= TAU * 0.95) { rolled = 0; score += 200; say('roll', 2.5); }
  if (Math.abs(looped) >= TAU * 0.95) { looped = 0; score += 500; say('loop', 2.5); }
  upside = upv.set(0, 1, 0).applyQuaternion(attitude).y < -0.7 ? upside + dt : 0;
  if (upside > 2.5 && quiet > 4) say('upside', 2.5);
}
// relève (ou baisse) le nez par rapport à l'horizon, quel que soit le roulis
function lift(amount) {
  fwd.set(0, 0, -1).applyQuaternion(attitude);
  side.crossVectors(fwd, AY);
  if (side.lengthSq() < 0.01) return;
  attitude.premultiply(dq.setFromAxisAngle(side.normalize(), amount));
}
function update(dt) {
  setGas(gas + ((keys.has('KeyR') || keys.has('ShiftLeft') ? 1 : 0) - (keys.has('KeyF') ? 1 : 0)) * dt * 0.8);
  time += dt; clock += dt; quiet += dt; stun = Math.max(0, stun - dt); steerCall += dt;
  let [tx, up] = input();
  const ring = RINGS[next], goal = target(), away = Math.hypot(goal.x - bird.x, goal.y - bird.y);
  const toGoal = angle(Math.atan2(goal.y - bird.y, goal.x - bird.x) - bird.a);
  const scooping = mode === 'fire' && !full && away < 45 && Math.abs(toGoal) < 0.7;
  if (opt.sim) steer(tx, up, dt);
  else {
  if (opt.aid) {
    // évitement du relief : on regarde devant
    let need = 0;
    for (let d = 4; d <= 30; d += 5)
      need = Math.max(need, ground(bird.x + Math.cos(bird.a) * d, bird.y + Math.sin(bird.a) * d) + (scooping ? 2.5 : 5) - bird.z);
    if (need > 0) up = Math.max(up, clamp(need / 12, 0, 0.85));
    if (mode === 'fire') {
      // près d'un lac, seau vide : on descend puiser ; près d'un feu, seau plein : on s'aligne
      if (scooping) { tx = clamp(tx + toGoal * 0.9, -1, 1); if (need <= 0) up = clamp(up + clamp((goal.z + 4 - bird.z) / 10, -0.6, 0.3), -1, 1); }
      else if (full && away < 55 && Math.abs(toGoal) < 0.5) tx = clamp(tx + toGoal * 0.6, -1, 1);
    } else {
    // petit aimant vers l'anneau, quand il est devant et proche
    const dx = ring.x - bird.x, dy = ring.y - bird.y, d = Math.hypot(dx, dy), off = angle(Math.atan2(dy, dx) - bird.a);
    if (d < 55 && Math.abs(off) < 0.6) {
      tx = clamp(tx + off * 0.9, -1, 1);
      up = clamp(up + clamp((ring.z - bird.z) / 14, -0.4, 0.4), -1, 1);
    }
    }
  }
  // au bord de la carte, Orol fait demi-tour
  if (Math.min(bird.x, bird.y, N - bird.x, N - bird.y) < 30) {
    const back = angle(Math.atan2(N / 2 - bird.y, N / 2 - bird.x) - bird.a);
    if (Math.abs(back) > 0.4) tx = Math.sign(back);
  }
  bird.turn += (tx - bird.turn) * Math.min(1, dt * 5);
  bird.climb += (up - bird.climb) * Math.min(1, dt * 5);
  bird.a = angle(bird.a + bird.turn * 1.6 * dt);
  bird.speed += (Math.max(6, clamp(10 + gas * 36 - bird.climb * 8, 8, 50) - (stun ? 11 : 0)) - bird.speed) * Math.min(1, dt * 2);
  bird.x = clamp(bird.x + Math.cos(bird.a) * bird.speed * dt, 1, N - 2);
  bird.y = clamp(bird.y + Math.sin(bird.a) * bird.speed * dt, 1, N - 2);
  bird.z = Math.min(170, bird.z + bird.climb * 19 * dt);
  }

  const clear = bird.z - ground(bird.x, bird.y);
  if (clear < 1.8) {
    bird.z = ground(bird.x, bird.y) + 4.5; bird.climb = 0.6; level(bird.a, 0.4);   // après un choc, on repart à plat
    if (!stun) { stun = 1.2; hits++; say('hit', 2); navigator.vibrate?.(120); }
  } else if (clear < 9 && !stun) {
    score += dt * 20;
    if (clear < 5 && quiet > 9) say('low', 2.5);
  }

  if (mode === 'fire') fireUpdate(dt);
  else {
  // franchissement du plan de l'anneau visé
  const dx = bird.x - ring.x, dy = bird.y - ring.y;
  const along = dx * Math.cos(ring.a) + dy * Math.sin(ring.a), lat = -dx * Math.sin(ring.a) + dy * Math.cos(ring.a);
  if (bird.side !== null && bird.side < 0 && along >= 0 && Math.hypot(lat, along) < 40) {
    if (Math.hypot(lat, bird.z - ring.z) <= ring.r + 1) { taken++; score += 100; say('ring', 2); }
    else { missed++; say('miss', 2.5); }
    next = (next + 1) % RINGS.length; bird.side = null;
    if (mode === 'race' && taken + missed === RINGS.length) finish();
  } else bird.side = along;
  }

  // la hase donne la direction quand on s'éloigne
  const t = target(), off = angle(Math.atan2(t.y - bird.y, t.x - bird.x) - bird.a);
  if (Math.abs(off) > 1.2 && steerCall > 6 && quiet > 2.5) { say(off < 0 ? 'left' : 'right', 2); steerCall = 0; }
  if (quiet > 16) say('idle', 3.5);
  if (radioT > 0 && (radioT -= dt) <= 0) { if (reply) say(reply, 2.4); else $('radio').hidden = true; }
}

/* ---------- décor ---------- */
// monde Three.js : x vers l'est, y vers le haut, z vers le sud (= y de la carte)
const renderer = new THREE.WebGLRenderer({ canvas: $('land'), antialias: true, powerPreference: 'high-performance' });
const HAZE = new THREE.Color(0xbcd6ee), scene = new THREE.Scene();
scene.background = HAZE; scene.fog = new THREE.Fog(HAZE, 70, 360);
const camera = new THREE.PerspectiveCamera(65, 1, 0.5, 900);
const sun = new THREE.DirectionalLight(0xffecc8, 2.5); sun.position.set(-0.6, 0.75, -0.3);
scene.add(sun, new THREE.HemisphereLight(0xd6e8ff, 0x7a7860, 2.0));

const skyDome = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(mix(vec3(0.737,0.839,0.933), vec3(0.20,0.43,0.74), smoothstep(0.0, 0.5, h)), 1.0); }',
}));
scene.add(skyDome);

// grain du sol, répété, pour que les pentes proches ne soient pas lisses comme du plastique
const grain = document.createElement('canvas'); grain.width = grain.height = 128;
{
  const g = grain.getContext('2d'), a = noise(32, 3), b = noise(8, 4), im = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const v = 190 + a(x * 4, y * 4) * 50 + b(x * 4, y * 4) * 30;
    im.data.set([v, v, v, 255], (y * 128 + x) * 4);
  }
  g.putImageData(im, 0, 0);
}
const grainTex = new THREE.CanvasTexture(grain);
grainTex.wrapS = grainTex.wrapT = THREE.RepeatWrapping; grainTex.anisotropy = 4; grainTex.colorSpace = THREE.SRGBColorSpace;

// les choses posées dans le paysage, à bonne distance les unes des autres
function spots(count, seed, ok) {
  const rand = rng(seed), found = [];
  for (let i = 0; i < 60000 && found.length < count; i++) {
    // près du parcours, pour qu'on les croise en volant
    const p = path[(rand() * path.length) | 0], x = p[0] + (rand() - 0.5) * 70, y = p[1] + (rand() - 0.5) * 70;
    if (Math.min(x, y, N - x, N - y) < 40 || found.some(f => Math.hypot(f.x - x, f.y - y) < 60)) continue;
    const z = ground(x, y), slope = Math.max(...[[3, 0], [-3, 0], [0, 3], [0, -3]].map(([a, b]) => Math.abs(ground(x + a, y + b) - z)));
    const k = (y | 0) * N + (x | 0), dry = (real?.lakes ?? []).every(([a, b, r]) => Math.hypot(a - x, b - y) > r + 8);
    if (dry && ok(slope, COL[k * 3], COL[k * 3 + 1], COL[k * 3 + 2], i)) found.push({ x, y, z });
  }
  return found;
}
const meadow = (slope, r, g, b, i) => (g > r + 5 && slope < 1) || (i > 30000 && slope < 1.6);
const LANDMARKS = [
  ['chata', 5, spots(2, 41, (s, r, g, b, i) => s < 1 || (i > 30000 && s < 1.6))],
  ['salas', 4, spots(3, 53, meadow)],
  ['kamzik', 1.6, spots(5, 61, (s, r, g, b) => s > 1 && s < 4 && g <= r + 5 && b < 170)],
  ['medved', 1.9, spots(3, 71, meadow)],
];
// un replat sous chaque maison
for (const [name, room, list] of LANDMARKS) if (name === 'chata' || name === 'salas') for (const p of list)
  for (let y = (p.y - 8) | 0; y <= p.y + 8; y++) for (let x = (p.x - 8) | 0; x <= p.x + 8; x++) {
    const w = clamp((8 - Math.hypot(x - p.x, y - p.y)) / (8 - room * 0.8), 0, 1);
    H[y * N + x] += (p.z - H[y * N + x]) * w;
  }
const taken_ = LANDMARKS.flatMap(([, h, list]) => list.map(p => ({ ...p, room: Math.max(h, 2.5) })));

// le terrain, découpé en tuiles pour ne dessiner que celles qu'on voit
const loader = new THREE.TextureLoader();
const picture = name => { const t = loader.load(src(name)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// en miroir d'une répétition à l'autre : aucune couture visible
const tile = name => { const t = picture(name); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; };
const rockTex = tile('roche'), grassTex = tile('prairie');
const land = new THREE.MeshLambertMaterial({ vertexColors: true });
land.onBeforeCompile = sh => {
  sh.uniforms.grain = { value: grainTex }; sh.uniforms.rock = { value: rockTex }; sh.uniforms.grass = { value: grassTex };
  sh.vertexShader = 'varying vec3 wp; varying vec3 wn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n wp = position; wn = normal;');
  sh.fragmentShader = 'uniform sampler2D grain; uniform sampler2D rock; uniform sampler2D grass; varying vec3 wp; varying vec3 wn;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    vec3 w3 = pow(abs(normalize(wn)), vec3(4.0)); w3 /= w3.x + w3.y + w3.z;
    float near = texture2D(grain, wp.zy / 7.0).g * w3.x + texture2D(grain, wp.xz / 7.0).g * w3.y + texture2D(grain, wp.xy / 7.0).g * w3.z;
    float wide = texture2D(grain, wp.zy / 37.0).g * w3.x + texture2D(grain, wp.xz / 37.0).g * w3.y + texture2D(grain, wp.xy / 37.0).g * w3.z;
    diffuseColor.rgb *= near * wide * 1.9;
    // granite sur les pentes grises, alpage sur le vert ; la neige et la couleur d'ensemble restent
    vec3 base = vColor.rgb;
    float green = smoothstep(0.01, 0.06, base.g - max(base.r, base.b));
    float stone = (1.0 - green) * (1.0 - smoothstep(0.45, 0.65, base.b));
    vec3 tr = texture2D(rock, wp.zy / 23.0).rgb * w3.x + texture2D(rock, wp.xz / 23.0).rgb * w3.y + texture2D(rock, wp.xy / 23.0).rgb * w3.z;
    vec3 tg = texture2D(grass, wp.xz / 13.0).rgb;
    float far = 1.0 - smoothstep(90.0, 260.0, length(vViewPosition));
    diffuseColor.rgb *= mix(vec3(1.0), tr / vec3(0.40, 0.35, 0.30), stone * (0.45 + 0.4 * far));
    diffuseColor.rgb *= mix(vec3(1.0), tg / vec3(0.17, 0.32, 0.01 + tg.b), green * 0.7 * far);`);
};
const tmp = new THREE.Color(), TILE = 64, probeScale = new THREE.Vector3();
for (let ty = 0; ty < N - 1; ty += TILE) for (let tx = 0; tx < N - 1; tx += TILE) {
  const w = Math.min(TILE, N - 1 - tx) + 1, h = Math.min(TILE, N - 1 - ty) + 1;
  const pos = new Float32Array(w * h * 3), col = new Float32Array(w * h * 3), nor = new Float32Array(w * h * 3), idx = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = tx + i, y = ty + j, k = j * w + i, g = y * N + x;
    pos.set([x, H[g], y], k * 3);
    tmp.setRGB(COL[g * 3] / 255, COL[g * 3 + 1] / 255, COL[g * 3 + 2] / 255, THREE.SRGBColorSpace); col.set([tmp.r, tmp.g, tmp.b], k * 3);
    // normales calculées sur toute la carte : pas de couture entre les tuiles
    const nx = H[y * N + Math.max(0, x - 1)] - H[y * N + Math.min(N - 1, x + 1)], nz = H[Math.max(0, y - 1) * N + x] - H[Math.min(N - 1, y + 1) * N + x];
    const l = Math.hypot(nx, 2, nz); nor.set([nx / l, 2 / l, nz / l], k * 3);
    if (i < w - 1 && j < h - 1) idx.push(k, k + w, k + 1, k + 1, k + w, k + w + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setIndex(idx); geo.computeBoundingSphere();
  scene.add(new THREE.Mesh(geo, land));
}

// les maisons en volume, aux couleurs des dessins
{
  const mat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const box = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y + h / 2, z); return m; };
  // un toit à deux pans : un prisme couché le long de x
  const roof = (w, h, d, color, y) => {
    const shape = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), mat(color));
    m.position.y = y; return m;
  };
  const house = (w, d, h, walls, top, gable) => {
    const g = new THREE.Group();
    g.add(box(w * 1.04, 1.2, d * 1.04, 0x9a948a, 0, -0.9, 0), box(w, h, d, walls, 0, 0.3, 0),
      roof(w * 0.98, h * 0.75, d, gable, h + 0.3), roof(w * 1.12, h * 0.8, d * 1.22, top, h + 0.34),
      box(0.3, h * 0.9, 0.3, 0x9a948a, -w * 0.25, h + 0.6, 0), box(0.45, 0.75, 0.05, 0x5a3315, 0, 0.3, d / 2 + 0.02));
    for (const x of [-w * 0.3, w * 0.3]) for (const z of [d / 2 + 0.02, -d / 2 - 0.02]) g.add(box(0.4, 0.4, 0.05, 0x24405c, x, 0.3 + h * 0.4, z));
    return g;
  };
  for (const [name, , list] of LANDMARKS) if (name === 'chata' || name === 'salas') list.forEach((p, i) => {
    const m = name === 'chata' ? house(4, 2.6, 1.7, 0xbdb5a6, 0xd23b36, 0xc98a38) : house(2.8, 2.1, 1.15, 0xa5652b, 0x7c6c5e, 0xc98a38);
    m.position.set(p.x, p.z, p.y); m.rotation.y = i * 2.1 + name.length; scene.add(m);
  });
}
// les animaux, petits : à débusquer
for (const [name, h, list] of LANDMARKS) if (name === 'kamzik' || name === 'medved') {
  const mat = new THREE.SpriteMaterial({ alphaTest: 0.5 });
  const group = list.map(p => { const m = new THREE.Sprite(mat); m.center.set(0.5, 0.06); m.position.set(p.x, p.z, p.y); scene.add(m); return m; });
  mat.map = loader.load(src(name), t => { for (const m of group) m.scale.set(h * t.image.width / t.image.height, h, 1); });
  mat.map.colorSpace = THREE.SRGBColorSpace;
}

// épicéas : deux panneaux croisés qui portent le dessin
{
  const plane = turn => new THREE.PlaneGeometry(1.25, 2.5).translate(0, 1.22, 0).rotateY(turn).toNonIndexed();
  const parts = [plane(0), plane(Math.PI / 2)], tree = new THREE.BufferGeometry();
  for (const [name, size] of [['position', 3], ['uv', 2]]) tree.setAttribute(name, new THREE.Float32BufferAttribute(parts.flatMap(p => [...p.attributes[name].array]), size));
  const mat = new THREE.MeshBasicMaterial({ map: picture('epicea'), alphaTest: 0.35, side: THREE.DoubleSide }), m = new THREE.Matrix4(), cells = new Map();
  for (const t of TREE) {
    if (taken_.some(p => Math.hypot(p.x - t[0], p.y - t[1]) < p.room)) continue;   // une clairière autour
    const k = (t[0] / TILE | 0) + (t[1] / TILE | 0) * 100; (cells.get(k) ?? cells.set(k, []).get(k)).push(t);
  }
  for (const list of cells.values()) {
    const mesh = new THREE.InstancedMesh(tree, mat, list.length);
    list.forEach(([x, y, s], i) => {
      const turn = fine(x * 5, y * 5) * TAU;
      m.makeRotationY(turn).scale(probeScale.set(s, s, s)).setPosition(x, ground(x, y) - 0.15, y); mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, tmp.setScalar(0.38 + fine(x * 3, y * 3) * 0.28));
    });
    mesh.computeBoundingSphere(); scene.add(mesh);
  }
}
if (WATER >= 0) {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(N, N).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x2f6f96, shininess: 90, specular: 0x99bbdd, transparent: true, opacity: 0.85 }));
  water.position.set(N / 2, WATER + 0.15, N / 2); scene.add(water);
}

// quelques cumulus semés dans le ciel
{
  const rand = rng(17), mat = new THREE.SpriteMaterial({ map: picture('nuage'), depthWrite: false, opacity: 0.92 });
  for (let i = 0; i < 38; i++) {
    const cloud = new THREE.Sprite(mat), w = 45 + rand() * 60;
    cloud.position.set(rand() * (N + 300) - 150, 95 + rand() * 60, rand() * (N + 300) - 150);
    cloud.scale.set(w, w * 0.46, 1); scene.add(cloud);
  }
}

for (const [x, y, r] of real?.lakes ?? []) {
  const lake = new THREE.Mesh(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x2f6f96, shininess: 90, specular: 0x99bbdd }));
  lake.position.set(x, ground(x, y) + 0.12, y); scene.add(lake);
}
if (real) $('credit').hidden = false;

/* ---------- anneaux et aigle ---------- */
const ringMeshes = RINGS.map(r => {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r.r, 0.4, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffc928, transparent: true }));
  mesh.position.set(r.x, r.z, r.y); mesh.rotation.y = Math.PI / 2 - r.a; scene.add(mesh); return mesh;
});

const eagle = new THREE.Group(), body = new THREE.Group(), wings = [];
{
  const mat = c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, flatShading: true });
  // forme à plat : points (côté, avant) ; devant = -z
  const flat = (color, pts, y = 0) => {
    const v = [], at = ([x, z], lift) => [x, y + lift, -z];
    for (let i = 1; i < pts.length - 1; i++) v.push(...at(pts[0], 0), ...at(pts[i], 0), ...at(pts[i + 1], 0));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    return new THREE.Mesh(g, mat(color));
  };
  const blob = (color, sx, sy, sz, y, z) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat(color)); b.scale.set(sx, sy, sz); b.position.set(0, y, z); return b; };
  body.add(blob(0x4f321d, 0.48, 0.4, 1.05, 0, 0), blob(0xc9923f, 0.3, 0.28, 0.42, 0.14, -1.02));
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 6).rotateX(-Math.PI / 2), mat(0xf2b71f)); beak.position.set(0, 0.1, -1.52);
  body.add(beak, flat(0x2a190e, [[-0.25, -0.8], [0.25, -0.8], [0.75, -1.85], [0, -2.05], [-0.75, -1.85]]));
  const wingMat = new THREE.MeshBasicMaterial({ map: picture('aile'), color: 0xdddddd, alphaTest: 0.5, side: THREE.DoubleSide });
  for (const side of [1, -1]) {
    const inner = new THREE.Group(), outer = new THREE.Group();
    inner.position.set(0.3 * side, 0.08, 0); outer.position.set(1.6 * side, 0, 0);
    // un morceau du dessin, de l'abscisse a (depuis l'épaule) à b ; l'image est une aile gauche, miroir à droite
    const piece = (a, b) => {
      const span = 3.9, chord = span * 354 / 768, geo = new THREE.PlaneGeometry(b - a, chord).rotateX(-Math.PI / 2);
      const p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const along = a + (b - a) * (1 - uv.getX(i));
        uv.setX(i, 1 - along / span); p.setX(i, along * side);
      }
      return new THREE.Mesh(geo, wingMat);
    };
    inner.add(piece(0, 1.64)); outer.add(piece(0, 2.3));
    for (let i = 0; i < outer.children[0].geometry.attributes.uv.count; i++) {
      const uv = outer.children[0].geometry.attributes.uv; uv.setX(i, uv.getX(i) - 1.6 / 3.9);
    }
    inner.add(outer); body.add(inner); wings.push({ inner, outer, side });
  }
}
eagle.add(body); eagle.rotation.order = 'YXZ'; scene.add(eagle);

// les feux (flammes et fumée), les repères des lacs, le seau et l'eau
function puff(rgb) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, `rgba(${rgb},0.9)`); q.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = q; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const smokeTex = picture('fumee'), flameTex = picture('flammes'), glowTex = puff('255,140,30');
const blazes = FIRES.map((f, i) => {
  const group = new THREE.Group(), flames = [], smoke = [];
  group.position.set(f.x, f.z, f.y);
  for (let j = 0; j < 5; j++) {
    const a = j / 4 * TAU, d = j ? 2.6 : 0, h = j ? 4.5 + (j % 2) : 8;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, alphaTest: 0.05, depthWrite: false, fog: false }));
    flame.center.set(0.5, 0.05); flame.userData.h = h;
    flame.position.set(Math.cos(a) * d, ground(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d) - f.z, Math.sin(a) * d); flames.push(flame); group.add(flame);
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, depthWrite: false, fog: false })); glow.position.y = 3; glow.scale.set(13, 13, 1); group.add(glow);
  for (let j = 0; j < 9; j++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x6a6360, depthWrite: false, fog: false, transparent: true })); smoke.push(s); group.add(s);
  }
  scene.add(group); return { group, flames, smoke, seed: i };
});
// au-dessus de chaque lac, une goutte qui flotte ; sur l'eau, des ronds
const dropTex = (() => {
  const c = document.createElement('canvas'); c.width = 96; c.height = 128;
  const g = c.getContext('2d');
  g.beginPath(); g.moveTo(48, 8); g.bezierCurveTo(62, 38, 88, 58, 88, 82); g.arc(48, 82, 40, 0, Math.PI); g.bezierCurveTo(8, 58, 34, 38, 48, 8); g.closePath();
  g.fillStyle = '#2bb3f3'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke();
  g.beginPath(); g.ellipse(30, 84, 7, 15, 0.35, 0, TAU); g.fillStyle = '#fffc'; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const beacons = LAKES.map(l => {
  const group = new THREE.Group(), mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: dropTex, fog: false }));
  const ripples = [0, 0.5].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, depthWrite: false }));
    m.position.y = 0.3; group.add(m); return m;
  });
  group.position.set(l.x, l.z, l.y); group.add(mark); scene.add(group); return { group, mark, ripples, size: l.r - 7 };
});
const bucket = new THREE.Group(), bucketWater = new THREE.Mesh(new THREE.CircleGeometry(0.4, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x35c8ff }));
{
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.6, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0xc0392b, side: THREE.DoubleSide }));
  can.position.y = -1.25; bucketWater.position.y = -1.0;
  const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.42, -0.95, 0), new THREE.Vector3(0, -0.25, 0), new THREE.Vector3(0.42, -0.95, 0)]), new THREE.LineBasicMaterial({ color: 0x222222 }));
  bucket.add(can, bucketWater, rope); eagle.add(bucket);
}
const drops = Array.from({ length: 70 }, (_, i) => { const r = rng(i * 13 + 7); return [r() - 0.5, r() - 0.5, r() - 0.5]; });
const spray = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(drops.length * 3), 3)),
  new THREE.PointsMaterial({ color: 0x8fdcff, size: 0.9, transparent: true, depthWrite: false }));
spray.frustumCulled = false; scene.add(spray);
const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture('splash'), depthWrite: false })); burst.center.set(0.5, 0.08); scene.add(burst);
const aim = new THREE.Mesh(new THREE.RingGeometry(3.2, 4, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthTest: false }));
scene.add(aim);
function drawFire() {
  const on = mode === 'fire';
  blazes.forEach(({ group, flames, smoke, seed }) => {
    group.visible = on && FIRES[seed].lit;
    flames.forEach((f, j) => {
      const h = f.userData.h * (0.9 + Math.sin(clock * 9 + j * 2 + seed) * 0.16);
      f.scale.set(f.userData.h * (1.05 + Math.sin(clock * 7 + j) * 0.08), h, 1);
    });
    smoke.forEach((s, j) => {
      const t = (clock * 0.12 + j / smoke.length + seed * 0.07) % 1;
      s.position.set(t * t * 9, 4 + t * 42, Math.sin(j * 5) * t * 5); s.scale.setScalar(3 + t * 12); s.material.opacity = (1 - t) * 0.8;
    });
  });
  beacons.forEach(({ group, mark, ripples, size }, i) => {
    group.visible = on && !full;
    if (!group.visible) return;
    // plus grosse de loin, pour rester repérable
    const h = clamp(Math.hypot(group.position.x - bird.x, group.position.z - bird.y) / 16, 3, 11);
    mark.scale.set(h * 0.75, h, 1); mark.position.y = 6 + h / 2 + Math.sin(clock * 2.5 + i) * 0.8;
    ripples.forEach((m, j) => { const t = (clock * 0.6 + j * 0.5) % 1; m.scale.setScalar(size * (0.3 + t * 0.8)); m.material.opacity = 0.8 * (1 - t); });
  });
  bucket.visible = on; bucketWater.visible = full;
  spray.visible = on && !!water;
  if (spray.visible) {
    const p = spray.geometry.attributes.position, wide = water.down ? 2 + water.age * 14 : 1 + water.age * 4;
    drops.forEach(([a, b, c], i) => p.setXYZ(i, water.x + a * wide, water.z + (water.down ? Math.abs(b) * (3 - water.age * 3) : b * wide), water.y + c * wide));
    p.needsUpdate = true; spray.material.opacity = water.down ? 1 - water.age : 0.95;
  }
  burst.visible = on && !!water?.down;
  if (burst.visible) {
    const w = 7 + water.age * 10;
    burst.position.set(water.x, ground(water.x, water.y), water.y); burst.scale.set(w, w * 0.8, 1); burst.material.opacity = clamp(1.3 - water.age * 1.6, 0, 1);
  }
  aim.visible = on && full;
  if (aim.visible) {
    const hit = impact();
    aim.position.set(hit.x, hit.z + 0.6, hit.y);
    aim.material.color.set(FIRES.some(f => f.lit && Math.hypot(f.x - hit.x, f.y - hit.y) <= SPLASH) ? 0x4dff6a : 0xffffff);
  }
}

/* ---------- affichage ---------- */
// les images à plat (nuages, flammes, animaux…) restent d'aplomb sur l'horizon, pas sur l'écran
const flats = new Set();
scene.traverse(o => { if (o.isSprite) flats.add(o.material); });
function uprights() {
  camera.updateMatrixWorld();
  const e = camera.matrixWorld.elements, tilted = Math.atan2(-e[1], e[5]);
  for (const m of flats) m.rotation = tilted;
}
// horizon artificiel : ciel et terre vus par l'aigle, sa silhouette reste au centre
function horizon() {
  const r = 46, x = ow - r - 14, y = oh - r - (ow <= 640 ? 82 : 16);
  fwd.set(0, 0, -1).applyQuaternion(attitude); side.copy(AX).applyQuaternion(attitude); upv.set(0, 1, 0).applyQuaternion(attitude);
  const roll = Math.atan2(side.y, upv.y), drop = Math.asin(clamp(fwd.y, -1, 1)) * r * 0.9;
  octx.save(); octx.translate(x, y); octx.beginPath(); octx.arc(0, 0, r, 0, TAU); octx.clip();
  octx.save(); octx.rotate(roll);
  octx.fillStyle = '#3f8fe0'; octx.fillRect(-3 * r, -4 * r + drop, 6 * r, 4 * r);
  octx.fillStyle = '#8a5a2e'; octx.fillRect(-3 * r, drop, 6 * r, 4 * r);
  octx.strokeStyle = '#fff'; octx.lineWidth = 2; octx.beginPath(); octx.moveTo(-3 * r, drop); octx.lineTo(3 * r, drop);
  for (const step of [-2, -1, 1, 2]) { const h = drop + step * r * 0.9 * Math.PI / 6, w = step % 2 ? 9 : 16; octx.moveTo(-w, h); octx.lineTo(w, h); }
  octx.stroke();
  octx.restore();
  octx.strokeStyle = '#ffc928'; octx.lineWidth = 4; octx.beginPath();
  octx.moveTo(-28, 0); octx.lineTo(-9, 0); octx.lineTo(0, 7); octx.lineTo(9, 0); octx.lineTo(28, 0); octx.stroke();
  octx.restore();
  octx.strokeStyle = '#fffc'; octx.lineWidth = 2; octx.beginPath(); octx.arc(x, y, r, 0, TAU); octx.stroke();
}
const octx = $('over').getContext('2d');
let ow, oh;
function resize() {
  ow = innerWidth; oh = innerHeight;
  const dpr = Math.min(2, devicePixelRatio || 1);
  renderer.setPixelRatio(Math.min(dpr, 1.5)); renderer.setSize(ow, oh, false);
  camera.aspect = ow / oh; camera.fov = ow >= oh ? 62 : 80; camera.updateProjectionMatrix();
  $('over').width = ow * dpr; $('over').height = oh * dpr; octx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize); resize();

const mapImg = document.createElement('canvas'); mapImg.width = mapImg.height = N;
{
  const g = mapImg.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, l = clamp(1 - (H[y * N + Math.min(N - 1, x + 1)] - H[y * N + Math.max(0, x - 1)]) * 0.18, 0.55, 1.3);
    im.data.set([COL[i * 3] * l, COL[i * 3 + 1] * l, COL[i * 3 + 2] * l, 255], i * 4);
  }
  g.putImageData(im, 0, 0);
}
const mctx = $('map').getContext('2d');
function drawMap() {
  const k = 160 / 220, turn = -bird.a - Math.PI / 2, c = Math.cos(turn), s = Math.sin(turn);   // cap en haut
  mctx.save(); mctx.fillStyle = '#234'; mctx.fillRect(0, 0, 160, 160);
  mctx.translate(80, 80); mctx.rotate(turn); mctx.scale(k, k); mctx.drawImage(mapImg, -bird.x, -bird.y); mctx.restore();
  const goal = target();
  const marks = mode === 'fire' ? [...LAKES.map(l => [l, '#35c8ff']), ...FIRES.filter(f => f.lit).map(f => [f, '#ff6a1a'])] : RINGS.map((r, i) => [r, i === next ? '#ffc928' : '#fffa']);
  marks.forEach(([r, color]) => {
    let dx = (r.x - bird.x) * k, dy = (r.y - bird.y) * k;
    const d = Math.hypot(dx, dy);
    if (r !== goal && d > 74) return;
    if (d > 74) { dx *= 74 / d; dy *= 74 / d; }
    mctx.fillStyle = color;
    mctx.beginPath(); mctx.arc(80 + dx * c - dy * s, 80 + dx * s + dy * c, r === goal ? 6 : mode === 'fire' ? 4 : 3, 0, TAU); mctx.fill();
  });
  mctx.fillStyle = '#e33'; mctx.beginPath(); mctx.moveTo(80, 70); mctx.lineTo(86, 88); mctx.lineTo(74, 88); mctx.fill();
}

let flapT = 0, before = 0;
const look = new THREE.Vector3(), probe = new THREE.Vector3();
function draw() {
  const dt = Math.min(0.05, Math.max(0, clock - before)); before = clock;
  if (opt.sim) {
    // la caméra suit l'attitude, avec un léger retard
    camQ.slerp(attitude, Math.min(1, dt * 7));
    camera.position.set(0, 3.6, 11).applyQuaternion(camQ).add(probe.set(bird.x, bird.z, bird.y));
    camera.position.y = Math.max(camera.position.y, ground(camera.position.x, camera.position.z) + 1.5);
    camera.up.set(0, 1, 0).applyQuaternion(camQ);
    camera.lookAt(look.set(0, 0, -14).applyQuaternion(camQ).add(probe));
  } else {
    camera.up.set(0, 1, 0);
    const ca = Math.cos(bird.a), sa = Math.sin(bird.a);
    const cx = bird.x - ca * 11, cz = bird.y - sa * 11;
    camera.position.set(cx, Math.max(bird.z + 5, ground(cx, cz) + 2.5), cz);
    camera.lookAt(look.set(bird.x + ca * 14, bird.z + bird.climb * 4, bird.y + sa * 14));
    camera.rotateZ(-bird.turn * 0.14);
  }
  skyDome.position.copy(camera.position);

  eagle.position.set(bird.x, bird.z, bird.y);
  if (opt.sim) eagle.quaternion.copy(attitude);
  else eagle.rotation.set(bird.climb * 0.35, -bird.a - Math.PI / 2, -bird.turn * 0.65);
  flapT += dt * (bird.climb > 0.1 ? 9 : 5);
  const flap = Math.sin(flapT) * (bird.climb < -0.3 ? 0.08 : 0.34 + Math.max(0, bird.climb) * 0.25);
  for (const w of wings) { w.inner.rotation.z = (flap + 0.08) * w.side; w.outer.rotation.z = Math.sin(flapT - 0.9) * Math.abs(flap) * 1.1 * w.side; }
  eagle.visible = !(stun && (clock * 12 | 0) % 2);

  ringMeshes.forEach((m, i) => {
    const ahead = (i - next + 12) % 12;
    m.visible = mode !== 'fire' && ahead < 3; m.material.color.set(ahead ? 0xffffff : 0xffc928); m.material.opacity = ahead ? 0.65 : 1;
  });
  drawFire();
  uprights();
  renderer.render(scene, camera);

  octx.clearRect(0, 0, ow, oh);
  if (mode) {
    if (opt.sim) horizon();
    // flèche vers l'anneau quand il n'est pas à l'écran
    const r = target(), p = probe.set(r.x, r.z, r.y).project(camera);
    if (p.z > 1 || Math.abs(p.x) > 1) {
      const off = angle(Math.atan2(r.y - bird.y, r.x - bird.x) - bird.a), dir = off < 0 ? -1 : 1;
      const x = ow / 2 + dir * ow * 0.4, y = oh * 0.45;
      octx.fillStyle = mode !== 'fire' ? '#ffc928' : full ? '#ff6a1a' : '#35c8ff'; octx.beginPath(); octx.moveTo(x + dir * 26, y); octx.lineTo(x - dir * 8, y - 22); octx.lineTo(x - dir * 8, y + 22); octx.fill();
    }
    for (const s of opt.tilt ? [] : sticks.values()) {
      octx.strokeStyle = '#fff8'; octx.lineWidth = 2; octx.beginPath(); octx.arc(s.x0, s.y0, RANGE, 0, TAU); octx.stroke();
      octx.fillStyle = '#fff9'; octx.beginPath();
      octx.arc(s.x0 + clamp(s.x - s.x0, -RANGE, RANGE), s.y0 + clamp(s.y - s.y0, -RANGE, RANGE), 20, 0, TAU); octx.fill();
    }
    $('time').textContent = (time + hits * 3 + missed * 5).toFixed(1);
    $('rings').textContent = mode === 'fire' ? `🔥 ${out}/${FIRES.length} · ${full ? '💧 plein' : 'vide'}` : mode === 'race' ? `${taken}/12 ◯` : `${taken} ◯`;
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
window.__orol = { attitude, LANDMARKS, FIRES, LAKES, impact, drop, fire: () => ({ full, out }), bird, RINGS, ground, renderer, update, start, state: () => ({ mode, next, taken, missed, hits, time }) };
