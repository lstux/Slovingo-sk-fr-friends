#include "catalogue.h"

#include <stdio.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

#include "cJSON.h"
#include "hash.h"

static std::string text(const cJSON* o, const char* k) {
  const cJSON* v = cJSON_GetObjectItemCaseSensitive(o, k);
  return cJSON_IsString(v) ? v->valuestring : "";
}

// nom de fichier simple : jamais de dossier, jamais de caractere surprenant pour la carte
static bool safeName(const std::string& s, size_t max) {
  if (s.empty() || s.size() > max || s[0] == '.') return false;
  for (char c : s)
    if (!((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '-' || c == '_' || c == '.')) return false;
  return true;
}

std::string urlJoin(const std::string& base, const std::string& ref) {
  if (ref.find("://") != std::string::npos) return ref;
  size_t host = base.find("://");
  if (host == std::string::npos) return ref;
  if (!ref.empty() && ref[0] == '/') return base.substr(0, base.find('/', host + 3)) + ref;
  return base.substr(0, base.rfind('/') + 1) + ref;
}

const char* catalogueParse(const std::string& json, const std::string& base, std::vector<Jeu>& out) {
  out.clear();
  cJSON* root = cJSON_ParseWithLength(json.data(), json.size());
  if (!root) return "catalogue illisible";
  const char* err = nullptr;
  const cJSON* list = cJSON_GetObjectItemCaseSensitive(root, "jeux");
  if (!cJSON_IsArray(list)) err = "catalogue sans liste de jeux";
  const cJSON* o;
  cJSON_ArrayForEach(o, list) {
    if (out.size() >= 40) break;
    Jeu j;
    j.id = text(o, "id");
    j.nom = text(o, "nom");
    j.description = text(o, "description");
    j.version = text(o, "version");
    j.fichier = text(o, "fichier");
    j.sha256 = text(o, "sha256");
    j.url = urlJoin(base, text(o, "url"));
    std::string ic = text(o, "icone");
    if (!ic.empty()) j.icone = urlJoin(base, ic);
    const cJSON* t = cJSON_GetObjectItemCaseSensitive(o, "taille");
    if (cJSON_IsNumber(t) && t->valuedouble > 0 && t->valuedouble < 16e6) j.taille = (uint32_t)t->valuedouble;
    size_t n = j.fichier.size();
    // une entree incomplete est ignoree, les autres restent
    if (!safeName(j.id, 32) || !safeName(j.fichier, 48) || n < 4 || j.fichier.compare(n - 3, 3, ".fw") ||
        j.url.compare(0, 8, "https://") || j.sha256.size() != 64 || !j.taille)
      continue;
    if (j.nom.empty()) j.nom = j.id;
    out.push_back(j);
  }
  cJSON_Delete(root);
  return err;
}

static std::string verPath(const std::string& root, const Jeu& j) { return root + "/odroid/launcher/" + j.id + ".ver"; }

void jeuEtat(const std::string& root, Jeu& j) {
  struct stat st;
  j.etat = Jeu::NOUVEAU;
  if (stat((root + "/odroid/firmware/" + j.fichier).c_str(), &st)) return;
  j.etat = Jeu::MISE_A_JOUR;
  char s[65] = {0};
  if (FILE* f = fopen(verPath(root, j).c_str(), "rb")) {
    size_t n = fread(s, 1, 64, f);
    fclose(f);
    if (n == 64 && j.sha256 == s && (uint32_t)st.st_size == j.taille) j.etat = Jeu::A_JOUR;
  }
}

std::string jeuDownload(Host& host, Jeu& j, const std::function<bool(int)>& progress) {
  const std::string root = host.root(), dest = root + "/odroid/firmware/" + j.fichier, part = root + "/odroid/launcher/telechargement.tmp";
  if (host.freeSpace() < (uint64_t)j.taille + 65536) return "carte SD pleine";
  FILE* f = fopen(part.c_str(), "wb");
  if (!f) return "écriture sur la carte SD impossible";
  Sha256 sha;
  uint32_t got = 0;
  int shown = -1;
  std::string why, err;
  bool ok = host.http(j.url, [&](const uint8_t* d, size_t n, size_t) {
    if (n > j.taille - got) { why = "fichier différent de celui du catalogue"; return false; }
    if (fwrite(d, 1, n, f) != n) { why = "écriture sur la carte SD impossible"; return false; }
    sha.add(d, n);
    got += n;
    int pc = (int)(100ull * got / j.taille);
    if (pc != shown && !progress(shown = pc)) { why = "téléchargement arrêté"; return false; }
    return true;
  }, err);
  bool closed = fclose(f) == 0;
  if (!why.empty()) err = why;
  else if (!ok) err = err.empty() ? "téléchargement interrompu" : err;
  else if (!closed) err = "écriture sur la carte SD impossible";
  else if (got != j.taille || sha.hex() != j.sha256) err = "fichier différent de celui du catalogue";
  else {
    unlink(verPath(root, j).c_str());
    unlink(dest.c_str());   // FAT : rename ne remplace pas un fichier
    if (rename(part.c_str(), dest.c_str())) err = "écriture sur la carte SD impossible";
  }
  if (!err.empty()) {
    unlink(part.c_str());
    return err;
  }
  if (FILE* v = fopen(verPath(root, j).c_str(), "wb")) {
    fprintf(v, "%s\n%s\n", j.sha256.c_str(), j.version.c_str());
    fclose(v);
  }
  j.etat = Jeu::A_JOUR;
  return "";
}
