// Zajko Rally, ODROID-GO : ecrans, commandes, bulles et sauvegarde. La plateforme appelle step() 60 fois par seconde,
// puis frame() et renderBand() pour chaque image.
#pragma once
#include "audio.h"
#include "input.h"
#include "render.h"
struct SaveData { uint32_t magic; float best[8][3]; uint8_t mode, subs, autoGas, volume, radio, motor, stage, pad; uint16_t coins, own; uint8_t on[4]; };   // atelier : pommes de pin, accessoires achetes, monte sur chaque emplacement (0 = rien, sinon numero + 1)
struct Storage { virtual bool load(SaveData&) = 0; virtual void save(const SaveData&) = 0; virtual ~Storage() {} };
enum State : uint8_t { TITLE, COUNT, RACE, PAUSE, END, WORDS, GARAGE_ };

struct Game {
  void begin(Audio* a, Storage* st);
  void step(const Input& in);
  void frame(float dt);
  void renderBand(Band& b);
  void slow(float ms) { ms_ += (ms - ms_) * .05f; }   // duree d'une image, mesuree par la console
  Sim sim; View view; State state = TITLE; SaveData sv; bool fps = false; Drive (*pilot)(const Sim&) = nullptr;   // le robot du simulateur
 private:
  void start(); void events(); void gab(int k, bool now); void gabTick(float dt); void noteShow(const Note& n); void say(int face, const char* sk, const char* fr, float time); void hear(const char* sk, const char* fr);
  void motor(float dt); void hud(Band& b); void panel(Band& b); void title(Band& b); void keep(); void song(int id);
  void garage(const Input& in); void drawGarage(Band& b); void bossSay(int face, const char* sk, const char* fr); void openGarage(State from); void tune(); int won = 0, slot_ = 0, col = 0, boss = 0; const char *bossSk = "", *bossFr = ""; State back = TITLE; float fx[FX_N], boost = 0;
  void pick(int step); int medalOf(int st) const;
  static void time(char* o, float t);
  Audio* au = nullptr; Storage* store = nullptr;
  float count = 0, noteT = 0, sayT = 0, gabWait = 0, driftT = 0, fastT = 0, placeT = 0, songT = 0, endT = 0, ms_ = 30, gasNow = 0, slowT = 0; int bubW = 0, menu = 0, face_ = 0, sayFace = -1, gabN = 0, zone_ = -1, placeI = 0, talkI = 0, medal = 0, scroll = 0, cur = 0; bool kids = false, record = false; uint32_t clock = 0;
  Note note{}; char nl[2][72]; int nn = 0; const char *saySk = "", *sayFr = "";
  const char* heard[56][2]; int nHeard = 0;
  float rpm = 850, held = 9, shift = 0, mt = 0, loud = 0, calm = 0; int gear = 0;
};
