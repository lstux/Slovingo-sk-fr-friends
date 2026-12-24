// Les donnees generees par tools/build_assets.py : dessins, speciale, musiques.
#pragma once
#include "gfx.h"
#include "gen/ids.h"

struct Obj { uint16_t s; int16_t d; uint16_t w; int8_t y; uint8_t spr; };   // decimetres, decimetres (gauche > 0), centimetres, metres
struct Hit { float s, d, r; uint8_t kind; };                                // 0 arbre, 1 rocher, 2 paille, 3 panneau
struct Rail { float a, b, at; int8_t side; uint8_t kind; };                 // 0 glissiere (on frotte), 1 cloture (decor), 2 mur (on frotte, dessine a part)
struct Zone { float a, b; uint8_t type; };
struct Wall { float a, b, d, high, per; int8_t side; uint8_t tex; };        // facades, champs, parapets
struct Span { float a, b; };
struct River { float a, b, d0, d1; int8_t side; };
struct Hill { float s, d, r, top, h; };
struct Talk { float s; uint8_t face; const char *sk, *fr; };                // 10 Andrea, 20 et 21 les enfants, 22 le GPS
struct Note { float s; int8_t dir; uint8_t level, icon; const char *sk, *fr; uint16_t farM; const char *farSk, *farFr; };
struct Place { float s; const char *sk, *fr; };
struct Ev { uint16_t dt, dur; uint8_t ch, n[3], vol; };                     // ms ; voie 0 melodie, 1 accords, 2 basse, 3 batterie
struct Song { const char *sk, *fr; const Ev* ev; int n; int32_t len; };
struct Stage {
  const char *id, *name, *fr, *region, *from, *to;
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
  const Talk* talk; int nTalk;
  float lakeX, lakeZ, lakeS, lakeR;
  const Pic* pano; const Spr* spr; const Tex* tex; const Tex* face;   // tex : asphalte, herbe, paves de ville, puis les 4 revetements
  const Wall* wall; int nWall;
  const Span* city; int nCity;
  const River* water; int nWater;
  const Hill* hill; int nHill;
  const uint16_t *pal, *ground, *sky;
  uint8_t fog[3], wcol[3], hcol[3];
  float fog0, fog1, light[3];
  bool beam, rain;                                                     // phares (nuit), pluie
  uint32_t off, size;                                                  // sa place dans la partition « stages »
};
extern const Spr SPR[]; extern const Pic PICS[]; extern const Pic COVER;
// Un accessoire de l'atelier : emplacement (toit, interieur, arriere, moteur), prix, case sur la voiture (-1 : invisible), effets
enum { FX_ACC, FX_VMAX, FX_GRIP, FX_BRAKE, FX_DRIFT, FX_STEER, FX_OFF, FX_MASS, FX_N };
struct Item { uint8_t slot, price; int8_t cell; float fx[FX_N]; const char *sk, *fr, *saySk, *sayFr; };
extern const Item* const ITEMS; extern const Pic SHOP[]; extern const Pic GARAGE;   // SHOP : 8 mines de Marek, puis 16 accessoires
extern const uint16_t* const PALS[7];
extern const Stage STAGES[]; extern const int NUM_STAGES;
const uint8_t* openStage(const Stage& s);   // fourni par la plateforme : ouvre les images d'une speciale
inline const Spr& sprite(const Stage* t, int n) { return n < NUM_SPR ? SPR[n] : t->spr[n - NUM_SPR]; }
extern const Song SONGS[]; extern const int NUM_SONGS;
extern const Font font_small, font_mid, font_big, font_title;
