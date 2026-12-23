// Prouve qu'un niveau se termine : cherche un parcours sans aucun coup recu (recherche en faisceau, sur le
// vrai jeu) et l'ecrit au format des scripts du simulateur. Un bon score ici n'est pas un temps humain.
//
//   make -C sim solve
//   build/solve NIVEAU TAZKE LARGEUR X0 PIED0 [piece] > parcours.txt
//   build/solve 1 0 300 -1 0                      niveau 1, du depart a l'arrivee
//   build/solve 1 0 500 4100 80 piece             depuis (4100, 80) jusqu'a la piece a conviction
//   WALK=1 build/solve ...                        sans jamais courir (bouton B)
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstring>
#include <memory>
#include <unordered_map>
#include <vector>
#include "../src/game/game.h"
struct Node { int parent; uint8_t act; };
struct St { std::unique_ptr<Game> g; Input in; int node; float score; };
int main(int c, char** v) {
  int level = atoi(v[1]); int mode = atoi(v[2]); bool hard = mode == 1; int beam = atoi(v[3]);
  float x0 = atof(v[4]), y0 = atof(v[5]); bool piece = c > 6 && !strcmp(v[6], "piece");
  bool walk = getenv("WALK");
  static Audio audio;
  auto g = std::make_unique<Game>();
  g->selectLevel(level - 1); g->begin(&audio, nullptr); g->selectLevel(level - 1); g->selectHard(hard); if (mode == 2) g->selectEasy(true);
  Input in; std::vector<uint16_t> pre;
  auto step = [&](Game& gg, Input& i, uint16_t b) { i.update(b); gg.step(i); };
  step(*g, in, 0); pre.push_back(0); step(*g, in, BTN_START); pre.push_back(BTN_START);
  if (x0 >= 0) g->debugTeleport(x0, y0);
  while (g->state() != S_PLAY) { step(*g, in, 0); pre.push_back(0); }
  std::vector<uint16_t> acts = walk ? std::vector<uint16_t>{BTN_RIGHT, BTN_RIGHT | BTN_A, BTN_A, 0, BTN_LEFT, BTN_LEFT | BTN_A}
    : std::vector<uint16_t>{BTN_RIGHT | BTN_B, BTN_RIGHT | BTN_B | BTN_A, BTN_RIGHT, BTN_RIGHT | BTN_A, BTN_A, 0, BTN_LEFT | BTN_B, BTN_LEFT | BTN_B | BTN_A};
  float px = 0, py = 0;
  for (int i = 0; i < g->level().nspawns; i++)
    if (g->level().spawns[i].kind == 'D') px = g->level().spawns[i].tx * 16, py = g->level().spawns[i].ty * 16;
  if (level > 1) acts.push_back(BTN_SELECT);   // a partir du niveau 2, on peut changer de personnage
  bool ladders = false;                        // echelles, plaques : il faut HAUT et BAS
  for (int i = 0; i < g->level().nspawns; i++) ladders |= g->level().spawns[i].kind == 'I';
  for (int i = 0; i < g->level().w * g->level().h; i++) ladders |= g->level().tiles[i] == T_LADDER;
  if (ladders) acts.push_back(BTN_UP), acts.push_back(BTN_DOWN);
  bool tall = g->level().h > 20;               // niveau vertical : on avance vers le haut
  std::vector<Node> nodes; nodes.push_back({-1, 0});
  std::vector<St> cur; int hp = g->player().hp;
  cur.push_back({std::move(g), in, 0, 0});
  const int K = 6; float best = 0;
  std::unordered_map<uint64_t, int> seen;
  for (int layer = 0; layer < 2200; layer++) {
    std::vector<St> nx;
    for (auto& s : cur)
      for (size_t a = 0; a < acts.size(); a++) {
        auto h = std::make_unique<Game>(*s.g); Input i = s.in; bool ok = true, done = false;
        for (int k = 0; k < K && !done; k++) {
          step(*h, i, acts[a]);
          if (h->player().hp < hp || h->state() == S_DYING || h->companionDown()) { ok = false; break; }
          if (piece ? h->proof() : h->state() == S_CLEAR) done = true;
        }
        if (!ok) continue;
        const Player& p = h->player();
        int nd = nodes.size(); nodes.push_back({s.node, (uint8_t)a});
        if (done) {
          std::vector<uint16_t> seq; for (int n = nd; n > 0; n = nodes[n].parent) seq.push_back(acts[nodes[n].act]);
          std::reverse(seq.begin(), seq.end());
          printf("# trouve : %.1f s, x=%.0f y=%.0f medovniky=%d\n", (layer + 1) * K / 60.0, p.x, p.y, h->hearts());
          int f = 1; for (auto b : pre) { if (b) printf("%d %d S\n", f, f); f++; }
          for (auto b : seq) { char t[9] = "", *q = t; if (b & BTN_LEFT) *q++ = 'L'; if (b & BTN_RIGHT) *q++ = 'R'; if (b & BTN_A) *q++ = 'A'; if (b & BTN_B) *q++ = 'B'; if (b & BTN_SELECT) *q++ = 'E'; if (b & BTN_UP) *q++ = 'U'; if (b & BTN_DOWN) *q++ = 'D'; *q = 0;
            if (*t) printf("%d %d %s\n", f, f + K - 1, t); f += K; }
          printf("# fin %d\n", f); return 0;
        }
        // une case d'etat n'est gardee que quelques fois, a des moments differents (trams, ennemis)
        int n; const Entity* e = h->entities(n); int tram = 0;
        if (p.riding >= 0) tram = 1 + (int)(p.x - e[p.riding].x) / 12;
        for (int j = 0; j < n; j++) if (e[j].type == E_MATO && e[j].timer > 0) tram = 32 + e[j].timer / 6 + ((acts[a] & BTN_A) ? 8 : 0);   // il attend d'etre lance, A tenu ou non
        uint64_t key = ((uint64_t)(int)(p.x / 10) << 42) | ((uint64_t)(int)((p.y + 200) / 10) << 28) | ((uint64_t)(int)(p.vx * 1.5 + 10) << 20) | ((uint64_t)(p.vy > 0) << 16) | ((uint64_t)h->rabbit() << 3) | ((uint64_t)tram << 4) | p.onGround;
        key = key * 1000003 + layer / 8;
        if (seen[key]++ >= 2) continue;
        float sc = piece ? -hypotf(p.x - px, (p.y - py) * 1.5f) : tall ? -p.y : p.x;
        nx.push_back({std::move(h), i, nd, sc});
      }
    if (nx.empty()) { printf("# bloque : plus loin %.0f (case %.0f)\n", best, best / 16); return 1; }
    // faisceau varie : au plus N etats par tranche de 48 px
    std::sort(nx.begin(), nx.end(), [](const St& a, const St& b) { return a.score > b.score; });
    cur.clear(); std::unordered_map<int, int> per;
    for (auto& s : nx) { int k = (int)(s.g->player().x / 48) * 400 + (int)((s.g->player().y + 200) / 32);
      if (per[k]++ < std::max(6, beam / 12)) cur.push_back(std::move(s)); if ((int)cur.size() >= beam) break; }
    for (auto& s : cur) best = std::max(best, tall ? s.g->level().pixelH() - s.g->player().y : s.g->player().x);
    if (layer % 60 == 0) fprintf(stderr, "couche %d, %zu etats, x max %.0f (case %.0f)\n", layer, cur.size(), best, best / 16);
  }
  printf("# non trouve, plus loin case %.0f\n", best / 16); return 1;
}
