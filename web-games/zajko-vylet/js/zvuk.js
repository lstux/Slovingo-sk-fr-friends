// Tous les sons, fabriques par le code (Web Audio) : moteur, vent, pneus, revetements, bips, accessoires de Marek.
// sound(ac) marche aussi avec un OfflineAudioContext : tests/zvuk.html mesure le resultat sans haut-parleur.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const TOPS = [.24, .44, .64, .84, 1.1], RATIO = [.27, .47, .68, .92, 1.12], IDLE = 850, MAX = 5600;   // ou l'on passe la suivante, et la longueur de chaque rapport (part de la vitesse maximale)
const RUM = { sotolina: [2300, .13, .15], polna: [260, .3, .45], blato: [520, .2, .2], macky: [330, .26, .85] };   // hauteur, volume, saccade

/** Le regime : cinq vitesses, avec un petit creux au passage. Sans son, donc testable. */
export class Gearbox {
  constructor() { this.g = 0; this.rpm = IDLE; this.shift = 0; this.held = 9; this.t = 0; this.event = ''; }
  /** climb : pente (0,05 = 5 %), bend : courbure (1/m). En cote et en virage, on retrograde pour garder du nerf. */
  step(dt, { v, vmax, gas, air, loose, climb = 0, bend = 0 }) {
    const r = v / vmax, work = climb > .022 || Math.abs(bend) > .0042; this.t += dt; this.held += dt; this.event = '';
    const down = (n) => { this.g = n; this.shift = .12; this.held = 0; this.event = 'down'; };
    if (this.shift > 0) this.shift -= dt;
    else if (r > TOPS[this.g] * .97 && this.g < 4 && !(this.g === 3 && work && r < 1.06) && (this.held > .9 || this.g < 3)) { this.g++; this.shift = .16; this.held = 0; this.event = 'up'; }
    else if (this.g && r < TOPS[this.g - 1] * .8) down(this.g - 1);
    else if (this.g === 4 && work && r < 1.06 && r > .5 && this.held > 1.3) down(3);
    let want = v < 1.5 ? IDLE + gas * 3300 : Math.max(IDLE, 700 + r / RATIO[this.g] * (MAX - 900)) + (loose ? gas * 350 : 0);
    want *= 1 - Math.max(-.05, Math.min(.06, climb * .7)) + .014 * Math.sin(this.t * 1.3) + .01 * Math.sin(this.t * 3.1);   // le moteur respire
    if (air) want = Math.min(MAX + 500, want + 500 + gas * 1500);
    this.rpm += (Math.min(MAX + 500, want) - this.rpm) * Math.min(1, dt * (this.shift > 0 ? 14 : v < 1.5 ? 6 : 11));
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
  const out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 6; const master = gain(1, out); out.connect(ac.out || ac.destination); const duck = gain(1, master);
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = ac.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.start();

  // --- moteur : une boucle grave (ralenti) et une boucle vive, melangees selon le regime, puis saturees et eclaircies par les gaz
  const box = new Gearbox(), motor = gain(0, duck), lp = filt('lowpass', 1500, .5), body = filt('peaking', 850, 1.1), hp = filt('highpass', 90), sat = ac.createWaveShaper(), curve = new Float32Array(257);
  for (let i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 2.4) * .8; sat.curve = curve; body.gain.value = 7; sat.connect(body).connect(lp).connect(hp).connect(motor);
  // l'echo des facades, et les petites petarades de l'echappement quand on lache les gaz
  const eg = gain(0, duck), d1 = ac.createDelay(.3), fb = gain(.38, d1); d1.delayTime.value = .085; motor.connect(d1); d1.connect(fb); { const f = filt('lowpass', 1800); d1.connect(f); f.connect(eg); }
  const pop = (at) => { const b = ac.createBufferSource(), f = filt('lowpass', 500 + Math.random() * 700, 3), g = gain(0, duck), t = ac.currentTime + at, a = (.25 + Math.random() * .3) * api.level; b.buffer = nb; b.connect(f).connect(g); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); b.start(t, Math.random() * .8, .08); };
  const layer = (rpm, tones, seed) => { const s = ac.createBufferSource(); s.buffer = loop(ac, rpm, tones, seed); s.loop = true; const g = gain(0, sat); s.connect(g); s.start(); return { s, g, rpm }; };
  const low = layer(1100, [[95, 1, 1.7], [240, .75, 2.4], [610, .5, 4], [1250, .22, 6]], 7), high = layer(3600, [[230, .9, 1.1], [470, .8, 1.3], [930, .55, 1.7], [1900, .25, 2.6]], 91);

