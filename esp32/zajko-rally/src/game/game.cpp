#include "game.h"
#include <math.h>
#include <stdio.h>
#include <string.h>
static constexpr uint16_t INK = rgb(20, 38, 46), PAPER = rgb(255, 253, 244), RED = rgb(200, 50, 42), GREY = rgb(62, 78, 86), GOLD = rgb(245, 198, 60), WHITE = 0xFFFF, NIGHT = rgb(23, 38, 46), MINT = rgb(207, 230, 218), ORANGE = rgb(240, 168, 48);
static constexpr float DT = 1 / 60.0f;
struct Line { uint8_t face; const char *sk, *fr; };
static const struct { int n; Line l[3]; } GAB[] = {
  {2, {{0, "Ideme na to!", "On y va !"}, {1, "Počúvam ťa, Andrea.", "Je t'écoute, Andrea."}}},
  {2, {{3, "Au! To bolelo.", "Aïe ! Ça fait mal."}, {3, "Nič sa nestalo!", "Il ne s'est rien passé !"}}},
  {2, {{4, "Ups. Prepáč.", "Oups. Pardon."}, {4, "To bola skratka.", "C'était un raccourci."}}},
  {2, {{2, "Videli ste to?", "Vous avez vu ça ?"}, {7, "Som majster!", "Je suis un champion !"}}},
  {1, {{5, "Letíme!", "On vole !"}}}, {1, {{4, "To nič nie je.", "Ce n'est rien."}}},
  {3, {{2, "Rýchlejšie to nejde!", "Elle ne va pas plus vite !"}, {7, "Rozumiem všetko. Skoro.", "Je comprends tout. Presque."}, {0, "Dobrá pesnička!", "Bonne chanson !"}}},
  {1, {{7, "Dokázali sme to!", "On a réussi !"}}},
  {1, {{5, "Kde je asfalt?", "Où est l'asphalte ?"}}}, {1, {{5, "Toto je cesta?", "C'est une route, ça ?"}}}, {1, {{4, "Auto umyjem zajtra.", "Je laverai la voiture demain."}}}, {1, {{6, "Trasú sa mi zuby!", "J'ai les dents qui tremblent !"}}}};
enum { G_START, G_CRASH, G_RESET, G_DRIFT, G_JUMP, G_SCRAPE, G_FAST, G_FINISH, G_SURF };
static const char* const HIT_SK[4] = {"To bol strom.", "To bola skala.", "To bola slama.", "To bola značka."};
static const char* const HIT_FR[4] = {"C'était un arbre.", "C'était un rocher.", "C'était de la paille.", "C'était un panneau."};
static const char* const CNT[4] = {"Štart!", "Jeden", "Dva", "Tri"}; static const char* const CNT_FR[4] = {"Partez !", "un", "deux", "trois"};
static const char* const VOLS[5] = {"vypnutý", "1", "2", "3", "4"};

void Game::time(char* o, float t) { int d = (int)(t * 10 + .5f); snprintf(o, 16, "%d:%02d.%d", d / 600, d / 10 % 60, d % 10); }
void Game::keep() { sv.volume = (uint8_t)au->volume(); if (store) store->save(sv); }
void Game::begin(Audio* a, Storage* st) {
  au = a; store = st; if (!st || !st->load(sv) || (sv.magic != 0x5A524C59 && sv.magic != 0x5A524C5A)) { memset(&sv, 0, sizeof sv); sv.magic = 0x5A524C5A; sv.volume = 2; sv.radio = 1; sv.motor = 1; }
  if (sv.magic == 0x5A524C59) { sv.magic = 0x5A524C5A; for (int m = 0; m < 3; m++) { sv.best[3][m] = sv.best[0][m]; sv.best[0][m] = 0; } sv.stage = 3; }   // la premiere version n'avait que les Tatras
  if (sv.mode > 2) sv.mode = 0; if (sv.stage >= NUM_STAGES) sv.stage = 0; for (uint8_t& q : sv.on) if (q > 16) q = 0; tune(); au->setVolume(sv.volume); view.load(&STAGES[sv.stage]); sim.begin(&STAGES[sv.stage], sv.mode, fx);
}
void Game::song(int id) { cur = id; if (sv.radio) { au->radio(id); songT = 3.5f; } else au->radio(-1); }
// ---------------------------------------------------------------- l'atelier de Marek
static const Line HELLO[] = {{0, "Vitaj u Mareka!", "Bienvenue chez Marek !"}, {0, "Už nerobím v datacentre. Tu je veselšie.", "Je ne travaille plus au datacentre. Ici, c'est plus gai."}, {5, "Mám štyri deti. Viem, čo auto potrebuje.", "J'ai quatre enfants. Je sais de quoi une voiture a besoin."},
  {1, "Pre teba špeciálna cena.", "Pour toi, prix spécial."}, {5, "Auto je pekné, ale chýba mu štýl.", "Elle est jolie, cette voiture, mais elle manque de style."}, {2, "Garancia do prvej zákruty.", "Garantie jusqu'au premier virage."}};
