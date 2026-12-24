// La conduite : portage de web-games/zajko-rally/js/sim.js (memes valeurs, memes regles : avec le robot, les
// deux voitures font le meme temps au centieme). La voiture vit dans le repere de la route : s le long de l'axe, d a gauche, phi, slip.
#pragma once
#include "data.h"
constexpr float HALF = 4.6f, STEP = 2.0f;
struct Mode { float vmax, grip, assist; const char *sk, *fr; };
extern const Mode MODES[3];
struct Surf { float grip, brake, vmax, slip, bump; const char *sk, *fr; };
extern const Surf SURF[4];   // gravier, terre, boue, paves
struct Drive { float steer = 0, gas = 0, brake = 0, hand = 0; };
enum EvType : uint8_t { E_NOTE, E_DRIFT, E_JUMP, E_LAND, E_CRASH, E_SCRAPE, E_RESET, E_FINISH };
struct Event { EvType type; uint8_t what; float hard; Note note; };

struct Sim {
  const Stage* t; const Mode* m; float grip0, vmax, acc, brake, kDrift, kSteer, kOff, mass;   // reglages : mode x accessoires
  float s, d, psi, phi, kc, slip, driftT, easeT, v, y, vy, time, resetT, crashT, offT, rubT, steer, saidT, grip;
  int drift, crashes, resets, ui, note, hi;
  bool air, running, done, off, saidFar;
  const Zone* zone;
  struct { float grip, brake, vmax, slip; } u;
  Event ev[12]; int nEv;
  void begin(const Stage* t, int mode, const float* fx = nullptr);   // fx : effets de l'atelier (FX_N valeurs)
  float hold(float x) const { return x < 1 ? 1 - (1 - x) / kOff : x; }   // « hors asphalte » reduit la perte d'adherence
  void step(float dt, Drive in);
  float at(const float* A, float s) const { float f = s / STEP; if (f < 0) f = 0; if (f > t->N - 1.001f) f = t->N - 1.001f; int i = (int)f; return A[i] + (A[i + 1] - A[i]) * (f - i); }
  const Zone* zoneAt(float s) const { for (int i = 0; i < t->nSurf; i++) if (s >= t->surf[i].a && s < t->surf[i].b) return &t->surf[i]; return nullptr; }
 private:
  Event* emit(EvType type) { if (nEv >= 12) nEv = 11; Event* e = &ev[nEv++]; e->type = type; e->what = 0; e->hard = 0; return e; }
};
Drive bot(const Sim& s, float skill);
