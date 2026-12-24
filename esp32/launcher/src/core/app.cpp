#include "app.h"

#include <dirent.h>
#include <stdio.h>
#include <string.h>
#include <strings.h>
#include <sys/stat.h>
#include <unistd.h>

#include <algorithm>

#define PROGMEM
#include "fonts.inc"
#include "fond.inc"

namespace {
const uint16_t BG = 0x10A3, PANEL = 0x18E6, LINE = 0x31A8, INK = 0xF77B, DIM = 0xA535, ORANGE = 0xFB00, YELLOW = 0xFF2A,
               GREEN = 0x9F11, RED = 0xFC4E, SELECTED = 0x5229;
const char* const CATALOGUE_URL = "https://lstux.github.io/Slovingo-sk-fr-friends/games/odroid/catalogue.json";
const char* const PAD_NAME = "Zajko Pad";
constexpr int PER_PAGE = 4, ROW_H = 50, TOP = 20;

bool isFw(const char* n) {
  size_t l = strlen(n);
  return n[0] != '.' && l > 3 && !strcasecmp(n + l - 3, ".fw");
}
std::string trim(const std::string& s) {
  size_t a = s.find_first_not_of(" \t\r\n"), b = s.find_last_not_of(" \t\r\n");
  return a == std::string::npos ? "" : s.substr(a, b - a + 1);
}
std::string mo(uint32_t bytes) {
  char s[24];
  snprintf(s, sizeof s, "%u,%u Mo", (unsigned)(bytes / 1000000), (unsigned)(bytes / 100000 % 10));
  return s;
}
// identifie le jeu en flash : fichier, somme CRC, taille
std::string mark(const std::string& file, const FwInfo& fw) {
  char id[32];
  snprintf(id, sizeof id, "|%08x|%u", (unsigned)fw.crc, (unsigned)fw.size);
  return file + id;
}
}  // namespace

// ---------------------------------------------------------------- elements d'ecran
std::string App::fit(const Font& f, const std::string& s, int w) {
  if (textWidth(f, s.c_str()) <= w) return s;
  std::string r = s;
  while (!r.empty() && textWidth(f, (r + "…").c_str()) > w) {
    do r.pop_back(); while (!r.empty() && ((uint8_t)r.back() & 0xC0) == 0x80);
    if (!r.empty() && ((uint8_t)r.back() & 0x80)) r.pop_back();   // le premier octet du caractere coupe
  }
  return r + "…";
}

void App::shade(int x, int y, int w, int h, uint16_t c) {
  const uint16_t half = (c >> 1) & 0x7BEF;
  for (int j = y; j < y + h; j++)
    for (uint16_t *p = fb_ + j * SCREEN_W + x, *e = p + w; p < e; p++) *p = ((*p >> 1) & 0x7BEF) + half;
}

void App::frame(const char* title, const char* footer, bool bright) {
  b_.blit(fond, 0, 0, SCREEN_W, SCREEN_H, 0, 0);
  if (!bright)   // un texte passe par-dessus Gab et Andrea : on les laisse dans l'ombre
    for (int i = 0; i < 2; i++) shade(0, 0, SCREEN_W, SCREEN_H, BG);
  b_.fillRect(0, 0, SCREEN_W, 18, PANEL);
  b_.fillRect(0, 18, SCREEN_W, 1, ORANGE);
  b_.text(font_small, 6, 3, title, YELLOW);
  const char* v = "v" LAUNCHER_VERSION;
  b_.text(font_small, SCREEN_W - 6 - textWidth(font_small, v), 3, v, DIM);
  b_.fillRect(0, SCREEN_H - 18, SCREEN_W, 18, PANEL);
  center(font_small, SCREEN_H - 15, footer, INK);
}

void App::center(const Font& f, int y, const std::string& s, uint16_t c) {
  std::string t = fit(f, s, SCREEN_W - 8);
  b_.text(f, (SCREEN_W - textWidth(f, t.c_str())) / 2, y, t.c_str(), c);
}

