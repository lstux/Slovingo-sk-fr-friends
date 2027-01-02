// Tous les sons, fabriques par le code (Web Audio) : moteur, vent, pneus, revetements, bips, accessoires de Marek.
// sound(ac) marche aussi avec un OfflineAudioContext : tests/zvuk.html mesure le resultat sans haut-parleur.
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
// deux moteurs, joues par des boucles enregistrees d'avance (tools/hudba/motor.py) : [ralenti, regime maxi, volume, vitesse maxi pour la boite]
export const MOTORY = { kabrio: { idle: 800, max: 4300, level: .17 }, zajka: { idle: 1100, max: 7900, level: .46 } };
const TOPS = [.24, .44, .64, .84, 1.1], RATIO = [.27, .47, .68, .92, 1.12];   // ou l'on passe la suivante, et la longueur de chaque rapport (part de la vitesse maximale)
const RUM = { sotolina: [2300, .13, .15], polna: [260, .3, .45], blato: [520, .2, .2], macky: [330, .26, .85] };   // hauteur, volume, saccade

/** Le regime : cinq vitesses, avec un petit creux au passage. Sans son, donc testable. */
export class Gearbox {
  constructor() { this.c = MOTORY.kabrio; this.g = 0; this.rpm = this.c.idle; this.shift = 0; this.held = 9; this.t = 0; this.event = ''; }
  /** climb : pente (0,05 = 5 %), bend : courbure (1/m). En cote et en virage, on retrograde pour garder du nerf. */
  step(dt, { v, vmax, gas, air, loose, climb = 0, bend = 0 }) {
    const { idle: IDLE, max: MAX } = this.c, r = v / vmax, work = climb > .022 || Math.abs(bend) > .0042; this.t += dt; this.held += dt; this.event = '';
    const down = (n) => { this.g = n; this.shift = .12; this.held = 0; this.event = 'down'; };
    if (this.shift > 0) this.shift -= dt;
    else if (r > TOPS[this.g] * .97 && this.g < 4 && !(this.g === 3 && work && r < 1.06) && (this.held > .9 || this.g < 3)) { this.g++; this.shift = .16; this.held = 0; this.event = 'up'; }
    else if (this.g && r < TOPS[this.g - 1] * .8) down(this.g - 1);
    else if (this.g === 4 && work && r < 1.06 && r > .5 && this.held > 1.3) down(3);
    let want = v < 1.5 ? IDLE + gas * (MAX - IDLE) * .55 : Math.max(IDLE, IDLE * .8 + r / RATIO[this.g] * (MAX - IDLE * .8)) + (loose ? gas * 350 : 0);
    want *= 1 - Math.max(-.05, Math.min(.06, climb * .7)) + .014 * Math.sin(this.t * 1.3) + .01 * Math.sin(this.t * 3.1);   // le moteur respire
    if (air) want = Math.min(MAX + 500, want + 500 + gas * 1500);
    this.rpm += (Math.min(MAX + 500, want) - this.rpm) * Math.min(1, dt * (this.shift > 0 ? 14 : v < 1.5 ? 6 : 11));
    return this.rpm;
  }
}

