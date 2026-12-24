// La route en pseudo-3D : les points de la route sont projetes en vraie perspective, puis chaque ligne de l'ecran est
// remplie de gauche a droite (herbe, bas-cote, chaussee). Decor en images mises a l'echelle, du plus loin au plus pres.
#pragma once
#include "sim.h"

struct View {
  void load(const Stage* t);
  void prepare(const Sim& s, float dt, bool still);   // une fois par image
  void band(Band& b);                                 // puis pour chaque bande
  void puff(const Sim& s, int n, float size, int cell);
  bool braking = false;
  int detail = 0;      // 0 = tout ; monte tout seul si la console est a la peine
  int items() const { return nIt; }

 private:
  static constexpr int MAXS = 150, MAXI = 420, MAXQ = 70, MAXR = 160;
  struct Row { float s; int16_t xc, hw; uint8_t kind, fog; uint16_t mpp; int16_t la, lb; };   // mpp : mm par pixel ; la..lb : lac
  struct Pt { float r, z, y, rel, sx, sy, k; int16_t clip; };
  struct It { float z; uint8_t type, spr, fog; int16_t x, y, w, h, clip; };                   // type 0 image, 1 morceau de route, 2 barriere, 3 ombre
  struct Quad { int16_t x[4], y[4]; uint8_t part, fog; };
  struct Bar { int16_t x0, x1, a0, a1, h0, h1; uint8_t kind, fog; int8_t post; };
  struct Dust { float x, z, y, life, size; uint8_t cell; };
  const Stage* t = nullptr;
  Row rows[SCREEN_H]; Pt pt[MAXS]; It it[MAXI]; uint16_t ord[MAXI]; Quad quad[MAXQ]; Bar bar[MAXR]; Dust dust[14];
  int nIt = 0, nQ = 0, nB = 0, nP = 0, dustI = 0, frame_ = 0;
  float camH = 0, camY = 0, camX = 0, camZ = 0, f = 230, hor = 80, puffT = 0, leafT = 0, landT = 0; bool have = false, wasAir = false; int lastReset = 0, panX = 0;
  uint16_t pal[2][8][256];
  uint8_t fogOf(float z) const;
  void add(float z, int type, int spr, int fog, float x, float y, float w, float h, int clip);
  void world(float s, float d, float& x, float& z) const;
  void see(float x, float z, float& r, float& fw) const;
  void image(float x, float z, float y, float w, int spr, int clip, bool foggy = true);
};
