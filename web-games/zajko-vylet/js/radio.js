// Radio Zajko : six morceaux composes pour le jeu (melodies originales), joues par le code. Chacun est rendu une fois en memoire
// (render), puis lu comme un disque : la musique ne coute rien pendant la course. Slovaque a faire relire par un natif.
// Une melodie : 'note:temps' separes par des espaces ; r = silence. Les accords (un par mesure) donnent la basse et l'accompagnement.
const seq = (s) => { const L = []; let t = 0; for (const x of s.trim().split(/\s+/)) { if (x === '|') continue; const [n, d] = x.split(':'); if (n !== 'r') L.push([t, +n, +d]); t += +d; } L.len = t; return L; };
const CH = { Am: [57, 60, 64], E: [56, 59, 64], Dm: [57, 62, 65], C: [55, 60, 64], G: [55, 59, 62], F: [57, 60, 65], Em: [55, 59, 64], D: [57, 62, 66], Bm: [54, 59, 62], C7: [55, 58, 64], Bb: [58, 62, 65], F7: [57, 60, 63], Fm: [56, 60, 65], Db: [56, 61, 65], Ab: [56, 60, 63], Eb: [55, 58, 63], Dm9: [53, 60, 64], G7: [53, 59, 62], Cj: [52, 59, 62], Am7: [55, 60, 64] };
const ROOT = { Am: 45, E: 40, Dm: 38, C: 36, G: 43, F: 41, Em: 40, D: 38, Bm: 47, C7: 36, Bb: 46, F7: 41, Fm: 41, Db: 37, Ab: 44, Eb: 39, Dm9: 38, G7: 43, Cj: 36, Am7: 45 };

