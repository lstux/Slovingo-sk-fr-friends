// Verifie la manette : la description HID est coherente et les boutons donnent les bons rapports.
#include <stdio.h>
#include <stdlib.h>

#include "../src/core/pad.h"

#define CHECK(c) do { if (!(c)) { printf("ligne %d : %s\n", __LINE__, #c); exit(1); } } while (0)

int main() {
  // la description annonce autant de bits que le rapport en contient
  int bits = 0, size = 0, count = 0, depth = 0;
  for (size_t i = 0; i < sizeof PAD_REPORT_MAP;) {
    uint8_t t = PAD_REPORT_MAP[i];
    int n = t & 3 ? 1 << ((t & 3) - 1) : 0;
    CHECK(i + n < sizeof PAD_REPORT_MAP);
    int v = PAD_REPORT_MAP[i + 1 < sizeof PAD_REPORT_MAP ? i + 1 : i];
    switch (t & 0xFC) {
      case 0x74: size = v; break;
      case 0x94: count = v; break;
      case 0x80: bits += size * count; break;
      case 0xA0: depth++; break;
      case 0xC0: depth--; break;
    }
    i += 1 + n;
  }
  CHECK(bits == (int)sizeof(PadReport) * 8 && depth == 0);

  PadLogic p;
  CHECK(!p.update(0, 4) && p.report().hat == 8);
  CHECK(!p.update(BTN_A, 4));            // une seule lecture : peut-etre un parasite
  CHECK(!p.update(0, 4) && !p.update(0, 4));
  CHECK(!p.update(BTN_A | BTN_UP, 4) && p.update(BTN_A | BTN_UP, 4));
  CHECK(p.report().lo == 1 && p.report().y == -127 && p.report().hat == 0);
  p.update(BTN_DOWN | BTN_RIGHT, 4); p.update(BTN_DOWN | BTN_RIGHT, 4);
  CHECK(p.report().hat == 3 && p.report().x == 127 && p.report().y == 127 && p.report().lo == 0);
  p.update(BTN_SELECT | BTN_START, 4); p.update(BTN_SELECT | BTN_START, 4);
  CHECK(p.report().hi == 0x0C && p.report().hat == 8);
  // MENU court : bouton 13 un instant, au relachement
  for (int i = 0; i < 50; i++) { p.update(BTN_MENU, 4); CHECK(!(p.report().hi & 0x10)); }
  p.update(0, 4); p.update(0, 4);
  CHECK(p.report().hi == 0x10);
  for (int i = 0; i < 30; i++) p.update(0, 4);
  CHECK(p.report().hi == 0 && !p.exit());
  // MENU tenu : on quitte, sans envoyer le bouton
  int t = 0;
  while (!p.exit()) { p.update(BTN_MENU, 4); t += 4; CHECK(t < 3000); }
  CHECK(t >= 2000);
  p.update(0, 4); p.update(0, 4);
  CHECK(p.report().hi == 0);
  printf("manette : ok\n");
}
