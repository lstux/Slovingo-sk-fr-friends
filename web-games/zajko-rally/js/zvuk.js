// Tous les sons, fabriques par le code (Web Audio) : moteur, vent, pneus, revetements, bips, accessoires de Marek.
// sound(ac) marche aussi avec un OfflineAudioContext : tests/zvuk.html mesure le resultat sans haut-parleur.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const TOPS = [.24, .44, .63, .82, 1.08], IDLE = 850, MAX = 5600;   // fin de chaque rapport (part de la vitesse maximale), regimes en tours/min
const RUM = { sotolina: [2300, .13, .15], polna: [260, .3, .45], blato: [520, .2, .2], macky: [330, .26, .85] };   // hauteur, volume, saccade

/** Le regime : cinq vitesses, avec un petit creux au passage. Sans son, donc testable. */
export class Gearbox {
  constructor() { this.g = 0; this.rpm = IDLE; this.shift = 0; }
  step(dt, { v, vmax, gas, air, loose }) {
    const r = v / vmax;
    if (this.shift > 0) this.shift -= dt;
    else if (r > TOPS[this.g] * .97 && this.g < 4) { this.g++; this.shift = .16; } else if (this.g && r < TOPS[this.g - 1] * .8) { this.g--; this.shift = .1; }
    let want = v < 1.5 ? IDLE + gas * 3300 : Math.max(IDLE, 700 + r / TOPS[this.g] * (MAX - 900)) + (loose ? gas * 350 : 0);
    if (air) want = Math.min(MAX + 500, want + 500 + gas * 1500);
    this.rpm += (want - this.rpm) * Math.min(1, dt * (this.shift > 0 ? 14 : v < 1.5 ? 6 : 11));
    return this.rpm;
  }
}

/** Deux tours de moteur en boucle (4 explosions inegales) : le « teuf-teuf » d'un vieux quatre cylindres a plat. */
function loop(ac, rpm, tones, seed) {
  const R = ac.sampleRate, n = Math.round(R * 120 / rpm) * 2, T = n / 8, b = ac.createBuffer(1, n, R), d = b.getChannelData(0), force = [1, .72, .9, .62, .96, .78, .86, .68];
  let q = seed; const noise = () => { q = (q * 16807) % 2147483647; return q / 1073741823.5 - 1; };
  for (let k = 0; k < 8; k++) for (let i = 0; i < T * 3; i++) {
    const t = i / R, x = i / T; let s = 0; for (const [f, a, dk] of tones) s += a * Math.sin(6.2832 * f * t) * Math.exp(-x * dk);
    s += noise() * .3 * Math.exp(-x * 7); d[(Math.round(k * T) + i) % n] += s * force[k] * Math.min(1, i / (R * .0006));
  }
  let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < n; i++) d[i] /= m; return b;
}

