#include "level_text.h"

#include <dirent.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>

#include "gen/assets.h"

namespace {
struct ThemeName { const char* name; const Theme* t; };
const ThemeName THEMES[] = {
    {"kosice", &theme_kosice}, {"sucho", &theme_sucho}, {"raj", &theme_raj}, {"tatry", &theme_tatry},
    {"udolie", &theme_udolie}, {"povoden", &theme_povoden}, {"data", &theme_data}, {"cerpadla", &theme_cerpadla},
    {"bratislava", &theme_bratislava}, {"hrad", &theme_hrad}};
struct NpcName { const char* name; const Sheet* s; };
const NpcName NPCS[] = {
    {"orol", &spr_orol}, {"bobor", &spr_bobor}, {"gazda", &spr_gazda}, {"katka", &spr_katka},
    {"marek", &spr_marek}, {"hotesse", &spr_hotesse}, {"marek2", &spr_marek2}, {"gab", &spr_gab}};

constexpr int LINE = MAX_LEVEL_W + 40;

// Lit une ligne sans la fin de ligne. Renvoie sa vraie longueur (meme si elle depasse le tampon), -1 a la fin.
int readLine(FILE* f, char* s) {
  int n = 0, c;
  while ((c = fgetc(f)) != EOF && c != '\n') {
    if (n < LINE - 1) s[n] = (char)c;
    n++;
  }
  if (c == EOF && n == 0) return -1;
  if (n && n < LINE && s[n - 1] == '\r') n--;
  s[n < LINE ? n : LINE - 1] = 0;
  return n;
}

char* trim(char* s) {
  while (*s == ' ' || *s == '\t') s++;
  char* e = s + strlen(s);
  while (e > s && (e[-1] == ' ' || e[-1] == '\t')) *--e = 0;
  return s;
}

// copie tronquee sans couper un caractere UTF-8
void copy(char* d, size_t size, const char* s) {
  size_t n = strlen(s);
  if (n >= size) {
    n = size - 1;
    while (n && ((uint8_t)s[n] & 0xC0) == 0x80) n--;
  }
  memcpy(d, s, n);
  d[n] = 0;
}

bool isTazke(const char* line) {
  while (*line == ' ' || *line == '\t') line++;
  return !strncmp(line, "--- tazke", 9) && strspn(line + 9, " \t") == strlen(line + 9);
}

const char* check(const LevelDef& d, bool hard) {
  int starts = 0, ends = 0, trains = 0, things = 0;
  auto at = [&](int x, int y) {
    if (hard && d.hardRows[y][x] != ' ') return d.hardRows[y][x] == '.' ? ' ' : d.hardRows[y][x];
    return d.rows[y][x];
  };
  for (int y = 0; y < d.h; y++) {
    for (int x = 0; x < d.w; x++) {
      char c = at(x, y);
      if (!strchr(" .#x=B?^XHu~|S", c)) things++;
      if (c == 'S') starts++;
      if (c == 'F' || c == 'W') ends++;
      if (c == 'W') trains++;
      if ((c == 'S' || c == 'C') && y + 1 < d.h && !strchr("#=xXB?", at(x, y + 1)))
        return c == 'S' ? "départ S au-dessus du vide" : "point C au-dessus du vide";
    }
  }
  if (starts != 1) return starts ? "plusieurs départs S" : "il manque le départ S";
  if (!ends) return "il manque l'arrivée F";
  if (trains > 1) return "un seul train W par niveau";
  if (things > MAX_SPAWNS) return "trop d'objets (240 maximum)";
  return nullptr;
}
}  // namespace

void TextLevel::clear() {
  free(grid_);
  free(rows_);
  grid_ = nullptr;
  rows_ = nullptr;
  def_ = LevelDef{};
}

