// Le son : la radio (4 voix de console), les effets (2 voix) et le moteur, calcules par la tache audio.
#pragma once
#include "data.h"
constexpr int AUDIO_RATE = 22050;
enum Sfx : uint8_t { SFX_NOTE, SFX_SHARP, SFX_COUNT3, SFX_GO, SFX_CRASH, SFX_SCRAPE, SFX_LAND, SFX_WIN, SFX_MENU, SFX_SHIFT, SFX_TURBO, SFX_BUY, SFX_NO, SFX_COUNT };
class Audio {
 public:
  void play(Sfx s) { uint8_t n = (head_ + 1) & 7; if (n != tail_) { queue_[head_] = s; head_ = n; } }
  void radio(int id) { want_ = id; restart_ = true; }     // -1 : eteinte
  bool songEnded() { bool e = ended_; ended_ = false; return e; }
  void motor(float rpm, float vol, float skid, float gravel) { rpm_ = rpm; mvol_ = vol; skid_ = skid; gravel_ = gravel; }
  void duck(bool d) { duck_ = d; }
  void setVolume(int v) { vol_ = v < 0 ? 0 : v > 4 ? 4 : v; }
  int volume() const { return vol_; }
  void render(int16_t* out, int n);
 private:
  struct Voice { uint32_t ph = 0, inc = 0, inc2 = 0, incs[3] = {0, 0, 0}; int32_t len = 0, pos = 0; uint8_t wave = 2, nn = 1; int16_t v0 = 0, v1 = 0; uint16_t reg = 1; bool on = false; int sample(); };
  void event(const Ev& e); void step(int c);
  Voice v_[6]; volatile Sfx queue_[8]; volatile uint8_t head_ = 0, tail_ = 0; volatile int want_ = -1; volatile bool restart_ = false, ended_ = false, duck_ = false;
  volatile float rpm_ = 850, mvol_ = 0, skid_ = 0, gravel_ = 0; int vol_ = 2, song_ = -1, evI_ = 0; int64_t next_ = 0, clock_ = 0; int sfx_[2] = {-1, -1}, st_[2] = {0, 0};
  float r_ = 850, mv_ = 0, sk_ = 0, gr_ = 0, lp_ = 0, lp2_ = 0; uint32_t mp_ = 0, sp_ = 0, wob_ = 0, rng_ = 22222;
};