  // --- vent, pneus, revetements
  const wind = gain(0, master); { const f = filt('lowpass', 420); noise.connect(f); f.connect(wind); }
  const scr = gain(0, duck), sb = filt('bandpass', 1150, 3.5), sc = [osc('sawtooth', 780), osc('sawtooth', 1015)], wob = osc('sine', 23), wg = gain(26); wob.connect(wg); sc.forEach((o) => { wg.connect(o.frequency); const g = gain(.35, sb); o.connect(g); }); { const f = filt('bandpass', 1700, 1.5), g = gain(.8, sb); noise.connect(f); f.connect(g); } sb.connect(scr);
  const grit = gain(0, duck); { const f = filt('bandpass', 900, .8); noise.connect(f); f.connect(grit); }
  const rf = filt('bandpass', 500, .8), rum = gain(0, duck), lfo = osc('square', 8), lg = gain(0, rum.gain); noise.connect(rf); rf.connect(rum); lfo.connect(lg);

  const wet = gain(0, master); { const f = filt('highpass', 1900, .4); noise.connect(f); f.connect(wet); }
  // --- la glaciere turbo : un sifflement qui monte, et « pschhh » quand on lache les gaz
  const tur = gain(0, duck), to = osc('sine', 1800), to2 = osc('triangle', 2700), tg = gain(.3, tur); to.connect(tur); to2.connect(tg); let boost = 0, was = 0, ready = 0, cruise = 0;
  const psch = () => { const s = ac.createBufferSource(), f = filt('highpass', 2600), g = gain(0, duck), t = ac.currentTime; s.buffer = nb; s.connect(f).connect(g); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); s.start(t, Math.random() * .5, .3); };

  // --- autour de la route. Chaque son traverse la stereo : il vient de devant et file derriere
  const VOL = { whoosh: 4.2, crowd: 2.2, sheep: 5, cow: 2.6, cowbell: 4, stork: 4.5, owl: 3, squeak: 4, cat: 4.5, bells: 2.4, tram: 3, train: 2.2, horn: 1.5, tractor: 8, boom: 4, fountain: 1, bird: 3.6, cricket: 4.5, thunder: 3.2, splash: 2.4 };   // pour que chacun passe par-dessus le moteur
  let bus = duck; const pan = (side, dur, to = bus) => { if (!ac.createStereoPanner) return to; const p = ac.createStereoPanner(), t = ac.currentTime; p.pan.setValueAtTime(-side * .3, t); p.pan.linearRampToValueAtTime(-side * .95, t + dur); p.connect(to); return p; };
  const env = (to, pts) => { const g = gain(0, to), t = ac.currentTime; g.gain.setValueAtTime(0.0001, t); for (const [at, x] of pts) g.gain.linearRampToValueAtTime(Math.max(.0001, x), t + at); return g; };
  const hiss = (to, dur, type, f0, f1, q, at = 0) => { const b = ac.createBufferSource(), f = filt(type, f0, q), t = ac.currentTime + at; b.buffer = nb; b.loop = true; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur); b.connect(f).connect(to); b.start(t, Math.random()); b.stop(t + dur); };
  const voice = (to, type, pts, dur, at = 0) => { const o = ac.createOscillator(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(pts[0][1], t); for (const [x, f] of pts) o.frequency.linearRampToValueAtTime(f, t + x); o.connect(to); o.start(t); o.stop(t + dur); return o; };
  const mouth = (to, ...F) => { const i = gain(1); for (const [f, q, a] of F) { const x = filt('bandpass', f, q), g = gain(a, to); i.connect(x).connect(g); } return i; };
  const bell = (to, f, v, at = 0, dur = 2.6) => { for (const [m, a, k] of [[1, 1, 1], [2, .6, .7], [2.4, .45, .5], [3, .25, .4], [.5, .5, 1.2]]) { const o = ac.createOscillator(), g = gain(0, to), t = ac.currentTime + at; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + dur * k); o.connect(g); o.start(t); o.stop(t + dur * k); } };
  const NATURE = {
    whoosh(v, side, speed) { const d = clamp(7 / speed, .13, .4); hiss(env(pan(side, d), [[d * .35, .34 * v * clamp(speed / 38, .25, 1)], [d, 0]]), d, 'bandpass', 1500, 420, .9); },
    crowd(v, side) { const D = 1.7, p = pan(side, D), g = env(p, [[.35, .13 * v], [1.1, .15 * v], [D, 0]]), m = mouth(g, [620, 5, 1], [1180, 7, .8], [2600, 6, .3]); for (let i = 0; i < 6; i++) { const f = 210 + Math.random() * 260; voice(m, 'sawtooth', [[0, f * .8], [.4, f * 1.25], [1.1, f * 1.15], [D, f * .85]], D, Math.random() * .12); } hiss(env(p, [[.3, .05 * v], [D, 0]]), D, 'bandpass', 1900, 1500, .8); if (Math.random() < .5) voice(env(p, [[.05, .035 * v], [.35, .035 * v], [.5, 0]]), 'sine', [[0, 1500], [.18, 2500], [.45, 1700]], .5); },
    sheep(v, side) { [[0, 330], [.75, 395]].forEach(([at, f], i) => { const g = env(pan(i ? side : side, 1.4), [[at + .01, 0], [at + .06, .3 * v], [at + .5, .2 * v], [at + .62, 0]]), a = gain(.55, mouth(g, [720, 5, 1], [1700, 6, .7])), l = ac.createOscillator(), lg2 = gain(.45, a.gain); l.frequency.value = 8.5; l.connect(lg2); l.start(); l.stop(ac.currentTime + 1.6); voice(a, 'sawtooth', [[0, f], [.6, f * .9]], .65, at); }); },
    cow(v, side) { const g = env(pan(side, 1.6), [[.15, .34 * v], [1.1, .3 * v], [1.5, 0]]); voice(mouth(g, [330, 3, 1], [760, 4, .7], [1500, 5, .25]), 'sawtooth', [[0, 118], [.4, 158], [1.5, 104]], 1.5); },
    cowbell(v, side) { for (let i = 0; i < 6; i++) bell(pan(side, 1.6), 620 + (i % 3) * 95, .05 * v, i * .19 + Math.random() * .09, .5); },
    stork(v, side) { const p = pan(side, 1.4); for (let i = 0; i < 17; i++) hiss(env(p, [[i * .07, 0], [i * .07 + .004, .4 * v], [i * .07 + .03, 0]]), .04, 'bandpass', 1500, 1200, 5, i * .07); },
    owl(v, side) { const p = pan(side, 1.6); [[0, .28], [.5, .16], [.72, .6]].forEach(([at, d]) => voice(env(p, [[at, 0], [at + .06, .16 * v], [at + d - .05, .13 * v], [at + d, 0]]), 'triangle', [[0, 400], [d, 365]], d, at)); },
    squeak(v, side) { const p = pan(side, .8); for (let i = 0; i < 3; i++) voice(env(p, [[i * .2, 0], [i * .2 + .02, .11 * v], [i * .2 + .11, 0]]), 'sine', [[0, 3100], [.1, 3700]], .12, i * .2); },
    cat(v, side) { voice(mouth(env(pan(side, .8), [[.1, .3 * v], [.45, .24 * v], [.7, 0]]), [900, 5, 1], [2100, 6, .7]), 'sawtooth', [[0, 480], [.25, 760], [.7, 430]], .7); },
    bells(v, side) { const p = pan(side, 3.4); [392, 494, 330, 392, 494].forEach((f, i) => bell(p, f, .085 * v, i * .62)); },
    tram(v, side) { const p = pan(side, 1.6); [0, .16, .42].forEach((t) => bell(p, 1480, .07 * v, t, .7)); hiss(env(p, [[.5, .2 * v], [1.6, 0]]), 1.6, 'lowpass', 300, 200, 1); },
    train(v, side) { const p = pan(side, 2.6); for (const [at, d] of [[0, .3], [.45, 1]]) for (const f of [587, 740, 880]) voice(env(p, [[at, 0], [at + .05, .055 * v], [at + d - .08, .05 * v], [at + d, 0]]), 'square', [[0, f * .97], [.06, f]], d, at); for (let i = 0; i < 9; i++) hiss(env(p, [[1.2 + i * .15, 0], [1.22 + i * .15, .2 * v], [1.31 + i * .15, 0]]), .13, 'bandpass', 700, 420, 1, 1.2 + i * .15); },
    horn(v, side) { const g = env(pan(side, 2.4), [[.15, .2 * v], [1.7, .18 * v], [2.2, 0]]), m = mouth(g, [260, 2, 1], [620, 2, .8]); for (const f of [110, 138.6]) voice(m, 'sawtooth', [[0, f]], 2.2); },
    tractor(v, side) { const p = pan(side, 2.4); for (let i = 0; i < 20; i++) hiss(env(p, [[i * .11, 0], [i * .11 + .01, .32 * v * Math.sin((i + 1) / 21 * 3.14)], [i * .11 + .08, 0]]), .09, 'bandpass', 420, 260, 2, i * .11); },
    boom(v, side) { const p = pan(side, .4); for (let i = 0; i < 7; i++) { const t = i * .75 + Math.random() * .3; voice(env(p, [[t, 0], [t + .4, .025], [t + .42, 0]]), 'sine', [[0, 700], [.4, 1900]], .42, t); hiss(env(p, [[t + .5, 0], [t + .52, .42], [t + .95, 0]]), .5, 'lowpass', 900, 200, 1, t + .5); hiss(env(p, [[t + .7, 0], [t + .8, .07], [t + 1.5, 0]]), .8, 'highpass', 3500, 5000, 1, t + .7); } },
    fountain(v, side) { hiss(env(pan(side, 1.6), [[.7, .2 * v], [1.6, 0]]), 1.6, 'highpass', 1600, 1200, .6); },
    bird(v, side) { const p = pan(side, .9), f = 2300 + Math.random() * 1500, n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) voice(env(p, [[i * .13, 0], [i * .13 + .015, .075 * v], [i * .13 + .09, 0]]), 'sine', [[0, f * (i % 2 ? 1.25 : 1)], [.09, f * (i % 2 ? .95 : 1.3)]], .1, i * .13); },
    cricket(v, side) { const p = pan(side, 1); for (let i = 0; i < 9; i++) { const t = (i / 3 | 0) * .32 + (i % 3) * .05; voice(env(p, [[t, 0], [t + .008, .045 * v], [t + .035, 0]]), 'triangle', [[0, 4300]], .04, t); } },
    thunder(v) { const g = env(bus, [[.05, .5 * v], [.5, .22 * v], [1.1, .34 * v], [3.6, 0]]); hiss(g, 3.6, 'lowpass', 420, 110, .8); },
    splash(v, side) { hiss(env(pan(side, .5), [[.05, .32 * v], [.5, 0]]), .5, 'bandpass', 1100, 2600, .7); },
  };

  const api = {
    level: .7, box,
    /** Une image : S = etat de la voiture, ou null pour couper. talk : quelqu'un parle, le moteur s'efface. */
    frame(dt, S, talk) {
      set(duck.gain, talk ? .42 : 1, talk ? .05 : .25);
      if (!S) { for (const g of [motor, wind, scr, grit, rum, lg, tur, eg]) set(g.gain, 0, .08); boost = 0; return; }
      const rpm = box.step(dt, S), k = clamp((rpm - IDLE) / (MAX - IDLE), 0, 1), r = S.v / S.vmax, mixH = clamp((rpm - 1500) / 1600, 0, 1), load = S.gas ? 1 : .55, strain = clamp((S.climb || 0) * 9, -.35, .5), jit = 1 + Math.sin(ac.currentTime * 31) * .006 * (1 - k);
      low.s.playbackRate.setTargetAtTime(rpm / low.rpm * jit, ac.currentTime, .025); high.s.playbackRate.setTargetAtTime(rpm / high.rpm, ac.currentTime, .025);
      set(low.g.gain, (1 - mixH) * .85 + .12, .06); set(high.g.gain, mixH * (.55 + .3 * load), .06);
      set(lp.frequency, (900 + k * 2300 + (S.gas ? 900 : 0)) * (1 + strain * .6), .06); cruise = clamp(cruise + (box.g === 4 && r > .8 && !S.drift && box.held > 1.5 ? dt / 5 : -dt * 2.5), 0, 1);   // a vitesse constante, le moteur s'efface peu a peu pour laisser entendre le decor
      set(motor.gain, api.level * (1 - .45 * cruise) * (.36 - .02 * k) * (box.shift > 0 ? .35 : load + (1 - k) * .25 * (1 - load)) * (1 + strain * .35), .035); set(eg.gain, (S.echo || 0) * .42, .3);
      if (was && !S.gas && rpm > 3300) for (let i = 0; i < 2 + Math.random() * 3; i++) pop(.08 + i * .07 + Math.random() * .09); else if (box.event === 'down' && rpm > 2800) { pop(.1); if (Math.random() < .5) pop(.19); }
      set(wind.gain, .26 * r * r * (1 + .3 * Math.sin(ac.currentTime * .9) * Math.sin(ac.currentTime * .37)), .2);
      const hard = !S.off && !S.surf || S.surf === 'macky', slide = S.drift && !S.air ? Math.min(1, .35 + Math.abs(S.slip) * 1.1) : S.brake && S.v > 16 && !S.air ? .22 : 0;
      set(scr.gain, hard ? slide * (S.surf ? .3 : .52) : 0, .05); sc[0].frequency.setTargetAtTime(700 + S.v * 7, ac.currentTime, .1); sc[1].frequency.setTargetAtTime(915 + S.v * 9, ac.currentTime, .1);
      set(grit.gain, hard ? 0 : Math.min(.2, slide * .17 + (S.off && S.v > 5 ? .08 : 0)), .06);
      const R = !S.air && !S.off && RUM[S.surf], vol = R ? R[1] * Math.min(1, S.v / 25) : 0; if (R) { set(rf.frequency, R[0], .08); set(lfo.frequency, 6 + S.v * .7); } set(rum.gain, vol, .08); set(lg.gain, R ? vol * R[2] : 0, .08);
      if (S.turbo) { boost += ((S.gas ? k : 0) - boost) * Math.min(1, dt * (S.gas ? 1.8 : 7)); ready -= dt; if (was && !S.gas && boost > .3 && ready <= 0) { psch(); ready = .5; } set(to.frequency, 1300 + boost * 2300); set(to2.frequency, 1950 + boost * 3450); }
      set(tur.gain, S.turbo ? boost * .075 * (.4 + api.level) : 0); was = S.gas;
    },
    beep(f, t = .12, v = .12, ty = 'triangle') { const o = ac.createOscillator(), g = gain(v, master), n = ac.currentTime; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g); o.start(); o.stop(n + t); },
    /** La pluie sur la route, en continu. */
    rain(on) { set(wet.gain, on ? .085 : 0, .4); },
    /** Un son du decor, a gauche ou a droite. */
    pass(kind, side = 1, v = 1, speed = 30) { const f = NATURE[kind]; if (!f) return; bus = gain(VOL[kind] || 1, duck); f(v, side, speed); bus = duck; },
    /** La cassette de fanfare : trompette et tuba, une petite melodie a nous. */
    brass(at = 0) {
      const t0 = ac.currentTime + at, note = (m, t, d, v, ty) => { const o = ac.createOscillator(), f = filt('lowpass', 500, 1.5), g = gain(0, duck), a = t0 + t; o.type = ty; o.frequency.setValueAtTime(440 * 2 ** ((m - 69.4) / 12), a); o.frequency.linearRampToValueAtTime(440 * 2 ** ((m - 69) / 12), a + .04); f.frequency.setValueAtTime(500, a); f.frequency.linearRampToValueAtTime(ty === 'square' ? 700 : 3200, a + .05); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .025); g.gain.setValueAtTime(v * .8, a + d * .7); g.gain.linearRampToValueAtTime(0, a + d); o.connect(f).connect(g); o.start(a); o.stop(a + d + .02); };
      const B = .19; [[67, 0, 1], [72, 1, 1], [71, 2, .5], [72, 2.5, .5], [76, 3, 2], [74, 5, 1], [79, 6, 2.4]].forEach(([m, b, l]) => { note(m, b * B, l * B, .1, 'sawtooth'); note(m - 5, b * B, l * B, .045, 'sawtooth'); }); [[48, 0], [55, 1], [48, 2], [55, 3], [43, 4], [55, 5], [48, 6]].forEach(([m, b]) => note(m, b * B, B * .8, .16, 'square'));
    },
  };
  return api;
}