export function sound(ac) {
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, filt = (type, f, q = .7) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const osc = (type, f) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; }, set = (p, v, t = .05) => p.setTargetAtTime(v, ac.currentTime, t);
  const out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 6; const master = gain(1, out); out.connect(ac.destination); const duck = gain(1, master);
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = ac.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.start();

  // --- moteur : une boucle grave (ralenti) et une boucle vive, melangees selon le regime, puis saturees et eclaircies par les gaz
  const box = new Gearbox(), motor = gain(0, duck), lp = filt('lowpass', 1500, .5), body = filt('peaking', 850, 1.1), hp = filt('highpass', 90), sat = ac.createWaveShaper(), curve = new Float32Array(257);
  for (let i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 2.4) * .8; sat.curve = curve; body.gain.value = 7; sat.connect(body).connect(lp).connect(hp).connect(motor);
  const layer = (rpm, tones, seed) => { const s = ac.createBufferSource(); s.buffer = loop(ac, rpm, tones, seed); s.loop = true; const g = gain(0, sat); s.connect(g); s.start(); return { s, g, rpm }; };
  const low = layer(1100, [[95, 1, 1.7], [240, .75, 2.4], [610, .5, 4], [1250, .22, 6]], 7), high = layer(3600, [[230, .9, 1.1], [470, .8, 1.3], [930, .55, 1.7], [1900, .25, 2.6]], 91);

  // --- vent, pneus, revetements
  const wind = gain(0, master); { const f = filt('lowpass', 420); noise.connect(f); f.connect(wind); }
  const scr = gain(0, duck), sb = filt('bandpass', 1150, 3.5), sc = [osc('sawtooth', 780), osc('sawtooth', 1015)], wob = osc('sine', 23), wg = gain(26); wob.connect(wg); sc.forEach((o) => { wg.connect(o.frequency); const g = gain(.35, sb); o.connect(g); }); { const f = filt('bandpass', 1700, 1.5), g = gain(.8, sb); noise.connect(f); f.connect(g); } sb.connect(scr);
  const grit = gain(0, duck); { const f = filt('bandpass', 900, .8); noise.connect(f); f.connect(grit); }
  const rf = filt('bandpass', 500, .8), rum = gain(0, duck), lfo = osc('square', 8), lg = gain(0, rum.gain); noise.connect(rf); rf.connect(rum); lfo.connect(lg);

  // --- la glaciere turbo : un sifflement qui monte, et « pschhh » quand on lache les gaz
  const tur = gain(0, duck), to = osc('sine', 1800), to2 = osc('triangle', 2700), tg = gain(.3, tur); to.connect(tur); to2.connect(tg); let boost = 0, was = 0, ready = 0;
  const psch = () => { const s = ac.createBufferSource(), f = filt('highpass', 2600), g = gain(0, duck), t = ac.currentTime; s.buffer = nb; s.connect(f).connect(g); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); s.start(t, Math.random() * .5, .3); };

  const api = {
    level: .7, box,
    /** Une image : S = etat de la voiture, ou null pour couper. talk : quelqu'un parle, le moteur s'efface. */
    frame(dt, S, talk) {
      set(duck.gain, talk ? .42 : 1, talk ? .05 : .25);
      if (!S) { for (const g of [motor, wind, scr, grit, rum, lg, tur]) set(g.gain, 0, .08); boost = 0; return; }
      const rpm = box.step(dt, S), k = clamp((rpm - IDLE) / (MAX - IDLE), 0, 1), r = S.v / S.vmax, mixH = clamp((rpm - 1500) / 1600, 0, 1), load = S.gas ? 1 : .55, jit = 1 + Math.sin(ac.currentTime * 31) * .006 * (1 - k);
      low.s.playbackRate.setTargetAtTime(rpm / low.rpm * jit, ac.currentTime, .025); high.s.playbackRate.setTargetAtTime(rpm / high.rpm, ac.currentTime, .025);
      set(low.g.gain, (1 - mixH) * .85 + .12, .06); set(high.g.gain, mixH * (.55 + .3 * load), .06);
      set(lp.frequency, 900 + k * 2300 + (S.gas ? 900 : 0), .06); set(motor.gain, api.level * (.36 - .02 * k) * (box.shift > 0 ? .35 : load + (1 - k) * .25 * (1 - load)), .035);
      set(wind.gain, .26 * r * r, .15);
      const hard = !S.off && !S.surf || S.surf === 'macky', slide = S.drift && !S.air ? Math.min(1, .35 + Math.abs(S.slip) * 1.1) : S.brake && S.v > 16 && !S.air ? .22 : 0;
      set(scr.gain, hard ? slide * (S.surf ? .3 : .52) : 0, .05); sc[0].frequency.setTargetAtTime(700 + S.v * 7, ac.currentTime, .1); sc[1].frequency.setTargetAtTime(915 + S.v * 9, ac.currentTime, .1);
      set(grit.gain, hard ? 0 : Math.min(.2, slide * .17 + (S.off && S.v > 5 ? .08 : 0)), .06);
      const R = !S.air && !S.off && RUM[S.surf], vol = R ? R[1] * Math.min(1, S.v / 25) : 0; if (R) { set(rf.frequency, R[0], .08); set(lfo.frequency, 6 + S.v * .7); } set(rum.gain, vol, .08); set(lg.gain, R ? vol * R[2] : 0, .08);
      if (S.turbo) { boost += ((S.gas ? k : 0) - boost) * Math.min(1, dt * (S.gas ? 1.8 : 7)); ready -= dt; if (was && !S.gas && boost > .3 && ready <= 0) { psch(); ready = .5; } set(to.frequency, 1300 + boost * 2300); set(to2.frequency, 1950 + boost * 3450); }
      set(tur.gain, S.turbo ? boost * .075 * (.4 + api.level) : 0); was = S.gas;
    },
    beep(f, t = .12, v = .12, ty = 'triangle') { const o = ac.createOscillator(), g = gain(v, master), n = ac.currentTime; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g); o.start(); o.stop(n + t); },
    /** La cassette de fanfare : trompette et tuba, une petite melodie a nous. */
    brass(at = 0) {
      const t0 = ac.currentTime + at, note = (m, t, d, v, ty) => { const o = ac.createOscillator(), f = filt('lowpass', 500, 1.5), g = gain(0, duck), a = t0 + t; o.type = ty; o.frequency.setValueAtTime(440 * 2 ** ((m - 69.4) / 12), a); o.frequency.linearRampToValueAtTime(440 * 2 ** ((m - 69) / 12), a + .04); f.frequency.setValueAtTime(500, a); f.frequency.linearRampToValueAtTime(ty === 'square' ? 700 : 3200, a + .05); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .025); g.gain.setValueAtTime(v * .8, a + d * .7); g.gain.linearRampToValueAtTime(0, a + d); o.connect(f).connect(g); o.start(a); o.stop(a + d + .02); };
      const B = .19; [[67, 0, 1], [72, 1, 1], [71, 2, .5], [72, 2.5, .5], [76, 3, 2], [74, 5, 1], [79, 6, 2.4]].forEach(([m, b, l]) => { note(m, b * B, l * B, .1, 'sawtooth'); note(m - 5, b * B, l * B, .045, 'sawtooth'); }); [[48, 0], [55, 1], [48, 2], [55, 3], [43, 4], [55, 5], [48, 6]].forEach(([m, b]) => note(m, b * B, B * .8, .16, 'square'));
    },
  };
  return api;
}
