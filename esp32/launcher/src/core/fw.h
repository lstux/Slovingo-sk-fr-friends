// Fichiers .fw du firmware d'origine de l'ODROID-GO : lecture, verification, installation en flash.
// Format et table de partitions identiques a OtherCrashOverride/odroid-go-firmware (branche factory),
// donc tous les .fw existants s'installent.
#pragma once
#include <stdio.h>

#include <functional>
#include <string>

#include "host.h"

constexpr int TILE_W = 86, TILE_H = 48;

// Doit suivre partitions.csv : les jeux commencent juste apres la partition « factory » du launcher.
constexpr uint32_t TABLE_ADDR = 0x8000, TABLE_LEN = 0xC00, OTADATA_ADDR = 0xD000, OTADATA_LEN = 0x2000;
constexpr uint32_t FLASH_END = 16 * 1024 * 1024;

struct FwInfo {
  std::string description;
  uint16_t tile[TILE_W * TILE_H];
  uint32_t size = 0, crc = 0;   // taille du fichier et somme CRC32 ecrite a la fin
};

// Renvoie nullptr, ou la raison de l'echec. step(nom de l'etape, pour cent) sert a l'affichage.
using Progress = std::function<void(const char* step, int percent)>;
const char* fwInfo(const std::string& path, FwInfo& info);
const char* fwInstall(Host& host, const std::string& path, const Progress& progress);
// Choisit le jeu installe (ota_0) pour le prochain demarrage ; false s'il n'y en a pas.
bool fwSelect(Host& host);
