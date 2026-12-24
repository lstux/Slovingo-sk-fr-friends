// Le catalogue de jeux (catalogue.json, publie en https) et les fichiers deja sur la carte.
#pragma once
#include <string>
#include <vector>

#include "host.h"

struct Jeu {
  std::string id, nom, description, version, fichier, url, sha256, icone;
  uint32_t taille = 0;
  enum Etat { NOUVEAU, MISE_A_JOUR, A_JOUR } etat = NOUVEAU;
  std::string tile;   // icone 86x48 RGB565, vide si absente
};

// base : adresse du catalogue, pour les adresses relatives. Renvoie nullptr ou la raison de l'echec.
const char* catalogueParse(const std::string& json, const std::string& base, std::vector<Jeu>& out);
std::string urlJoin(const std::string& base, const std::string& ref);
// Compare avec la carte : fichier present, et empreinte notee au telechargement.
void jeuEtat(const std::string& root, Jeu& j);
// Telecharge dans /odroid/firmware ; le fichier n'apparait que complet et verifie.
std::string jeuDownload(Host& host, Jeu& j, const std::function<bool(int percent)>& progress);