static const char* const SLOT_SK[4] = {"Strecha", "Vnútro", "Zadok", "Motor a kolesá"}; static const char* const SLOT_FR[4] = {"le toit", "l'intérieur", "l'arrière", "moteur et roues"};
static const char* const FX_FR[FX_N] = {"accél.", "vitesse", "tenue", "freins", "dérapage", "direction", "terrain", "poids"};
static int itemAt(int slot, int n) { for (int i = 0; i < 16; i++) if (ITEMS[i].slot == slot && n-- == 0) return i; return 0; }
void Game::tune() {   // les effets des accessoires montes se multiplient
  for (float& x : fx) x = 1;
  for (int s = 0; s < 4; s++) if (sv.on[s] && sv.on[s] <= 16) for (int k = 0; k < FX_N; k++) fx[k] *= ITEMS[sv.on[s] - 1].fx[k];
  view.worn[0] = sv.on[0] ? ITEMS[sv.on[0] - 1].cell : -1; view.worn[1] = sv.on[2] ? ITEMS[sv.on[2] - 1].cell : -1;
}
void Game::bossSay(int f, const char* sk, const char* fr) { boss = f; bossSk = sk; bossFr = fr; }
void Game::openGarage(State from) { back = from; state = GARAGE_; slot_ = col = 0; au->radio(-1); const Line& l = HELLO[clock % 6]; bossSay(l.face, l.sk, l.fr); }
void Game::garage(const Input& in) {
  if (in.hit(BTN_B) || in.hit(BTN_START)) { state = back; menu = back == TITLE ? 2 : 0; au->play(SFX_MENU); return; }
  int dy = (in.hit(BTN_DOWN) ? 1 : 0) - (in.hit(BTN_UP) ? 1 : 0), dx = (in.hit(BTN_RIGHT) ? 1 : 0) - (in.hit(BTN_LEFT) ? 1 : 0);
  if (dy || dx) { slot_ = (slot_ + 4 + dy) % 4; col = (col + 4 + dx) % 4; au->play(SFX_MENU); }
  if (!in.hit(BTN_A)) return;
  int i = itemAt(slot_, col); const Item& t = ITEMS[i]; static const uint8_t HAPPY[4] = {1, 2, 3, 7};
  if (sv.on[slot_] == i + 1) { sv.on[slot_] = 0; bossSay(4, "Dolu? Škoda. Také pekné...", "On l'enlève ? Dommage. Si joli..."); au->play(SFX_MENU); }
  else if (sv.own >> i & 1) { sv.on[slot_] = (uint8_t)(i + 1); bossSay(5, "Hotovo! Ako nové.", "Et voilà ! Comme neuf."); au->play(SFX_SHIFT); }
  else if (sv.coins >= t.price) { sv.coins -= t.price; sv.own |= (uint16_t)(1 << i); sv.on[slot_] = (uint8_t)(i + 1); bossSay(HAPPY[clock % 4], t.saySk, t.sayFr); au->play(SFX_BUY); }
  else { bossSay(6, "Nemáš dosť šišiek, kamarát.", "Tu n'as pas assez de pommes de pin, mon ami."); au->play(SFX_NO); return; }
  tune(); keep();
}
void Game::drawGarage(Band& b) {
  char s[72], l[4][72]; b.pic(GARAGE, PALS[PAL_GARAGE], 0, 0); b.shade(0, 0, 320, 20); b.text(font_mid, 8, 0, "U Mareka", GOLD); b.text(font_small, 86, 4, "l'atelier", WHITE);
  snprintf(s, sizeof s, "%d", sv.coins); int w = textWidth(font_mid, s); b.text(font_mid, 312 - w, 0, s, GOLD); b.pic(PICS[P_i_siska], PALS[PAL_UI], 293 - w, 2);
  // Marek et sa bulle
  const Pic& m = SHOP[boss]; b.pic(m, PALS[PAL_SHOP], 270 - m.w / 2, 110 - m.h);
  if (b.y0 < 110) { int n = wrap(font_mid, bossSk, 194, l, 3), h = 12 + n * 16; char f[3][72]; int k = sv.subs ? 0 : wrap(font_small, bossFr, 194, f, 3); h += k * 12; int y = 64 - h / 2; if (y < 24) y = 24; b.round(6, y, 212, h, PAPER, INK); for (int i = 0; i < 6; i++) b.rect(216, y + h / 2 - 5 + i, 8 - i, 1, i ? PAPER : INK); for (int i = 0; i < n; i++) b.text(font_mid, 15, y + 3 + i * 16, l[i], INK); for (int i = 0; i < k; i++) b.text(font_small, 15, y + 7 + n * 16 + i * 12, f[i], GREY); }
  // l'emplacement, et ses quatre accessoires
  b.rect(0, 110, 320, 17, NIGHT); snprintf(s, sizeof s, "%s", SLOT_SK[slot_]); b.text(font_mid, 8, 109, s, WHITE); b.text(font_small, 14 + textWidth(font_mid, s), 113, SLOT_FR[slot_], rgb(170, 190, 196)); snprintf(s, sizeof s, "haut / bas  %d/4", slot_ + 1); b.text(font_small, 312 - textWidth(font_small, s), 113, s, GOLD);
  for (int c = 0; c < 4; c++) {
    int i = itemAt(slot_, c), x = 4 + c * 79, y = 130; bool worn = sv.on[slot_] == i + 1, own = sv.own >> i & 1; b.round(x, y, 75, 58, worn ? rgb(196, 232, 190) : own ? rgb(224, 234, 236) : PAPER, c == col ? RED : INK); if (c == col) b.rect(x + 6, y + 56, 63, 2, RED);
    const Pic& p = SHOP[8 + i]; b.pic(p, PALS[PAL_SHOP], x + 38 - p.w / 2, y + 22 - p.h / 2 + 1);
    if (worn || own) b.center(font_small, x + 38, y + 43, worn ? "monté" : "à toi", worn ? rgb(30, 110, 50) : GREY); else { snprintf(s, sizeof s, "%d", ITEMS[i].price); int q = textWidth(font_small, s); b.pic(PICS[P_i_siska], PALS[PAL_UI], x + 28 - q / 2, y + 41); b.text(font_small, x + 46 - q / 2, y + 43, s, sv.coins >= ITEMS[i].price ? INK : RED); }
  }
  // la fiche
  const Item& t = ITEMS[itemAt(slot_, col)]; int id = itemAt(slot_, col); b.rect(0, 191, 320, 49, NIGHT); b.text(font_mid, 8, 190, t.sk, WHITE); b.text(font_small, 8, 208, t.fr, rgb(170, 190, 196)); int x = 8;
  for (int k = 0; k < FX_N; k++) if (t.fx[k] != 1) { bool good = k == FX_MASS ? t.fx[k] < 1 : t.fx[k] > 1; snprintf(s, sizeof s, "%s %s%d %%", FX_FR[k], t.fx[k] > 1 ? "+" : "-", (int)(fabsf(t.fx[k] - 1) * 100 + .5f)); b.text(font_small, x, 223, s, good ? rgb(140, 224, 140) : rgb(255, 160, 130)); x += textWidth(font_small, s) + 12; }
  const char* a = sv.on[slot_] == id + 1 ? "A : enlever" : sv.own >> id & 1 ? "A : monter" : "A : acheter"; b.text(font_small, 312 - textWidth(font_small, a), 208, a, GOLD); b.text(font_small, 312 - textWidth(font_small, "B : retour"), 223, "B : retour", GOLD);
}

