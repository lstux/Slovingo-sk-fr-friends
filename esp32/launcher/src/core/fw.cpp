#include "fw.h"

#include <stdlib.h>
#include <string.h>

#include <memory>
#include <vector>

#include "hash.h"

namespace {
constexpr char HEADER[] = "ODROIDGO_FIRMWARE_V00_01";
constexpr size_t HEADER_LEN = 24, DESC_LEN = 40, TILE_LEN = TILE_W * TILE_H * 2;
constexpr size_t SECTOR = 4096, BLOCK = 0x10000;
constexpr size_t MAX_PARTS = 20;

struct Part {   // dans le .fw
  uint8_t type, subtype, reserved[2];
  char label[16];
  uint32_t flags, length;
};
static_assert(sizeof(Part) == 28, "format .fw");

struct Entry {   // dans la table de partitions
  uint16_t magic;
  uint8_t type, subtype;
  uint32_t offset, size;
  char label[16];
  uint32_t flags;
};
static_assert(sizeof(Entry) == 32, "format de la table");
constexpr uint16_t MAGIC = 0x50AA;

struct File {
  FILE* f;
  explicit File(const std::string& p) : f(fopen(p.c_str(), "rb")) {}
  ~File() { if (f) fclose(f); }
  bool read(void* d, size_t n) { return fread(d, 1, n, f) == n; }
};

// La table en place : ses entrees jusqu'au launcher compris, et l'adresse ou commencent les jeux.
bool readTable(Host& host, std::vector<Entry>& all, size_t& keep, uint32_t& start) {
  std::vector<Entry> t(TABLE_LEN / sizeof(Entry));
  if (!host.flashRead(TABLE_ADDR, t.data(), TABLE_LEN)) return false;
  all.clear();
  keep = 0;
  for (const Entry& e : t) {
    if (e.magic != MAGIC) break;
    all.push_back(e);
    if (e.type == 0 && e.subtype == 0) {
      keep = all.size();
      start = e.offset + e.size;
    }
  }
  return keep > 0;
}
}  // namespace

const char* fwInfo(const std::string& path, FwInfo& info) {
  File f(path);
  if (!f.f) return "fichier illisible";
  char head[HEADER_LEN], desc[DESC_LEN + 1] = {0};
  if (!f.read(head, HEADER_LEN) || memcmp(head, HEADER, HEADER_LEN)) return "ce n'est pas un .fw ODROID-GO";
  if (!f.read(desc, DESC_LEN) || !f.read(info.tile, TILE_LEN)) return "fichier incomplet";
  info.description = desc;
  if (fseek(f.f, 0, SEEK_END)) return "fichier illisible";
  long size = ftell(f.f);
  if (size < (long)(HEADER_LEN + DESC_LEN + TILE_LEN + sizeof(Part) + 8)) return "fichier incomplet";
  info.size = (uint32_t)size;
  fseek(f.f, size - 4, SEEK_SET);
  return f.read(&info.crc, 4) ? nullptr : "fichier illisible";
}

