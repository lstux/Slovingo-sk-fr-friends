// Manette Bluetooth : ce que la console envoie (rapport HID) et quand. Portable, teste dans sim/test_pad.cpp.
#pragma once
#include <stdint.h>
#include <string.h>

#include "input.h"

// La console se presente comme une manette standard : stick gauche tout ou rien (axes X/Y), chapeau, 16 boutons.
// Numeros des boutons : ceux que Linux et Android attendent d'une manette (1 A, 2 B, 7 L1, 11 SELECT, 12 START, 13 MODE).
static const uint8_t PAD_REPORT_MAP[] = {
    0x05, 0x01,        // Usage Page (Generic Desktop)
    0x09, 0x05,        // Usage (Game Pad)
    0xA1, 0x01,        // Collection (Application)
    0x85, 0x01,        //   Report ID (1)
    0x09, 0x30, 0x09, 0x31,   //   Usage X, Y
    0x15, 0x81, 0x25, 0x7F,   //   -127..127
    0x75, 0x08, 0x95, 0x02,   //   2 x 8 bits
    0x81, 0x02,        //   Input (Data, Var, Abs)
    0x09, 0x39,        //   Usage (Hat switch)
    0x15, 0x00, 0x25, 0x07,   //   0..7
    0x35, 0x00, 0x46, 0x3B, 0x01,   //   0..315 degres
    0x65, 0x14,        //   Unit (degres)
    0x75, 0x04, 0x95, 0x01,   //   4 bits
    0x81, 0x42,        //   Input (Data, Var, Abs, Null state)
    0x65, 0x00, 0x45, 0x00,   //   plus d'unite
    0x75, 0x04, 0x95, 0x01, 0x81, 0x03,   //   4 bits de remplissage
    0x05, 0x09,        //   Usage Page (Button)
    0x19, 0x01, 0x29, 0x10,   //   1..16
    0x15, 0x00, 0x25, 0x01,
    0x75, 0x01, 0x95, 0x10,
    0x81, 0x02,        //   Input (Data, Var, Abs)
    0xC0,              // End Collection
};

struct PadReport {
  int8_t x = 0, y = 0;
  uint8_t hat = 8;   // 0 haut, puis dans le sens des aiguilles ; 8 : au repos
  uint8_t lo = 0, hi = 0;
  bool operator==(const PadReport& o) const { return !memcmp(this, &o, sizeof o); }
};
static_assert(sizeof(PadReport) == 5, "rapport HID");

// Boutons lus toutes les 4 ms -> rapport. Un etat doit etre lu deux fois de suite : la croix est une tension, qui
// passe par des valeurs intermediaires. MENU sert aussi a quitter (tenu) : il n'est envoye qu'au relachement.
class PadLogic {
 public:
  static constexpr int EXIT_MS = 2000, TAP_MS = 80;

  // true : le rapport a change, il faut l'envoyer
  bool update(uint16_t raw, int ms) {
    if (raw != last_) { last_ = raw; return tick(ms); }
    if ((held_ & BTN_MENU) && !(raw & BTN_MENU) && menuMs_ < EXIT_MS) tap_ = TAP_MS;
    held_ = raw;
    return tick(ms);
  }
  uint16_t held() const { return held_; }
  bool exit() const { return menuMs_ >= EXIT_MS; }
  int menuPercent() const { return menuMs_ >= EXIT_MS ? 100 : menuMs_ * 100 / EXIT_MS; }
  const PadReport& report() const { return r_; }

 private:
  bool tick(int ms) {
    menuMs_ = held_ & BTN_MENU ? (menuMs_ < EXIT_MS ? menuMs_ + ms : EXIT_MS) : 0;
    PadReport r;
    int dx = (held_ & BTN_RIGHT ? 1 : 0) - (held_ & BTN_LEFT ? 1 : 0), dy = (held_ & BTN_DOWN ? 1 : 0) - (held_ & BTN_UP ? 1 : 0);
    static const uint8_t HAT[3][3] = {{7, 0, 1}, {6, 8, 2}, {5, 4, 3}};
    r.x = (int8_t)(dx * 127);
    r.y = (int8_t)(dy * 127);
    r.hat = HAT[dy + 1][dx + 1];
    uint16_t b = 0;
    if (held_ & BTN_A) b |= 1 << 0;
    if (held_ & BTN_B) b |= 1 << 1;
    if (held_ & BTN_VOLUME) b |= 1 << 6;
    if (held_ & BTN_SELECT) b |= 1 << 10;
    if (held_ & BTN_START) b |= 1 << 11;
    if (tap_ > 0) { b |= 1 << 12; tap_ -= ms; }
    r.lo = (uint8_t)b;
    r.hi = (uint8_t)(b >> 8);
    if (r == r_) return false;
    r_ = r;
    return true;
  }
  uint16_t last_ = 0, held_ = 0;
  int menuMs_ = 0, tap_ = 0;
  PadReport r_;
};