const char* TextLevel::load(FILE* f) {
  clear();
  static char line[LINE];   // une seule tache lit des niveaux
  LevelDef d = {};
  copy(name_, sizeof name_, "?");
  subtitle_[0] = hint_[0] = tip_[0] = next_[0] = 0;
  d.theme = &theme_kosice;
  // premier passage : l'en-tete et les dimensions
  int n;
  bool inMap = false, hard = false;
  while (!inMap && (n = readLine(f, line)) >= 0) {
    char* s = line;
    if (!strncmp(s, "\xEF\xBB\xBF", 3)) s += 3;
    if (!strcmp(trim(s), "---")) { inMap = true; break; }
    s = trim(s);
    char* colon = strchr(s, ':');
    if (*s == '#' || !colon) continue;
    *colon = 0;
    const char* k = trim(s);
    const char* v = trim(colon + 1);
    if (!strcmp(k, "name")) copy(name_, sizeof name_, v);
    else if (!strcmp(k, "subtitle")) copy(subtitle_, sizeof subtitle_, v);
    else if (!strcmp(k, "hint")) copy(hint_, sizeof hint_, v);
    else if (!strcmp(k, "tip")) copy(tip_, sizeof tip_, v);
    else if (!strcmp(k, "next")) copy(next_, sizeof next_, v);
    else if (!strcmp(k, "theme")) {
      d.theme = nullptr;
      for (const auto& t : THEMES) if (!strcmp(t.name, v)) d.theme = t.t;
      if (!d.theme) return "décor (theme) inconnu";
    } else if (!strcmp(k, "npc")) {
      if (!*v) continue;
      for (const auto& p : NPCS) if (!strcmp(p.name, v)) d.npc = p.s;
      if (!d.npc) return "personnage (npc) inconnu";
    }
    else if (!strcmp(k, "music")) d.music = atoi(v);
    else if (!strcmp(k, "weather")) d.weather = atoi(v);
    else if (!strcmp(k, "light")) d.light = atoi(v);
    else if (!strcmp(k, "gold")) d.gold = atoi(v);
    else if (!strcmp(k, "cave")) d.cave = atoi(v);
    else if (!strcmp(k, "flood")) d.flood = atoi(v);
    else if (!strcmp(k, "limit")) d.limit = atoi(v);
  }
  if (!inMap) return "pas de carte (ligne --- absente)";
  if (d.music < 0 || d.music > 4) return "musique : de 0 à 4";
  if (d.weather < 0 || d.weather > 3) return "météo : de 0 à 3";
  if (d.light < 0 || d.light > 2) return "lumière : de 0 à 2";
  if (d.gold < 0 || d.limit < 0 || d.cave < 0) return "nombre négatif";
  long start = ftell(f);
  int row = 0, hrow = 0, hw = 0, hh = 0;   // lignes lues ; les dernieres lignes vides ne comptent pas
  while ((n = readLine(f, line)) >= 0) {
    if (line[0] == ';') continue;
    if (!hard && isTazke(line)) { hard = true; continue; }
    if (n > MAX_LEVEL_W) return "carte trop large (400 cases)";
    for (int i = 0; i < n; i++) if (line[i] < 32 || line[i] > 126) return "caractère interdit dans la carte";
    if (hard) {
      hrow++;
      if (n) { hh = hrow; if (n > hw) hw = n; }
    } else {
      row++;
      if (n) { d.h = row; if (n > d.w) d.w = n; }
    }
  }
  if (d.w < 20 || d.h < 15) return "carte trop petite (20 x 15)";
  if (d.h > MAX_LEVEL_H || d.w * d.h > MAX_CELLS) return "carte trop grande (8000 cases)";
  if (hard && (hw > d.w || hh > d.h)) return "la couche tazke dépasse";
  // second passage : la carte, completee par des espaces
  const int layers = hard ? 2 : 1, stride = d.w + 1;
  grid_ = (char*)malloc((size_t)stride * d.h * layers);
  rows_ = (const char**)malloc(sizeof(char*) * d.h * layers);
  if (!grid_ || !rows_) { clear(); return "pas assez de mémoire"; }
  memset(grid_, ' ', (size_t)stride * d.h * layers);
  for (int i = 0; i < d.h * layers; i++) {
    grid_[i * stride + d.w] = 0;
    rows_[i] = grid_ + i * stride;
  }
  fseek(f, start, SEEK_SET);
  int y = 0;
  bool second = false;
  while ((n = readLine(f, line)) >= 0) {
    if (line[0] == ';') continue;
    if (!second && isTazke(line)) { second = true; y = 0; continue; }
    if (y < d.h && n <= d.w) memcpy(grid_ + (y + (second ? d.h : 0)) * stride, line, n);
    y++;
  }
  d.rows = rows_;
  d.hardRows = hard ? rows_ + d.h : nullptr;
  d.name = name_;
  d.subtitle = subtitle_;
  d.hint = hint_;
  d.tip = tip_;
  d.next = next_;
  const char* e = check(d, false);
  if (!e && hard) e = check(d, true);
  if (e) { clear(); return e; }
  def_ = d;
  return nullptr;
}

// ---------------------------------------------------------------- dossier de niveaux
static int byName(const void* a, const void* b) { return strcasecmp((const char*)a, (const char*)b); }

void DirLevels::scan(const char* dir) {
  n_ = 0;
  copy(dir_, sizeof dir_, dir);
  DIR* d = opendir(dir);
  if (!d) return;
  while (struct dirent* e = readdir(d)) {
    size_t len = strlen(e->d_name);
    if (e->d_name[0] == '.' || len < 5 || len >= sizeof names_[0] || strcasecmp(e->d_name + len - 4, ".txt")) continue;
    if (n_ < MAX_FILES) strcpy(names_[n_++], e->d_name);
  }
  closedir(d);
  qsort(names_, n_, sizeof names_[0], byName);
}

const LevelDef* DirLevels::load(int i) {
  err_ = nullptr;
  lvl_.clear();
  if (i < 0 || i >= n_) { err_ = "fichier absent"; return nullptr; }
  char path[128];
  snprintf(path, sizeof path, "%s/%s", dir_, names_[i]);
  FILE* f = fopen(path, "rb");
  if (!f) { err_ = "fichier illisible"; return nullptr; }
  err_ = lvl_.load(f);
  fclose(f);
  return lvl_.def();
}
