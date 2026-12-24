// La conduite, sans aucun affichage : se teste avec node (tests/rally_test.mjs). Unites : metres, secondes, radians.
// La voiture vit dans le repere de la route : s le long de l'axe, d a gauche de l'axe, phi l'angle du mouvement,
// slip l'angle de glisse (psi = phi + slip : ou pointe le nez). Le derapage est un etat a part : le frein a main le lance,
// les gaz et le volant le tiennent, contre-braquer ou lacher tout l'arrete.
import { HALF, SURF } from './track.js?v=24';
export const MODES = {
  lahke: { vmax: 39, grip: 16, assist: .5, name: 'Ľahké' },
  normalne: { vmax: 47, grip: 15, assist: .25, name: 'Normálne' },
  tazke: { vmax: 53, grip: 14, assist: 0, name: 'Ťažké' },
};
// Les reglages de la voiture : 1 = d'origine. Les accessoires de l'atelier multiplient ces valeurs, la page d'essai aussi.
export const TUNE = {
  acc: { sk: 'Zrýchlenie', fr: 'accélération', min: .5, max: 2 },
  vmax: { sk: 'Maximálna rýchlosť', fr: 'vitesse maximale', min: .7, max: 1.6 },
  grip: { sk: 'Priľnavosť', fr: 'tenue de route', min: .6, max: 1.6 },
  brake: { sk: 'Brzdy', fr: 'freinage', min: .5, max: 1.6 },
  drift: { sk: 'Šmyk', fr: 'dérapage', min: .5, max: 1.6 },
  steer: { sk: 'Riadenie', fr: 'direction : vivacité', min: .5, max: 1.8 },
  off: { sk: 'Terén', fr: 'hors asphalte', min: .5, max: 2 },
  mass: { sk: 'Hmotnosť', fr: 'poids', min: .6, max: 1.6 },
};
/** Les valeurs utilisees par la conduite : mode de difficulte x reglages x etat de la route (pluie). */
export function params(mode, tune = {}, wet = 1) {
  const m = MODES[mode], k = (n) => { const v = tune[n] ?? 1, r = TUNE[n]; return Math.min(r.max, Math.max(r.min, v)); };
  return { assist: m.assist, vmax: m.vmax * k('vmax'), grip: m.grip * k('grip') * wet, acc: 10.5 * k('acc') / k('mass'), brake: 21 * k('brake') / Math.sqrt(k('mass')) * Math.sqrt(wet), drift: k('drift'), steer: k('steer'), off: k('off'), mass: k('mass') };
}
const G = 9.81, clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export class Sim {
  constructor(track, obstacles, mode = 'normalne', tune = {}) {
    this.t = track; this.obs = obstacles || []; this.m = params(mode, tune, track.wet || 1); this.mode = mode;
    this.s = 14; this.d = 0; this.psi = 0; this.phi = 0; this.kc = 0; this.slip = 0; this.drift = 0; this.driftT = 0; this.easeT = 0; this.v = 0;
    this.y = track.at(track.Y, this.s); this.vy = 0; this.air = false;
    this.time = 0; this.running = false; this.done = false; this.resetT = 0; this.crashT = 0; this.crashes = 0; this.resets = 0; this.offT = 0; this.rubT = 0;
    this.u = { grip: 1, brake: 1, vmax: 1, slip: 1 }; this.ui = 0; this.saidT = -9;   // le revetement sous les roues (adouci), la prochaine annonce de revetement
    this.steer = 0; this.note = 0; this.events = [];
  }
  emit(type, data) { if (type === 'note') this.saidT = this.time; this.events.push({ type, ...data }); }
  /** Ce que le revetement garde de l'adherence : « Teren » (m.off) reduit la perte. */
  hold(x) { return x < 1 ? 1 - (1 - x) / this.m.off : x; }
  step(dt, inp) {
    const t = this.t, m = this.m;
    if (this.done) inp = { steer: 0, gas: 0, brake: .7, hand: 0 };
    else if (!this.running) return;
    else this.time += dt;
    if (this.resetT > 0) {
      this.resetT -= dt;
      if (this.resetT <= 0) { this.d = 0; this.psi = this.phi = this.kc = this.slip = this.drift = 0; this.v = 7; this.air = false; this.y = t.at(t.Y, this.s); this.vy = 0; }
      return;
    }
    if (this.crashT > 0) this.crashT -= dt;
    if (this.rubT > 0) this.rubT -= dt;
    const k = t.at(t.K, this.s), grade = t.at(t.G, this.s), off = Math.abs(this.d) > HALF + .3, v = this.v;
    const S = off ? null : t.surfAt(this.s), u = this.u; for (const n in u) u[n] += ((S ? this.hold(S[n]) : 1) - u[n]) * Math.min(1, 7 * dt); this.surf = S; const loose = 1 - u.grip;
    this.steer += clamp(inp.steer - this.steer, -5 * m.steer * dt, 5 * m.steer * dt);   // le volant n'est pas instantane

    // --- derapage : lance par le frein a main en tournant, tenu aux gaz
    const st = this.steer;
    if (!this.done && !this.air && !this.drift && inp.hand && Math.abs(st) > (loose > .15 ? .12 : .25) && v > 9) { this.drift = Math.sign(st); this.driftT = 0; this.easeT = 0; this.emit('drift'); }
    if (this.drift) {
      this.driftT += dt;
      const let_go = !inp.hand && (st * this.drift < -.35 || !inp.gas || Math.abs(st) < .12);
      this.easeT = let_go ? this.easeT + dt * (st * this.drift < -.35 ? 2.2 : 1) : 0;
      if (v < 6 || this.done || this.easeT > .45) this.drift = 0;
    }
    const dr = this.drift, q = st * dr;   // q : 1 = on braque dans le derapage, -1 = on contre-braque

    // --- direction : la courbure possible diminue avec la vitesse (adherence) ; en glisse, la voiture pivote davantage
    const grip = this.grip = m.grip * u.grip * (off ? Math.min(1, .55 * m.off) : 1) * (dr ? 1.3 + loose * .5 : 1), kmax = Math.min(dr ? .08 : .06, grip / (v * v + 1));
    let kc = dr ? dr * kmax * (.5 + .5 * q) : st * kmax;
    if (m.assist && !this.done) {   // aide : une partie du virage est prise toute seule, et retour doux vers la route
      kc += m.assist * (dr ? .5 : 1) * clamp(k, -kmax, kmax) - m.assist * .010 * clamp(this.d + this.phi * 9, -5, 5);
      kc = clamp(kc, -kmax * 1.15, kmax * 1.15);
    }
    if (this.done) kc = clamp(k - .02 * this.d - .25 * this.phi, -.06, .06);
    if (!this.air) this.kc += (kc - this.kc) * Math.min(1, (off ? 5 : 8) * m.steer * dt);
    const sdot = v * Math.cos(this.phi) / Math.max(.3, 1 - this.d * k);
    this.phi = clamp(this.phi + ((this.air ? 0 : v * this.kc) - k * sdot) * dt, -1.2, 1.2);
    const want = dr ? dr * m.drift * u.slip * (.5 + .24 * q + (inp.hand ? .16 : 0)) : st * .07 * (1 + loose * 6) * Math.min(1, v / 20);
    this.slip += (want - this.slip) * Math.min(1, (dr ? 5.5 : 4.5) * dt);
    this.psi = this.phi + this.slip;

    // --- vitesse
    let a = 0;
    if (!this.air) {
      a = inp.gas * m.acc * (dr ? .67 : 1) * (1 - (v / (m.vmax * u.vmax)) ** 2) - inp.brake * m.brake * u.brake - (inp.hand ? dr ? 5 : 9 : 0) - .25 - .012 * v - G * grade * .45;
      if (dr) a -= Math.abs(this.slip) * (2 + v * .08);
      if (off && v > 9) a -= (9 + (v - 9) * .7) / m.off;
    }
    this.v = Math.max(0, v + a * dt);
    this.s = Math.min(this.s + sdot * dt, t.len - 2);
    this.d += v * Math.sin(this.phi) * dt;

    // --- bosses : si la route descend plus vite que la voiture ne tombe, elle decolle
    const ry = t.at(t.Y, this.s), rvy = v * t.at(t.G, this.s);
    if (this.air) {
      this.vy -= G * dt; this.y += this.vy * dt;
      if (this.y <= ry) { this.air = false; this.y = ry; this.emit('land', { hard: rvy - this.vy }); }
    } else if (this.vy - G * 1.0 * dt > rvy + .35 && v > 20) { this.air = true; this.y = ry; this.emit('jump'); }
    else { this.y = ry; this.vy = rvy; }

    // --- chocs et sorties de route
    if (!this.done && !this.air) {
      for (const o of this.obs) {
        if (o.s < this.s - 2) continue;
        if (o.s > this.s + 2) break;
        if (this.crashT <= 0 && Math.abs(o.s - this.s) < 1.7 && Math.abs(o.d - this.d) < o.r + .8) {
          this.crashes++; this.crashT = 1.3; this.emit('crash', { what: o.what, v: this.v });
          this.v *= Math.min(.6, .22 * m.mass); const side = Math.sign(this.d - o.d) || 1;
          this.d += side * .8; this.psi = this.phi = -Math.sign(this.d) * .25; this.kc = this.slip = this.drift = 0;
        }
      }
      // glissieres : on frotte, on perd un peu de vitesse, mais on reste sur la route
      for (const g of t.rails) if (this.s > g.a && this.s < g.b && this.d * g.side > (g.at || 6) && this.d * g.side < (g.at || 6) + 2.5) {
        this.d = (g.at || 6) * g.side; if (this.phi * g.side > 0) { const hard = this.phi * g.side; this.phi = -Math.min(.05, hard * .25) * g.side; this.kc = 0; this.drift = 0; if (this.rubT <= 0) { this.v *= 1 - Math.min(.4, hard * .8); this.emit('scrape', { hard }); this.rubT = .45; } else this.v -= 7 * dt; }
      }
      this.offT = off ? this.offT + dt : 0;
      if (Math.abs(this.d) > 19 || Math.abs(this.phi) > 1.15 || (off && this.v < 1.5 && this.offT > 2.5)) { this.resetT = 1.4; this.resets++; this.offT = 0; this.emit('reset'); }
    }
    this.off = off;

    // --- les changements de revetement : annonces a part, un peu avant, sans couper la parole a une annonce de virage
    const z = t.surf[this.ui];
    if (z && !this.done) {
      const gap = z.a - this.s;
      if (gap < -30) this.ui++;
      else if (gap < v * 1.7 + 8 && this.time - this.saidT > 1.2) { const w = SURF[z.type]; this.ui++; this.emit('note', { note: { s: z.a, dir: 0, level: 0, icon: 'surf', sk: w.sk, fr: w.fr } }); }
    }
    // --- le copilote : l'annonce part environ 2,7 s avant le virage
    const notes = t.notes;
    while (this.note < notes.length && !this.done) {
      const n = notes[this.note], gap = n.s - this.s;
      if (n.far && !n.saidFar && !(notes[this.note - 1]?.level && this.s < notes[this.note - 1].s + 10) && gap < n.far.m + 12 && gap > n.far.m - 45) { n.saidFar = true; this.emit('note', { note: { ...n, sk: n.far.sk, fr: n.far.fr } }); break; }
      // jamais le virage suivant avant d'etre entre dans celui-ci : la derniere annonce est toujours la bonne
      const prev = notes[this.note - 1]; if (prev && prev.level && this.s < prev.s + 10) break;
      const lead = !n.level ? this.v * 1.1 + 8 : n.saidFar ? Math.max(26, this.v * 1.4) : Math.max(38, this.v * 2.7);
      if (gap < lead) { if (gap > -5) this.emit('note', { note: n }); this.note++; } else break;
    }
    if (!this.done && this.s >= t.finish) { this.done = true; this.emit('finish', { time: this.time }); }
  }
}

// Pilote automatique : pour les tests, et pour la demonstration sur l'ecran titre.
export function bot(sim, skill = 1) {
  const t = sim.t, v = sim.v, k = t.at(t.K, sim.s + v * .18), grip = sim.m.grip, now = grip * sim.u.grip;
  const kmax = Math.min(.06, now / (v * v + 1));
  let want = k - .012 * sim.d - .16 * sim.phi;
  if (sim.m.assist) want -= sim.m.assist * k;
  let vlim = 99;
  for (let a = 0; a < 90; a += 6) { const kk = Math.abs(t.at(t.K, sim.s + a)); if (kk > .002) { const S = t.surfAt(sim.s + a); vlim = Math.min(vlim, Math.sqrt(grip * (S ? sim.hold(S.grip) : 1) * .72 * skill / kk + 2 * 14 * sim.u.brake * a)); } }
  return { steer: clamp(want / kmax, -1, 1), gas: v < vlim ? 1 : 0, brake: v > vlim + 1.5 ? 1 : 0, hand: 0 };
}