export const SONGS = {
  tanec: { sk: 'Plný plyn', fr: 'à fond', style: 'dance', bpm: 138, beats: 4, form: 'iAABA',
    A: ['Fm Db Ab Eb Fm Db Eb Eb', '80:.75 80:.75 79:.5 77:1 75:1 | 77:.75 77:.75 75:.5 73:1 77:1 | 75:.75 80:.75 79:.5 75:1 72:1 | 70:1 72:1 75:2 | 80:.75 80:.75 82:.5 84:1 80:1 | 82:.75 80:.75 77:.5 73:1 77:1 | 79:.75 79:.75 77:.5 75:1 70:1 | 75:1 79:1 82:2'],
    B: ['Db Eb Fm Fm Db Eb Ab Eb', '77:2 80:2 | 79:2 75:2 | 77:1 75:1 72:1 75:1 | 72:3 r:1 | 77:2 80:2 | 82:2 79:2 | 84:1 82:1 80:1 75:1 | 79:2 82:2'] },
  vracak: { sk: 'Vracák 95', fr: 'épingle 95', style: 'rally', bpm: 150, beats: 4, form: 'iAABAB',
    A: ['Em C D Bm Em C G D', '76:1.5 79:.5 78:.5 76:.5 74:1 | 76:1.5 72:.5 74:.5 76:.5 79:1 | 78:1.5 81:.5 78:.5 74:.5 69:1 | 71:1 74:1 78:2 | 76:1.5 79:.5 83:1 81:.5 79:.5 | 79:1 76:1 72:1 76:1 | 74:1.5 71:.5 74:.5 79:.5 83:1 | 81:3 r:1'],
    B: ['Am Bm C D Am Bm C D', '81:2 79:1 76:1 | 78:2 74:1 71:1 | 79:2 76:1 72:1 | 78:1 79:1 81:2 | 84:2 81:1 79:1 | 78:1.5 79:.5 78:1 74:1 | 76:1 79:1 84:1 83:1 | 81:4'] },
  polka: { sk: 'Marekova polka', fr: 'la polka de Marek', style: 'polka', bpm: 126, beats: 2, form: 'iAABBA',
    A: ['F F C7 C7 C7 C7 F F F F Bb Bb Bb F C7 F', '72:.5 77:.5 81:.5 77:.5 | 84:1 81:1 | 79:.5 82:.5 79:.5 76:.5 | 72:2 | 76:.5 79:.5 82:.5 79:.5 | 84:1 82:1 | 81:.5 82:.5 81:.5 79:.5 | 77:2 | 81:.5 81:.5 84:.5 81:.5 | 77:1 77:1 | 82:.5 82:.5 86:.5 82:.5 | 77:1 74:1 | 82:.5 81:.5 79:.5 77:.5 | 81:1 77:1 | 79:.5 82:.5 76:.5 79:.5 | 77:2'],
    B: ['Bb Bb F7 F7 F7 F7 Bb Bb Bb Bb F7 F7 F7 F7 Bb Bb', '74:2 | 77:2 | 75:1.5 74:.5 | 72:2 | 69:2 | 72:2 | 75:1.5 72:.5 | 74:2 | 74:1.5 77:.5 | 82:2 | 81:1.5 79:.5 | 77:2 | 75:1 72:1 | 69:1 72:1 | 70:2 | 70:1 r:1'] },
  dazd: { sk: 'Dážď na Orave', fr: 'la pluie sur Orava', style: 'rain', bpm: 86, beats: 4, form: 'iAAB',
    A: ['Dm9 G7 Cj Am7 Dm9 G7 Cj Am7', '74:2.5 72:.5 74:1 | 71:2 69:1 67:1 | 72:3 76:1 | 72:2 69:2 | 74:1 77:1 81:2 | 79:1 77:1 74:2 | 76:2 74:1 72:1 | 69:4'],
    B: ['F C Dm9 Am7 F C Dm9 G7', '77:2 81:2 | 79:3 76:1 | 77:1 76:1 74:2 | 72:4 | 81:2 84:2 | 83:1 79:1 76:2 | 77:2 74:2 | 71:3 r:1'] },
  noc: { sk: 'Nočná jazda', fr: 'conduite de nuit', style: 'night', bpm: 104, beats: 4, form: 'iAABA',
    A: ['Am F C G Am F G Am', '76:2 74:1 72:1 | 69:3 72:1 | 79:2 76:1 74:1 | 74:3 71:1 | 72:1 74:1 76:2 | 77:1 76:1 72:2 | 74:2 71:1 74:1 | 69:4'],
    B: ['F G Am Am F G C E', '81:3 79:1 | 79:2 74:2 | 76:1 77:1 76:1 72:1 | 76:4 | 81:3 84:1 | 83:2 79:2 | 84:1 83:1 79:1 76:1 | 80:4'] },
  cardas: { sk: 'Čardáš na štvorke', fr: 'csardas en quatrième', style: 'csardas', bpm: 112, to: 176, beats: 2, form: 'iAABBAABB',
    A: ['Am Am E Am Dm Am E Am', '69:.5 72:.5 76:.5 76:.5 | 77:.5 76:.5 74:.5 72:.5 | 71:.5 74:.5 76:.5 68:.5 | 69:1 69:1 | 74:.5 77:.5 81:.5 81:.5 | 76:.5 72:.5 69:.5 72:.5 | 71:.5 72:.5 74:.5 71:.5 | 69:1 r:1'],
    B: ['C G C C Dm Am E Am', '79:.5 79:.5 76:.5 72:.5 | 74:.5 74:.5 71:.5 67:.5 | 72:.5 76:.5 79:.5 76:.5 | 79:1.5 77:.5 | 77:.5 76:.5 74:.5 77:.5 | 76:.5 74:.5 72:.5 76:.5 | 74:.5 72:.5 71:.5 68:.5 | 69:2'] },
};
export const ORDER = ['tanec', 'vracak', 'polka', 'dazd', 'noc', 'cardas'];   // apres la nuit vient le csardas : on rentre chez babka
export const FIRST = { bratislava: 'tanec', bojnice: 'polka', orava: 'dazd', tatry: 'vracak', spis: 'cardas', kosice: 'noc', presov: 'noc' };

