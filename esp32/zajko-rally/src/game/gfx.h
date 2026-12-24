// Rendu par bandes, comme Zajko Run : l'ecran 320x240 est compose bande par bande dans un petit tampon RGB565,
// envoye a l'ecran par DMA pendant qu'on compose la suivante. Aucune dependance materielle : le simulateur PC l'utilise aussi.
#pragma once
#include <stdint.h>
#ifndef PROGMEM
#define PROGMEM
#endif
constexpr int SCREEN_W = 320, SCREEN_H = 240, BAND_H = 40;

// Le simulateur compte les pixels et les lectures de la flash (cache de 32 Ko) pour estimer le temps sur la console.
#ifdef PERF
extern long nPix, nMiss; void touchFlash(const void* p);
#define TOUCH(p) touchFlash(p)
#else
#define TOUCH(p) ((void)0)
#endif

struct Font { uint8_t height; uint16_t count; const uint16_t* cp; const uint8_t* w; const uint16_t* off; const uint8_t* bits; };
// Un dessin du decor, en plusieurs tailles. x, w, h, b : bord gauche, largeur, hauteur et vide sous le pied, en fraction de la largeur de la case.
struct Mip { uint16_t w, h; uint32_t off; };   // pixels (0 = transparent), puis pour chaque ligne le premier et le dernier pixel plein
struct Spr { float x, w, h, b; uint8_t pal, n, st, big; Mip m[5]; };   // pal : 0 commune, 1 speciale, 2 speciale eclairee ; st : pixels dans la zone de la speciale ; big : repere qu'on voit de loin
struct Pic { uint16_t w, h; uint32_t off; };
struct Tex { uint8_t n; uint32_t off[5]; };
enum Pal { PAL_COMMON, PAL_STAGE, PAL_PANO, PAL_TITLE, PAL_UI, PAL_SHOP, PAL_GARAGE };

extern const uint32_t BLOB[];
extern const uint8_t* STAGE_DATA;   // les images de la speciale en cours (partition « stages » de la console, fichier sur PC)
inline const uint8_t* blob(uint32_t off) { return (const uint8_t*)BLOB + off; }
inline const uint8_t* sdata(uint32_t off) { return STAGE_DATA + off; }
constexpr uint16_t rgb(uint8_t r, uint8_t g, uint8_t b) { return (uint16_t)(((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); }

struct Band {
  uint16_t* buf;
  int y0, h;
  uint16_t* row(int y) { return buf + (y - y0) * SCREEN_W; }
  void rect(int x, int y, int w, int h, uint16_t c);
  void round(int x, int y, int w, int h, uint16_t fill, uint16_t line);   // cadre aux coins coupes, contour de 2 px
  void shade(int x, int y, int w, int h);                                 // assombrit de moitie
  void pic(const Pic& p, const uint16_t* pal, int x, int y);
  void scaled(const Spr& s, const uint16_t* pal, int x, int y, int w, int h, int clip);
  void poly(const int16_t* x, const int16_t* y, int n, uint16_t c);
  int text(const Font& f, int x, int y, const char* utf8, uint16_t color, int shadow = -1);
  void center(const Font& f, int cx, int y, const char* s, uint16_t color, int shadow = -1);
};
int textWidth(const Font& f, const char* utf8);
// coupe un texte en lignes d'au plus w pixels ; renvoie le nombre de lignes
int wrap(const Font& f, const char* s, int w, char out[][72], int max);