void App::tile(const uint16_t* px, int x, int y) {
  for (int j = 0; j < TILE_H; j++) memcpy(fb_ + (y + j) * SCREEN_W + x, px + j * TILE_W, TILE_W * 2);
}

int App::wrap(const std::string& s, int x, int y, int w, uint16_t c, int maxLines) {
  std::string line;
  int n = 0;
  for (size_t i = 0; i <= s.size() && n < maxLines;) {
    size_t e = s.find(' ', i);
    if (e == std::string::npos) e = s.size();
    std::string word = s.substr(i, e - i), next = line.empty() ? word : line + " " + word;
    if (!line.empty() && textWidth(font_small, next.c_str()) > w) {
      if (n == maxLines - 1) line = fit(font_small, line + " " + s.substr(i), w);
      b_.text(font_small, x, y, line.c_str(), c);
      y += 15;
      n++;
      line = word;
    } else {
      line = next;
    }
    i = e + 1;
  }
  if (n < maxLines && !line.empty()) {
    b_.text(font_small, x, y, fit(font_small, line, w).c_str(), c);
    y += 15;
  }
  return y;
}

void App::bar(int y, int percent) {
  percent = std::max(0, std::min(100, percent));
  b_.fillRect(40, y, 240, 14, LINE);
  b_.fillRect(42, y + 2, 236 * percent / 100, 10, ORANGE);
}

void App::busy(const char* title, const std::string& line, int percent) {
  frame(title, percent < 0 ? "B  annuler" : "");
  center(font_big, 88, line, INK);
  if (percent >= 0) bar(126, percent);
  show();
}

void App::message(const char* title, const std::string& line) {
  frame(title, "A  continuer");
  wrap(line, 20, 92, 280, INK, 6);
  show();
  while (!(wait() & (BTN_A | BTN_B | BTN_START))) {}
}

bool App::ask(const char* title, const std::string& line, const char* yes) {
  frame(title, yes);
  wrap(line, 20, 92, 280, INK, 6);
  show();
  for (;;) {
    uint16_t b = wait();
    if (b & (BTN_A | BTN_START)) return true;
    if (b & BTN_B) return false;
  }
}

uint16_t App::wait(uint32_t timeout) {
  for (uint32_t t = 0;; t += 20) {
    uint16_t now = h_.buttons(), hit = now & ~last_;
    // haut / bas maintenu : repetition apres une demi-seconde
    hold_ = (now & (BTN_UP | BTN_DOWN)) && now == last_ ? hold_ + 1 : 0;
    if (hold_ > 25 && hold_ % 6 == 0) hit |= now & (BTN_UP | BTN_DOWN);
    last_ = now;
    if (hit) return hit;
    if (timeout && t >= timeout) return 0;
    h_.sleep(20);
  }
}

bool App::cancelled() {
  uint16_t now = h_.buttons(), hit = now & ~last_;
  last_ = now;
  return hit & BTN_B;
}

// ---------------------------------------------------------------- les jeux de la carte
void App::scan() {
  std::string keep = sel_ < (int)items_.size() ? items_[sel_].file : "";
  items_.clear();
  const std::string root = h_.root();
  for (const char* d : {"/odroid", "/odroid/firmware", "/odroid/launcher"}) mkdir((root + d).c_str(), 0777);
  if (DIR* d = opendir((root + "/odroid/firmware").c_str())) {
    while (struct dirent* e = readdir(d))
      if (isFw(e->d_name) && items_.size() < 200) {
        Item it;
        it.file = e->d_name;
        items_.push_back(std::move(it));
      }
    closedir(d);
  }
  std::sort(items_.begin(), items_.end(), [](const Item& a, const Item& b) { return strcasecmp(a.file.c_str(), b.file.c_str()) < 0; });
  Item pad;
  pad.pad = true;
  pad.title = "Manette Bluetooth";
  pad.sub = "pour un ordinateur ou Android";
  items_.push_back(std::move(pad));
  sel_ = 0;
  for (size_t i = 0; i < items_.size(); i++)
    if (!keep.empty() && items_[i].file == keep) sel_ = (int)i;
}