/** La partition complete d'un morceau : [{ t, d, i : instrument, n : note, v }] en secondes, et la duree. */
export function score(id) {
  const S = SONGS[id], out = [], T = S.form.length, secs = [...S.form].map((k) => k === 'i' ? { ch: S.A[0].split(' ').slice(0, S.beats === 2 ? 4 : 2), mel: null, k } : { ch: S[k][0].split(' '), mel: seq(S[k][1]), k });
  const bars = secs.reduce((a, s) => a + s.ch.length, 0); let t = 0, bar = 0; const put = (i, at, d, n, v = 1) => out.push({ t: at, d, i, n, v });
  secs.forEach((s, si) => {
    const seen = secs.slice(0, si).filter((x) => x.k === s.k).length, starts = [];
    for (const c of s.ch) {
      const b = 60 / (S.to ? S.bpm + (S.to - S.bpm) * (bar / bars) : S.bpm), r = ROOT[c], q = CH[c], full = s.mel || bar > 0, last = bar === bars - 1; starts.push([t, b]);
      const at = (x) => t + x * b;
      if (S.style === 'csardas') { for (let k = 0; k < 2; k++) { put('bass', at(k), b * .45, k && r > 40 ? r - 5 : r, .9); if (!last || !k) for (const n of q) put('fiddle', at(k + .5), b * .22, n + 12, .3); } if (si > 4) for (let k = 0; k < 4; k++) put('hat', at(k / 2), .03, 0, k % 2 ? .55 : .3); if (si > 2) put('stomp', at(0), .1, 0, .7); }
      else if (S.style === 'polka') { put('tuba', at(0), b * .7, r > 42 ? r - 12 + 12 : r, 1); put('tuba', at(1), b * .6, r - 5 < 34 ? r + 7 : r - 5, .85); for (const k of [.5, 1.5]) { for (const n of q) put('horn', at(k), b * .3, n, .34); put('snare', at(k), .06, 0, .4); } put('kick', at(0), .1, 0, .6); }
      else if (S.style === 'dance') { for (let k = 0; k < 4; k++) { put('kick', at(k), .2, 0, 1); put('hat', at(k + .5), .06, 0, .7); put('saw', at(k + .5), b * .42, r, .8); put('saw', at(k + .75), b * .2, r + 12, .45); } if (full) { put('clap', at(1), .1, 0, .7); put('clap', at(3), .1, 0, .7); for (const k of [0, .75, 1.5, 2.5, 3.25]) for (const n of q) put('piano', at(k), b * .4, n + 12, .3); } }
      else if (S.style === 'rally') { for (let k = 0; k < 8; k++) put('saw', at(k / 2), b * .4, r + (k % 4 === 3 ? 12 : 0), .9); for (const k of [0, 1.25, 2.5]) put('kick', at(k), .2, 0, 1); for (const k of [1, 3]) put('snare', at(k), .16, 0, 1); put('snare', at(3.75), .06, 0, .4); for (let k = 0; k < 8; k++) put('hat', at(k / 2 + (k % 2 ? .02 : 0)), .04, 0, k % 2 ? .6 : .35); if (s.k === 'B') for (let k = 0; k < 16; k++) put('chip', at(k / 4), b * .2, [q[0], q[1], q[2], q[0] + 12][k % 4] + 12, .32); else if (full) for (const n of q) put('pad', at(0), b * 3.9, n, .4); }
      else if (S.style === 'night') { for (let k = 0; k < 8; k++) put('saw', at(k / 2), b * .42, r + (k % 2 ? 12 : 0), .7); put('kick', at(0), .2, 0, .9); put('kick', at(2), .2, 0, .9); put('snare', at(1), .25, 0, .9); put('snare', at(3), .25, 0, .9); for (let k = 0; k < 8; k++) put('hat', at(k / 2), .03, 0, .3); for (const n of q) put('pad', at(0), b * 3.95, n + 12, .55); }
      else { put('sub', at(0), b * 1.8, r, .9); put('sub', at(2.5), b * 1.3, r, .7); for (const [k, v] of [[0, .5], [1.5, .3], [2.5, .4]]) q.forEach((n, j) => put('ep', at(k) + j * .018, b * 1.4, n + (j ? 0 : 0), v)); put('kick', at(0), .2, 0, .6); put('kick', at(2.62), .2, 0, .45); put('brush', at(1), .16, 0, .6); put('brush', at(3), .16, 0, .6); for (let k = 0; k < 4; k++) put('hat', at(k + .62), .03, 0, .28); }
      t += b * S.beats; bar++;
    }
    if (s.mel) for (const [mb, n, d] of s.mel) {
      const k = Math.floor(mb / S.beats + 1e-6), [t0, b] = starts[k], a = t0 + (mb - k * S.beats) * b, L = d * b;
      if (S.style === 'csardas') { put('violin', a, L * .92, n, 1); if (seen % 2) put('violin', a, L * .92, third(n, s.ch[k]), .5); if (d === .5 && si > 5 && Math.round(mb * 2) % 4 === 0) put('violin', a, L * .25, n + 2, .35); }
      else if (S.style === 'polka') { put('trumpet', a, L * .82, n, 1); put('trumpet', a, L * .82, third(n, s.ch[k]), .6); if (seen && d <= .5) put('clarinet', a, L * .5, n + 12, .4); }
      else if (S.style === 'dance') { put('lead', a, L * .85, n, 1); if (seen) put('lead', a, L * .8, n + 12, .35); }
      else if (S.style === 'rally') { put('lead', a, L * .92, n, 1); put('lead', a + b * .75, L * .6, n, .22); }
      else if (S.style === 'night') { put('soft', a, L * .97, n, 1); put('soft', a + b * .75, L * .7, n, .28); }
      else put('flute', a, L * .95, n, 1);
    }
  });
  return { notes: out, len: t };
}
/** La note de l'accord juste en dessous : la deuxieme voix. */
function third(n, c) { const P = new Set(CH[c].map((x) => x % 12)); for (let m = n - 3; m > n - 10; m--) if (P.has(m % 12)) return m; return n - 12; }

