// Les donnees generees par tools/build_assets.py : dessins, speciale, musiques.
#pragma once
#include "gfx.h"
#include "gen/ids.h"

struct Obj { uint16_t s; int16_t d; uint16_t w; int8_t y; uint8_t spr; };   // decimetres, decimetres (gauche > 0), centimetres, metres
struct Hit { float s, d, r; uint8_t kind; };                                // 0 arbre, 1 rocher, 2 paille, 3 panneau
struct Rail { float a, b, at; int8_t side; uint8_t kind; };                 // 0 glissiere (on frotte), 1 cloture (decor)
struct Zone { float a, b; uint8_t type, tex; };
struct Note { float s; int8_t dir; uint8_t level, icon; const char *sk, *fr; uint16_t farM; const char *farSk, *farFr; };
struct Place { float s; const char *sk, *fr; };
struct Ev { uint16_t dt, dur; uint8_t ch, n[3], vol; };                     // ms ; voie 0 melodie, 1 accords, 2 basse, 3 batterie
struct Song { const char *sk, *fr; const Ev* ev; int n; int32_t len; };
struct Stage {
  const char *id, *name, *fr, *from, *to;
  int gold, silver;
  float wet, turnSky;
  int song, N;
  float len, finish;
  const float *X, *Z, *Y, *H, *K, *G;   // un point tous les 2 m
  const Obj* obj; int nObj;
  const Hit* hit; int nHit;
  const Rail* rail; int nRail;
  const Zone* surf; int nSurf;
  const Note* note; int nNote;
  const Place* place; int nPlace;
  float lakeX, lakeZ, lakeS, lakeR;
  const Pic* pano;
};
extern const Spr SPR[]; extern const Pic PICS[]; extern const Tex TEX[]; extern const Pic COVER;
extern const uint16_t* const PALS[5];
extern const Stage STAGES[]; extern const int NUM_STAGES;
extern const Song SONGS[]; extern const int NUM_SONGS;
extern const Font font_small, font_mid, font_big, font_title;