// vignette provisoire de la manette, en attendant une image peinte
static void padTile(uint16_t* px) {
  auto rect = [&](int x, int y, int w, int h, uint16_t c) {
    for (int j = y; j < y + h; j++) std::fill(px + j * TILE_W + x, px + j * TILE_W + x + w, c);
  };
  rect(0, 0, TILE_W, TILE_H, LINE);
  rect(17, 10, 52, 28, INK);
  rect(13, 14, 60, 20, INK);
  rect(28, 15, 30, 18, BG);
  rect(18, 22, 8, 3, BG);
  rect(20, 20, 3, 7, BG);
  rect(66, 20, 4, 4, ORANGE);
  rect(61, 25, 4, 4, ORANGE);
}

// l'en-tete (nom, image) n'est lu que pour la page affichee
void App::loadPage(int first) {
  for (int i = 0; i < (int)items_.size(); i++) {
    Item& it = items_[i];
    if (i < first || i >= first + PER_PAGE) { it.fw.reset(); continue; }
    if (it.fw) continue;
    it.fw.reset(new FwInfo);
    if (it.pad) { padTile(it.fw->tile); continue; }
    const char* e = fwInfo(std::string(h_.root()) + "/odroid/firmware/" + it.file, *it.fw);
    std::string base = it.file.substr(0, it.file.size() - 3);
    it.title = base;
    if (e) {
      std::fill(it.fw->tile, it.fw->tile + TILE_W * TILE_H, LINE);
      it.fw->size = 0;
      it.sub = e;
    } else {
      // le nom ecrit dans le .fw est plus lisible ; le fichier reste visible dessous
      std::string d = trim(it.fw->description);
      if (!d.empty() && d != base) { it.title = d; it.sub = base; }
    }
  }
}

void App::drawList() {
  int first = sel_ / PER_PAGE * PER_PAGE;
  loadPage(first);
  frame("Zajko Launcher", items_[sel_].pad ? "A  allumer    START  catalogue" : "A  lancer    START  catalogue    SELECT  effacer", true);
  if (!games()) {   // sous la manette, seule dans la liste
    b_.text(font_small, 10, TOP + ROW_H + 6, "Aucun jeu sur la carte. START : en télécharger,", INK);
    b_.text(font_small, 10, TOP + ROW_H + 21, "ou copie des .fw dans /odroid/firmware.", DIM);
  }
  std::string installed = h_.get("installe");
  for (int i = first; i < first + PER_PAGE && i < (int)items_.size(); i++) {
    const Item& it = items_[i];
    int y = TOP + (i - first) * ROW_H;
    shade(0, y, SCREEN_W, ROW_H, BG);
    if (i == sel_) {
      shade(0, y, SCREEN_W, ROW_H, SELECTED);
      b_.fillRect(0, y, 4, ROW_H, ORANGE);
    }
    tile(it.fw->tile, 8, y + 1);
    b_.text(font_big, 102, y + 4, fit(font_big, it.title, 212).c_str(), INK);
    if (it.pad) {
      b_.text(font_small, 102, y + 30, it.sub.c_str(), DIM);
      continue;
    }
    bool here = it.fw->size && installed == mark(it.file, *it.fw);   // ce fichier-la, pas une ancienne version
    std::string sub = it.fw->size ? (here ? "prêt" : mo(it.fw->size)) + (it.sub.empty() ? "" : " · " + it.sub) : it.sub;
    b_.text(font_small, 102, y + 30, fit(font_small, sub, 212).c_str(), it.fw->size ? (here ? GREEN : DIM) : RED);
  }
  if ((int)items_.size() > PER_PAGE) {
    int pages = ((int)items_.size() + PER_PAGE - 1) / PER_PAGE, h = 200 / pages;
    b_.fillRect(SCREEN_W - 3, TOP, 3, 200, LINE);
    b_.fillRect(SCREEN_W - 3, TOP + first / PER_PAGE * h, 3, h, ORANGE);
  }
  show();
}

