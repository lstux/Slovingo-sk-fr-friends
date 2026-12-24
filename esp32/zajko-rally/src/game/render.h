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
  int worn[2] = {-1, -1};   // accessoires visibles : toit, arriere
  int detail = 0;      // 0 = tout ; monte tout seul si la console est a la peine
  int items() const { return nIt; }

 private:
  static constexpr int MAXS = 150, MAXI = 420, MAXQ = 70, MAXR = 130, MAXF = 90;
  struct Row { float s; int16_t xc, hw; uint8_t kind, fog; uint16_t mpp; int16_t la, lb; };   // mpp : 1/4096 m par pixel ; la..lb : eau
  struct Pt { float r, z, y, rel, sx, sy, k; int16_t clip; };
  struct It { float z; uint8_t type, spr, fog; int16_t x, y, w, h, clip; };                   // type 0 image, 1 morceau de route, 2 barriere, 3 ombre, 4 facade, 5 colline
  struct Quad { int16_t x[4], y[4]; uint8_t part, fog; };
  struct Bar { int16_t x0, x1, a0, a1, h0, h1; uint8_t kind, fog; int8_t post; };
  struct Face { int16_t x0, x1, a0, a1, h0, h1; float u0, u1, z0, z1; uint8_t wall, fog; };
  struct Mound { int16_t x, y, h, r, top; uint8_t fog; };
  struct Dust { float x, z, y, life, size; uint8_t cell; };
  const Stage* t = nullptr;
  Row rows[SCREEN_H]; Pt pt[MAXS]; It it[MAXI]; uint16_t ord[MAXI]; Quad quad[MAXQ]; Bar bar[MAXR]; Face face[MAXF]; Mound mound[4]; Dust dust[14];
  int nIt = 0, nQ = 0, nB = 0, nF = 0, nM = 0, nP = 0, dustI = 0, frame_ = 0;
  float camH = 0, camY = 0, camX = 0, camZ = 0, f = 230, hor = 80, puffT = 0, leafT = 0, landT = 0; bool have = false, wasAir = false; int lastReset = 0, panX = 0;
  uint16_t pal[3][8][256], dark[2][8][256];   // par palette et par distance ; dark : hors des phares, la nuit
  float zlim[8]; uint8_t fk[8]; float lk[8][3], dk[3]; float beamA = 0; int mid = 160, edge0 = 0, edge1 = 0;
  void cone(float z) { float d = z - 9.6f; mid = (int)(160 - beamA * f * d / z); edge0 = d > 0 ? (int)(f * (.7f + .24f * d) / z) : 0; edge1 = d > 0 ? (int)(f * (2.2f + .5f * d) / z) : 0; }   // le faisceau des phares a la distance z
  uint16_t tint(uint16_t c, int k, bool lit = true) const;
  void span(uint16_t* out, int y, int x0, int x1, const uint8_t* s, int m, uint32_t u, uint32_t du, int k) const;
  bool city(float s) const { for (int i = 0; i < t->nCity; i++) if (s > t->city[i].a && s < t->city[i].b) return true; return false; }
  uint8_t fogOf(float z) const;
  void add(float z, int type, int spr, int fog, float x, float y, float w, float h, int clip);
  void world(float s, float d, float& x, float& z) const;
  void see(float x, float z, float& r, float& fw) const;
  void image(float x, float z, float y, float w, int spr, int clip, int foggy = 1, float narrow = 1);   // foggy : 0 = voiture et poussiere, en pleine lumiere
};
