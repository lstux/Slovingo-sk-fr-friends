// Lecture d'un niveau levels/*.txt pendant le jeu (carte SD, editeur) : meme format que tools/build_assets.py.
#pragma once
#include <stdio.h>

#include "level.h"

// Un niveau lu dans un fichier : garde la carte et les textes en memoire tant qu'il est joue.
class TextLevel {
 public:
  ~TextLevel() { clear(); }
  // Renvoie nullptr si tout va bien, sinon la raison (en francais, courte : elle s'affiche sur l'ecran titre).
  const char* load(FILE* f);
  const LevelDef* def() const { return grid_ ? &def_ : nullptr; }
  void clear();

 private:
  LevelDef def_ = {};
  char name_[40], subtitle_[56], hint_[72], tip_[72], next_[40];
  char* grid_ = nullptr;          // h lignes (et h lignes Tazke) de w + 1 caracteres
  const char** rows_ = nullptr;   // 2 x h pointeurs
};

// Les niveaux de l'utilisateur, fournis par la plateforme (dossier de la carte SD, fichiers du simulateur).
class CustomLevels {
 public:
  virtual ~CustomLevels() {}
  virtual int count() = 0;
  virtual const LevelDef* load(int i) = 0;   // nullptr : fichier illisible, voir error()
  virtual const char* error() = 0;
  virtual const char* file(int i) = 0;       // nom du fichier, pour le message d'erreur
};

// Les fichiers .txt d'un dossier, dans l'ordre de leur nom. Portable (stdio, dirent).
class DirLevels : public CustomLevels {
 public:
  static constexpr int MAX_FILES = 40;
  void scan(const char* dir);
  int count() override { return n_; }
  const LevelDef* load(int i) override;
  const char* error() override { return err_; }
  const char* file(int i) override { return names_[i]; }

 private:
  char dir_[64] = "";
  char names_[MAX_FILES][48];
  int n_ = 0;
  const char* err_ = nullptr;
  TextLevel lvl_;
};
