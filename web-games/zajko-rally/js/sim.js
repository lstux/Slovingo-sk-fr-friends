// La conduite, sans aucun affichage : se teste avec node (tests/rally_test.mjs). Unites : metres, secondes, radians.
// La voiture vit dans le repere de la route : s le long de l'axe, d a gauche de l'axe, psi l'angle du nez, phi l'angle du mouvement.
import { HALF } from './track.js';
export const MODES = {
  lahke: { vmax: 34, grip: 15, assist: .62, name: 'Ľahké' },
  normalne: { vmax: 40, grip: 14, assist: .25, name: 'Normálne' },
  tazke: { vmax: 45, grip: 13, assist: 0, name: 'Ťažké' },
};
const G = 9.81, clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export class Sim {
  constructor(track, obstacles, mode = 'normalne') {
    this.t = track; this.obs = obstacles || []; this.m = MODES[mode]; this.mode = mode;
    this.s = 14; this.d = 0; this.psi = 0; this.phi = 0; this.r = 0; this.v = 0;
    this.y = track.at(track.Y, this.s); this.vy = 0; this.air = false;
    this.time = 0; this.running = false; this.done = false; this.resetT = 0; this.crashT = 0; this.crashes = 0; this.resets = 0; this.offT = 0;
    this.steer = 0; this.note = 0; this.events = [];
  }
  emit(type, data) { this.events.push({ type, ...data }); }
  step(dt, inp) {
    const t = this.t, m = this.m;
    if (this.done) inp = { steer: 0, gas: 0, brake: .7, hand: 0 };
    else if (!this.running) return;
    else this.time += dt;
    if (this.resetT > 0) {
      this.resetT -= dt;
      if (this.resetT <= 0) { this.d = 0; this.psi = this.phi = this.r = 0; this.v = 7; this.air = false; this.y = t.at(t.Y, this.s); this.vy = 0; }
      return;
    }
    if (this.crashT > 0) this.crashT -= dt;
    const k = t.at(t.K, this.s), grade = t.at(t.G, this.s), off = Math.abs(this.d) > HALF + .3, v = this.v;
    this.steer += clamp(inp.steer - this.steer, -5 * dt, 5 * dt);   // le volant n'est pas instantane

    // --- direction : la courbure possible diminue avec la vitesse (adherence)
    const grip = m.grip * (off ? .55 : 1) * (inp.hand ? .85 : 1);
    const kmax = Math.min(.06, grip / (v * v + 1));
    let kc = this.steer * kmax * (inp.hand ? 1.7 : 1);
    if (m.assist && !this.done) {   // aide : une partie du virage est prise toute seule, et retour doux vers la route
      kc += m.assist * clamp(k, -kmax, kmax) - m.assist * .010 * clamp(this.d + this.psi * 9, -5, 5);
      kc = clamp(kc, -kmax * 1.15, kmax * 1.15);
    }
    if (this.done) kc = clamp(k - .02 * this.d - .25 * this.psi, -.06, .06);
    if (!this.air) this.r += (v * kc - this.r) * Math.min(1, 9 * dt);
    const sdot = v * Math.cos(this.phi) / Math.max(.3, 1 - this.d * k);
    this.psi += (this.r - k * sdot) * dt;
    this.phi -= k * sdot * dt;
    const follow = this.air ? 0 : inp.hand ? 2.2 : off ? 4 : 8.5;   // le mouvement suit le nez, plus ou moins vite
    this.phi += (this.psi - this.phi) * Math.min(1, follow * dt);
    this.psi = clamp(this.psi, -1.3, 1.3); this.phi = clamp(this.phi, -1.2, 1.2);
    this.slip = this.psi - this.phi;

    // --- vitesse
    let a = 0;
    if (!this.air) {
      a = inp.gas * 9.5 * (1 - (v / m.vmax) ** 2) - inp.brake * 20 - (inp.hand ? 9 : 0) - .25 - .012 * v - G * grade * .45;
      a -= Math.abs(this.slip) * v * .9;
      if (off && v > 9) a -= 9 + (v - 9) * .7;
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
          this.v *= .22; const side = Math.sign(this.d - o.d) || 1;
          this.d += side * .8; this.psi = this.phi = -Math.sign(this.d) * .25; this.r = 0;
        }
      }
      this.offT = off ? this.offT + dt : 0;
      if (Math.abs(this.d) > 19 || Math.abs(this.psi) > 1.25 || (off && this.v < 1.5 && this.offT > 2.5)) { this.resetT = 1.4; this.resets++; this.offT = 0; this.emit('reset'); }
    }
    this.off = off;

    // --- le copilote : l'annonce part environ 2,7 s avant le virage
    const notes = t.notes;
    while (this.note < notes.length && !this.done) {
      const n = notes[this.note], gap = n.s - this.s;
      if (n.far && !n.saidFar && gap < n.far.m + 12 && gap > n.far.m - 45) { n.saidFar = true; this.emit('note', { note: { ...n, sk: n.far.sk, fr: n.far.fr } }); break; }
      const lead = n.level ? Math.max(38, this.v * 2.7) : this.v * 1.1 + 8;
      if (gap < lead) { if (gap > -5 && !(n.saidFar && n.level < 4 && gap > 25)) this.emit('note', { note: n }); this.note++; } else break;
    }
    if (!this.done && this.s >= t.finish) { this.done = true; this.emit('finish', { time: this.time }); }
  }
}

// Pilote automatique : pour les tests, et pour la demonstration sur l'ecran titre.
export function bot(sim, skill = 1) {
  const t = sim.t, v = sim.v, k = t.at(t.K, sim.s + v * .18), grip = sim.m.grip;
  const kmax = Math.min(.06, grip / (v * v + 1));
  let want = k - .012 * sim.d - .16 * sim.psi;
  if (sim.m.assist) want -= sim.m.assist * k;
  let vlim = 99;
  for (let a = 0; a < 90; a += 6) { const kk = Math.abs(t.at(t.K, sim.s + a)); if (kk > .002) vlim = Math.min(vlim, Math.sqrt(grip * .72 * skill / kk + 2 * 14 * a)); }
  return { steer: clamp(want / kmax, -1, 1), gas: v < vlim ? 1 : 0, brake: v > vlim + 1.5 ? 1 : 0, hand: 0 };
}
