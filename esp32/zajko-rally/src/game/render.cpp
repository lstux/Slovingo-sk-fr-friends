#include "render.h"
#include <math.h>
#include <string.h>
static inline float clamp(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline int16_t i16(float x) { return (int16_t)clamp(x, -3000, 3000); }
static uint32_t seed = 7; static float rnd() { seed = seed * 1664525u + 1013904223u; return (seed >> 8) / 16777216.0f; }
static constexpr float RANGE = 240, PI = 3.14159265f;
static constexpr uint16_t FOG = rgb(0xa9, 0xcf, 0xe6);

static uint16_t mix(uint16_t a, uint16_t b, int k) {   // k sur 32
  int r = ((a >> 11) * (32 - k) + (b >> 11) * k) >> 5, g = (((a >> 5) & 63) * (32 - k) + ((b >> 5) & 63) * k) >> 5, l = ((a & 31) * (32 - k) + (b & 31) * k) >> 5;
  return (uint16_t)(r << 11 | g << 5 | l);
}
void View::load(const Stage* st) {
  t = st; have = false; for (auto& d : dust) d.life = 0;
  for (int p = 0; p < 2; p++) for (int k = 0; k < 8; k++) for (int i = 0; i < 256; i++) pal[p][k][i] = mix(PALS[p][i], FOG, k * 3);
}
uint8_t View::fogOf(float z) const { float k = (z - 70) / 240; return k <= 0 ? 0 : k >= 1 ? 7 : (uint8_t)(k * 7.99f); }
void View::world(float s, float d, float& x, float& z) const {
  float q = clamp(s / STEP, 0, t->N - 1.001f); int i = (int)q; q -= i; float h = t->H[i] + (t->H[i + 1] - t->H[i]) * q;
  x = t->X[i] + (t->X[i + 1] - t->X[i]) * q - sinf(h) * d; z = t->Z[i] + (t->Z[i + 1] - t->Z[i]) * q - cosf(h) * d;
}
static float cs, sn;
void View::see(float x, float z, float& r, float& fw) const { float dx = x - camX, dz = z - camZ; fw = dx * cs - dz * sn; r = dx * sn + dz * cs; }
void View::add(float z, int type, int spr, int fog, float x, float y, float w, float h, int clip) {
  if (nIt >= MAXI) return;
  it[nIt++] = {z, (uint8_t)type, (uint8_t)spr, (uint8_t)fog, i16(x), i16(y), i16(w), i16(h), (int16_t)clip};
}
void View::image(float x, float z, float y, float w, int n, int clip, bool foggy) {
  float r, fw; see(x, z, r, fw); if (fw < 2.6f) return;
  const Spr& s = SPR[n]; float k = f / fw, px = w * k, sx = 160 + r * k + s.x * px, sw = s.w * px, sh = s.h * px, sy = hor - (y - camY) * k - s.b * px;
  if (sx > SCREEN_W || sx + sw < 0 || sh < 1.5f || sy - sh > SCREEN_H || sy < 0) return;
  float x0 = floorf(sx + .5f), y0 = floorf(sy - sh + .5f);
  add(fw, 0, n, foggy ? fogOf(fw) : 0, x0, y0, fmaxf(1, floorf(sx + sw + .5f) - x0), fmaxf(1, floorf(sy + .5f) - y0), clip);
}
void View::puff(const Sim& s, int n, float size, int cell) {
  float h = s.at(t->H, s.s) + s.psi, x, z; world(s.s, s.d, x, z);
  for (int i = 0; i < n; i++) { Dust& d = dust[dustI = (dustI + 1) % 14]; float a = rnd() * 6.28f, q = rnd() * .9f; d = {x - cosf(h) * 1.5f + cosf(a) * q, z + sinf(h) * 1.5f + sinf(a) * q, s.y + .1f, 1, size * (.8f + rnd() * .5f), (uint8_t)cell}; }
}

void View::prepare(const Sim& s, float dt, bool still) {
  frame_++; nIt = nQ = nB = 0;
  // --- la camera suit, un peu en retard
  float cx, cz; world(s.s, s.d, cx, cz);
  const float road = s.at(t->H, s.s), yaw = road + s.psi, sp = clamp(s.v / s.m->vmax, 0, 1.05f), back = 9.4f - sp * 1.5f, h = road + s.phi * .5f + clamp(s.at(t->K, s.s + 14) * 7, -.3f, .3f);
  float bump = s.crashT > .8f ? (rnd() - .5f) * .5f : s.off && s.v > 8 ? (rnd() - .5f) * .14f : s.zone && !s.air ? (SURF[s.zone->type].bump * .9f + .025f) * fminf(1, s.v / 22) * sinf(s.time * 61) : 0;
  if (still) bump = 0;
  const float wantY = s.y + 5.4f - sp * .6f;
  if (!have) { camH = h; camY = wantY; f = 257; have = true; lastReset = s.resets; }
  float dh = h - camH; camH += dh * (1 - expf(-dt * 5)); camY += (wantY - camY) * (1 - expf(-dt * 9));
  const float wf = 252 - 66 * sp * sqrtf(sp); f += (wf - f) * fminf(1, dt * 5);
  cs = cosf(camH); sn = sinf(camH); camX = cx - cs * back; camZ = cz + sn * back;
  const float cy = camY; camY += bump; hor = 121 - f * (cy - (s.y + 1.9f)) / 23;
  // --- l'horizon peint : deux demi-tours
  panX = (int)floorf((PI / 2 - t->turnSky - camH) * PANO_W / PI + PANO_W / 2 - 160);
  // --- les points de la route devant nous
  int i0 = (int)((s.s - back) / STEP) - 1; if (i0 < 0) i0 = 0; nP = 0;
  for (int i = i0; i < t->N && nP < MAXS; i += 1) {
    float r, z; see(t->X[i], t->Z[i], r, z); Pt& p = pt[nP]; p = {r, z, t->Y[i], t->H[i] - camH, 0, 0, 0, SCREEN_H};
    if (z > .5f) { p.k = f / z; p.sx = 160 + r * p.k; p.sy = hor - (p.y - camY) * p.k; } else p.sy = 9999;
    nP++; if (i * STEP > s.s + RANGE) break;
  }
  int cur = SCREEN_H, stop = nP; for (auto& r : rows) r.kind = 0;
  auto fill = [&](int y, float S, float z, float xc, float hw, int kind) {
    Row& r = rows[y]; r.s = S; r.kind = kind; r.fog = fogOf(z); r.mpp = (uint16_t)fminf(65000, z / f * 4096); r.xc = i16(xc); r.hw = i16(hw); r.la = r.lb = 0;
    if (t->lakeR > 0 && s.s < t->lakeS + 330) { float lr, lz; see(t->lakeX, t->lakeZ, lr, lz); float e = z - lz, q = t->lakeR * t->lakeR - e * e; if (q > 0) { q = sqrtf(q); r.la = (int16_t)clamp(160 + (lr - q) * f / z, 0, 320); r.lb = (int16_t)clamp(160 + (lr + q) * f / z, 0, 320); } }
  };
  int last = 0;
  for (int i = 0; i + 1 < nP; i++) {
    Pt &a = pt[i], &b = pt[i + 1]; a.clip = (int16_t)cur; if (a.z < 1.5f) continue; last = i;
    if (fabsf(b.rel) > 1.12f || b.z < a.z + .5f) { stop = i; break; }
    if (b.sy < cur) {
      int y1 = (int)ceilf(b.sy); if (y1 < 0) y1 = 0; float ds = 1 / fminf(-.001f, b.sy - a.sy), ia = 1 / a.z, ib = 1 / b.z, ca = 1 / cosf(a.rel), cb = 1 / cosf(b.rel);
      for (int y = cur - 1; y >= y1; y--) { float q = clamp((y - a.sy) * ds, -2, 1), z = 1 / fmaxf(.002f, ia + (ib - ia) * q), S = (i0 + i) * STEP + STEP * (z - a.z) / (b.z - a.z); fill(y, S, z, a.sx + (b.sx - a.sx) * q, 7 * f / z * (ca + (cb - ca) * clamp(q, 0, 1)), 1); }
      if (y1 < cur) cur = y1;
    }
  }
  if (stop < nP) {   // la route tourne trop : le sol continue a plat, et la suite de la route est dessinee par morceaux
    const Pt& a = pt[stop]; float gy = a.y - .3f; int y1 = (int)ceilf(hor - (gy - camY) * f / RANGE); { float top = y1; for (int i = stop; i < nP && i < stop + 40; i++) if (pt[i].z > 25 && pt[i].z < RANGE && pt[i].sy < top) top = pt[i].sy; y1 = (int)fmaxf(top, y1 - 16); }   // si la suite monte, le sol monte avec elle
    if (y1 < 0) y1 = 0;
    for (int y = cur - 1; y >= y1; y--) { float z = (camY - gy) * f / fmaxf(.5f, y - hor); float up = 0; if (z > RANGE || z < 0) { z = RANGE; up = (float)y; } fill(y, (i0 + stop) * STEP + z - a.z + up * 3, z, 160 + a.r * f / z, 0, 2); }
    if (y1 < cur) cur = y1;
    for (int i = stop; i < nP; i++) pt[i].clip = (int16_t)SCREEN_H;
    for (int i = stop; i + 1 < nP && i < stop + 66 && nQ + 3 < MAXQ; i += 3) {
      int j = i + 3 < nP ? i + 3 : nP - 1; const Pt &p = pt[i], &q = pt[j]; float za = fminf(p.z, q.z); if (za < 9 || za > RANGE || p.sy < cur - 1) continue;
      for (int part = 0; part < 3; part++) {
        Quad& Q = quad[nQ]; const float W = part == 2 ? HALF : 7; float X[4], Y[4]; bool ok = true;
        for (int c = 0; c < 4; c++) { const Pt& u = c == 0 || c == 3 ? p : q; float side = c < 2 ? -W : W, r = u.r + side * cosf(u.rel), z = u.z + side * sinf(u.rel); if (z < 4) ok = false; else { X[c] = 160 + r * f / z; Y[c] = hor - (u.y - camY - (part ? 0 : 1.6f)) * f / z; } }
        if (!ok) continue; for (int c = 0; c < 4; c++) { Q.x[c] = i16(X[c]); Q.y[c] = i16(Y[c]); } Q.part = (uint8_t)part; if (part == 2) { const Zone* zn = s.zoneAt((i0 + i) * STEP); if (zn) Q.part = 3 + zn->type; } Q.fog = fogOf(za);
        add((p.z + q.z) / 2 + 9 - part * .01f, 1, nQ++, 0, 0, 0, 0, 0, SCREEN_H);
      }
    }
  } else { for (int i = last; i < nP; i++) pt[i].clip = (int16_t)cur; }
  // --- glissieres et clotures
  for (int g = 0; g < t->nRail; g++) {
    const Rail& R = t->rail[g]; float a = fmaxf(R.a, s.s - back + 2), b = fminf(R.b, s.s + (R.kind ? 85 : 130)); if (b <= a) continue;
    int j0 = (int)ceilf(a / STEP) - i0, j1 = (int)(b / STEP) - i0;
    for (int j = j0; j < j1 && j + 1 < nP && nB < MAXR;) {
      if (j < 0) { j++; continue; } int st = pt[j].z > 45 ? 3 : pt[j].z > 22 ? 2 : 1, q = j + st; if (q > j1) q = j1; if (q >= nP) break;
      float at = -R.at * R.side * (R.kind ? 1 : 1.03f), z[2], x[2], y[2]; bool ok = true;
      for (int e = 0; e < 2; e++) { const Pt& u = pt[e ? q : j]; z[e] = u.z + at * sinf(u.rel); x[e] = 160 + (u.r + at * cosf(u.rel)) * f / z[e]; y[e] = hor - (u.y - camY) * f / z[e]; if (z[e] < 2.5f) ok = false; }
      if (ok && !((x[0] < 0 && x[1] < 0) || (x[0] > 319 && x[1] > 319)) && y[0] <= pt[j].clip + 3) {
        Bar& B = bar[nB]; bool sw = x[0] > x[1]; int e0 = sw, e1 = !sw; B = {i16(x[e0]), i16(x[e1]), i16(y[e0]), i16(y[e1]), i16(f / z[e0] * 16), i16(f / z[e1] * 16), R.kind, fogOf(z[0]), (int8_t)(((i0 + j) & 1) == 0 || st > 1 ? (sw ? 2 : 1) : 0)};
        add((z[0] + z[1]) / 2, 2, nB++, 0, 0, 0, 0, 0, pt[j].clip);
      }
      j = q;
    }
  }
  // --- le decor : recherche du premier objet, puis tout ce qui est a portee
  int lo = 0, hi = t->nObj; const float s0 = s.s - back; while (lo < hi) { int m = (lo + hi) / 2; if (t->obj[m].s < s0 * 10) lo = m + 1; else hi = m; }
  for (int i = lo; i < t->nObj; i++) {
    const Obj& o = t->obj[i]; const float S = o.s * .1f, ds = S - s.s; if (ds > 430) break;
    const float w = o.w * .01f; const bool big = SPR[o.spr].pal == PAL_STAGE || o.spr == S_ciel; if (ds > (big ? 430.f : fminf(RANGE, w * (detail ? 20 : 28)))) continue;
    if (!big && w > 6) { int k = i * 7 + (i >> 3); if ((ds > 150 && k % 3) || (ds > 90 && k % 2) || (detail > 1 && ds > 50 && k % 2 == 0)) continue; }
    float x, z, r, fw; world(S, o.d * .1f, x, z); see(x, z, r, fw); if (fw < (w > 6 && !big ? 8.6f : 3.f)) continue;
    int j = (int)(S / STEP) - i0, clip = j >= 0 && j < nP ? pt[j].clip : cur; float y = s.at(t->Y, S) + o.y - .05f; if (fabsf(o.d) < 65 && j >= nP) continue;
    if (stop < nP && j > stop && !big && hor - (y - camY) * f / fw < cur - 1) continue;   // plus haut que le sol dessine : on l'oublie
    image(x, z, y, w, o.spr, clip);
  }
  // --- la voiture : la case selon l'angle, le freinage, le choc (comme dans le jeu web)
  float a = yaw - camH + s.steer * .1f, n = fabsf(a); const bool L = a > 0; int c;
  if (s.resets != lastReset) { lastReset = s.resets; leafT = s.resets ? 2.6f : 0; } if (leafT > 0) leafT -= dt; if (wasAir && !s.air) landT = .25f; wasAir = s.air; if (landT > 0) landT -= dt;
  if (s.done && s.v < 9) c = S_vyhra; else if (s.crashT > .3f) c = S_naraz; else if (n > .83f) c = L ? S_l55 : S_p55; else if (n > .57f) c = L ? S_smyk_l : S_smyk_p; else if (n > .33f) c = L ? S_l25 : S_p25; else if (n > .11f) c = L ? S_vlavo : S_vpravo;
  else if (s.air) c = S_skok; else if (landT > 0) c = S_dopad; else if (leafT > 0) c = S_listie; else if (braking) c = S_brzda; else if (s.running && !s.done && s.v < 14 && s.v > 1) c = S_plyn; else c = S_rovno;
  if (s.resetT <= 0 || (int)(s.resetT * 8) % 2 == 0) {
    float k = f / back, gy = hor - (s.at(t->Y, s.s) - camY) * k; add(back + .02f, 3, 0, 0, 160 - 1.7f * k, gy - .32f * k, 3.4f * k, .62f * k, SCREEN_H);
    float lift = s.resetT > 0 ? 1.2f : s.off ? rnd() * .08f : s.zone && !still ? rnd() * SURF[s.zone->type].bump * 1.4f * fminf(1, s.v / 12) : 0; image(cx, cz, s.y + lift, 4.5f, c, SCREEN_H, false);
  }
  // --- poussiere
  puffT -= dt; const bool go = puffT <= 0 && !still; if (go) puffT = .05f;
  if (go && !s.air) { const int ty = s.zone ? s.zone->type : -1; if (s.drift) puff(s, 1, .55f + s.v * .012f, 0); else if (s.off && s.v > 5) { puff(s, 1, .6f + s.v * .014f, 0); if (rnd() < .4f) puff(s, 1, .5f, 5); } else if ((ty == 0 || ty == 1) && s.v > 7) puff(s, 1, .3f + s.v * .009f, rnd() < .15f ? 4 : 0); else if (ty == 2 && s.v > 7) puff(s, 1, .5f, 5); }
  for (auto& d : dust) if (d.life > 0) { d.life -= dt * 1.6f; if (d.life <= 0) continue; float k = 1 - d.life; d.y += dt * (d.cell > 3 ? 3 - k * 7 : 1.1f); int cell = d.cell ? d.cell : (int)(k * 3.99f); image(d.x, d.z, d.y - .3f, (1.7f + k * 1.6f) * d.size * 1.5f, S_prach_a + cell, SCREEN_H, false); }
  camY = cy;
  // --- du plus loin au plus pres (le decor arrive deja presque trie)
  for (int i = 0; i < nIt; i++) ord[i] = (uint16_t)i;
  for (int g = nIt / 2; g > 0; g = g == 2 ? 1 : g * 5 / 11) for (int i = g; i < nIt; i++) { uint16_t v = ord[i]; float z = it[v].z; int j = i; for (; j >= g && it[ord[j - g]].z < z; j -= g) ord[j] = ord[j - g]; ord[j] = v; }
}

static inline int level(uint32_t du, int n) { int k = 0; while (k + 1 < n && (du >> k) > 0x15000) k++; return k; }
void View::band(Band& b) {
  for (int y = b.y0; y < b.y0 + b.h; y++) {
    uint16_t* out = b.row(y); const Row& r = rows[y];
    if (!r.kind) {   // ciel et montagnes
      int v = y - (int)(hor - 5) + PANO_HOR; v = v < 0 ? 0 : v >= t->pano[0].h ? t->pano[0].h - 1 : v; int p = panX % (2 * PANO_W); if (p < 0) p += 2 * PANO_W;
      for (int x = 0; x < SCREEN_W;) { int w = p / PANO_W, q = p % PANO_W, n = PANO_W - q; if (n > SCREEN_W - x) n = SCREEN_W - x; const uint8_t* s = blob(t->pano[w].off) + v * PANO_W + q; const uint16_t* P = PALS[PAL_PANO]; for (int i = 0; i < n; i++) { TOUCH(&s[i]); out[x + i] = P[s[i]]; } x += n; p = (p + n) % (2 * PANO_W); }
      continue;
    }
    const uint16_t* P = pal[0][r.fog];
    const int xa = r.kind == 1 ? (int)clamp(r.xc - r.hw, 0, SCREEN_W) : SCREEN_W, xb = r.kind == 1 ? (int)clamp(r.xc + r.hw, 0, SCREEN_W) : SCREEN_W;
    { // l'herbe : 128 px pour 9 m
      const Tex& T = TEX[T_trava]; uint32_t du = (uint32_t)(r.mpp * 227.6f); int k = level(du, T.n), sz = 128 >> k, m = sz - 1; const uint8_t* s = blob(T.off[k]) + (((int)(r.s * 14.22f) >> k) & m) * sz; du >>= k; uint32_t u = (uint32_t)(int32_t)((0 - r.xc) * (int32_t)du);
      for (int x = 0; x < xa; x++, u += du) { TOUCH(&s[(u >> 16) & m]); out[x] = P[s[(u >> 16) & m]]; }
      u += (uint32_t)(xb - xa) * du; for (int x = xb; x < SCREEN_W; x++, u += du) { TOUCH(&s[(u >> 16) & m]); out[x] = P[s[(u >> 16) & m]]; }
    }
    if (r.lb > r.la) { uint16_t c = mix(rgb(0x4f, 0x93, 0xad), FOG, r.fog * 3), c2 = mix(rgb(0x7f, 0xb8, 0xcc), FOG, r.fog * 3); for (int x = r.la; x < r.lb; x++) if (x < xa || x >= xb) out[x] = ((x + y * 37 + (frame_ >> 3) * 5) & 63) < 14 && y % 3 == 0 ? c2 : c; }
    if (xb > xa) {
      int tx = T_asfalt; for (int i = 0; i < t->nSurf; i++) if (r.s >= t->surf[i].a + 6 && r.s < t->surf[i].b - 6) tx = t->surf[i].tex;
      const Tex& T = TEX[tx]; uint32_t du = (256u << 16) / (uint32_t)(2 * r.hw > 0 ? 2 * r.hw : 1); int k = level(du, T.n), sz = 256 >> k, m = sz - 1; const uint8_t* s = blob(T.off[k]) + (((int)(r.s * 18.29f) >> k) & m) * sz; du >>= k; uint32_t u = (uint32_t)(xa - (r.xc - r.hw)) * du;
      for (int x = xa; x < xb; x++, u += du) { TOUCH(&s[(u >> 16) & m]); out[x] = P[s[(u >> 16) & m]]; }
    }
  }
  static const uint16_t PART[7] = {rgb(0x5f, 0x8a, 0x46), rgb(0xb4, 0x9a, 0x72), rgb(0x6a, 0x6f, 0x72), rgb(0xc4, 0xb5, 0x9a), rgb(0xa9, 0x83, 0x52), rgb(0x6e, 0x53, 0x37), rgb(0x9a, 0x94, 0x8a)};
  for (int n = 0; n < nIt; n++) {
    const It& i = it[ord[n]];
    if (i.type == 0) b.scaled(SPR[i.spr], pal[SPR[i.spr].pal][i.fog], i.x, i.y, i.w, i.h, i.clip);
    else if (i.type == 1) { const Quad& q = quad[i.spr]; b.poly(q.x, q.y, 4, mix(PART[q.part], FOG, q.fog * 3)); }
    else if (i.type == 3) { float cy = i.y + i.h * .5f; for (int y = i.y < b.y0 ? b.y0 : i.y; y < i.y + i.h && y < b.y0 + b.h; y++) { float e = (y + .5f - cy) / (i.h * .5f), w = i.w * .5f * sqrtf(fmaxf(0, 1 - e * e)); b.shade((int)(i.x + i.w * .5f - w), y, (int)(2 * w), 1); } }
    else {
      const Bar& q = bar[i.spr]; uint16_t dark = mix(q.kind ? rgb(0x5d, 0x42, 0x28) : rgb(0x58, 0x62, 0x68), FOG, q.fog * 3), body = mix(q.kind ? rgb(0xa8, 0x7c, 0x4c) : rgb(0xb4, 0xbe, 0xc4), FOG, q.fog * 3), lite = mix(q.kind ? rgb(0xc4, 0x98, 0x64) : rgb(0xe4, 0xea, 0xec), FOG, q.fog * 3);
      int w = q.x1 - q.x0; if (w < 1) w = 1; Band c = b; if (c.y0 + c.h > i.clip) c.h = i.clip - c.y0; if (c.h <= 0) continue;
      auto beam = [&](int lo, int hi) { for (int x = q.x0 < 0 ? 0 : q.x0; x <= q.x1 && x < SCREEN_W; x++) { int e = x - q.x0, y = q.a0 + (q.a1 - q.a0) * e / w, k = q.h0 + (q.h1 - q.h0) * e / w, ya = y - (k * hi >> 11), yb = y - (k * lo >> 11), m = yb - ya; if (yb >= c.y0 + c.h + 1 && ya >= c.y0 + c.h) continue; c.rect(x, ya, 1, m + 1, body); if (m > 2) { c.rect(x, ya, 1, 1 + m / 4, lite); c.rect(x, yb, 1, 1, dark); } } };   // hauteurs en 1/128 m
      if (q.post) { int x = q.post == 1 ? q.x0 : q.x1, y = q.post == 1 ? q.a0 : q.a1, k = q.post == 1 ? q.h0 : q.h1, pw = 1 + (k * 14 >> 11); c.rect(x - pw / 2, y - (k * 118 >> 11), pw, k * 118 >> 11, dark); }
      if (q.kind) { beam(42, 60); beam(88, 106); } else beam(58, 106);
    }
  }
}