// [forme, desaccord en cents] x n, volume, attaque, declin (0 = tenu), filtre, vibrato, echo
const INS = { bass: [[['tri', 0], ['sqr', 0]], .3, .005, .3, 700], sub: [[['sin', 0], ['tri', 0]], .3, .02, 0, 500], saw: [[['saw', -6], ['saw', 6]], .17, .004, .25, 1100], tuba: [[['saw', 0], ['tri', 0]], .3, .02, .35, 480],
  fiddle: [[['saw', 0]], .1, .006, .12, 2200], violin: [[['saw', -4], ['saw', 5]], .15, .025, 0, 3600, 5.8, .25], horn: [[['saw', 0]], .12, .012, .15, 1300], trumpet: [[['saw', -3], ['sqr', 3]], .14, .018, 0, 2900, 4.5, .15], clarinet: [[['sqr', 0]], .1, .02, 0, 2600, 5, .15],
  piano: [[['tri', 0], ['sqr', 4]], .11, .003, .3, 2600, 0, .15], chip: [[['sqr', 0]], .11, .003, .09, 3200, 0, .4], pad: [[['saw', -9], ['saw', 9]], .055, .12, 0, 1250, 0, .3], lead: [[['saw', -11], ['saw', 0], ['saw', 11]], .105, .008, 0, 3800, 5, .35], soft: [[['tri', -5], ['saw', 6]], .17, .05, 0, 1700, 5, .5],
  ep: [[['sin', 0], ['tri', 3]], .17, .004, .9, 1500, 0, .3], flute: [[['tri', 0], ['sin', 1200]], .3, .07, 0, 2200, 5, .5] };