void Game::pick(int step) { sv.stage = (uint8_t)((sv.stage + NUM_STAGES + step) % NUM_STAGES); view.load(&STAGES[sv.stage]); sim.begin(&STAGES[sv.stage], sv.mode, fx); }
int Game::medalOf(int s) const { float b = 0; for (float x : sv.best[s]) if (x > 0 && (b <= 0 || x < b)) b = x; return b <= 0 ? -1 : b <= STAGES[s].gold ? 0 : b <= STAGES[s].silver ? 1 : 2; }
void Game::hear(const char* sk, const char* fr) { for (int i = 0; i < nHeard; i++) if (!strcmp(heard[i][0], sk)) return; if (nHeard < 56) { heard[nHeard][0] = sk; heard[nHeard++][1] = fr; } }
void Game::say(int f, const char* sk, const char* fr, float t) { sayFace = f; saySk = sk; sayFr = fr; sayT = t; hear(sk, fr); }
void Game::gab(int k, bool now) { if (!now && gabWait > 0) return; const Line& l = GAB[k].l[gabN++ % GAB[k].n]; say(l.face, l.sk, l.fr, 2.8f); gabWait = 9; }
void Game::noteShow(const Note& n) {
  note = n; noteT = n.level ? 3.6f : 2.6f; nn = wrap(font_mid, n.sk, 204, nl, 2); face_ = n.level >= 3 || n.icon == 3 ? 1 : n.icon == 2 && !n.level ? 2 : 0;
  au->play(n.level >= 3 || (n.icon == 3 && !n.level) ? SFX_SHARP : SFX_NOTE); hear(n.sk, n.fr);
}
void Game::start() {
  const Stage* t = &STAGES[sv.stage]; sim.begin(t, sv.mode, fx); view.load(t); nHeard = 0; noteT = sayT = placeT = gabWait = driftT = fastT = 0; zone_ = -1; placeI = talkI = 0; kids = false; face_ = 0; gear = 0; rpm = 850; loud = 0; state = RACE; state = ::COUNT; count = 3.4f; song(t->song); keep();
}
void Game::events() {
  for (int i = 0; i < sim.nEv; i++) {
    const Event& e = sim.ev[i];
    switch (e.type) {
      case E_NOTE: noteShow(e.note); break;
      case E_CRASH: au->play(SFX_CRASH); face_ = 3; gabN++; say(3, HIT_SK[e.what & 3], HIT_FR[e.what & 3], 2.8f); gabWait = 6; view.puff(sim, 6, 1.6f, 0); break;
      case E_RESET: face_ = 3; gab(G_RESET, true); break;
      case E_JUMP: gab(G_JUMP, false); break;
      case E_LAND: au->play(SFX_LAND); view.puff(sim, 4, 1.1f, 0); break;
      case E_SCRAPE: au->play(SFX_SCRAPE); view.puff(sim, 2, .9f, 6); if (e.hard > .2f) gab(G_SCRAPE, false); break;
      case E_FINISH: {
        float& b = sv.best[sv.stage][sv.mode]; float t = roundf(e.hard * 10) / 10; record = b > 0 && t < b; if (b <= 0 || t < b) b = t; medal = t <= sim.t->gold ? 0 : t <= sim.t->silver ? 1 : 2; endT = 2.4f; au->play(SFX_WIN); won = (medal == 0 ? 5 : medal == 1 ? 3 : 2) + (sim.crashes + sim.resets ? 0 : 1); if (sv.coins < 9999) sv.coins = (uint16_t)(sv.coins + won); gab(G_FINISH, true); keep(); break; }
      default: break;
    }
  }
  sim.nEv = 0;
}
void Game::gabTick(float dt) {
  gabWait -= dt; const Zone* q = sim.zoneAt(sim.s); int z = q && sim.s > q->a + 25 ? q->type : -1; if (z != zone_) { zone_ = z; if (z >= 0) gab(G_SURF + z, false); }
  if (sim.drift) driftT += dt; else { if (driftT > 1.1f && sim.crashT <= 0) gab(G_DRIFT, false); driftT = 0; }
  fastT = sim.v > sim.vmax * .86f && !sim.drift ? fastT + dt : 0; if (fastT > 7 && gabWait < -5) { gab(G_FAST, false); fastT = 0; }
}
// la boite de vitesses du jeu web : cinq rapports, on retrograde en virage et en cote, et le bruit s'efface a vitesse constante
void Game::motor(float dt) {
  static const float TOPS[5] = {.24f, .44f, .64f, .84f, 1.1f}, RATIO[5] = {.27f, .47f, .68f, .92f, 1.12f}; const float IDLE = 850, MAX = 5600;
  bool on = (state == RACE || state == ::COUNT); if (!on || !sv.motor) { au->motor(850, 0, 0, 0); if (!on) return; }
  float r = sim.v / sim.vmax, climb = sim.at(sim.t->G, sim.s), bend = sim.at(sim.t->K, sim.s + sim.v * .35f); bool work = climb > .022f || fabsf(bend) > .0042f, loose = sim.zone && sim.zone->type != 3; mt += dt; held += dt;
  auto down = [&](int n) { gear = n; shift = .12f; held = 0; calm = 0; };
  if (shift > 0) shift -= dt;
  else if (gear < 4 && r > TOPS[gear] * .97f && !(gear == 3 && work && r < 1.06f) && (held > .9f || gear < 3)) { gear++; shift = .16f; held = 0; calm = 0; if (sv.motor) au->play(SFX_SHIFT); }
  else if (gear && r < TOPS[gear - 1] * .8f) down(gear - 1);
  else if (gear == 4 && work && r < 1.06f && r > .5f && held > 1.3f) down(3);
  float want = sim.v < 1.5f ? IDLE + gasNow * 3300 : fmaxf(IDLE, 700 + r / RATIO[gear] * (MAX - 900)) + (loose ? gasNow * 350 : 0); want *= 1 - fmaxf(-.05f, fminf(.06f, climb * .7f)) + .014f * sinf(mt * 1.3f) + .01f * sinf(mt * 3.1f);
  if (sim.air) want = fminf(MAX + 500, want + 500 + gasNow * 1500);
  float old = rpm; rpm += (fminf(MAX + 500, want) - rpm) * fminf(1, dt * (shift > 0 ? 14 : sim.v < 1.5f ? 6 : 11));
  calm = fabsf(rpm - old) < 6 && !sim.drift ? calm + dt : fmaxf(0, calm - dt * 4);
  float w = shift > 0 ? .35f : gasNow > 0 ? 1 - .5f * fminf(1, calm / 2.5f) : .45f; loud += (w - loud) * fminf(1, dt * 12);
  if (sv.motor) au->motor(rpm, loud, sim.air ? 0 : sim.drift ? (loose ? .25f : .8f) * fminf(1, fabsf(sim.slip) * 2.5f) : view.braking && sim.v > 18 && !loose ? .25f : 0, sim.air ? 0 : (sim.off ? .8f : loose ? .7f : sim.drift ? .15f : sim.zone ? .35f : sim.t->rain ? .3f : 0) * fminf(1, sim.v / 20));
}

