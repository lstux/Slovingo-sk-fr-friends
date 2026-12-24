#include "sim.h"
#include <math.h>
const Mode MODES[3] = {{39, 16, .5f, "Ľahké", "facile"}, {47, 15, .25f, "Normálne", "normal"}, {53, 14, 0, "Ťažké", "difficile"}};
const Surf SURF[4] = {{.76f, .78f, .95f, 1.22f, 0, "Pozor, šotolina!", "Attention, gravier !"},
                      {.84f, .86f, .87f, 1.1f, .06f, "Pozor, poľná cesta!", "Attention, chemin de terre !"},
                      {.68f, .68f, .88f, 1.2f, .02f, "Pozor, blato!", "Attention, boue !"},
                      {.9f, .92f, .96f, 1, .04f, "Pozor, mačacie hlavy!", "Attention, pavés !"}};
static constexpr float G = 9.81f, ACC = 10.5f, BRAKE = 21;
static inline float clamp(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float sign(float x) { return x > 0 ? 1.f : x < 0 ? -1.f : 0.f; }

void Sim::begin(const Stage* st, int mode, const float* fx) {
  *this = Sim(); t = st; m = &MODES[mode];
  static const float LO[FX_N] = {.5f, .7f, .6f, .5f, .5f, .5f, .5f, .6f}, HI[FX_N] = {2, 1.6f, 1.6f, 1.6f, 1.6f, 1.8f, 2, 1.6f}; float k[FX_N];
  for (int i = 0; i < FX_N; i++) k[i] = fx ? clamp(fx[i], LO[i], HI[i]) : 1;
  mass = k[FX_MASS]; vmax = m->vmax * k[FX_VMAX]; grip0 = m->grip * k[FX_GRIP] * t->wet; acc = ACC * k[FX_ACC] / mass; brake = BRAKE * k[FX_BRAKE] / sqrtf(mass) * sqrtf(t->wet); kDrift = k[FX_DRIFT]; kSteer = k[FX_STEER]; kOff = k[FX_OFF];
  s = 14; d = psi = phi = kc = slip = driftT = easeT = v = vy = time = resetT = crashT = offT = rubT = steer = 0; saidT = -9; grip = grip0;
  drift = crashes = resets = ui = note = hi = 0; air = running = done = off = saidFar = false; zone = nullptr; u = {1, 1, 1, 1}; nEv = 0; y = at(t->Y, s);
}

void Sim::step(float dt, Drive in) {
  if (done) in = {0, 0, .7f, 0};
  else if (!running) return;
  else time += dt;
  if (resetT > 0) {
    resetT -= dt;
    if (resetT <= 0) { d = psi = phi = kc = slip = 0; drift = 0; v = 7; air = false; y = at(t->Y, s); vy = 0; }
    return;
  }
  if (crashT > 0) crashT -= dt;
  if (rubT > 0) rubT -= dt;
  const float k = at(t->K, s), grade = at(t->G, s), v0 = v; off = fabsf(d) > HALF + .3f;
  zone = off ? nullptr : zoneAt(s); const Surf* S = zone ? &SURF[zone->type] : nullptr; float q7 = fminf(1, 7 * dt);
  u.grip += ((S ? hold(S->grip) : 1) - u.grip) * q7; u.brake += ((S ? hold(S->brake) : 1) - u.brake) * q7; u.vmax += ((S ? hold(S->vmax) : 1) - u.vmax) * q7; u.slip += ((S ? S->slip : 1) - u.slip) * q7;
  const float loose = 1 - u.grip;
  steer += clamp(in.steer - steer, -5 * kSteer * dt, 5 * kSteer * dt);
  // derapage : lance par le frein a main en tournant, tenu aux gaz
  const float st = steer;
  if (!done && !air && !drift && in.hand > 0 && fabsf(st) > (loose > .15f ? .12f : .25f) && v0 > 9) { drift = st > 0 ? 1 : -1; driftT = easeT = 0; emit(E_DRIFT); }
  if (drift) {
    driftT += dt; bool go = in.hand <= 0 && (st * drift < -.35f || in.gas <= 0 || fabsf(st) < .12f);
    easeT = go ? easeT + dt * (st * drift < -.35f ? 2.2f : 1) : 0;
    if (v0 < 6 || done || easeT > .45f) drift = 0;
  }
  const float dr = drift, q = st * dr;
  // direction
  grip = grip0 * u.grip * (off ? fminf(1, .55f * kOff) : 1) * (drift ? 1.3f + loose * .5f : 1);
  const float kmax = fminf(drift ? .08f : .06f, grip / (v0 * v0 + 1));
  float c = drift ? dr * kmax * (.5f + .5f * q) : st * kmax;
  if (m->assist > 0 && !done) { c += m->assist * (drift ? .5f : 1) * clamp(k, -kmax, kmax) - m->assist * .010f * clamp(d + phi * 9, -5, 5); c = clamp(c, -kmax * 1.15f, kmax * 1.15f); }
  if (done) c = clamp(k - .02f * d - .25f * phi, -.06f, .06f);
  if (!air) kc += (c - kc) * fminf(1, (off ? 5 : 8) * kSteer * dt);
  const float sdot = v0 * cosf(phi) / fmaxf(.3f, 1 - d * k);
  phi = clamp(phi + ((air ? 0 : v0 * kc) - k * sdot) * dt, -1.2f, 1.2f);
  const float want = drift ? dr * kDrift * u.slip * (.5f + .24f * q + (in.hand > 0 ? .16f : 0)) : st * .07f * (1 + loose * 6) * fminf(1, v0 / 20);
  slip += (want - slip) * fminf(1, (drift ? 5.5f : 4.5f) * dt); psi = phi + slip;
  // vitesse
  float a = 0;
  if (!air) {
    float r = v0 / (vmax * u.vmax);
    a = in.gas * acc * (drift ? .67f : 1) * (1 - r * r) - in.brake * brake * u.brake - (in.hand > 0 ? drift ? 5 : 9 : 0) - .25f - .012f * v0 - G * grade * .45f;
    if (drift) a -= fabsf(slip) * (2 + v0 * .08f);
    if (off && v0 > 9) a -= (9 + (v0 - 9) * .7f) / kOff;
  }
  v = fmaxf(0, v0 + a * dt); s = fminf(s + sdot * dt, t->len - 2); d += v0 * sinf(phi) * dt;
  // bosses
  const float ry = at(t->Y, s), rvy = v0 * at(t->G, s);
  if (air) { vy -= G * dt; y += vy * dt; if (y <= ry) { air = false; y = ry; emit(E_LAND)->hard = rvy - vy; } }
  else if (vy - G * dt > rvy + .35f && v0 > 20) { air = true; y = ry; emit(E_JUMP); }
  else { y = ry; vy = rvy; }
  // chocs, glissieres, sorties de route
  if (!done && !air) {
    while (hi < t->nHit && t->hit[hi].s < s - 2) hi++;
    for (int i = hi; i < t->nHit && t->hit[i].s <= s + 2; i++) {
      const Hit& o = t->hit[i];
      if (crashT <= 0 && fabsf(o.s - s) < 1.7f && fabsf(o.d - d) < o.r + .8f) {
        crashes++; crashT = 1.3f; Event* e = emit(E_CRASH); e->what = o.kind; e->hard = v; v *= fminf(.6f, .22f * mass); float side = sign(d - o.d); if (!side) side = 1;
        d += side * .8f; psi = phi = -sign(d) * .25f; kc = slip = 0; drift = 0;
      }
    }
    for (int i = 0; i < t->nRail; i++) {
      const Rail& g = t->rail[i]; if (g.kind == 1 || s <= g.a || s >= g.b || d * g.side <= g.at || d * g.side >= g.at + 2.5f) continue;
      d = g.at * g.side;
      if (phi * g.side > 0) { float hard = phi * g.side; phi = -fminf(.05f, hard * .25f) * g.side; kc = 0; drift = 0; if (rubT <= 0) { v *= 1 - fminf(.4f, hard * .8f); emit(E_SCRAPE)->hard = hard; rubT = .45f; } else v -= 7 * dt; }
    }
    offT = off ? offT + dt : 0;
    if (fabsf(d) > 19 || fabsf(phi) > 1.15f || (off && v < 1.5f && offT > 2.5f)) { resetT = 1.4f; resets++; offT = 0; emit(E_RESET); }
  }
  // le copilote : revetements puis virages
  auto say = [&](float at, int8_t dir, uint8_t lv, uint8_t ic, const char* sk, const char* fr) { saidT = time; emit(E_NOTE)->note = {at, dir, lv, ic, sk, fr, 0, nullptr, nullptr}; };
  if (ui < t->nSurf && !done) {
    const Zone& z = t->surf[ui]; float gap = z.a - s;
    if (gap < -30) ui++;
    else if (gap < v0 * 1.7f + 8 && time - saidT > 1.2f) { ui++; say(z.a, 0, 0, 3, SURF[z.type].sk, SURF[z.type].fr); }
  }
  while (note < t->nNote && !done) {
    const Note &n = t->note[note], *p = note ? &t->note[note - 1] : nullptr; float gap = n.s - s; bool in_prev = p && p->level && s < p->s + 10;
    if (n.farM && !saidFar && !in_prev && gap < n.farM + 12 && gap > n.farM - 45) { saidFar = true; say(n.s, n.dir, n.level, n.icon, n.farSk, n.farFr); break; }
    if (in_prev) break;
    float lead = !n.level ? v * 1.1f + 8 : saidFar ? fmaxf(26, v * 1.4f) : fmaxf(38, v * 2.7f);
    if (gap >= lead) break;
    if (gap > -5) say(n.s, n.dir, n.level, n.icon, n.sk, n.fr);
    note++; saidFar = false;
  }
  if (!done && s >= t->finish) { done = true; emit(E_FINISH)->hard = time; }
}

Drive bot(const Sim& s, float skill) {
  const Stage* t = s.t; float v = s.v, k = s.at(t->K, s.s + v * .18f), grip = s.grip0, kmax = fminf(.06f, grip * s.u.grip / (v * v + 1)), want = k - .012f * s.d - .16f * s.phi, lim = 99;
  if (s.m->assist > 0) want -= s.m->assist * k;
  for (int a = 0; a < 90; a += 6) { float kk = fabsf(s.at(t->K, s.s + a)); if (kk > .002f) { const Zone* z = s.zoneAt(s.s + a); lim = fminf(lim, sqrtf(grip * (z ? s.hold(SURF[z->type].grip) : 1) * .72f * skill / kk + 28 * s.u.brake * a)); } }
  return {clamp(want / kmax, -1, 1), v < lim ? 1.f : 0.f, v > lim + 1.5f ? 1.f : 0.f, 0};
}
