// Joue le launcher sur PC. Entrees en argument, une capture PPM a chaque ecran affiche.
//   build/sim --sd dossier --flash flash.bin --web dossier --out captures  A D D S wait ...
// X : B pendant un telechargement (les autres touches attendent qu'il finisse).
// Boutons : U D L R A B S(tart) E(select) M(enu) ; « wifi:nom:motdepasse » remplit le formulaire du telephone.
// --web : le dossier sert de site https://test/ ; --coupe N : le reseau tombe apres N octets.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

#include <map>
#include <string>
#include <vector>

#include "../src/core/app.h"

struct Quit {};

class PcHost : public Host {
 public:
  std::string sd, web, out, flashPath;
  std::vector<std::string> keys;
  size_t k = 0;
  int phase = 0, shots = 0, calls = 0;
  long cut = -1;
  int erased = 0;
  bool net = false;
  std::map<std::string, std::string> kv;
  std::vector<uint8_t> flash;

  void show(const uint16_t* fb) override {
    char p[300];
    snprintf(p, sizeof p, "%s/%03d.ppm", out.c_str(), shots++);
    if (FILE* f = fopen(p, "wb")) {
      fprintf(f, "P6\n320 240\n255\n");
      for (int i = 0; i < 320 * 240; i++) {
        uint8_t c[3] = {(uint8_t)(fb[i] >> 11 << 3), (uint8_t)((fb[i] >> 5 & 63) << 2), (uint8_t)((fb[i] & 31) << 3)};
        fwrite(c, 1, 3, f);
      }
      fclose(f);
    }
  }
  void qr(const char* t, int, int, int) override { printf("qr %s\n", t); }
  uint16_t buttons() override {
    if (++calls > 200000) { printf("bloque\n"); throw Quit(); }
    if (k >= keys.size()) throw Quit();
    if (calls == 1) return 0;
    if (net) {
      if (keys[k] != "X" || calls % 2) return 0;
      k++;
      return BTN_B;
    }
    // une touche : un appui, puis un relachement
    if (phase) { phase = 0; k++; return 0; }
    const std::string& s = keys[k];
    if (s.size() != 1) return 0;
    static const char* N = "UDLRABSEM";
    const char* p = strchr(N, s[0]);
    phase = 1;
    return p ? (uint16_t)(1 << (p - N)) : 0;
  }
  void sleep(int) override {}
  bool mount() override { return access(sd.c_str(), R_OK) == 0; }
  const char* root() override { return sd.c_str(); }
  uint64_t freeSpace() override { return 1ull << 30; }
  bool flashRead(uint32_t a, void* d, size_t n) override {
    if (a + n > flash.size()) return false;
    memcpy(d, &flash[a], n);
    return true;
  }
  bool flashErase(uint32_t a, size_t n) override {
    if (a % 4096 || n % 4096 || a + n > flash.size()) abort();
    if (a >= 0x10000 && a < 0x200000) { printf("ERREUR : le launcher s'efface lui-meme\n"); abort(); }
    memset(&flash[a], 0xFF, n);
    erased += n / 4096;
    return true;
  }
  bool flashWrite(uint32_t a, const void* d, size_t n) override {
    if (a + n > flash.size()) return false;
    for (size_t i = 0; i < n; i++) flash[a + i] &= ((const uint8_t*)d)[i];   // comme la vraie : seulement des 1 vers 0
    return true;
  }
  void reboot() override { printf("redemarrage\n"); throw Quit(); }
  std::string get(const char* key) override { return kv[key]; }
  void set(const char* key, const std::string& v) override { kv[key] = v; }
  bool wifi(const std::string& s, const std::string& p, const std::function<bool()>& tick) override {
    printf("wifi %s\n", s.c_str());
    net = true;
    bool ok = tick();
    net = false;
    return ok && p != "faux";
  }
  bool http(const std::string& url, const Sink& sink, std::string& err) override {
    printf("http %s\n", url.c_str());
    if (url.compare(0, 13, "https://test/")) { err = "serveur introuvable"; return false; }
    FILE* f = fopen((web + "/" + url.substr(13)).c_str(), "rb");
    if (!f) { err = "erreur 404"; return false; }
    uint8_t b[3000];
    size_t n;
    long got = 0;
    net = true;
    bool ok = true;
    while (ok && (n = fread(b, 1, sizeof b, f)) > 0) {
      got += n;
      if (cut >= 0 && got > cut) { err = "connexion coupée"; ok = false; break; }
      ok = sink(b, n, 0);
    }
    fclose(f);
    net = false;
    return ok;
  }
  bool portalStart(const std::string&, const std::string&) override { return true; }
  bool portalPoll(std::string& s, std::string& p) override {
    if (k >= keys.size() || keys[k].compare(0, 5, "wifi:")) return false;
    std::string v = keys[k++].substr(5);
    s = v.substr(0, v.find(':'));
    p = v.substr(v.find(':') + 1);
    return true;
  }
  void portalStop() override {}
  uint32_t random() override { return 4207; }
  // manette : connectee apres quelques lectures ; la touche « Q » tient MENU jusqu'a quitter
  int padPolls = 0, menu = 0;
  bool padStart(const char* n) override { printf("manette %s\n", n); return true; }
  PadState padState() override {
    padPolls++;
    if (k < keys.size() && keys[k] == "Q") {
      menu += 10;
      if (menu >= 100) k++;
      return {padPolls > 5, BTN_MENU, menu};
    }
    return {padPolls > 5, padPolls > 5 ? buttons() : (uint16_t)0, 0};
  }
  void brightness(int p) override { printf("ecran %d\n", p); }
};

int main(int argc, char** argv) {
  PcHost h;
  h.out = "/tmp";
  for (int i = 1; i < argc; i++) {
    std::string a = argv[i];
    if (a == "--sd") h.sd = argv[++i];
    else if (a == "--web") h.web = argv[++i];
    else if (a == "--out") h.out = argv[++i];
    else if (a == "--flash") h.flashPath = argv[++i];
    else if (a == "--coupe") h.cut = atol(argv[++i]);
    else h.keys.push_back(a);
  }
  h.flash.assign(FLASH_END, 0xFF);
  if (FILE* f = fopen(h.flashPath.c_str(), "rb")) {
    if (fread(h.flash.data(), 1, h.flash.size(), f) == 0) printf("flash vide\n");
    fclose(f);
  }
  if (FILE* f = fopen((h.flashPath + ".kv").c_str(), "rb")) {
    char k[100], v[300];
    while (fscanf(f, "%99[^=]=%299[^\n]\n", k, v) == 2) h.kv[k] = v;
    fclose(f);
  }
  static uint16_t fb[SCREEN_W * SCREEN_H];
  try {
    App(h, fb).run();
  } catch (Quit&) {
  }
  if (FILE* f = fopen(h.flashPath.c_str(), "wb")) { fwrite(h.flash.data(), 1, h.flash.size(), f); fclose(f); }
  if (FILE* f = fopen((h.flashPath + ".kv").c_str(), "wb")) {
    for (auto& e : h.kv) if (!e.second.empty()) fprintf(f, "%s=%s\n", e.first.c_str(), e.second.c_str());
    fclose(f);
  }
  printf("ecrans %d, secteurs effaces %d\n", h.shots, h.erased);
}