export function sound(ac) {
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, filt = (type, f, q = .7) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const osc = (type, f) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; }, set = (p, v, t = .05) => p.setTargetAtTime(v, ac.currentTime, t);
  const out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 6; const master = gain(1, out); out.connect(ac.out || ac.destination); const duck = gain(1, master);
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = ac.createBufferSource(); noise.buffer = nb; noise.loop = true; noise.start();

  // --- moteur : huit regimes, chacun pied au plancher et pied leve ; on fond de l'un a l'autre. Toutes les boucles tournent au meme pas, donc restent en phase
  const box = new Gearbox(), motor = gain(0, duck), lp = filt('lowpass', 6000, .5); lp.connect(motor); const auta = {}; let typ = 'kabrio';
  const nacitaj = (n) => auta[n] ??= { L: [], hotovo: Promise.all([fetch('hudba/motor/motor.json').then((r) => r.json()), fetch(`hudba/motor/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b))]).then(([J, buf]) => { const t0 = ac.currentTime + .05; auta[n].L = J[n].map(([rpm, plyn, od, dl]) => { const s = ac.createBufferSource(), g = gain(0, lp); s.buffer = buf; s.loop = true; s.loopStart = od; s.loopEnd = od + dl; s.playbackRate.value = MOTORY[n].idle / rpm; s.connect(g); s.start(t0, od); return { s, g, rpm, plyn }; }); }).catch(() => {}) };
  let ply = 0; const motorFrame = (rpm, gas, dt) => { ply += ((gas ? 1 : 0) - ply) * Math.min(1, dt * 12); for (const n in auta) { const L = auta[n].L, R = [...new Set(L.map((l) => l.rpm))], q = Math.log(rpm); for (const l of L) { let w = 0; if (n === typ) { const i = R.indexOf(l.rpm), m = Math.log(l.rpm), lo = i ? Math.log(R[i - 1]) : -9, hi = i < R.length - 1 ? Math.log(R[i + 1]) : 99; w = Math.sqrt(clamp(q < m ? (q - lo) / (m - lo) : (hi - q) / (hi - m), 0, 1)) * Math.sqrt(l.plyn ? ply : 1 - ply); } l.g.gain.setTargetAtTime(w, ac.currentTime, .03); l.s.playbackRate.setTargetAtTime(clamp(rpm / l.rpm, .06, 8), ac.currentTime, .03); } } };
  // l'echo des facades, et les petites petarades de l'echappement quand on lache les gaz
  const eg = gain(0, duck), d1 = ac.createDelay(.3), fb = gain(.38, d1); d1.delayTime.value = .085; motor.connect(d1); d1.connect(fb); { const f = filt('lowpass', 1800); d1.connect(f); f.connect(eg); }
  const pop = (at) => { const b = ac.createBufferSource(), f = filt('lowpass', 500 + Math.random() * 700, 3), g = gain(0, duck), t = ac.currentTime + at, a = .2 + Math.random() * .22; b.buffer = nb; b.connect(f).connect(g); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + .06); b.start(t, Math.random() * .8, .08); };
  nacitaj('kabrio');
  let zv = null, rec = 0; Promise.all([fetch('hudba/zvuky.json').then((r) => r.json()), fetch('hudba/zvuky.mp3').then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b))]).then(([J, b]) => { zv = { J, b }; }).catch(() => {});

  // --- vent, pneus, revetements
  const wind = gain(0, master); { const f = filt('lowpass', 420); noise.connect(f); f.connect(wind); }
  const scr = gain(0, duck), sb = filt('bandpass', 1150, 3.5), sc = [osc('sawtooth', 780), osc('sawtooth', 1015)], wob = osc('sine', 23), wg = gain(26); wob.connect(wg); sc.forEach((o) => { wg.connect(o.frequency); const g = gain(.35, sb); o.connect(g); }); { const f = filt('bandpass', 1700, 1.5), g = gain(.8, sb); noise.connect(f); f.connect(g); } sb.connect(scr);
  const grit = gain(0, duck); { const f = filt('bandpass', 900, .8); noise.connect(f); f.connect(grit); }
  const rf = filt('bandpass', 500, .8), rum = gain(0, duck), lfo = osc('square', 8), lg = gain(0, rum.gain); noise.connect(rf); rf.connect(rum); lfo.connect(lg);

  const wet = gain(0, master); { const f = filt('highpass', 1900, .4); noise.connect(f); f.connect(wet); }
  // --- la glaciere turbo : un sifflement qui monte, et « pschhh » quand on lache les gaz
  const tur = gain(0, duck), to = osc('sine', 1800), to2 = osc('triangle', 2700), tg = gain(.3, tur); to.connect(tur); to2.connect(tg); let boost = 0, was = 0, ready = 0, cruise = 0;
  // --- la nitro : un souffle de fusee qui gronde tant qu'on appuie ; et le bip-bip de Sputnik
  const nit = gain(0, master), nf = filt('bandpass', 900, .6), nl = filt('lowpass', 190, 1); noise.connect(nf); nf.connect(nit); { const g = gain(1.5, nit); noise.connect(nl); nl.connect(g); }
  // --- electrique : le sifflement du moteur, le roulement, et un petit vaisseau spatial a basse vitesse pour prevenir les castors
  let elektro = false;
  const em = gain(0, duck), e1 = osc('sine', 200), e2 = osc('triangle', 400), e3 = osc('sine', 1600), g2 = gain(.28, em), g3 = gain(.1, em); e1.connect(em); e2.connect(g2); e3.connect(g3);
  const ufo = gain(0, duck); { const v = osc('sine', 5.5), vg = gain(7); v.connect(vg); for (const [f, a] of [[392, .5], [523, .35], [659, .2]]) { const o = osc('sine', f), g = gain(a, ufo); vg.connect(o.frequency); o.connect(g); } }
  const roul = gain(0, duck); { const f = filt('lowpass', 950, .5); noise.connect(f); f.connect(roul); }
  const kondo = gain(0, master), kf = filt('bandpass', 2400, 5), ko = osc('sawtooth', 300), kl = osc('square', 31), klg = gain(900); ko.connect(kf); kf.connect(kondo); kl.connect(klg); klg.connect(kf.frequency);
  const psch = () => { const s = ac.createBufferSource(), f = filt('highpass', 2600), g = gain(0, duck), t = ac.currentTime; s.buffer = nb; s.connect(f).connect(g); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); s.start(t, Math.random() * .5, .3); };

  // --- autour de la route. Chaque son traverse la stereo : il vient de devant et file derriere
  const VOL = { whoosh: 4.2, sheep: 5, cow: 2.6, cowbell: 4, stork: 4.5, owl: 3, squeak: 4, cat: 4.5, tram: 3, train: 2.2, horn: 1.5, tractor: 8, boom: 4, fountain: 1, bird: 3.6, cricket: 4.5, thunder: 3.2, splash: 2.4 };   // pour que chacun passe par-dessus le moteur
  let bus = duck; const pan = (side, dur, to = bus) => { if (!ac.createStereoPanner) return to; const p = ac.createStereoPanner(), t = ac.currentTime; p.pan.setValueAtTime(-side * .3, t); p.pan.linearRampToValueAtTime(-side * .95, t + dur); p.connect(to); return p; };
  const env = (to, pts) => { const g = gain(0, to), t = ac.currentTime; g.gain.setValueAtTime(0.0001, t); for (const [at, x] of pts) g.gain.linearRampToValueAtTime(Math.max(.0001, x), t + at); return g; };
  const hiss = (to, dur, type, f0, f1, q, at = 0) => { const b = ac.createBufferSource(), f = filt(type, f0, q), t = ac.currentTime + at; b.buffer = nb; b.loop = true; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur); b.connect(f).connect(to); b.start(t, Math.random()); b.stop(t + dur); };
  const voice = (to, type, pts, dur, at = 0) => { const o = ac.createOscillator(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(pts[0][1], t); for (const [x, f] of pts) o.frequency.linearRampToValueAtTime(f, t + x); o.connect(to); o.start(t); o.stop(t + dur); return o; };
  const mouth = (to, ...F) => { const i = gain(1); for (const [f, q, a] of F) { const x = filt('bandpass', f, q), g = gain(a, to); i.connect(x).connect(g); } return i; };
  const bell = (to, f, v, at = 0, dur = 2.6) => { for (const [m, a, k] of [[1, 1, 1], [2, .6, .7], [2.4, .45, .5], [3, .25, .4], [.5, .5, 1.2]]) { const o = ac.createOscillator(), g = gain(0, to), t = ac.currentTime + at; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + dur * k); o.connect(g); o.start(t); o.stop(t + dur * k); } };
  const NATURE = {
    whoosh(v, side, speed) { const d = clamp(7 / speed, .13, .4); hiss(env(pan(side, d), [[d * .35, .34 * v * clamp(speed / 38, .25, 1)], [d, 0]]), d, 'bandpass', 1500, 420, .9); },
    crowd(v, side) { api.zvuk('dav', { v: .5 * v, side, rate: side < 0 ? .93 : 1.05, at: side < 0 ? 0 : .12 }); },
    sheep(v, side) { [[0, 330], [.75, 395]].forEach(([at, f], i) => { const g = env(pan(i ? side : side, 1.4), [[at + .01, 0], [at + .06, .3 * v], [at + .5, .2 * v], [at + .62, 0]]), a = gain(.55, mouth(g, [720, 5, 1], [1700, 6, .7])), l = ac.createOscillator(), lg2 = gain(.45, a.gain); l.frequency.value = 8.5; l.connect(lg2); l.start(); l.stop(ac.currentTime + 1.6); voice(a, 'sawtooth', [[0, f], [.6, f * .9]], .65, at); }); },
    cow(v, side) { const g = env(pan(side, 1.6), [[.15, .34 * v], [1.1, .3 * v], [1.5, 0]]); voice(mouth(g, [330, 3, 1], [760, 4, .7], [1500, 5, .25]), 'sawtooth', [[0, 118], [.4, 158], [1.5, 104]], 1.5); },
    cowbell(v, side) { for (let i = 0; i < 6; i++) bell(pan(side, 1.6), 620 + (i % 3) * 95, .05 * v, i * .19 + Math.random() * .09, .5); },
    stork(v, side) { const p = pan(side, 1.4); for (let i = 0; i < 17; i++) hiss(env(p, [[i * .07, 0], [i * .07 + .004, .4 * v], [i * .07 + .03, 0]]), .04, 'bandpass', 1500, 1200, 5, i * .07); },
    owl(v, side) { const p = pan(side, 1.6); [[0, .28], [.5, .16], [.72, .6]].forEach(([at, d]) => voice(env(p, [[at, 0], [at + .06, .16 * v], [at + d - .05, .13 * v], [at + d, 0]]), 'triangle', [[0, 400], [d, 365]], d, at)); },
    squeak(v, side) { const p = pan(side, .8); for (let i = 0; i < 3; i++) voice(env(p, [[i * .2, 0], [i * .2 + .02, .11 * v], [i * .2 + .11, 0]]), 'sine', [[0, 3100], [.1, 3700]], .12, i * .2); },
    cat(v, side) { voice(mouth(env(pan(side, .8), [[.1, .3 * v], [.45, .24 * v], [.7, 0]]), [900, 5, 1], [2100, 6, .7]), 'sawtooth', [[0, 480], [.25, 760], [.7, 430]], .7); },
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
    box,
    /** Moteur a essence ou electrique. */
    elektro(k) { elektro = !!k; },
    /** Change de moteur : 'kabrio' (balade) ou 'zajka' (course). */
    auto(n) { nacitaj(n); typ = n; box.c = MOTORY[n]; box.g = 0; cruise = 0; return auta[n].hotovo; },
    /** Une image : S = etat de la voiture, ou null pour couper. talk : quelqu'un parle, le moteur s'efface. */
    frame(dt, S, talk) {
      set(duck.gain, talk ? .42 : 1, talk ? .05 : .25);
      if (!S) { for (const g of [motor, wind, scr, grit, rum, lg, tur, eg, nit, em, ufo, roul, kondo]) set(g.gain, 0, .08); boost = 0; return; }
      const M = MOTORY[typ], rpm = box.step(dt, S), k = clamp((rpm - M.idle) / (M.max - M.idle), 0, 1), r = clamp(S.v / S.vmax, 0, 1), rychla = typ === 'zajka', load = S.gas ? 1 : .6;
      motorFrame(rpm, S.gas, dt); set(lp.frequency, 1600 + k * 4200 + (S.gas ? 1500 : 0), .06); cruise = clamp(cruise + (!rychla && S.v > 6 && !S.drift && Math.abs(S.climb || 0) < .08 ? dt / 3 : -dt * 1.5), 0, 1);   // en balade, le moteur s'efface vite : place au paysage et a la radio
      set(motor.gain, M.level * (1 - .55 * cruise) * (.75 + .25 * k) * (box.shift > 0 ? .4 : load), .04); set(eg.gain, (S.echo || 0) * (rychla ? .42 : .2), .3);
      if (!rychla) { /* le cabriolet ne petarade pas */ } else if (was && !S.gas && rpm > 4500) for (let i = 0; i < 2 + Math.random() * 3; i++) pop(.08 + i * .07 + Math.random() * .09); else if (box.event === 'down' && rpm > 4000) { pop(.1); if (Math.random() < .5) pop(.19); }
      set(wind.gain, .26 * r * r * (1 + .3 * Math.sin(ac.currentTime * .9) * Math.sin(ac.currentTime * .37)), .2);
      const hard = !S.off && !S.surf || S.surf === 'macky', slide = S.drift && !S.air ? Math.min(1, .35 + Math.abs(S.slip) * 1.1) : S.brake && S.v > 16 && !S.air ? .22 : 0;
      set(scr.gain, hard ? slide * (S.surf ? .3 : .52) : 0, .05); sc[0].frequency.setTargetAtTime(700 + S.v * 7, ac.currentTime, .1); sc[1].frequency.setTargetAtTime(915 + S.v * 9, ac.currentTime, .1);
      set(grit.gain, hard ? 0 : Math.min(.2, slide * .17 + (S.off && S.v > 5 ? .08 : 0)), .06);
      const R = !S.air && !S.off && RUM[S.surf], vol = R ? R[1] * Math.min(1, S.v / 25) : 0; if (R) { set(rf.frequency, R[0], .08); set(lfo.frequency, 6 + S.v * .7); } set(rum.gain, vol, .08); set(lg.gain, R ? vol * R[2] : 0, .08);
      set(nit.gain, S.nitro ? .27 : 0, S.nitro ? .06 : .18); set(nf.frequency, S.nitro ? 2100 : 500, S.nitro ? .5 : .2);
      if (S.turbo) { boost += ((S.gas ? k : 0) - boost) * Math.min(1, dt * (S.gas ? 1.8 : 7)); ready -= dt; if (was && !S.gas && boost > .3 && ready <= 0) { psch(); ready = .5; } set(to.frequency, 1300 + boost * 2300); set(to2.frequency, 1950 + boost * 3450); }
      set(tur.gain, S.turbo ? boost * .03 : 0); was = S.gas;
      if (elektro) {
        // des rapports « pour le plaisir » : le sifflement grimpe dans chaque rapport, puis retombe au passage
        const v = Math.abs(S.v), f = 170 + 950 * k + 420 * (v / (v + 45)) + (S.air && S.gas ? 250 : 0), passe = box.shift > 0 ? .2 : 1;
        for (const g of [motor, eg, tur, nit]) set(g.gain, 0, .04);   // plus de pistons, plus de turbo, plus de fusee
        set(e1.frequency, f, .04); set(e2.frequency, f * 2.01, .04); set(e3.frequency, 900 + f * 3, .04);
        set(em.gain, (rychla ? .09 : .055) * (S.gas ? 1 : v > 1 ? .55 : .06) * (.4 + .6 * Math.min(1, v / 12)) * passe, .025);
        set(ufo.gain, v > .3 && v < 9 ? .03 * (1 - v / 9) : 0, .2); set(roul.gain, Math.min(.16, v / 240), .1);
        set(kondo.gain, S.nitro ? .2 : 0, S.nitro ? .03 : .12); set(ko.frequency, S.nitro ? 780 : 260, S.nitro ? .7 : .1);
      } else for (const g of [em, ufo, roul, kondo]) set(g.gain, 0, .05);
    },
    /** Un petit son enregistre (tools/hudba/zvuky.py) : side -1 a droite, 1 a gauche ; rate le rend plus grave ou plus aigu. */
    zvuk(id, { v = 1, side = 0, rate = 1, at = 0 } = {}) { const q = zv?.J[id]; if (!q) return false; const s = ac.createBufferSource(), g = gain(v, master); s.buffer = zv.b; s.playbackRate.value = rate; if (side && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = -side * .5; s.connect(p); p.connect(g); } else s.connect(g); s.start(ac.currentTime + at, q[0], q[1]); return true; },
    /** La voix d'un passant, a sa taille : un petit murmure sans mots. hej : content de te voir. */
    hlas(d, hej, o = {}) { const n = (d.a || '').split('_')[0], t = n.startsWith('bobor') ? 'bobor' + (Math.random() * 4 | 0) : ['macka', 'kacka', 'sova'].includes(n) ? n : null, h = d.h || 1.5, k = h >= 1.9 ? 'medved' : h >= 1.6 ? 'velky' : h >= 1.35 ? 'stredny' : h >= 1.2 ? 'maly' : 'mys'; rec = (rec + 1 + (Math.random() * 3 | 0)) % 4; api.zvuk(t || (hej ? k + '_hej' : k + rec), { v: .45, rate: .95 + Math.random() * .1, ...o }); },
    beep(f, t = .12, v = .12, ty = 'triangle') { const o = ac.createOscillator(), g = gain(v, master), n = ac.currentTime; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); o.connect(g); o.start(); o.stop(n + t); },
    /** Le vrai Sputnik faisait bip-bip, trois dixiemes de seconde a la fois. */
    sputnik() { for (let i = 0; i < 7; i++) setTimeout(() => api.beep(1420, .3, .1 * Math.sin((i + 1) / 8 * 3.14), 'sine'), i * 600); },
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
