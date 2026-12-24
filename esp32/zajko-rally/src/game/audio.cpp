#include "audio.h"
#include <math.h>
struct Step { uint8_t wave; uint16_t f0, f1, ms; uint8_t v0, v1; };   // wave : 0 carre 12 %, 1 carre 25 %, 2 carre, 3 triangle, 4 bruit
static const Step NOTE[] = {{2, 880, 880, 60, 8, 5}, {2, 1175, 1175, 90, 8, 0}, {}}, SHARP[] = {{2, 1319, 1319, 60, 10, 8}, {2, 0, 0, 30, 0, 0}, {2, 1319, 1319, 60, 10, 8}, {2, 0, 0, 30, 0, 0}, {2, 1568, 1568, 130, 10, 0}, {}},
  C3[] = {{2, 523, 523, 170, 11, 0}, {}}, GO[] = {{2, 1047, 1047, 480, 12, 0}, {}}, CRASH[] = {{4, 5000, 900, 160, 15, 10}, {4, 1400, 200, 320, 12, 0}, {}}, SCR[] = {{4, 7000, 3500, 160, 9, 0}, {}}, LAND[] = {{3, 190, 60, 110, 15, 4}, {4, 900, 400, 60, 6, 0}, {}},
  WIN[] = {{1, 587, 587, 110, 9, 9}, {1, 740, 740, 110, 9, 9}, {1, 880, 880, 110, 9, 9}, {1, 1175, 1175, 220, 10, 9}, {1, 880, 880, 110, 9, 9}, {1, 1175, 1175, 600, 11, 0}, {}}, MENU[] = {{2, 740, 988, 50, 6, 0}, {}}, SHIFT[] = {{4, 1500, 500, 45, 5, 0}, {}}, TURBO[] = {{4, 9000, 2500, 190, 4, 0}, {}};
static const Step BUY[] = {{2, 988, 988, 60, 8, 8}, {2, 1319, 1319, 60, 8, 8}, {2, 1760, 1760, 240, 9, 0}, {}}, NO[] = {{2, 220, 208, 130, 9, 6}, {2, 0, 0, 40, 0, 0}, {2, 175, 165, 220, 9, 0}, {}};
static const Step* const TABLE[SFX_COUNT] = {NOTE, SHARP, C3, GO, CRASH, SCR, LAND, WIN, MENU, SHIFT, TURBO, BUY, NO};
static uint32_t inc(float hz) { return (uint32_t)(hz * (4294967296.0f / AUDIO_RATE)); }
static float hz(int n) { return 440.0f * powf(2.0f, (n - 69) / 12.0f); }