const char* fwInstall(Host& host, const std::string& path, const Progress& progress) {
  auto info = std::make_unique<FwInfo>();
  if (const char* e = fwInfo(path, *info)) return e;
  File f(path);
  // tampon en memoire interne : la carte SD et la flash y accedent directement
  std::unique_ptr<uint8_t, void (*)(void*)> buf((uint8_t*)malloc(SECTOR), free), old((uint8_t*)malloc(SECTOR), free);
  if (!f.f || !buf || !old) return "pas assez de mémoire";

  // 1. le fichier entier est verifie avant de toucher a la flash
  const uint32_t body = info->size - 4;
  uint32_t crc = 0;
  for (uint32_t o = 0; o < body;) {
    size_t n = body - o < SECTOR ? body - o : SECTOR;
    if (!f.read(buf.get(), n)) return "lecture de la carte SD";
    crc = crc32z(crc, buf.get(), n);
    o += n;
    if (o % BLOCK == 0) progress("Vérification", (int)(100ull * o / body));
  }
  if (crc != info->crc) return "fichier abîmé (somme CRC)";

  std::vector<Entry> table;
  size_t keep;
  uint32_t start;
  if (!readTable(host, table, keep, start)) return "table de partitions illisible";
  table.resize(keep);

  // 2. toutes les partitions sont lues et controlees, toujours sans rien ecrire
  struct Job { uint32_t addr, len; long pos; };
  std::vector<Job> jobs;
  uint32_t addr = start, total = 0, pos = HEADER_LEN + DESC_LEN + TILE_LEN;
  bool app = false;
  while (pos < body) {
    Part p;
    uint32_t len;
    if (body - pos < sizeof p + 4 || fseek(f.f, pos, SEEK_SET) || !f.read(&p, sizeof p) || !f.read(&len, 4)) return "partition incomplète";
    pos += sizeof p + 4;
    if (jobs.size() >= MAX_PARTS || table.size() + 2 > TABLE_LEN / sizeof(Entry)) return "trop de partitions";
    if (p.type == 0xFF || p.length == 0 || p.length % BLOCK) return "partition mal formée";
    if (p.length > FLASH_END - addr) return "trop gros pour la flash";
    if (len > p.length || len > body - pos) return "données plus grandes que la partition";
    if (p.type == 0 && p.subtype == 0x10) {   // ota_0 : l'application qui demarre
      uint8_t magic = 0;
      if (!len || !f.read(&magic, 1) || magic != 0xE9) return "application absente du .fw";
      app = true;
    }
    Entry e = {MAGIC, p.type, p.subtype, addr, p.length, {0}, p.flags};
    memcpy(e.label, p.label, 16);
    table.push_back(e);
    jobs.push_back({addr, len, (long)pos});
    addr += p.length;
    pos += len;
    total += len;
  }
  if (!app) return "application absente du .fw";

  // 3. plus de jeu choisi tant que tout n'est pas ecrit : une coupure ramene au launcher
  host.set("installe", "");
  if (!host.flashErase(OTADATA_ADDR, OTADATA_LEN)) return "effacement de la flash";
  uint32_t done = 0;
  for (const Job& j : jobs) {
    if (fseek(f.f, j.pos, SEEK_SET)) return "lecture de la carte SD";
    uint32_t erased = 0;   // deja efface jusque la
    for (uint32_t o = 0; o < j.len; o += SECTOR) {
      size_t n = j.len - o < SECTOR ? j.len - o : SECTOR;
      if (!f.read(buf.get(), n)) return "lecture de la carte SD";
      memset(buf.get() + n, 0xFF, SECTOR - n);
      // secteur deja bon (mise a jour, meme jeu) : ni effacement ni ecriture, c'est plus rapide et moins d'usure
      if (!host.flashRead(j.addr + o, old.get(), SECTOR)) return "lecture de la flash";
      if (memcmp(buf.get(), old.get(), SECTOR)) {
        if (o >= erased) {   // un bloc entier d'un coup, bien plus rapide que secteur par secteur
          size_t e = (o % BLOCK == 0 && j.len - o > BLOCK) ? BLOCK : SECTOR;
          if (!host.flashErase(j.addr + o, e)) return "effacement de la flash";
          erased = o + e;
        }
        if (!host.flashWrite(j.addr + o, buf.get(), SECTOR)) return "écriture de la flash";
        if (!host.flashRead(j.addr + o, old.get(), SECTOR) || memcmp(buf.get(), old.get(), SECTOR)) return "la flash ne garde pas les données";
      }
      done += n;
      if (o % BLOCK == 0) progress("Installation", (int)(100ull * done / total));
    }
  }

  // 4. la table : les entrees du launcher, celles du jeu, puis la somme MD5 (les applications Arduino l'exigent)
  std::vector<uint8_t> out(SECTOR, 0xFF), now(SECTOR);
  size_t bytes = table.size() * sizeof(Entry);
  memcpy(out.data(), table.data(), bytes);
  out[bytes] = out[bytes + 1] = 0xEB;
  md5(out.data(), bytes, out.data() + bytes + 16);
  if (!host.flashRead(TABLE_ADDR, now.data(), SECTOR)) return "lecture de la flash";
  if (now != out) {
    if (!host.flashErase(TABLE_ADDR, SECTOR) || !host.flashWrite(TABLE_ADDR, out.data(), SECTOR)) return "écriture de la table";
  }
  progress("Installation", 100);
  return nullptr;
}

bool fwSelect(Host& host) {
  std::vector<Entry> table;
  size_t keep;
  uint32_t start;
  if (!readTable(host, table, keep, start)) return false;
  for (const Entry& e : table) {
    if (e.type != 0 || e.subtype != 0x10) continue;
    uint8_t magic = 0;
    if (!host.flashRead(e.offset, &magic, 1) || magic != 0xE9) return false;
    // otadata : numero de sequence 1 -> ota_0, quel que soit le nombre d'emplacements
    struct { uint32_t seq; uint8_t label[20]; uint32_t state, crc; } sel;
    memset(&sel, 0xFF, sizeof sel);
    sel.seq = 1;
    sel.crc = crc32z(0xFFFFFFFF, &sel.seq, 4);
    return host.flashErase(OTADATA_ADDR, OTADATA_LEN) && host.flashWrite(OTADATA_ADDR, &sel, sizeof sel);
  }
  return false;
}