bool App::installScreen(const Item& it) {
  if (!it.fw->size) { message("Jeu illisible", it.file + " : " + it.sub + "."); return false; }
  const std::string path = std::string(h_.root()) + "/odroid/firmware/" + it.file;
  const std::string id = mark(it.file, *it.fw);
  if (h_.get("installe") == id && fwSelect(h_)) return true;   // deja en flash : il demarre tout de suite

  auto draw = [&](const char* footer, const std::string& line, int percent) {
    frame("Zajko Launcher", footer);
    b_.fillRect((SCREEN_W - TILE_W) / 2 - 2, 38, TILE_W + 4, TILE_H + 4, ORANGE);
    tile(it.fw->tile, (SCREEN_W - TILE_W) / 2, 40);
    center(font_big, 98, it.title, INK);
    center(font_small, 130, line, DIM);
    if (percent >= 0) bar(154, percent);
    show();
  };
  draw("A  installer    B  retour", "Il remplace le jeu installé, pas ses sauvegardes.", -1);
  for (;;) {
    uint16_t b = wait();
    if (b & (BTN_A | BTN_START)) break;
    if (b & BTN_B) return false;
  }
  const char* e = fwInstall(h_, path, [&](const char* step, int pc) { draw("Ne pas éteindre la console", std::string(step) + "…", pc); });
  if (!e && !fwSelect(h_)) e = "le jeu ne peut pas démarrer";
  if (e) { message("Installation impossible", std::string(e) + "."); return false; }
  h_.set("installe", id);
  return true;
}

// ---------------------------------------------------------------- Wi-Fi
std::string App::config(const char* key) {
  std::string value;
  FILE* f = fopen((std::string(h_.root()) + "/odroid/launcher.txt").c_str(), "rb");
  if (!f) return value;
  char line[256];
  while (fgets(line, sizeof line, f)) {
    std::string s = line;
    if (!s.compare(0, 3, "\xEF\xBB\xBF")) s = s.substr(3);
    size_t eq = s.find('=');
    if (s[0] == '#' || eq == std::string::npos || trim(s.substr(0, eq)) != key) continue;
    value = trim(s.substr(eq + 1));
  }
  fclose(f);
  return value;
}

bool App::connect(const std::string& ssid, const std::string& pass) {
  busy("Wi-Fi", "Connexion à " + ssid + "…");
  return online_ = h_.wifi(ssid, pass, [&] { return !cancelled(); });
}

bool App::wifiSetup() {
  char pass[12];
  snprintf(pass, sizeof pass, "%08u", (unsigned)(h_.random() % 100000000u));
  const std::string net = "Zajko-Launcher";
  busy("Wi-Fi", "Recherche des réseaux…");
  if (!h_.portalStart(net, pass)) { message("Wi-Fi", "Le réglage ne démarre pas. Éteins la console et réessaie."); return false; }
  frame("Régler le Wi-Fi", "B  retour");
  b_.fillRect(10, 40, 136, 136, 0xFFFF);
  int y = wrap("Avec ton téléphone, scanne ce code pour rejoindre le réseau de la console.", 158, 30, 154, INK, 5);
  y = wrap("Réseau : " + net, 158, y + 4, 154, YELLOW, 2);
  y = wrap(std::string("Code : ") + pass, 158, y, 154, YELLOW, 1);
  y = wrap("Puis ouvre http://192.168.4.1 et choisis ton Wi-Fi.", 158, y + 4, 154, INK, 4);
  center(font_small, 200, "Ou dans /odroid/launcher.txt, sur la carte SD", DIM);
  show();
  h_.qr(("WIFI:T:WPA;S:" + net + ";P:" + pass + ";;").c_str(), 14, 44, 128);
  std::string ssid, pw;
  bool got = false;
  while (!(got = h_.portalPoll(ssid, pw))) {
    if (cancelled()) break;
    h_.sleep(30);
  }
  h_.portalStop();
  if (!got) return false;
  if (!connect(ssid, pw)) {
    message("Wi-Fi", "La console n'arrive pas à rejoindre « " + ssid + " ». Vérifie le mot de passe. Elle ne connaît que le Wi-Fi 2,4 GHz.");
    return false;
  }
  h_.set("wifi", ssid);
  h_.set("motdepasse", pw);
  return true;
}