int Audio::Voice::sample() {
  if (!on) return 0;
  uint32_t in = inc; int vv = v0 + (v1 - v0) * (pos >> 4) / ((len >> 4) + 1);
  if (nn > 1) in = incs[(pos >> 9) % nn];                                       // accord : les notes defilent tres vite
  else if (inc2 != inc) in = inc + (int32_t)((int64_t)((int64_t)inc2 - (int64_t)inc) * pos / len);
  uint32_t old = ph; ph += in; int s;
  switch (wave) {
    case 0: s = (ph >> 29) ? -128 : 384; s = s * 2 / 3; break;
    case 1: s = (ph >> 30) ? -128 : 384; s = s * 3 / 4; break;
    case 2: s = (ph >> 31) ? 200 : -200; break;
    case 3: { int q = (int)(ph >> 22); s = (q < 512 ? q - 256 : 768 - q) * 3 / 2; break; }
    default: if (ph < old || in > 0x80000000u) reg = (reg >> 1) ^ (-(reg & 1) & 0xB400u); s = (reg & 1) ? 200 : -200;
  }
  if (++pos >= len) on = false;
  return s * vv;
}
void Audio::event(const Ev& e) {
  Voice& v = v_[e.ch]; int len = (int)e.dur * (AUDIO_RATE / 50) / 20; v.pos = 0; v.nn = 1; v.on = true; v.len = len < 40 ? 40 : len;
  if (e.ch == 3) {
    static const struct { uint8_t wave; uint16_t f0, f1, ms; uint8_t v0; } K[4] = {{3, 220, 48, 130, 13}, {4, 9000, 5000, 120, 6}, {4, 20000, 20000, 28, 3}, {4, 6000, 6000, 110, 3}};
    const auto& k = K[e.n[0]]; v.wave = k.wave; v.inc = inc(k.f0); v.inc2 = inc(k.f1); v.len = k.ms * AUDIO_RATE / 1000; v.v0 = k.v0 * (e.vol + 4) / 16; v.v1 = 0; return;
  }
  v.wave = e.ch == 0 ? 1 : e.ch == 1 ? 0 : 3; v.inc = v.inc2 = inc(hz(e.n[0] + (e.ch == 2 && e.n[0] < 45 ? 12 : 0)));
  if (e.ch == 1) { v.nn = 0; for (int i = 0; i < 3; i++) if (e.n[i]) v.incs[v.nn++] = inc(hz(e.n[i])); v.v0 = 3; v.v1 = 1; }
  else if (e.ch == 0) { v.v0 = 6; v.v1 = 3; } else { v.v0 = 12; v.v1 = 5; }
}
void Audio::step(int c) {
  Voice& v = v_[4 + c]; const Step& s = TABLE[sfx_[c]][st_[c]]; if (!s.ms) { sfx_[c] = -1; v.on = false; return; }
  v.wave = s.wave; v.nn = 1; v.inc = inc(s.f0); v.inc2 = inc(s.f1); v.len = (int32_t)s.ms * AUDIO_RATE / 1000; v.pos = 0; v.v0 = s.f0 ? s.v0 : 0; v.v1 = s.f0 ? s.v1 : 0; v.on = true;
}
void Audio::render(int16_t* out, int n) {
  if (restart_) { restart_ = false; song_ = want_; evI_ = 0; clock_ = 0; next_ = song_ >= 0 ? SONGS[song_].ev[0].dt : 0; for (int i = 0; i < 4; i++) v_[i].on = false; }
  while (tail_ != head_) { int s = queue_[tail_]; tail_ = (tail_ + 1) & 7; int c = sfx_[0] < 0 ? 0 : sfx_[1] < 0 ? 1 : 0; sfx_[c] = s; st_[c] = 0; step(c); }
  const float k = .25f, R = rpm_, V = mvol_, S = skid_, G = gravel_; const int mus = duck_ ? 5 : 8;   // la musique baisse quand Andrea parle
  for (int i = 0; i < n; i++) {
    if (song_ >= 0) {
      const Song& q = SONGS[song_]; clock_++;
      while (evI_ < q.n && clock_ * 1000 >= next_ * AUDIO_RATE) { event(q.ev[evI_]); if (++evI_ < q.n) next_ += q.ev[evI_].dt; }
      if (clock_ * 1000 >= (int64_t)(q.len + 900) * AUDIO_RATE) { song_ = -1; ended_ = true; }
    }
    int mix = 0; for (int c = 0; c < 4; c++) mix += v_[c].sample();
    mix = mix * mus >> 3;
    for (int c = 0; c < 2; c++) if (sfx_[c] >= 0) { if (!v_[4 + c].on) { st_[c]++; step(c); } mix += v_[4 + c].sample() * 3 / 2; }
    // le moteur : quatre cylindres, une impulsion et sa moitie, adoucies ; plus il tourne, plus il est clair
    if ((i & 31) == 0) { r_ += (R - r_) * k; mv_ += (V - mv_) * .1f; sk_ += (S - sk_) * .1f; gr_ += (G - gr_) * .1f; wob_ += 40000000u; }
    if (mv_ > .004f || sk_ > .01f || gr_ > .01f) {
      mp_ += inc(r_ * (1.0f / 60)); rng_ = rng_ * 1664525u + 1013904223u; float nz = (int32_t)rng_ * (1 / 2147483648.0f);
      uint32_t a = mp_ << 1; float s = ((a >> 30) ? -.33f : 1.f) + ((mp_ >> 31) ? .35f : -.35f) + ((int32_t)(mp_ << 2) * (1 / 2147483648.0f)) * .5f + nz * .12f;
      float cut = .10f + r_ * .00005f; lp_ += (s - lp_) * cut; lp2_ += (lp_ - lp2_) * (cut + .12f); float e = lp2_ * mv_ * 5200;
      if (sk_ > .01f) { sp_ += inc(820 + 60 * ((int32_t)wob_ * (1 / 2147483648.0f)) + nz * 60); e += ((sp_ >> 31) ? 1 : -1) * sk_ * 1100 + nz * sk_ * 900; }
      if (gr_ > .01f) e += nz * ((rng_ & 0x700) ? .45f : 1.6f) * gr_ * 1900;
      mix += (int)e;
    }
    mix = mix * vol_ >> 1; out[i] = (int16_t)(mix > 32700 ? 32700 : mix < -32700 ? -32700 : mix);
  }
}