/** Le morceau en memoire, calcule note par note (sans Web Audio : marche aussi dans un worker et dans node). */
export function render(id, R = 32000) {
  const { notes, len } = score(id), N = Math.ceil((len + 1.2) * R), out = new Float32Array(N), wet = new Float32Array(N), hz = (n) => 440 * 2 ** ((n - 69) / 12), P2 = Math.PI * 2;
  const nd = new Float32Array(R); for (let i = 0, q = 7; i < R; i++) { q = (q * 16807) % 2147483647; nd[i] = q / 1073741823.5 - 1; }
  const blep = (t, dt) => { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; };   // adoucit les sauts des ondes en dents de scie et carrees
  const wave = { sin: (p) => Math.sin(P2 * p), tri: (p) => 4 * Math.abs(p - .5) - 1, saw: (p, d) => 2 * p - 1 - blep(p, d), sqr: (p, d) => (p < .5 ? 1 : -1) + blep(p, d) - blep((p + .5) % 1, d) };
  // bruit filtre : filtre a variables d'etat, sortie basse, bande ou haute
  const hit = (t, d, type, f, v, q = .8) => { const a = Math.round(t * R), n = Math.min(N - a, Math.round(d * R)), g = Math.tan(Math.PI * Math.min(.45, f / R)), k = 1 / q, h = 1 / (1 + g * (g + k)), o = (a * 7) % R; let x1 = 0, x2 = 0; for (let i = 0; i < n; i++) { const x = nd[(o + i) % R], y = (x - (k + g) * x1 - x2) * h, b = g * y + x1, l = g * b + x2; x1 = g * y + b; x2 = g * b + l; out[a + i] += (type === 'high' ? y : type === 'band' ? b * k : l) * v * Math.exp(-6.9 * i / n); } };
  const thud = (t, f0, f1, d, v) => { const a = Math.round(t * R), n = Math.min(N - a, Math.round(d * R)); let p = 0; for (let i = 0; i < n; i++) { p += f0 * (f1 / f0) ** Math.min(1, i / n / .6) / R; out[a + i] += Math.sin(P2 * p) * v * Math.exp(-6.9 * i / n); } };
  for (const { t, d, i, n, v } of notes) {
    if (i === 'kick') { thud(t, 170, 48, .24, .75 * v); hit(t, .02, 'high', 1500, .15 * v); } else if (i === 'snare') { thud(t, 230, 150, .09, .3 * v); hit(t, Math.max(.07, d), 'high', 1300, .38 * v); } else if (i === 'hat') hit(t, d + .02, 'high', 7000, .3 * v); else if (i === 'clap') { for (const e of [0, .012, .025]) hit(t + e, .1, 'band', 1600, .5 * v, 1.2); } else if (i === 'brush') hit(t, d, 'band', 2600, .3 * v, .5); else if (i === 'stomp') { thud(t, 120, 60, .12, .5 * v); hit(t, .04, 'band', 900, .3 * v); } else {
      const [W, amp, at0, dec, cut, vib = 0, echo = 0] = INS[i], a = Math.round(t * R), at = Math.min(at0, d * .4), end = dec ? Math.max(dec, at + .02) : d, n1 = Math.min(N - a, Math.round((end + .05) * R)), f = hz(n), V = amp * v, dt = W.map((w) => f * 2 ** (w[1] / 1200) / R), ph = W.map((_, k) => (k * .37) % 1), fn = W.map((w) => wave[w[0]]), c0 = cut * (i === 'saw' ? 2 : 1), kq = 1 / (i === 'saw' ? 3 : .8);
      let x1 = 0, x2 = 0, g = 0, h = 0, m = 1;
      for (let j = 0; j < n1; j++) {
        const s = j / R; if (j % 32 === 0) { g = Math.tan(Math.PI * Math.min(.45, c0 * (cut * .8 / c0) ** Math.min(1, s / Math.max(.06, d)) / R)); h = 1 / (1 + g * (g + kq)); m = vib && d > .28 && s > .12 ? 1 + .006 * Math.min(1, (s - .12) / .18) * Math.sin(P2 * vib * s) : 1; }
        let x = 0; for (let k = 0; k < fn.length; k++) { const e = dt[k] * m; ph[k] += e; if (ph[k] >= 1) ph[k] -= 1; x += fn[k](ph[k], e); }
        const y = (x - (kq + g) * x1 - x2) * h, b = g * y + x1, l = g * b + x2; x1 = g * y + b; x2 = g * b + l;
        const e = s < at ? s / at : dec ? s < end ? .08 ** ((s - at) / (end - at)) : .08 * (1 - (s - end) / .05) : s < d - .03 ? 1 : Math.max(0, 1 - (s - d + .03) / .08), z = l * V * e; out[a + j] += z; if (echo) wet[a + j] += z * echo;
      }
      if (i === 'flute') hit(t, Math.min(.5, d), 'band', f * 2, .06 * v, 2);
    }
  }
  const D = Math.round(.19 * R), a = 1 - Math.exp(-P2 * 2400 / R); let lp = 0, hp = 0, e = 0; const ha = 1 - Math.exp(-P2 * 70 / R);   // echo, puis coupe des tres graves
  for (let i = D; i < N; i++) { lp += a * (wet[i - D] - lp); wet[i] += lp * .32; out[i] += lp; }
  for (let i = 0; i < N; i++) { hp += ha * (out[i] - hp); out[i] -= hp; e += out[i] ** 2; }
  const k = .15 / Math.sqrt(e / N); for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i] * k * 1.1) * .9;   // tous au meme volume, pointes arrondies
  return out;
}
// ce fichier est aussi le fil a part qui calcule les morceaux, pour ne pas faire ralentir la course
const RATE = 32000; if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = (m) => { const d = render(m.data, RATE); self.postMessage({ id: m.data, d }, [d.buffer]); };
let worker; const wait = new Map();
function compute(id) {
  if (worker === undefined) { try { worker = new Worker(import.meta.url, { type: 'module' }); worker.onmessage = (m) => { wait.get(m.data.id)?.(m.data.d); wait.delete(m.data.id); }; worker.onerror = () => { worker = null; for (const [k, f] of wait) f(render(k, RATE)); wait.clear(); }; } catch (e) { worker = null; } }
  return worker ? new Promise((ok) => { wait.set(id, ok); worker.postMessage(id); }) : new Promise((ok) => setTimeout(() => ok(render(id, RATE)), 50));
}

