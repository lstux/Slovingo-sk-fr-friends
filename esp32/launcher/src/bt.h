// Manette Bluetooth (BLE, profil HID) avec NimBLE. Jamais en meme temps que le Wi-Fi : la console redemarre entre les deux.
#pragma once
#include <stdint.h>

// Rend au reste du launcher la memoire reservee au Bluetooth ; a appeler tot, quand on ne sera pas une manette.
void btRelease();
// read : lecture des boutons, appelee 250 fois par seconde depuis la tache de la manette ; charge : batterie, en pour cent.
bool btPadStart(const char* name, uint16_t (*read)(), int (*charge)());
struct BtPadState {
  bool connected;
  uint16_t held;
  int menuPercent;   // MENU tenu : 100 = quitter
};
BtPadState btPadState();
