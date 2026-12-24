#include "gfx.h"

#include <string.h>

void Band::rect(int x, int y, int w, int hh, uint16_t c) {
  int xa = x < 0 ? 0 : x, xb = x + w > SCREEN_W ? SCREEN_W : x + w, ya = y < y0 ? y0 : y, yb = y + hh > y0 + h ? y0 + h : y + hh;
  for (int yy = ya; yy < yb; yy++) { uint16_t* r = row(yy); for (int xx = xa; xx < xb; xx++) r[xx] = c; }
}
void Band::round(int x, int y, int w, int hh, uint16_t fill, uint16_t line) {
  static const uint8_t cut[6] = {5, 3, 2, 1, 1, 0};
  for (int i = 0; i < hh; i++) {
    int e = i < hh - 1 - i ? i : hh - 1 - i, k = e < 6 ? cut[e] : 0, yy = y + i;
    if (yy < y0 || yy >= y0 + h) continue;
    rect(x + k, yy, w - 2 * k, 1, line);
    if (e >= 2) { int q = e - 2 < 6 ? cut[e - 2] : 0; q = (q > k ? q : k) + 2; rect(x + q, yy, w - 2 * q, 1, fill); }
  }
}
void Band::shade(int x, int y, int w, int hh) {
  int xa = x < 0 ? 0 : x, xb = x + w > SCREEN_W ? SCREEN_W : x + w, ya = y < y0 ? y0 : y, yb = y + hh > y0 + h ? y0 + h : y + hh;
  for (int yy = ya; yy < yb; yy++) { uint16_t* r = row(yy); for (int xx = xa; xx < xb; xx++) r[xx] = (r[xx] >> 1) & 0x7BEF; }
}
void Band::pic(const Pic& p, const uint16_t* pal, int x, int y) {
  int xa = x < 0 ? 0 : x, xb = x + p.w > SCREEN_W ? SCREEN_W : x + p.w, ya = y < y0 ? y0 : y, yb = y + p.h > y0 + h ? y0 + h : y + p.h;
  for (int yy = ya; yy < yb; yy++) {
    const uint8_t* s = blob(p.off) + (yy - y) * p.w - x; uint16_t* r = row(yy);
    for (int xx = xa; xx < xb; xx++) if (s[xx]) r[xx] = pal[s[xx]];
  }
}
// x, y, w, h : rectangle a l'ecran ; rien n'est dessine a partir de la ligne clip (cache par une bosse)
void Band::scaled(const Spr& s, const uint16_t* pal, int x, int y, int w, int hh, int clip) {
  int ya = y < y0 ? y0 : y, yb = y + hh > y0 + h ? y0 + h : y + hh;
  if (yb > clip) yb = clip;
  if (ya >= yb || w < 1 || hh < 1) return;
  int k = 0;
  while (k + 1 < s.n && s.m[k + 1].w * 5 >= w * 4) k++;   // la plus petite version encore assez fine
  const Mip& m = s.m[k];
  const uint8_t* px = s.st ? sdata(m.off) : blob(m.off); const uint8_t* sp = px + m.w * m.h;
  uint32_t du = ((uint32_t)m.w << 16) / w, dv = ((uint32_t)m.h << 16) / hh; int32_t kx = (w << 16) / m.w;
  for (int yy = ya; yy < yb; yy++) {
    int sy = ((yy - y) * dv + (dv >> 1)) >> 16; if (sy >= m.h) sy = m.h - 1;
    int a = sp[sy * 2], b = sp[sy * 2 + 1]; if (a >= b) continue;
    int xa = x + (int)(((int64_t)a * kx) >> 16), xb = x + (int)(((int64_t)b * kx + 65535) >> 16);
    if (xa < 0) xa = 0; if (xb > SCREEN_W) xb = SCREEN_W; if (xb > x + w) xb = x + w;
    const uint8_t* src = px + sy * m.w; uint16_t* r = row(yy); uint32_t u = (xa - x) * du + (du >> 1);
    for (int xx = xa; xx < xb; xx++, u += du) { TOUCH(&src[u >> 16]); uint8_t c = src[u >> 16]; if (c) r[xx] = pal[c]; }
  }
}
void Band::poly(const int16_t* X, const int16_t* Y, int n, uint16_t c) {   // convexe
  int lo = 9999, hi = -9999;
  for (int i = 0; i < n; i++) { if (Y[i] < lo) lo = Y[i]; if (Y[i] > hi) hi = Y[i]; }
  if (lo < y0) lo = y0; if (hi > y0 + h) hi = y0 + h;
  for (int y = lo; y < hi; y++) {
    int a = 9999, b = -9999;
    for (int i = 0, j = n - 1; i < n; j = i++) {
      int ya = Y[j], yb = Y[i]; if ((ya <= y) == (yb <= y)) continue;
      int x = X[j] + (int)((int32_t)(y - ya) * (X[i] - X[j]) / (yb - ya)); if (x < a) a = x; if (x > b) b = x;
    }
    if (a < 0) a = 0; if (b >= SCREEN_W) b = SCREEN_W - 1;
    uint16_t* r = row(y); for (int x = a; x <= b; x++) r[x] = c;
  }
}