void Game::step(const Input& in) {
  clock++;
  if (in.hit(BTN_VOLUME)) { au->setVolume((au->volume() + 1) % 5); au->play(SFX_MENU); keep(); songT = -2.2f; }
  if (au->songEnded() && state != TITLE) song((cur + 1) % NUM_SONGS);
  if (noteT > 0) noteT -= DT; if (sayT > 0) sayT -= DT; if (placeT > 0) placeT -= DT; if (songT > 0) songT = fmaxf(0, songT - DT); else if (songT < 0) songT = fminf(0, songT + DT);
  au->duck(noteT > 1.6f);
  auto drive = [&]() {
    Drive d; d.steer = (in.down(BTN_LEFT) ? 1.f : 0.f) - (in.down(BTN_RIGHT) ? 1.f : 0.f); d.brake = in.down(BTN_DOWN) ? 1 : 0; d.hand = in.down(BTN_B) ? 1 : 0; d.gas = !d.brake && (sv.autoGas || in.down(BTN_A) || in.down(BTN_UP)) ? 1 : 0; return pilot ? pilot(sim) : d; };
  if (state == TITLE) {
    const int N = 7; if (in.hit(BTN_UP)) menu = (menu + N - 1) % N, au->play(SFX_MENU); if (in.hit(BTN_DOWN)) menu = (menu + 1) % N, au->play(SFX_MENU);
    int s = (in.hit(BTN_RIGHT) ? 1 : 0) - (in.hit(BTN_LEFT) ? 1 : 0); bool ok = in.hit(BTN_A) || in.hit(BTN_START); if (ok && menu && !in.hit(BTN_START)) s = 1, ok = false;
    if (s) { if (menu == 2) { openGarage(TITLE); return; }
      if (menu == 1) pick(s); else if (menu == 3) sv.mode = (sv.mode + 3 + s) % 3; else if (menu == 4) sv.autoGas ^= 1; else if (menu == 5) sv.subs ^= 1; else if (menu == 6) sv.motor ^= 1; if (menu) { au->play(SFX_MENU); keep(); } }
    if (in.hit(BTN_SELECT)) fps = !fps; if (ok) start(); return;
  }
  if (state == ::COUNT) {
    int a = (int)ceilf(count); count -= DT; int b = (int)ceilf(count); gasNow = drive().gas; if (b != a && b >= 0 && b < 4) au->play(b ? SFX_COUNT3 : SFX_GO);
    if (count <= 0) { state = RACE; sim.running = true; if (sv.on[3] && ITEMS[sv.on[3] - 1].fx[FX_ACC] > 1.1f) au->play(SFX_WIN); boost = 0; } motor(DT); return;   // la cassette : une fanfare au depart
  }
  if (state == RACE) {
    if (sim.time < .8f && sim.time + DT >= .8f) gab(G_START, true);   // apres le « Štart! »
    if (in.hit(BTN_START) && !sim.done) { state = PAUSE; menu = 0; au->motor(850, 0, 0, 0); return; }
    if (in.hit(BTN_SELECT)) { au->play(SFX_MENU); if (!sv.radio) { sv.radio = 1; song(sim.t->song); } else { int n = (cur + 1) % NUM_SONGS; if (n == sim.t->song) { sv.radio = 0; au->radio(-1); songT = 3; } else song(n); } }
    Drive d = drive(); view.braking = d.brake > 0 && !sim.done; gasNow = sim.done ? 0 : d.gas; if (!sim.done) gabTick(DT);
    if (view.worn[1] == 5) { if (gasNow > 0) boost = fminf(1, boost + DT * .9f); else { if (boost > .5f) au->play(SFX_TURBO); boost = 0; } }   // la glaciere turbo : « pschhh » quand on lache les gaz
    sim.step(DT, d); events(); motor(DT);
    if (placeI < sim.t->nPlace && sim.s > sim.t->place[placeI].s) { placeI++; placeT = 4.2f; }
    if (talkI < sim.t->nTalk && sim.s > sim.t->talk[talkI].s) { const Talk& w = sim.t->talk[talkI++]; say(w.face, w.sk, w.fr, 3.2f); gabWait = fmaxf(gabWait, 5); }
    if (!kids && sim.s > sim.t->len * .52f) { kids = true; say(21, "Už sme tam?", "On est arrivés ?", 3); gabWait = fmaxf(gabWait, 4); }
    if (sim.done && (endT -= DT) <= 0) { state = END; au->motor(850, 0, 0, 0); hear(medal == 0 ? "Zlatý čas!" : medal == 1 ? "Výborne!" : "Pomaly ďalej zájdeš.", medal == 0 ? "Temps en or !" : medal == 1 ? "Excellent !" : "Qui va lentement va loin."); }
    return;
  }
  if (state == PAUSE) {
    if (in.hit(BTN_UP) || in.hit(BTN_DOWN)) { menu = (menu + (in.hit(BTN_DOWN) ? 1 : 2)) % 3; au->play(SFX_MENU); }
    if (in.hit(BTN_START)) state = RACE; else if (in.hit(BTN_A)) { if (menu == 0) state = RACE; else if (menu == 1) start(); else { state = TITLE; menu = 0; au->radio(-1); } } return;
  }
  if (state == END) { if (in.hit(BTN_A) || in.hit(BTN_START)) start(); else if (in.hit(BTN_LEFT)) openGarage(END); else if (in.hit(BTN_RIGHT)) { pick(1); start(); } else if (in.hit(BTN_B)) { state = TITLE; menu = 0; au->radio(-1); } else if (in.hit(BTN_DOWN) || in.hit(BTN_SELECT)) { state = WORDS; scroll = 0; } return; }
  if (state == GARAGE_) { garage(in); return; }
  if (state == WORDS) { if (in.hit(BTN_DOWN) && scroll + 5 < nHeard) scroll += 5; if (in.hit(BTN_UP)) scroll = scroll >= 5 ? scroll - 5 : 0; if (in.hit(BTN_A) || in.hit(BTN_B) || in.hit(BTN_START)) state = END; }
}