/** L'autoradio : un morceau par speciale pour commencer, puis les autres a la suite. */
export function radio(ac, { level = .5, on = true, changed } = {}) {
  const g = ac.createGain(); g.gain.value = 0; g.connect(ac.out || ac.destination); const cache = new Map(); let cur = null, src = null, turn = 0, live = false;
  const get = (id) => { if (!cache.has(id)) { cache.set(id, compute(id).then((d) => { const b = ac.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); return b; })); for (const k of cache.keys()) if (cache.size > 2 && k !== id && k !== cur) { cache.delete(k); break; } } return cache.get(id); };
  const next = (id) => ORDER[(ORDER.indexOf(id) + 1) % ORDER.length], stop = () => { turn++; if (src) { src.onended = null; try { src.stop(); } catch (e) { /* deja fini */ } src = null; } };
  const api = {
    level, on, get title() { return SONGS[cur]; },
    async play(id) { stop(); cur = id; if (!api.on) return; const me = turn; changed?.(SONGS[id]); const b = await get(id); if (me !== turn) return; src = ac.createBufferSource(); src.buffer = b; src.connect(g); src.playbackRate.value = live ? 1 : 0; src.onended = () => { if (me === turn) api.play(next(cur)); }; src.start(); setTimeout(() => { if (me === turn) get(next(id)); }, 9000); },
    /** Le bouton : morceau suivant ; apres le tour complet, la radio s'eteint ; puis elle se rallume. */
    press(first) { if (!api.on) { api.on = true; api.n = 0; api.play(first); } else if (++api.n >= ORDER.length) { api.on = false; stop(); changed?.(null); } else api.play(next(cur)); },
    n: 0, stop,
    frame(run, talk) { if (run !== live) { live = run; if (src) src.playbackRate.setValueAtTime(run ? 1 : 0, ac.currentTime); } g.gain.setTargetAtTime(run ? api.level * (talk ? .3 : 1) : 0, ac.currentTime, talk ? .06 : .3); },
  };
  return api;
}
