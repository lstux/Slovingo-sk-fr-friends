// Les ecrans du launcher. Portable : tout passe par Host, le simulateur PC joue les memes ecrans.
#pragma once
#include <memory>
#include <string>
#include <vector>

#include "catalogue.h"
#include "fw.h"
#include "gfx.h"
#include "host.h"
#include "input.h"

#ifndef LAUNCHER_VERSION
#define LAUNCHER_VERSION "dev"
#endif

class App {
 public:
  App(Host& h, uint16_t* fb) : h_(h), fb_(fb), b_{fb, 0, SCREEN_H} {}
  void run();   // ne rend la main que pour redemarrer

 private:
  struct Item { std::string file, title, sub; std::unique_ptr<FwInfo> fw; bool pad = false; };   // pad : la manette, derniere ligne
  void scan();
  void loadPage(int first);
  void drawList();
  bool installScreen(const Item& it);   // true : on redemarre
  void catalogueScreen();
  void padScreen();                     // mode manette Bluetooth : on n'en sort que par un redemarrage
  void drawPad(const Host::PadState& s);
  int games() const { return (int)items_.size() - (items_.empty() || !items_.back().pad ? 0 : 1); }
  void drawCatalogue(const std::vector<Jeu>& jeux, int sel);
  bool online();                        // connecte au Wi-Fi, en le reglant s'il le faut
  bool connect(const std::string& ssid, const std::string& pass);
  bool wifiSetup();
  std::string config(const char* key);  // odroid/launcher.txt sur la carte
  // elements d'ecran
  void frame(const char* title, const char* footer, bool bright = false);   // bright : listes, le fond en pleine lumiere
  void shade(int x, int y, int w, int h, uint16_t c);   // melange a moitie avec une couleur
  void tile(const uint16_t* px, int x, int y);
  void center(const Font& f, int y, const std::string& s, uint16_t c);
  int wrap(const std::string& s, int x, int y, int w, uint16_t c, int maxLines);
  std::string fit(const Font& f, const std::string& s, int w);
  void bar(int y, int percent);
  void show() { h_.show(fb_); }
  void busy(const char* title, const std::string& line, int percent = -1);
  bool ask(const char* title, const std::string& line, const char* yes);   // A : oui, B : non
  void message(const char* title, const std::string& line);
  uint16_t wait(uint32_t timeout = 0);   // prochain appui (repetition sur haut / bas) ; 0 si le delai passe
  bool cancelled();

  Host& h_;
  uint16_t* fb_;
  Band b_;
  std::vector<Item> items_;
  int sel_ = 0;
  bool online_ = false;
  uint16_t last_ = 0xFFFF;
  int hold_ = 0;
};