bool App::online() {
  if (online_) return true;
  std::string ssid = config("wifi"), pass = config("motdepasse");
  if (ssid.empty()) { ssid = h_.get("wifi"); pass = h_.get("motdepasse"); }
  if (ssid.empty()) return wifiSetup();
  if (connect(ssid, pass)) return true;
  return ask("Wi-Fi", "Pas de connexion à « " + ssid + " ». Choisir un autre réseau ?", "A  choisir    B  retour") && wifiSetup();
}

// ---------------------------------------------------------------- catalogue
void App::drawCatalogue(const std::vector<Jeu>& jeux, int sel) {
  frame("Catalogue", jeux.empty() ? "SELECT  Wi-Fi    B  retour" : "A  télécharger    SELECT  Wi-Fi    B  retour", true);
  if (jeux.empty()) center(font_big, 96, "Le catalogue est vide", INK);
  constexpr int N = 3, H = 66;
  int first = sel / N * N;
  for (int i = first; i < first + N && i < (int)jeux.size(); i++) {
    const Jeu& j = jeux[i];
    int y = TOP + 1 + (i - first) * H;
    shade(0, y, SCREEN_W, H, BG);
    if (i == sel) {
      shade(0, y, SCREEN_W, H, SELECTED);
      b_.fillRect(0, y, 4, H, ORANGE);
    }
    if (j.tile.size() == TILE_W * TILE_H * 2) {
      static uint16_t px[TILE_W * TILE_H];
      memcpy(px, j.tile.data(), sizeof px);
      tile(px, 8, y + 9);
    } else {
      b_.fillRect(8, y + 9, TILE_W, TILE_H, LINE);
    }
    b_.text(font_big, 102, y + 2, fit(font_big, j.nom, 214).c_str(), INK);
    const char* s = j.etat == Jeu::A_JOUR ? "sur la carte" : j.etat == Jeu::MISE_A_JOUR ? "mise à jour" : "nouveau";
    uint16_t c = j.etat == Jeu::A_JOUR ? GREEN : j.etat == Jeu::MISE_A_JOUR ? YELLOW : ORANGE;
    int x = b_.text(font_small, 102, y + 25, s, c);
    b_.text(font_small, x, y + 25, (" · " + j.version + " · " + mo(j.taille)).c_str(), DIM);
    wrap(j.description, 102, y + 37, 210, DIM, 2);
  }
  show();
}