// ---------------------------------------------------------------- texte
static uint32_t nextCp(const char*& p) {
  uint8_t c = (uint8_t)*p++;
  if (c < 0x80) return c;
  if ((c & 0xE0) == 0xC0) {
    uint32_t v = (c & 0x1F) << 6;
    v |= (uint8_t)(*p++) & 0x3F;
    return v;
  }
  if ((c & 0xF0) == 0xE0) {
    uint32_t v = (c & 0x0F) << 12;
    v |= ((uint8_t)(*p++) & 0x3F) << 6;
    v |= (uint8_t)(*p++) & 0x3F;
    return v;
  }
  return '?';
}

static int findGlyph(const Font& f, uint32_t cp) {
  int lo = 0, hi = f.count - 1;
  while (lo <= hi) {
    int m = (lo + hi) / 2;
    if (f.cp[m] == cp) return m;
    if (f.cp[m] < cp) lo = m + 1;
    else hi = m - 1;
  }
  return -1;
}

int textWidth(const Font& f, const char* s) {
  int w = 0;
  while (*s) {
    int g = findGlyph(f, nextCp(s));
    if (g < 0) g = findGlyph(f, '?');
    if (g >= 0) w += f.w[g];
  }
  return w;
}

static void glyph(Band& b, const Font& f, int g, int x, int y, uint16_t c) {
  int gw = f.w[g], rb = (gw + 7) / 8;
  const uint8_t* bits = f.bits + f.off[g];
  for (int j = 0; j < f.height; j++) {
    int yy = y + j;
    if (yy < b.y0 || yy >= b.y0 + b.h) continue;
    uint16_t* row = b.buf + (yy - b.y0) * SCREEN_W;
    for (int i = 0; i < gw; i++) {
      int xx = x + i;
      if (xx < 0 || xx >= SCREEN_W) continue;
      if (bits[j * rb + (i >> 3)] & (0x80 >> (i & 7))) row[xx] = c;
    }
  }
}

int Band::text(const Font& f, int x, int y, const char* s, uint16_t color, int shadow) {
  if (y + f.height + 1 < y0 || y >= y0 + h) return x + textWidth(f, s);
  while (*s) {
    int g = findGlyph(f, nextCp(s));
    if (g < 0) g = findGlyph(f, '?');
    if (g < 0) continue;
    if (shadow >= 0) glyph(*this, f, g, x + 1, y + 1, (uint16_t)shadow);
    glyph(*this, f, g, x, y, color);
    x += f.w[g];
  }
  return x;
}

void Band::center(const Font& f, int cx, int y, const char* s, uint16_t color, int shadow) { text(f, cx - textWidth(f, s) / 2, y, s, color, shadow); }

int wrap(const Font& f, const char* s, int w, char out[][72], int max) {
  int n = 0; char line[72] = "", word[72];
  while (*s && n < max) {
    int k = 0; while (*s && *s != ' ' && k < 60) word[k++] = *s++; word[k] = 0; while (*s == ' ') s++;
    char t[72]; size_t a = strlen(line); if (a + k + 2 > sizeof t) { strcpy(out[n++], line); strcpy(line, word); continue; }
    strcpy(t, line); if (a) strcat(t, " "); strcat(t, word);
    if (a && textWidth(f, t) > w) { strcpy(out[n++], line); strcpy(line, word); } else strcpy(line, t);
  }
  if (line[0] && n < max) strcpy(out[n++], line);
  return n;
}