void Game::frame(float dt) {
  if (state == TITLE || state == WORDS || state == GARAGE_) return;
  // si la console n'arrive pas a suivre, on allege le decor lointain
  if (state == RACE) { slowT += dt; if (slowT > 1.5f) { slowT = 0; if (ms_ > 42 && view.detail < 2) view.detail++; else if (ms_ < 31 && view.detail > 0) view.detail--; } }
  view.prepare(sim, state == RACE || state == ::COUNT ? dt : 0, state != RACE);
}

void Game::panel(Band& b) {
  if (state == ::COUNT || noteT > 0) {
    bool cd = state == ::COUNT, two = !cd && nn > 1, hard = !cd && note.level >= 3; int h = cd ? 48 : two ? 58 : 48; const char* fr = cd ? "Prêt ?" : sv.subs ? "" : note.fr;
    if (b.y0 < 6 + h) {
      b.round(8, 6, 304, h, hard ? rgb(255, 238, 230) : PAPER, hard ? RED : INK); b.rect(14, 10, 48, h - 8, MINT); const Pic& p = PICS[P_andrea_0 + face_]; b.pic(p, PALS[PAL_UI], 38 - p.w / 2, 6 + h - 4 - p.h);
      int ic = cd ? P_i_flat : note.level ? P_i_t1 + (note.level - 1) * 2 + (note.dir < 0 ? 1 : 0) : note.icon == 0 ? P_i_crest : note.icon == 1 ? P_i_flat : note.icon == 2 ? P_i_finish : P_i_surf; b.pic(PICS[ic], PALS[PAL_UI], 67, 6 + (h - 28) / 2);
      if (cd) { b.text(font_big, 102, 9, "Pripravený?", INK); b.text(font_small, 102, 33, sv.subs ? "" : fr, GREY); }
      else if (two) { b.text(font_mid, 102, 8, nl[0], INK); b.text(font_mid, 102, 25, nl[1], INK); int w = textWidth(font_small, fr); b.text(font_small, w > 204 ? 306 - w : 102, 46, fr, GREY); }
      else { bool big = textWidth(font_big, nl[0]) <= 204; b.text(big ? font_big : font_mid, 102, big ? (*fr ? 8 : 16) : *fr ? 11 : 19, nl[0], INK); b.text(font_small, 102, 34, fr, GREY); }
    }
  }
  int top = noteT > 0 || state == ::COUNT ? 70 : 12;
  if (sayT > 0) {
    float in = sayT > 2.65f && sayT <= 2.8f ? (2.8f - sayT) / .15f : sayT < .15f ? sayT / .15f : 1; int off = (int)((1 - fminf(1, fmaxf(0, in))) * 210); const char* fr = sv.subs ? "" : sayFr; int w = textWidth(font_mid, saySk), w2 = textWidth(font_small, fr); if (w2 > w) w = w2; w += 18;
    bubW = w + (sayFace < 0 ? 0 : 58); int px = 316 - 54 + off, bx = (sayFace < 0 ? 316 : px - 4 + 0) - w + (sayFace < 0 ? off : 0), h = *fr ? 36 : 24; if (b.y0 + b.h > top && b.y0 < top + 52) {
      if (sayFace >= 0) { bool kd = sayFace >= 20 && sayFace < 22; b.round(px, top, 52, 50, sayFace < 10 ? ORANGE : sayFace < 20 ? MINT : PAPER, WHITE); const Pic& p = PICS[sayFace < 10 ? P_gab_0 + sayFace : sayFace < 20 ? P_andrea_0 : kd ? P_kid_fox + sayFace - 20 : P_i_flat]; b.pic(p, PALS[PAL_UI], px + 26 - p.w / 2, top + (sayFace == 22 ? 39 : kd ? 47 : 48) - p.h); }
      int by = top + (sayFace < 0 ? 0 : (50 - h) / 2); b.round(bx, by, w, h, PAPER, INK); b.text(font_mid, bx + 9, by + 2, saySk, INK); b.text(font_small, bx + 9, by + 20, fr, GREY); }
  }
  if (placeT > 0 && placeI) { const Place& p = sim.t->place[placeI - 1]; float k = placeT > 4 ? (4.2f - placeT) / .2f : placeT < .2f ? placeT / .2f : 1; int w = textWidth(font_mid, p.sk), w2 = textWidth(font_small, p.fr); if (w2 > w) w = w2; w += 16; int x = 4 - (int)((1 - k) * (w + 8)), y = sayT > 0 && w + bubW > 306 ? top + 56 : top; if (b.y0 < y + 38 && b.y0 + b.h > y) { b.round(x, y, w, 37, rgb(0xf5, 0xc4, 0x2e), INK); b.text(font_mid, x + 8, y + 2, p.sk, INK); b.text(font_small, x + 8, y + 20, p.fr, INK); } }
}
void Game::hud(Band& b) {
  char s[40]; if (b.y0 == 0) { b.rect(0, 0, 320, 3, rgb(30, 50, 60)); b.rect(0, 0, (int)(320 * fminf(1, sim.s / sim.t->finish)), 3, GOLD); }
  if (b.y0 + b.h > 208) {
    snprintf(s, sizeof s, "%d", (int)(sim.v * 3.6f + .5f)); int w = textWidth(font_title, s); b.text(font_title, 58 - w, 203, s, WHITE, INK); b.text(font_small, 62, 221, "km/h", WHITE, INK);
    time(s, sim.time); b.text(font_big, 312 - textWidth(font_big, s), 211, s, WHITE, INK);
    if (fps) { snprintf(s, sizeof s, "%d img/s  %d%s", (int)(1000 / ms_ + .5f), view.items(), view.detail ? view.detail > 1 ? " --" : " -" : ""); b.text(font_small, 8, 192, s, WHITE, INK); }
    if (songT != 0) { if (songT < 0) snprintf(s, sizeof s, "Zvuk: %s", VOLS[au->volume()]); else if (sv.radio) snprintf(s, sizeof s, "Rádio Zajko: %s", SONGS[cur].sk); else snprintf(s, sizeof s, "Rádio je vypnuté."); b.text(font_small, 312 - textWidth(font_small, s), 197, s, GOLD, INK); }
  }
}
void Game::title(Band& b) {
  b.pic(COVER, PALS[PAL_TITLE], 0, 0); b.rect(0, 204, 320, 36, rgb(40, 60, 50)); const Stage& t = STAGES[sv.stage]; char s[64], q[16];
  b.center(font_title, 160, 2, "Zajko Rally", WHITE, INK); if (b.y0 + b.h > 116) {
    b.shade(0, 118, 320, 122); b.shade(0, 118, 320, 122); snprintf(s, sizeof s, "%d/%d  %s – %s", sv.stage + 1, NUM_STAGES, t.from, t.to); b.center(font_small, 160, 120, s, GOLD, INK);
    int md = medalOf(sv.stage); if (md >= 0) b.pic(PICS[P_i_m0 + md], PALS[PAL_UI], 284, 88);
    const char* L[7] = {"Štart!", "Trať", "Dielňa", "Obtiažnosť", "Plyn", "Titulky", "Motor"}; const char* F[7] = {"partir", "spéciale", "l'atelier de Marek", "difficulté", "accélérer", "sous-titres", "bruit du moteur"}; char cn[24]; snprintf(cn, sizeof cn, "%d šišiek", sv.coins); const char* V[7] = {"", t.name, cn, MODES[sv.mode].sk, sv.autoGas ? "sám (tout seul)" : "tlačidlo A", sv.subs ? "SK" : "SK + FR", sv.motor ? "áno" : "nie"};
    for (int i = 0; i < 7; i++) { int y = 132 + i * 13; bool on = i == menu; if (on) b.rect(10, y, 300, 14, GOLD); b.text(font_mid, 18, y - 2, L[i], on ? INK : WHITE); b.text(font_small, 24 + textWidth(font_mid, L[i]), y + 2, F[i], on ? rgb(110, 86, 20) : rgb(170, 190, 196)); if (i) { snprintf(s, sizeof s, on && i != 2 ? "‹ %s ›" : "%s", V[i]); b.text(font_mid, 304 - textWidth(font_mid, s), y - 2, s, on ? INK : WHITE); } }
    float best = sv.best[sv.stage][sv.mode]; time(q, best > 0 ? best : t.gold); snprintf(s, sizeof s, best > 0 ? "Rekord: %s" : "Zlatý čas: %s", q); b.text(font_small, 10, 226, s, WHITE); snprintf(s, sizeof s, "Zvuk: %s (VOLUME)", VOLS[au->volume()]); b.text(font_small, 310 - textWidth(font_small, s), 226, s, WHITE);
  }
}
void Game::renderBand(Band& b) {
  char s[64], q[16];
  if (state == TITLE) { title(b); return; }
  if (state == GARAGE_) { drawGarage(b); return; }
  if (state == WORDS) {
    b.rect(0, b.y0, 320, b.h, PAPER); b.rect(0, 0, 320, 24, INK); b.text(font_mid, 10, 2, "Slová z cesty", GOLD); snprintf(s, sizeof s, "les mots de la course   %d/%d", scroll / 5 + 1, (nHeard + 4) / 5); b.text(font_small, 310 - textWidth(font_small, s), 6, s, WHITE);
    for (int i = 0; i < 5 && scroll + i < nHeard; i++) { int y = 28 + i * 38; if (i & 1) b.rect(0, y, 320, 38, rgb(240, 236, 216)); const char* w = heard[scroll + i][0]; b.text(textWidth(font_big, w) < 300 ? font_big : font_mid, 12, y + (textWidth(font_big, w) < 300 ? 0 : 3), w, INK); b.text(font_small, 12, y + 23, heard[scroll + i][1], GREY); }
    b.center(font_small, 160, 223, "haut / bas : pages      B : retour", GREY); return;
  }
  view.band(b); hud(b);
  if (state == ::COUNT || state == RACE) panel(b);
  if (state == ::COUNT || (state == RACE && sim.time < .7f && sim.running)) { int n = state == ::COUNT ? (int)ceilf(count) : 0; if (n < 4 && b.y0 < 150 && b.y0 + b.h > 80) { b.center(font_title, 160, 88, CNT[n], GOLD, INK); if (!sv.subs) b.center(font_small, 160, 120, CNT_FR[n], WHITE, INK); } }
  if (state == PAUSE) {
    b.shade(0, 0, 320, 240); b.round(50, 46, 220, 150, PAPER, INK); b.center(font_big, 160, 52, "Pauza", INK); const char* L[3] = {"Pokračovať", "Znova", "Menu"}; const char* F[3] = {"continuer", "recommencer", "écran titre"};
    for (int i = 0; i < 3; i++) { int y = 82 + i * 24; if (i == menu) b.rect(60, y, 200, 22, GOLD); b.text(font_mid, 70, y + 1, L[i], INK); b.text(font_small, 250 - textWidth(font_small, F[i]), y + 5, F[i], GREY); } b.center(font_small, 160, 160, "A gaz · B frein à main · bas : frein", GREY); b.center(font_small, 160, 175, "SELECT : radio · VOLUME : son", GREY);
  }
  if (state == END) {
    b.shade(0, 0, 320, 240); b.round(30, 26, 260, 192, PAPER, INK); const Pic& m = PICS[P_i_m0 + medal]; b.pic(m, PALS[PAL_UI], 46, 42); static const char* const A[3] = {"Zlatý čas!", "Výborne!", "Pomaly ďalej zájdeš."}; static const char* const B[3] = {"Temps en or !", "Excellent !", "Qui va lentement va loin."};
    b.text(textWidth(font_big, A[medal]) < 196 ? font_big : font_mid, 84, 36, A[medal], INK); b.text(font_small, 84, 58, B[medal], GREY); time(q, sim.time); b.center(font_title, 160, 78, q, INK); if (record) b.center(font_mid, 160, 110, "Nový rekord!", RED); else { time(q, sv.best[sv.stage][sv.mode]); snprintf(s, sizeof s, "Rekord: %s", q); b.center(font_small, 160, 113, s, GREY); }
    int n = sim.crashes + sim.resets; if (n) snprintf(s, sizeof s, "%d choc%s ou sortie%s de route", n, n > 1 ? "s" : "", n > 1 ? "s" : ""); else snprintf(s, sizeof s, "Pas une égratignure !"); b.text(font_small, 46, 128, s, INK);
    snprintf(s, sizeof s, "+%d", won); int q = textWidth(font_mid, s); b.text(font_mid, 252 - q, 124, s, rgb(30, 110, 50)); b.pic(PICS[P_i_siska], PALS[PAL_UI], 256, 126);
    b.rect(44, 144, 232, 1, GREY); static const char* const K[5] = {"A", "droite", "gauche", "bas", "B"}; static const char* const O[5] = {"Znova", "Ďalej", "Dielňa", "Slová", "Menu"}; static const char* const Q[5] = {"recommencer", "spéciale suivante", "l'atelier de Marek", "les mots de la course", "écran titre"};
    for (int i = 0; i < 5; i++) { int y = 144 + i * 13; b.text(font_small, 46, y + 4, K[i], RED); b.text(font_mid, 88, y, O[i], INK); b.text(font_small, 150, y + 4, Q[i], GREY); }
  }
}