void App::catalogueScreen() {
  if (!online()) return;
  std::string url = config("catalogue");
  if (url.empty()) url = CATALOGUE_URL;
  std::vector<Jeu> jeux;
  int sel = 0;
  for (bool reload = true;;) {
    if (reload) {
      reload = false;
      busy("Catalogue", "Lecture du catalogue…");
      std::string json, err;
      bool stop = false;
      auto text = [&](const uint8_t* d, size_t n, size_t) {
        if (cancelled()) stop = true;
        json.append((const char*)d, n);
        return !stop && json.size() < 200000;
      };
      if (url.compare(0, 8, "https://")) err = "l'adresse du catalogue doit commencer par https://";
      else if (h_.http(url, text, err)) {
        const char* e = catalogueParse(json, url, jeux);
        err = e ? e : "";
      } else if (err.empty()) err = "connexion coupée";
      if (stop) return;
      if (!err.empty()) {
        if (!ask("Catalogue", "Catalogue indisponible : " + err + ".", "A  réessayer    B  retour")) return;
        reload = true;
        continue;
      }
      for (Jeu& j : jeux) {
        jeuEtat(h_.root(), j);
        std::string ignore;
        if (!j.icone.empty() && !j.icone.compare(0, 8, "https://"))
          h_.http(j.icone, [&](const uint8_t* d, size_t n, size_t) { j.tile.append((const char*)d, n); return j.tile.size() <= TILE_W * TILE_H * 2; }, ignore);
      }
    }
    drawCatalogue(jeux, sel);
    uint16_t b = wait();
    int n = (int)jeux.size();
    if (b & BTN_B) return;
    if (b & BTN_SELECT) {
      online_ = false;
      if (!wifiSetup()) return;
      reload = true;
      sel = 0;
      continue;
    }
    if (!n) continue;
    if (b & BTN_DOWN) sel = (sel + 1) % n;
    if (b & BTN_UP) sel = (sel + n - 1) % n;
    if (b & (BTN_A | BTN_START)) {
      Jeu& j = jeux[sel];
      if (j.etat == Jeu::A_JOUR && !ask("Catalogue", j.nom + " est déjà sur la carte, à jour. Le télécharger encore ?", "A  télécharger    B  retour")) continue;
      auto draw = [&](int pc) {
        frame(j.nom.c_str(), "B  annuler");
        center(font_big, 84, "Téléchargement…", INK);
        bar(126, pc);
        center(font_small, 148, mo((uint32_t)((uint64_t)j.taille * pc / 100)) + " / " + mo(j.taille), DIM);
        show();
        return !cancelled();
      };
      draw(0);
      std::string e = jeuDownload(h_, j, draw);
      jeuEtat(h_.root(), j);
      if (!e.empty()) { message("Téléchargement impossible", e + "."); continue; }
      // le jeu est la : on revient a la liste, pose dessus
      items_.clear();
      Item it;
      it.file = j.fichier;
      items_.push_back(std::move(it));
      sel_ = 0;
      return;
    }
  }
}

// ---------------------------------------------------------------- manette Bluetooth
void App::drawPad(const Host::PadState& s) {
  frame("Manette Bluetooth", "MENU tenu 2 s  retour au launcher");
  center(font_big, 24, s.connected ? "Connectée" : "En attente…", s.connected ? GREEN : INK);
  if (s.connected) center(font_small, 50, "L'écran baisse tout seul. VOLUME le rallume.", DIM);
  else center(font_small, 50, std::string("Sur l'ordinateur ou le téléphone, ajoute « ") + PAD_NAME + " ».", DIM);
  auto key = [&](int x, int y, int w, int h, uint16_t bit, const char* t) {
    bool on = s.held & bit;
    b_.fillRect(x, y, w, h, on ? ORANGE : LINE);
    if (*t) b_.text(font_small, x + (w - textWidth(font_small, t)) / 2, y + (h - 12) / 2, t, on ? BG : INK);
  };
  key(52, 84, 28, 28, BTN_UP, "");
  key(52, 140, 28, 28, BTN_DOWN, "");
  key(24, 112, 28, 28, BTN_LEFT, "");
  key(80, 112, 28, 28, BTN_RIGHT, "");
  b_.fillRect(52, 112, 28, 28, LINE);
  key(256, 96, 36, 36, BTN_A, "A");
  key(212, 124, 36, 36, BTN_B, "B");
  const struct { uint16_t b; const char* t; } K[4] = {{BTN_MENU, "MENU"}, {BTN_VOLUME, "VOLUME"}, {BTN_SELECT, "SELECT"}, {BTN_START, "START"}};
  for (int i = 0; i < 4; i++) key(16 + i * 74, 182, 66, 22, K[i].b, K[i].t);
  if (s.menuPercent > 15) bar(68, s.menuPercent);
  show();
}

