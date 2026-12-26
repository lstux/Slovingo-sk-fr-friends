// Ce que le launcher demande a la machine : la console (main.cpp, net.cpp) ou le simulateur PC (sim/sim.cpp).
#pragma once
#include <stddef.h>
#include <stdint.h>

#include <functional>
#include <string>

// Recoit un telechargement par morceaux ; total = 0 si le serveur n'annonce pas la taille. false : on arrete.
using Sink = std::function<bool(const uint8_t* data, size_t len, size_t total)>;

class Host {
 public:
  virtual ~Host() {}
  // ecran 320x240 RGB565, boutons (input.h), temps
  virtual void show(const uint16_t* fb) = 0;
  virtual void qr(const char* text, int x, int y, int size) = 0;   // par-dessus l'image affichee
  virtual uint16_t buttons() = 0;
  virtual void sleep(int ms) = 0;
  // carte SD, montee sur root() ; mount() reessaie si elle n'y etait pas
  virtual bool mount() = 0;
  virtual const char* root() = 0;
  virtual uint64_t freeSpace() = 0;
  // memoire flash, adresses absolues ; erase : multiples de 4 Ko
  virtual bool flashRead(uint32_t addr, void* data, size_t len) = 0;
  virtual bool flashErase(uint32_t addr, size_t len) = 0;
  virtual bool flashWrite(uint32_t addr, const void* data, size_t len) = 0;
  virtual void reboot() = 0;
  // reglages gardes dans la console
  virtual std::string get(const char* key) = 0;
  virtual void set(const char* key, const std::string& value) = 0;
  // reseau ; tick() est appele pendant l'attente et renvoie false pour abandonner
  virtual bool wifi(const std::string& ssid, const std::string& pass, const std::function<bool()>& tick) = 0;
  virtual bool http(const std::string& url, const Sink& sink, std::string& err) = 0;
  // reglage du Wi-Fi depuis un telephone : la console cree un reseau et une page
  virtual bool portalStart(const std::string& ssid, const std::string& pass) = 0;
  virtual bool portalPoll(std::string& ssid, std::string& pass) = 0;   // true : le formulaire est arrive
  virtual void portalStop() = 0;
  virtual uint32_t random() = 0;
  // manette Bluetooth : une fois lancee, elle lit elle-meme les boutons, jusqu'au redemarrage
  struct PadState { bool connected; uint16_t held; int menuPercent; };   // menuPercent = 100 : MENU a ete tenu, on quitte
  virtual bool padStart(const char* name) = 0;
  virtual PadState padState() = 0;
  virtual void brightness(int percent) = 0;
};
