// Simulateur PC : le meme jeu que sur la console, conduit par le robot.
//   make -C sim && ./build/sim --mode 0 --out /tmp/z --at 20,45,60       (captures PPM aux secondes voulues, puis le son dans .wav)
#include "../src/game/game.h"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#ifdef PERF
long nPix = 0, nMiss = 0;
void touchFlash(const void* p) { static uintptr_t tag[512][2]; uintptr_t l = (uintptr_t)p >> 5; auto& t = tag[l & 511]; nPix++; if (t[0] == l) return; if (t[1] == l) { std::swap(t[0], t[1]); return; } t[1] = t[0]; t[0] = l; nMiss++; }
#endif
static Audio au; static Game g; static uint16_t fb[320 * 240];
static std::string BIN = "../src/game/gen/stages.bin"; static std::vector<uint8_t> bin;
const uint8_t* openStage(const Stage& s) { static std::vector<uint8_t> cur; cur.assign(bin.begin() + s.off, bin.begin() + s.off + s.size); return cur.data(); }   // une copie juste a la taille : l'outil de verification voit les debordements
struct Mem : Storage { SaveData d; bool has = false; bool load(SaveData& o) override { if (has) o = d; return has; } void save(const SaveData& o) override { d = o; has = true; } } mem;
static void shot(const std::string& f) { FILE* o = fopen(f.c_str(), "wb"); fprintf(o, "P6 320 240 255\n"); for (uint16_t c : fb) { uint8_t p[3] = {(uint8_t)((c >> 11) * 255 / 31), (uint8_t)(((c >> 5) & 63) * 255 / 63), (uint8_t)((c & 31) * 255 / 31)}; fwrite(p, 1, 3, o); } fclose(o); }
static void render(float dt) { g.frame(dt); for (int y = 0; y < 240; y += BAND_H) { Band b{fb + y * 320, y, BAND_H}; g.renderBand(b); } }
static Drive sage(const Sim& s) { return bot(s, .95f); }
static Drive pirate(const Sim& s) {   // frein a main dans les epingles, trop vite partout, et une embardee de temps en temps
  Drive d = bot(s, 1.3f); if (s.time > 20 && fmodf(s.time, 17) < 1.1f) { d.steer = 1; d.gas = 1; }
  const Stage* t = s.t; for (int i = 0; i < t->nNote; i++) if (t->note[i].level >= 3 && s.s > t->note[i].s - 8 && s.s < t->note[i].s + 60) { d.hand = !s.drift || s.driftT < .8f; d.gas = 1; d.brake = 0; if (!s.drift) d.steer = t->note[i].dir; }
  return d;
}
static Drive slepy(const Sim& s) { Drive d = bot(s, 3); d.gas = 1; d.brake = 0; if (fmodf(s.time, 9) > 6.5f) d.steer = sinf(s.time * .7f) > 0 ? 1 : -1; return d; }   // n'importe quoi : chocs et sorties
int main(int n, char** v) {
  int stage = 3; std::string root = v[0]; root = root.substr(0, root.rfind('/') + 1); { FILE* o = fopen((root + BIN).c_str(), "rb"); if (!o) { puts("stages.bin introuvable"); return 2; } uint8_t k[65536]; size_t q; while ((q = fread(k, 1, sizeof k, o)) > 0) bin.insert(bin.end(), k, k + q); fclose(o); }
  int mode = 0; std::string out = "/tmp/zajko", keys; std::vector<double> at; bool byS = false; bool wav = false, atelier = false; Drive (*pilot)(const Sim&) = sage;
  for (int i = 1; i < n; i++) { std::string a = v[i]; auto next = [&] { return std::string(v[++i]); }; if (a == "--stage") stage = atoi(next().c_str()); else if (a == "--mode") mode = atoi(next().c_str()); else if (a == "--out") out = next(); else if (a == "--wav") wav = true; else if (a == "--atelier") atelier = true; else if (a == "--on") { std::string q = next(); char* c = strtok(&q[0], ","); while (c) { int i = atoi(c); mem.d.on[ITEMS[i].slot] = i + 1; mem.d.own |= 1 << i; c = strtok(nullptr, ","); } } else if (a == "--pirate") pilot = pirate; else if (a == "--slepy") pilot = slepy; else if (a == "--at" || a == "--s") { byS = a == "--s"; std::string s = next(); char* p = strtok(&s[0], ","); while (p) { at.push_back(atof(p)); p = strtok(nullptr, ","); } } }
  mem.d.magic = 0x5A524C5A; mem.d.volume = 2; mem.d.radio = mem.d.motor = 1; mem.d.stage = stage; mem.has = true; g.begin(&au, &mem); g.sv.mode = mode; render(.03f); shot(out + "_titre.ppm");
  Input in; auto press = [&](uint16_t k) { in.update(k); g.step(in); in.update(0); g.step(in); };
  if (atelier) {   // une visite chez Marek : acheter, monter, enlever, pas assez de sous
    g.sv.coins = 14; press(BTN_DOWN); press(BTN_DOWN); press(BTN_A); render(.03f); shot(out + "_a0.ppm"); const uint16_t K[] = {BTN_RIGHT, BTN_RIGHT, BTN_A, 1001, BTN_DOWN, BTN_DOWN, BTN_RIGHT, BTN_A, 1002, BTN_LEFT, BTN_A, 1003, BTN_A, 1004, BTN_UP, BTN_RIGHT, BTN_RIGHT, BTN_RIGHT, BTN_A, 1005};
    for (uint16_t k : K) if (k > 1000) { render(.03f); shot(out + "_a" + std::to_string(k - 1000) + ".ppm"); } else press(k);
    return 0;
  }
  press(BTN_START); g.pilot = pilot; size_t k = 0; std::vector<int16_t> pcm; long f = 0; double worst = 0, sum = 0; int nf = 0, maxIt = 0; int16_t buf[368];
  for (; g.state != END && f < 60 * 300; f++) {
    in.update(0); g.step(in); au.render(buf, 367 + (f % 2)); if (wav) pcm.insert(pcm.end(), buf, buf + 367 + (f % 2));
    if (f % 2 == 0) {
#ifdef PERF
      nPix = nMiss = 0;
#endif
 auto t0 = std::chrono::steady_clock::now(); render(1 / 30.f); double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count(); 
#ifdef PERF
      ms = nPix * 14 / 240e3 + nMiss * 480 / 240e3 + 3; if (getenv("LIST") && f % 120 == 0) printf("%.0f s : %ld px, %ld lectures, %.0f ms\n", g.sim.time, nPix, nMiss, ms);
#endif
      sum += ms; nf++; if (ms > worst) worst = ms; if (g.view.items() > maxIt) maxIt = g.view.items(); }
    if (k < at.size() && (byS ? g.sim.s >= at[k] : f >= at[k] * 60)) { render(.001f); shot(out + "_" + std::to_string(k) + ".ppm"); k++; }
  }
  render(.03f); shot(out + "_fin.ppm"); press(BTN_DOWN); render(.03f); shot(out + "_mots.ppm");
  printf("%-10s mode %d : %.1f s, chocs %d, sorties %d, image %.2f ms en moyenne (max %.2f), %d objets au plus\n", STAGES[stage].id, mode, g.sim.time, g.sim.crashes, g.sim.resets, sum / nf, worst, maxIt);
  if (wav) { FILE* o = fopen((out + ".wav").c_str(), "wb"); uint32_t d = pcm.size() * 2, h[] = {0x46464952, 36 + d, 0x45564157, 0x20746d66, 16, 0x00010001, AUDIO_RATE, AUDIO_RATE * 2, 0x00100002, 0x61746164, d}; fwrite(h, 1, 44, o); fwrite(pcm.data(), 2, pcm.size(), o); fclose(o); }
  return g.sim.done ? 0 : 1;
}