void App::padScreen() {
  if (!h_.padStart(PAD_NAME)) {
    h_.set("mode", "");
    message("Manette Bluetooth", "Le Bluetooth ne démarre pas. La console va revenir au launcher.");
    return h_.reboot();
  }
  const int STEP = 40, DIM_AFTER = 20000, DIM_ALONE = 180000;   // ms
  Host::PadState old = {};
  bool first = true, dark = false;
  for (int idle = 0;; idle += STEP) {
    Host::PadState s = h_.padState();
    if (s.menuPercent >= 100) break;
    if (s.connected != old.connected || (s.held & BTN_VOLUME)) idle = 0;
    // en jeu on appuie sans arret : c'est le temps qui baisse l'ecran, pas l'inactivite
    bool d = idle >= (s.connected ? DIM_AFTER : DIM_ALONE);
    if (d != dark || first) h_.brightness((dark = d) ? 8 : 70);
    if (first || s.connected != old.connected || (!dark && (s.held != old.held || s.menuPercent != old.menuPercent))) drawPad(s);
    first = false;
    old = s;
    h_.sleep(STEP);
  }
  h_.set("mode", "");
  h_.brightness(70);
  busy("Manette Bluetooth", "Retour au launcher…", 100);
  h_.reboot();
}

// ---------------------------------------------------------------- boucle principale
void App::run() {
  if (h_.get("mode") == "manette") return padScreen();   // sans carte SD non plus, une manette reste une manette
  while (!h_.mount()) {
    frame("Zajko Launcher", "A  réessayer");
    center(font_big, 88, "Pas de carte SD", INK);
    center(font_small, 120, "Glisse une carte SD (FAT32) dans la console.", DIM);
    show();
    wait(2000);
  }
  scan();
  std::string installed = h_.get("installe");   // on retombe sur le dernier jeu
  for (size_t i = 0; i < items_.size(); i++)
    if (!installed.empty() && !installed.compare(0, installed.find('|'), items_[i].file)) sel_ = (int)i;
  for (;;) {
    drawList();
    uint16_t b = wait();
    int n = (int)items_.size();
    if (b & BTN_START) {
      catalogueScreen();
      scan();
      continue;
    }
    if (b & BTN_MENU) {   // comme le firmware d'origine : retour au jeu installe
      if (fwSelect(h_)) return h_.reboot();
      message("Zajko Launcher", "Aucun jeu n'est installé pour l'instant.");
    }
    if (!n) continue;
    if (b & BTN_DOWN) sel_ = (sel_ + 1) % n;
    if (b & BTN_UP) sel_ = (sel_ + n - 1) % n;
    int pages = (n + PER_PAGE - 1) / PER_PAGE, page = sel_ / PER_PAGE;
    if ((b & BTN_RIGHT) && pages > 1) sel_ = (page + 1) % pages * PER_PAGE;
    if ((b & BTN_LEFT) && pages > 1) sel_ = (page + pages - 1) % pages * PER_PAGE;
    if ((b & (BTN_A | BTN_SELECT)) && items_[sel_].pad) {
      if (!(b & BTN_A)) continue;
      // le Wi-Fi et le Bluetooth ne tiennent pas ensemble en memoire : la console redemarre dans l'autre mode
      h_.set("mode", "manette");
      h_.flashErase(OTADATA_ADDR, OTADATA_LEN);   // et sur le launcher, pas sur le jeu installe
      busy("Manette Bluetooth", "Un instant…", 100);
      return h_.reboot();
    }
    if (b & BTN_A) {
      if (installScreen(items_[sel_])) {
        busy("Zajko Launcher", "C'est parti !", 100);
        return h_.reboot();
      }
    }
    if (b & BTN_SELECT) {
      const Item& it = items_[sel_];
      if (ask("Effacer", "Effacer " + it.file + " de la carte SD ? Ses sauvegardes restent dans la console.", "A  effacer    B  retour")) {
        if (unlink((std::string(h_.root()) + "/odroid/firmware/" + it.file).c_str())) message("Effacer", "La carte SD refuse d'effacer ce fichier.");
        scan();
      }
    }
  }
}
