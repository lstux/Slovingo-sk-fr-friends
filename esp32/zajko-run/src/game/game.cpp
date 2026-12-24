#include "game.h"

#include <math.h>
#include <stdio.h>
#include <string.h>

#include "gen/assets.h"

// ---------------------------------------------------------------- reglages de la physique (par image a 60 Hz)
namespace {
constexpr float WALK_MAX = 2.0f;
constexpr float RUN_MAX = 3.4f;
constexpr float ACCEL = 0.10f;
constexpr float RUN_ACCEL = 0.13f;
constexpr float AIR_ACCEL = 0.08f;
constexpr float FRICTION = 0.12f;
constexpr float SKID = 0.28f;
constexpr float GRAVITY = 0.32f;
constexpr float GRAVITY_HOLD = 0.18f;  // A tenu en montant : saut plus haut
constexpr float JUMP_V = 5.6f;
constexpr float JUMP_SPEED_BONUS = 0.18f;
constexpr float MAX_FALL = 6.5f;
constexpr float STOMP_V = 4.4f, STOMP_V_HOLD = 6.2f;
constexpr float SPRING_V = 8.0f, SPRING_V_HOLD = 9.4f;
constexpr int COYOTE = 6, JUMP_BUFFER = 7;
constexpr int INVULN = 90;
constexpr int HEARTS_PER_LIFE = 50;
// tram : ligne du toit dans l'image 96x48 (sous le pantographe), mesuree sur art/objects/elektricka_96x48.png
constexpr int TRAM_ROOF = 20;
// renard : x du centre de la tete dans sa case de 48 px (tools/import_ai.py --anchor-x 27)
constexpr int FOX_ANCHOR = 27;
// Andrea : 4 images de course (planche Gemini), seulement sur l'ecran titre
constexpr int RABBIT_RUN_FRAMES = 4;
constexpr float CLIMB_V = 1.6f;
// Andrea plane : A tenu en tombant, chute lente (oreilles en parachute)
constexpr float GLIDE_GRAVITY = 0.05f, GLIDE_FALL = 1.5f;
constexpr float PLATFORM_V = 0.8f, PLATFORM_VV = 0.6f;
constexpr int PLATFORM_W = 48, PLATFORM_H = 8;
constexpr int CRUMBLE_DELAY = 50, CRUMBLE_BACK = 300;   // images avant l'effondrement, avant le retour
constexpr int JET_PERIOD = 200, JET_SPUTTER = 110, JET_FULL = 140, JET_H = 64;
constexpr float JET_V = 6.0f, JET_V_HOLD = 6.6f;   // tenir A pour passer le mur de la vasque
constexpr int WIND_W = 8 * 16, WIND_H = 10 * 16, WIND_PERIOD = 240, WIND_ON = 150;
constexpr int ROCK_PERIOD = 150;
// pigeon plongeur, trottinette, tram express (valeurs : normal, puis Tazke)
constexpr int DIVE_SEE = 92, DIVE_ALERT = 30, DIVE_ALERT_HARD = 18;
constexpr float DIVE_V = 3.0f, DIVE_V_HARD = 3.75f;
constexpr int SCOOT_ZONE = 24 * 16, SCOOT_PERIOD = 210, SCOOT_PERIOD_HARD = 160, SCOOT_BELL = 50;
constexpr float SCOOT_V = 2.25f, SCOOT_V_HARD = 3.0f;
constexpr float EXPRESS_V = 1.5f;
// train : voitures de 120 px espacees de 136, toit a 48 px au-dessus du quai
constexpr int TRAIN_CARS = 7, CAR_W = 120, CAR_STEP = 136, CAR_ROOF = 48;
constexpr float TRAIN_V = 2.5f, TRAIN_V_HARD = 2.75f, TRAIN_ACC = 0.015625f;
// monde 2 : grenouilles, rondins, chauves-souris, castors, tronc du torrent
constexpr float FROG_V = 1.5f, FROG_JUMP = 5.5f, FROG_LEAP = 7.5f;
constexpr int FROG_WAIT = 55, FROG_WAIT_HARD = 38;
constexpr float LOG_V = 1.5f, LOG_V_HARD = 2.0f;
constexpr int LOG_PERIOD = 170, LOG_PERIOD_HARD = 125, LOG_LIFE = 1100;
constexpr int BEAVER_PERIOD = 130, BEAVER_UP = 80, BEAVER_HIT = 115;
constexpr float BEAVER_V = 7.25f, BEAVER_V_HOLD = 8.5f;
constexpr float RAFT_V = 2.0f, RAFT_V_HARD = 2.375f;
constexpr int RAFT_W = 64;
// monde 3 : chamois, corbeaux, colonnes d'air, lampe, coulee de boue
constexpr float GOAT_V = 3.25f, GOAT_V_HARD = 4.0f;
constexpr int GOAT_PAW = 28, GOAT_PAW_HARD = 18;
constexpr float RAVEN_ACC = 0.0625f, RAVEN_V = 1.875f;
constexpr int UPDRAFT_W = 80, UPDRAFT_H = 208;
constexpr int TORCH_HALF = 24, TORCH_GRACE = 12;
// monde 5 : cameras, robots aspirateurs
constexpr float CHASER_V = 2.3f, CHASER_V_HARD = 2.6f;
constexpr int CAM_PERIOD = 360, CAM_GRACE = 14;
constexpr float CAM_RANGE = 96, CAM_HALF = 13, CAM_W = 0.0174533f, ROBOT_V = 0.5f, ROBOT_V_HARD = 0.75f;
constexpr float TORCH_RANGE = 120, MUD_V = 2.5f, MUD_V_HARD = 2.75f, MUD_V_FAR = 3.25f;
constexpr int HALO = 76;
// monde 4 : moutons, coqs, tuyaux, vannes, canetons, Mato, crue
constexpr float SHEEP_V = 6.0f, SHEEP_V_HOLD = 7.75f, MATO_V = 7.0f, MATO_V_HOLD = 8.0f;
constexpr float ROOSTER_V = 1.75f, ROOSTER_V_HARD = 2.25f, FLOW_V = 1.0f;
constexpr int GATE_OPEN = 280, GATE_OPEN_HARD = 220, MATO_WAIT = 26;
constexpr float GATE_REACH = 640, FLOOD_V = 0.4375f, FLOOD_V_HARD = 0.625f, FLOOD_V_FAR = 1.5f, FLOOD_GAP = 200;
constexpr float RABBIT_RUN_MAX = 3.0f;   // Andrea court un peu moins vite que Gab

// animations de la planche du renard / d'Andrea (une ligne par animation)
// A_CLIMB : 7e ligne de la planche si elle existe, sinon l'image de saut retournee a chaque pas
// A_GLIDE : Andrea, oreilles en parachute ; 8e ligne de la planche, sinon la pose de chute
enum { A_IDLE, A_RUN, A_JUMP, A_FALL, A_HURT, A_WIN, A_CLIMB, A_GLIDE };
const int ANIM_LEN[] = {4, 6, 1, 1, 1, 2, 2, 2};

const uint16_t WHITE = 0xFFFF, BLACK = 0x0000, SHADOW = 0x18C3;
const uint16_t YELLOW = 0xFF2A, ORANGE = 0xFB00, DARKBLUE = 0x1926;

int ifloor(float v) { return (int)floorf(v); }
bool overlap(float ax, float ay, float aw, float ah, float bx, float by, float bw, float bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
}  // namespace

// ---------------------------------------------------------------- mise en route
void Game::begin(Audio* audio, Storage* storage) {
  audio_ = audio;
  if (storage) storage_ = storage;
  if (storage_) {
    SaveData d;
    if (storage_->load(d) && d.magic == SaveData().magic && d.version == SaveData().version) save_ = d;
  }
  if (save_.unlocked < 1) save_.unlocked = 1;
  if (save_.unlocked > NUM_LEVELS) save_.unlocked = NUM_LEVELS;
  if (sel_ >= save_.unlocked) sel_ = save_.unlocked - 1;
  state_ = S_TITLE;
  stateTime_ = 0;
  if (sel_ < -customs()) sel_ = 0;
  // le niveau choisi sert de decor a l'ecran titre
  startLevel(sel_, true);
  audio_->music(lvl_.def->music);
  camX_ = 0;
}

void Game::levelCleared() {
  if (custom()) return;   // les niveaux de l'utilisateur ne touchent pas a la sauvegarde
  int i = levelIndex_;
  int secs = levelTime_ / 60;
  int m = hard_ ? 1 : 0;
  if (i < MAX_SAVED) {
    if (!easy_ && (save_.bestTime[m][i] == 0 || secs < save_.bestTime[m][i])) save_.bestTime[m][i] = (uint16_t)secs;
    if (!easy_ && levelHearts_ > save_.bestHearts[m][i]) save_.bestHearts[m][i] = (uint8_t)(levelHearts_ > 255 ? 255 : levelHearts_);
    if (!easy_ && secretsFound_ > save_.bestSecrets[m][i]) save_.bestSecrets[m][i] = (uint8_t)secretsFound_;
    if (proof_) save_.proofs |= (uint16_t)(1 << i);
  }
  if (i + 2 > save_.unlocked) save_.unlocked = (uint8_t)(i + 2 > NUM_LEVELS ? NUM_LEVELS : i + 2);
  if (storage_) storage_->save(save_);
}

void Game::setDiff(int d) {
  hard_ = d == 2;
  easy_ = d == 0;
  if (d < 2 && save_.pad[0] != (uint8_t)(d == 0 ? 1 : 2)) {
    save_.pad[0] = (uint8_t)(d == 0 ? 1 : 2);
    if (storage_) storage_->save(save_);
  }
}

const LevelDef* Game::levelAt(int i) { return ALL_LEVELS[i]; }

bool Game::hasHard(int i) const { return defOf(i) && defOf(i)->hardRows != nullptr; }

bool Game::hardOpen(int i) const { return hasHard(i) && (i < 0 || (i < MAX_SAVED && save_.bestTime[0][i] > 0)); }

int Game::spawn(EType t, float x, float y) {
  int slot = -1;
  for (int i = 0; i < nent_; i++)
    if (ent_[i].type == E_NONE) { slot = i; break; }
  if (slot < 0) {
    if (nent_ >= MAX_ENT) return -1;
    slot = nent_++;
  }
  Entity& e = ent_[slot];
  e = Entity();
  e.type = t;
  e.x = x;
  e.y = y;
  e.baseX = x;
  e.baseY = y;
  return slot;
}

void Game::fx(EType t, float x, float y, const char* text) {
  int i = spawn(t, x, y);
  if (i < 0) return;
  ent_[i].timer = t == E_TEXT ? 60 : (t == E_DUST ? 15 : 14);
  ent_[i].text = text;
}

void Game::startLevel(int index, bool fresh) {
  runIndex_ = levelIndex_ = index;
  if (index < 0) {
    cdef_ = custom_->load(-1 - index);
    levelIndex_ = 0;   // le premier niveau qui a ce decor : ses betes, ses objets
    for (int i = NUM_LEVELS - 1; cdef_ && i >= 0; i--)
      if (ALL_LEVELS[i]->theme == cdef_->theme) levelIndex_ = i;
  }
  if (!hasHard(index)) hard_ = false;
  lvl_.load(defOf(index) ? defOf(index) : ALL_LEVELS[0], hard_);
  train_ = trainGo_ = false;
  trainV_ = trainMove_ = trainStart_ = 0;
  trainTail_ = trainHead_ = -1;
  mudStart_ = mudEnd_ = mudX_ = 0;
  mudOn_ = mudDone_ = dawn_ = caught_ = timeUp_ = false;
  loot_ = 0;
  nent_ = 0;
  for (int i = 0; i < lvl_.nspawns; i++) {
    const Spawn& s = lvl_.spawns[i];
    float tx = s.tx * TILE, ty = s.ty * TILE;
    int k = -1;
    switch (s.kind) {
      case 'o': k = spawn(E_HEART, tx + 2, ty + 2); ent_[k].w = 12; ent_[k].h = 12; break;
      case 'p': k = spawn(E_PIGEON, tx - 9, ty - 8); ent_[k].w = 34; ent_[k].h = 24; ent_[k].vx = -0.5f; break;
      case 'w': k = spawn(E_WASP, tx - 3, ty); ent_[k].w = 22; ent_[k].h = 16; break;
      case 'P': k = spawn(E_SPRING, tx + 1, ty + 6); ent_[k].w = 14; ent_[k].h = 10; break;
      case 'C': k = spawn(E_CHECK, tx, ty + TILE - 48); ent_[k].w = 16; ent_[k].h = 48; break;
      case 'F': k = spawn(E_GOAL, tx, ty + TILE - 48); ent_[k].w = 52; ent_[k].h = 48; break;
      case 'T': k = spawn(E_TRAM, tx, ty + TILE - 48); ent_[k].w = 96; ent_[k].h = 48; ent_[k].dir = 1; break;
      case 'M':
      case 'V':
        k = spawn(E_PLATFORM, tx, ty);
        ent_[k].w = PLATFORM_W;
        ent_[k].h = PLATFORM_H;
        ent_[k].state = s.kind == 'V';
        ent_[k].dir = 1;   // l'ascenseur ('V') attend en bas qu'on monte dessus
        break;
      case 'b': k = spawn(E_BOTTLE, tx + 3, ty + 2); ent_[k].w = 10; ent_[k].h = 14; break;
      case 's': k = spawn(E_SQUIRREL, tx - 2, ty - 4); ent_[k].w = 20; ent_[k].h = 20; ent_[k].dir = -1; break;
      case 'J':
        k = spawn(E_JET, tx, ty);
        ent_[k].w = 12;
        ent_[k].h = JET_H;
        ent_[k].timer = (s.tx * 37) % JET_PERIOD;   // jets decales les uns des autres
        break;
      case 'z':
      case '>':   // 'z' souffle par rafales vers la gauche, '>' sans arret vers la droite
        k = spawn(E_WIND, tx, ty + TILE - WIND_H);
        ent_[k].w = WIND_W;
        ent_[k].h = WIND_H;
        ent_[k].dir = s.kind == 'z' ? -1 : 1;
        break;
      case '1': {   // camera au plafond : son axe est la case, le sol est la premiere case pleine dessous
        k = spawn(E_CAMERA, tx, ty);
        ent_[k].w = 16;
        ent_[k].h = 16;
        ent_[k].baseX = tx + 8;
        int fy = s.ty + 1;
        while (fy < lvl_.h - 1 && lvl_.kindAt(s.tx, fy) != K_SOLID && lvl_.kindAt(s.tx, fy) != K_ONEWAY) fy++;
        ent_[k].baseY = (float)(fy * TILE);
        ent_[k].timer = (s.tx * 37) % CAM_PERIOD;
        break;
      }
      case '3': k = spawn(E_CHASER, tx, ty + TILE - 40); ent_[k].w = 20; ent_[k].h = 40; ent_[k].baseX = tx; ent_[k].dir = 1; break;   // attend qu'on soit loin devant
      case '2': k = spawn(E_ROBOT, tx - 4, ty + 2); ent_[k].w = 24; ent_[k].h = 14; ent_[k].dir = -1; break;
      case '<': k = spawn(E_WIND, tx, ty + TILE - WIND_H); ent_[k].w = WIND_W; ent_[k].h = WIND_H; ent_[k].dir = -2; break;   // aspiration sans arret vers la gauche
      case 'a': k = spawn(E_GOAT, tx - 4, ty - 12); ent_[k].w = 26; ent_[k].h = 28; ent_[k].dir = -1; break;
      case 'j': k = spawn(E_RAVEN, tx - 3, ty); ent_[k].w = 22; ent_[k].h = 16; ent_[k].dir = -1; break;
      case 'y': k = spawn(E_UPDRAFT, tx, ty + TILE - UPDRAFT_H); ent_[k].w = UPDRAFT_W; ent_[k].h = UPDRAFT_H; break;
      case 'Z': k = spawn(E_TORCH, tx, ty + TILE - 48); ent_[k].w = 16; ent_[k].h = 48; ent_[k].timer = (s.tx * 31) % 390; ent_[k].vx = tx + 8; break;
      case 'Q': k = spawn(E_BOULDER, tx, ty + TILE - 32); ent_[k].w = 32; ent_[k].h = 32; break;
      case 'm': k = spawn(E_SHEEP, tx - 6, ty - 8); ent_[k].w = 28; ent_[k].h = 24; ent_[k].dir = -1; break;
      case 'h': k = spawn(E_ROOSTER, tx - 2, ty - 8); ent_[k].w = 20; ent_[k].h = 24; ent_[k].dir = -1; break;
      case 't': k = spawn(E_MATO, tx - 16, ty + TILE - 48); ent_[k].w = 48; ent_[k].h = 48; break;
      case 'd': k = spawn(E_DUCK, tx, ty); ent_[k].w = 16; ent_[k].h = 16; break;
      case 'v': k = spawn(E_VALVE, tx, ty - TILE); ent_[k].w = 16; ent_[k].h = 32; break;
      case 'N': k = spawn(E_GATE, tx, ty + TILE - 64); ent_[k].w = 16; ent_[k].h = 64; break;
      case 'E':
      case 'A': k = spawn(E_FLOW, tx, ty - 32); ent_[k].w = 128; ent_[k].h = 48; ent_[k].dir = s.kind == 'E' ? 1 : -1; break;
      case 'I':
        k = spawn(E_PLATE, tx, ty);
        ent_[k].w = 32;
        ent_[k].h = 16;
        lvl_.set(s.tx, s.ty, T_PLATE);
        lvl_.set(s.tx + 1, s.ty, T_PLATE);
        break;
      case 'g': mudStart_ = tx; break;
      case 'e': mudEnd_ = tx; break;
      case 'r': k = spawn(E_ROCKSPAWN, tx, ty); ent_[k].timer = (s.tx * 23) % ROCK_PERIOD; break;
      case 'R': k = spawn(E_HUT, tx, ty + TILE - 64); break;
      case 'Y':   // tram express : attend qu'on monte sur son toit
        k = spawn(E_TRAM, tx, ty + TILE - 48);
        ent_[k].w = 96;
        ent_[k].h = 48;
        ent_[k].state = 1;
        break;
      case 'q': k = spawn(E_DIVER, tx - 9, ty - 8); ent_[k].w = 34; ent_[k].h = 24; ent_[k].dir = -1; break;
      case 'K':
        k = spawn(E_SCOOTSPAWN, tx, ty);
        ent_[k].timer = (pk(SCOOT_PERIOD, SCOOT_PERIOD_HARD, 270)) - SCOOT_BELL - 20;   // la premiere arrive vite
        break;
      case 'W':   // le train, de la derniere voiture a la locomotive ; l'arrivee est sur la locomotive
        train_ = true;
        for (int c = 0; c <= TRAIN_CARS; c++) {
          k = spawn(E_WAGON, tx + c * CAR_STEP, ty + TILE - CAR_ROOF);
          ent_[k].w = CAR_W;
          ent_[k].h = 8;
          ent_[k].state = c == 0 ? 1 : (c == TRAIN_CARS ? 2 : 0);
          if (c == 0) trainTail_ = k;
          if (c == TRAIN_CARS) trainHead_ = k;
        }
        k = spawn(E_GOAL, tx + TRAIN_CARS * CAR_STEP + 36, ty + TILE - CAR_ROOF - 40);
        ent_[k].w = 60;
        ent_[k].h = 40;
        break;
      case 'f': k = spawn(E_FROG, tx - 2, ty - 4); ent_[k].w = 20; ent_[k].h = 20; ent_[k].dir = -1;
        ent_[k].mode = lvl_.at(s.tx, s.ty + 1) == T_WATER || lvl_.at(s.tx, s.ty + 1) == T_WATER_TOP;
        ent_[k].timer = (s.tx * 13) % FROG_WAIT;
        break;
      case 'L': k = spawn(E_LOGSPAWN, tx, ty); ent_[k].timer = (pk(LOG_PERIOD, LOG_PERIOD_HARD, 220)) - 30; break;
      case 'n': k = spawn(E_BAT, tx - 2, ty); ent_[k].w = 20; ent_[k].h = 16; break;
      case 'c': k = spawn(E_BEAVER, tx, ty + TILE - 34); ent_[k].w = 26; ent_[k].h = 34; ent_[k].timer = (s.tx * 29) % BEAVER_PERIOD; break;
      case 'U': k = spawn(E_RAFT, tx, ty + TILE - 2); ent_[k].w = RAFT_W; ent_[k].h = 14; break;
      case 'G': trainStart_ = tx; break;
      case 'i': k = spawn(E_TIP, tx, ty + TILE - 32); break;
      case 'D': k = spawn(E_PROOF, tx, ty); ent_[k].w = 16; ent_[k].h = 16; break;
      case 'l': k = spawn(E_BENCH, tx, ty); break;
      case 'k': k = spawn(E_FLOWERS, tx, ty); break;
      default: break;
    }
  }
  ducks_ = gateT_ = 0;
  floodOn_ = holdDown_ = false;
  floodY_ = floodEnd_ = 0;
  for (int i = 0; i < nent_; i++)
    if (ent_[i].type == E_GOAL) floodEnd_ = ent_[i].y + 48 + 44;
  gateX_ = -1;
  setGates(false);
  respawn_ = false;
  still_ = !fresh;
  proof_ = false;
  memset(secrets_, 0, sizeof(secrets_));
  secretsFound_ = 0;
  ncrumbles_ = 0;
  weatherLevel_ = 0;
  flash_ = thunderIn_ = 0;
  if (fresh) {
    checkX_ = lvl_.startX;
    checkY_ = lvl_.startY;
    levelHearts_ = 0;
    levelTime_ = 0;
  }
  p_ = Player();
  p_.hp = maxHp();
  p_.x = checkX_ + 1;
  p_.y = checkY_ - PH;
  compHp_ = maxHp();
  compDown_ = 0;
  switched_ = false;
  resetTrail();
  updateCamera(true);
}

void Game::debugTeleport(float x, float feetY) {
  checkX_ = x;
  checkY_ = feetY >= 0 ? feetY : lvl_.startY;
  p_.x = x;
  p_.y = checkY_ - PH;
  p_.vx = p_.vy = 0;
  resetTrail();
  updateCamera(true);
}

// ---------------------------------------------------------------- compagnon
void Game::resetTrail() {
  Snap s;
  s.x = p_.x;
  s.y = p_.y;
  s.anim = (uint8_t)p_.anim;
  s.frame = (uint8_t)p_.animFrame;
  s.left = p_.facingLeft;
  for (int i = 0; i < TRAIL_LEN; i++) trail_[i] = s;
  trailHead_ = 0;
}

void Game::recordTrail() {
  Snap& s = trail_[trailHead_];
  s.x = p_.x;
  s.y = p_.y;
  s.anim = (uint8_t)p_.anim;
  s.frame = (uint8_t)p_.animFrame;
  s.left = p_.facingLeft;
  trailHead_ = (trailHead_ + 1) % TRAIL_LEN;
}

// position du personnage actif, 'age' images plus tot
Snap Game::trailAt(int age) const {
  int i = (trailHead_ - 1 - age + 2 * TRAIL_LEN) % TRAIL_LEN;
  return trail_[i];
}

// bascule sur le compagnon, la ou il se trouve sur le trace ; les points de vie suivent chaque personnage
void Game::switchChar(bool onDeath) {
  Snap s = trailAt(TRAIL_DELAY);
  int hp = p_.hp;
  p_.hp = compHp_;
  compHp_ = hp;
  // sur le train ou le tronc, le trace est deja loin derriere : il prend la place de l'autre
  if (p_.carry == 0 && carrySpeed() == 0) {
    p_.x = s.x;
    p_.y = s.y;
  } else if (p_.carry == 0) {
    p_.carry = carrySpeed();
  }
  p_.vx = p_.vy = 0;
  p_.onGround = false;
  p_.coyote = p_.jumpBuf = 0;
  p_.climbing = false;
  p_.riding = -1;
  p_.squash = 0;
  p_.facingLeft = s.left;
  p_.anim = A_IDLE;
  p_.animTime = p_.animFrame = 0;
  p_.invuln = onDeath ? 60 : 0;   // pas de coup immediat sur la meme bete
  rabbit_ = !rabbit_;
  if (onDeath) compDown_ = hard_ ? 30000 : easy_ ? REVIVE_FRAMES / 3 : REVIVE_FRAMES;   // Tazke : il attend le point de passage
  audio_->play(SFX_BUMP);
}

// ---------------------------------------------------------------- boucle logique
void Game::step(const Input& in) {
  frame_++;
  stateTime_++;
  if (volumeShow_ > 0) volumeShow_--;
  if (in.hit(BTN_VOLUME)) {
    audio_->setVolume((audio_->volume() + 1) % 5);
    volumeShow_ = 90;
    audio_->play(SFX_COIN);
  }
  switch (state_) {
    case S_TITLE:
      camX_ += 0.6f;
      if (camX_ > lvl_.pixelW() - SCREEN_W) camX_ = 0;
      if ((save_.unlocked > 1 || customs()) && (in.hit(BTN_LEFT) || in.hit(BTN_RIGHT))) {
        int n = sel_ + (in.hit(BTN_RIGHT) ? 1 : -1);
        if (n >= -customs() && n < save_.unlocked && n < NUM_LEVELS) {
          sel_ = n;
          hard_ = false;   // le mode facile / normal reste choisi
          startLevel(sel_, true);
          camX_ = 0;
          audio_->music(lvl_.def->music);
          audio_->play(SFX_BUMP);
        }
      }
      if (in.hit(BTN_UP) || in.hit(BTN_DOWN)) {   // haut / bas : facile, normal, Tazke (si ouvert)
        int d = (hard_ ? 2 : easy_ ? 0 : 1) + (in.hit(BTN_DOWN) ? 1 : -1);
        if (d < 0) d = hardOpen(sel_) ? 2 : 1;
        if (d > 2 || (d == 2 && !hardOpen(sel_))) d = 0;
        setDiff(d);
        audio_->play(SFX_BUMP);
      }
      if (in.hit(BTN_START) || in.hit(BTN_A)) {
        if (sel_ < 0 && !cdef_) {   // fichier illisible : la raison est a l'ecran
          audio_->play(SFX_BUMP);
          break;
        }
        if (sel_ == 0 || (sel_ < 0 && levelIndex_ == 0)) rabbit_ = false;   // au niveau 1 le renard joue seul : Andrea arrive a la fin
        lives_ = 3;
        hearts_ = 0;
        nextLife_ = HEARTS_PER_LIFE;
        startLevel(sel_, true);
        state_ = S_INTRO;
        stateTime_ = 0;
        audio_->music(-1);
        audio_->play(SFX_PAUSE);
      }
      break;
    case S_INTRO:
      if (stateTime_ > (respawn_ ? 70 : 130) || (stateTime_ > 30 && in.hit(BTN_A | BTN_START))) {
        state_ = S_PLAY;
        stateTime_ = 0;
        audio_->music(lvl_.def->music);
      }
      break;
    case S_PLAY:
      if (in.hit(BTN_START)) {
        state_ = S_PAUSE;
        audio_->music(-1);
        audio_->play(SFX_PAUSE);
        break;
      }
      if (in.hit(BTN_SELECT) && duo() && compDown_ == 0) switchChar(false);
      updatePlay(in);
      break;
    case S_PAUSE:
      if (in.hit(BTN_START)) {
        state_ = S_PLAY;
        audio_->music(lvl_.def->music);
        audio_->play(SFX_PAUSE);
      } else if (in.hit(BTN_SELECT)) {
        begin(audio_);
      }
      break;
    case S_DYING:
      p_.vy += GRAVITY;
      if (stateTime_ > 25) p_.y += p_.vy;
      updateEntities();
      if (stateTime_ > 130) {
        lives_--;
        if (lives_ <= 0) {
          state_ = S_GAMEOVER;
          stateTime_ = 0;
          audio_->play(SFX_GAMEOVER);
        } else if (timeUp_) {   // le chrono est a zero : on recommence le niveau
          compHp_ = maxHp();
          startLevel(runIndex_, true);
          state_ = S_INTRO;
          stateTime_ = 0;
        } else {
          compHp_ = maxHp();
          respawnAtCheck(maxHp());
        }
      }
      break;
    case S_CLEAR:
      updateEntities();
      p_.animTime++;
      if (!p_.onGround) {   // arrive en plein saut : il se pose
        float prevBottom = p_.y + PH;
        p_.vy += GRAVITY;
        if (p_.vy > MAX_FALL) p_.vy = MAX_FALL;
        movePlayerY(p_.vy, prevBottom);
      }
      if (stateTime_ > 150 && in.hit(BTN_A | BTN_START)) {
        if (custom()) {
          begin(audio_);
        } else if (levelIndex_ + 1 < NUM_LEVELS) {
          startLevel(levelIndex_ + 1, true);
          state_ = S_INTRO;
        } else {
          state_ = S_END;
          audio_->music(lvl_.def->music);
        }
        stateTime_ = 0;
      }
      break;
    case S_GAMEOVER:
    case S_END:
      if (stateTime_ > 90 && in.hit(BTN_START | BTN_A)) begin(audio_);
      break;
  }
  if (shake_ > 0) shake_--;
  if (bumpT_ > 0) bumpT_--;
}

void Game::respawnAtCheck(int hp) {
  p_ = Player();
  p_.hp = hp;
  p_.x = checkX_ + 1;
  p_.y = checkY_ - PH;
  p_.invuln = INVULN;
  compDown_ = 0;
  resetTrain();
  resetChasers();
  resetTrail();
  updateCamera(true);
  state_ = S_INTRO;
  stateTime_ = 0;
  respawn_ = true;
  still_ = true;
}

void Game::loseBoth() {
  compDown_ = 1;
  killPlayer();
  switched_ = true;
}

void Game::timeOut() {   // plus de temps : une vie de moins, meme avec l'autre personnage debout
  if (state_ != S_PLAY) return;
  timeUp_ = true;
  fx(E_TEXT, p_.x - 8, p_.y - 18, "Čas!");
  state_ = S_DYING;
  stateTime_ = 0;
  p_.vy = -6.5f;
  p_.vx = 0;
  p_.anim = A_HURT;
  p_.riding = -1;
  p_.climbing = false;
  audio_->music(-1);
  audio_->play(SFX_DIE);
}

void Game::updatePlay(const Input& in) {
  levelTime_++;
  if (lvl_.def->limit && levelTime_ >= limitSec() * 60 && state_ == S_PLAY) {
    timeOut();
    return;
  }
  switched_ = false;
  updatePlayer(in);
  recordTrail();
  if (compDown_ > 0 && --compDown_ == 0) {   // le personnage tombe revient, a cote de l'autre
    compHp_ = maxHp();
    Snap s = trailAt(TRAIL_DELAY);
    fx(E_SPARK, s.x + PW / 2 - 6, s.y + PH - 20);
    audio_->play(SFX_CHECK);
  }
  updateCrumbles();
  updateEntities();
  interact();
  updateMud();
  updateFlood();
  updateWeather();
  if (caught_) {   // pris dans la lampe : pas de blessure, mais on recommence du point de passage
    caught_ = false;
    if (state_ == S_PLAY) {
      audio_->play(SFX_HURT);
      respawnAtCheck(p_.hp);
      return;
    }
  }
  if (p_.y > lvl_.pixelH() + 8 && !switched_) killPlayer();
  updateCamera(false);
}

void Game::updatePlayer(const Input& in) {
  Player& p = p_;
  holdDown_ = in.down(BTN_DOWN);
  if (still_) {   // de retour au point de passage : rien ne nous touche tant qu'on n'a pas bouge
    if (in.held & (BTN_LEFT | BTN_RIGHT | BTN_UP | BTN_DOWN | BTN_A)) still_ = false;
    else p.invuln = 60;
  }
  if (p.climbing || tryStartClimb(in)) {
    if (p.invuln > 0) p.invuln--;
    updateClimb(in);
    return;
  }
  bool left = in.down(BTN_LEFT), right = in.down(BTN_RIGHT);
  bool run = in.down(BTN_B);
  float maxv = run ? (rabbit_ ? RABBIT_RUN_MAX : RUN_MAX) : WALK_MAX;
  if (windT_ > 0) {   // face au vent : on avance moins vite
    windT_--;
    maxv -= 0.9f;
  }
  float acc = p.onGround ? (run ? RUN_ACCEL : ACCEL) : AIR_ACCEL;
  if (p.invuln > INVULN - 20) { left = right = false; }  // recul apres un coup
  if (right && !left) {
    if (p.vx < 0 && p.onGround) p.vx += SKID;
    else if (p.vx < maxv) p.vx += acc;
    p.facingLeft = false;
  } else if (left && !right) {
    if (p.vx > 0 && p.onGround) p.vx -= SKID;
    else if (p.vx > -maxv) p.vx -= acc;
    p.facingLeft = true;
  } else if (p.onGround) {
    if (p.vx > 0) p.vx = p.vx > FRICTION ? p.vx - FRICTION : 0;
    else if (p.vx < 0) p.vx = p.vx < -FRICTION ? p.vx + FRICTION : 0;
  }
  // depasser la vitesse max (apres B relache) : on revient doucement
  if (p.vx > maxv) p.vx -= FRICTION * 0.5f;
  if (p.vx < -maxv) p.vx += FRICTION * 0.5f;
  // poussiere au derapage
  if (p.onGround && ((right && p.vx < -1.2f) || (left && p.vx > 1.2f)) && (frame_ % 5) == 0)
    fx(E_DUST, p.x + PW / 2 - 8, p.y + PH - 14);

  // saut : tampon d'appui + tolerance apres le bord (coyote)
  if (in.hit(BTN_A)) p.jumpBuf = JUMP_BUFFER;
  else if (p.jumpBuf > 0) p.jumpBuf--;
  if (p.onGround) p.coyote = COYOTE;
  else if (p.coyote > 0) p.coyote--;
  if (p.jumpBuf > 0 && p.coyote > 0) {
    p.vy = -(JUMP_V + fabsf(p.vx) * JUMP_SPEED_BONUS);
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuf = 0;
    p.carry = carrySpeed();
    p.riding = -1;
    audio_->play(SFX_JUMP);
  }
  holdA_ = in.down(BTN_A);
  bool hold = holdA_ && p.vy < 0;
  // Andrea : A tenu en tombant = vol plane, chute lente
  bool glide = rabbit_ && holdA_ && p.vy >= 0 && !p.onGround;
  if (glide) {
    p.vy += GLIDE_GRAVITY;
    if (p.vy > GLIDE_FALL) p.vy = GLIDE_FALL;
  } else {
    p.vy += hold ? GRAVITY_HOLD : GRAVITY;
    if (p.vy > MAX_FALL) p.vy = MAX_FALL;
  }

  bool wasGround = p.onGround;
  float prevBottom = p.y + PH;
  if (p.onGround) p.carry = 0;
  if (p.carry != 0) {   // en l'air, on garde l'elan du train
    float want = p.x + p.carry;
    float v = p.vx;
    movePlayerX(p.carry);
    if (p.x < want) p.carry = 0;   // un obstacle
    else p.vx = v;
  }
  movePlayerX(p.vx);
  p.onGround = false;
  movePlayerY(p.vy, prevBottom);
  if (p.onGround && !wasGround) {
    p.squash = 6;
    if (prevBottom < p.y + PH - 0.5f || p.vy == 0) fx(E_DUST, p.x + PW / 2 - 8, p.y + PH - 14);
  }
  if (p.squash > 0) p.squash--;
  if (p.invuln > 0) p.invuln--;

  // animation
  int a;
  if (p.invuln > INVULN - 20) a = A_HURT;
  else if (!p.onGround) a = glide ? A_GLIDE : (p.vy < 0 ? A_JUMP : A_FALL);
  else if (fabsf(p.vx) > 0.15f) a = A_RUN;
  else a = A_IDLE;
  if (a != p.anim) {
    p.anim = a;
    p.animTime = 0;
  }
  // la course s'accelere avec la vitesse
  int speed = a == A_RUN ? (int)(8 - fabsf(p.vx) * 1.4f) : 12;
  if (speed < 3) speed = 3;
  p.animTime++;
  p.animFrame = (p.animTime / speed) % ANIM_LEN[a];
}

// ---------------------------------------------------------------- echelles
bool Game::tryStartClimb(const Input& in) {
  Player& p = p_;
  if (p.invuln > INVULN - 20) return false;
  int bottom = ifloor(p.y) + PH;
  // colonne de l'echelle : celle du centre du corps, sinon celle d'un des bords
  int cols[3] = {(ifloor(p.x) + PW / 2) >> 4, ifloor(p.x) >> 4, (ifloor(p.x) + PW - 1) >> 4};
  int cx = -1;
  for (int k = 0; k < 3 && cx < 0; k++) {
    int c = cols[k];
    if (in.down(BTN_UP)) {
      bool found = false;
      // une echelle derriere le corps (pas seulement au-dessus de la tete)
      for (int yy = bottom - 4; yy >= ifloor(p.y) + 12; yy -= 8)
        if (lvl_.at(c, yy >> 4) == T_LADDER) found = true;
      // en haut d'une echelle, deja debout dessus : rien a monter
      if (found && p.onGround && lvl_.ladderTop(c, bottom >> 4) && lvl_.at(c, (bottom - 1) >> 4) != T_LADDER)
        found = false;
      if (found) cx = c;
    } else if (in.down(BTN_DOWN) && p.onGround && lvl_.ladderTop(c, bottom >> 4)) {
      cx = c;
      p.y += 4;
    }
  }
  if (cx < 0) return false;
  p.climbing = true;
  p.vx = p.vy = 0;
  p.onGround = false;
  p.riding = -1;
  p.x = cx * TILE + TILE / 2 - PW / 2.0f;
  p.anim = A_CLIMB;
  return true;
}

void Game::updateClimb(const Input& in) {
  Player& p = p_;
  if (in.hit(BTN_A)) {  // on saute de l'echelle
    p.climbing = false;
    p.vy = -4.5f;
    p.vx = in.down(BTN_LEFT) ? -2.0f : (in.down(BTN_RIGHT) ? 2.0f : 0.0f);
    if (p.vx) p.facingLeft = p.vx < 0;
    audio_->play(SFX_JUMP);
    return;
  }
  float dy = in.down(BTN_UP) ? -CLIMB_V : (in.down(BTN_DOWN) ? CLIMB_V : 0.0f);
  int cx = (ifloor(p.x) + PW / 2) >> 4;
  if (dy < 0 && lvl_.kindAt(cx, ifloor(p.y + dy) >> 4) == K_SOLID) dy = 0;  // plafond
  p.y += dy;
  p.climbDist += dy < 0 ? -dy : dy;
  int bottom = ifloor(p.y) + PH;
  if (dy > 0) {  // en bas : on pose le pied
    uint8_t t = lvl_.at(cx, bottom >> 4);
    TileKind k = Level::kind(t);
    if (t != T_LADDER && (k == K_SOLID || k == K_ONEWAY)) {
      p.y = (bottom >> 4) * TILE - PH;
      p.climbing = false;
      p.onGround = true;
      return;
    }
  }
  bool onLadder = lvl_.at(cx, (bottom - 1) >> 4) == T_LADDER || lvl_.at(cx, (ifloor(p.y) + PH / 2) >> 4) == T_LADDER;
  if (!onLadder) {
    if (lvl_.ladderTop(cx, bottom >> 4)) {  // en haut : debout sur l'echelle
      p.y = (bottom >> 4) * TILE - PH;
      p.onGround = true;
    }
    p.climbing = false;
    return;
  }
  p.anim = A_CLIMB;
  p.animFrame = ((int)(p.climbDist / 8)) % 2;
}

bool Game::solidAt(int px, int py) const {
  return lvl_.kindAt(px >> 4, py >> 4) == K_SOLID;
}

void Game::movePlayerX(float dx) {
  Player& p = p_;
  p.x += dx;
  int top = ifloor(p.y) >> 4, bot = (ifloor(p.y) + PH - 1) >> 4;
  if (dx > 0) {
    int tx = (ifloor(p.x) + PW - 1) >> 4;
    for (int ty = top; ty <= bot; ty++)
      if (lvl_.kindAt(tx, ty) == K_SOLID) {
        p.x = tx * TILE - PW;
        p.vx = 0;
        break;
      }
  } else if (dx < 0) {
    int tx = ifloor(p.x) >> 4;
    for (int ty = top; ty <= bot; ty++)
      if (lvl_.kindAt(tx, ty) == K_SOLID) {
        p.x = (tx + 1) * TILE;
        p.vx = 0;
        break;
      }
  }
  if (p.x < 0) p.x = 0;
}

void Game::movePlayerY(float dy, float prevBottom) {
  Player& p = p_;
  p.y += dy;
  int l = ifloor(p.x) >> 4, r = (ifloor(p.x) + PW - 1) >> 4;
  if (dy > 0) {
    float bottom = p.y + PH;
    // la case qui contient le bord bas : on atterrit des qu'on y entre, meme d'une fraction de pixel
    int ty = ifloor(bottom) >> 4;
    for (int tx = l; tx <= r; tx++) {
      TileKind k = lvl_.kindAt(tx, ty);
      bool top = k == K_ONEWAY || (k == K_LADDER && lvl_.ladderTop(tx, ty));
      if (k == K_SOLID || (top && prevBottom <= ty * TILE + 0.01f)) {
        p.y = ty * TILE - PH;
        p.vy = 0;
        p.onGround = true;
        p.riding = -1;
        return;
      }
    }
    // toit du tram, passerelles mobiles
    for (int i = 0; i < nent_; i++) {
      Entity& e = ent_[i];
      if (e.type != E_TRAM && e.type != E_PLATFORM && e.type != E_WAGON && e.type != E_RAFT) continue;
      float roof = platformTop(e);
      float tol = e.type == E_PLATFORM ? 2.0f : 0.5f;
      int inset = e.type == E_TRAM ? 4 : 0;
      if (prevBottom <= roof + tol && bottom >= roof && p.x + PW > e.x + inset && p.x < e.x + e.w - inset) {
        p.y = roof - PH;
        p.vy = 0;
        p.onGround = true;
        p.riding = i;
        return;
      }
    }
    p.riding = -1;
  } else if (dy < 0) {
    int ty = ifloor(p.y) >> 4;
    // la case la plus proche du centre est celle qu'on cogne
    int cx = (ifloor(p.x) + PW / 2) >> 4;
    int order[3] = {cx, l, r};
    for (int k = 0; k < 3; k++) {
      int tx = order[k];
      if (tx < l || tx > r) continue;
      uint8_t tt = lvl_.at(tx, ty);
      if ((lvl_.kindAt(tx, ty) == K_SOLID || tt == T_HIDDEN) && ty >= 0) {
        p.y = (ty + 1) * TILE;
        p.vy = 0.5f;
        if (tt == T_HIDDEN) {   // un bloc cache : il devient un bloc bonus, avec 5 medovniky
          lvl_.set(tx, ty, T_BONUS);
          secretsFound_++;
          for (int k = 0; k < 4; k++) collectHeart(tx * TILE, ty * TILE - 12, true);
          fx(E_TEXT, tx * TILE - 12, ty * TILE - 26, "Tajné!");
        }
        bumpTile(tx, ty);
        return;
      }
    }
  }
}

float Game::platformTop(const Entity& e) const {
  return e.type == E_TRAM ? e.y + TRAM_ROOF : e.y;
}

void Game::bumpTile(int tx, int ty) {
  uint8_t t = lvl_.at(tx, ty);
  bumpTx_ = tx;
  bumpTy_ = ty;
  bumpT_ = 8;
  if (t == T_BONUS) {
    lvl_.set(tx, ty, T_BONUS_USED);
    int i = spawn(E_POP, tx * TILE + 2, ty * TILE - 10);
    if (i >= 0) {
      ent_[i].vy = -3.6f;
      ent_[i].timer = 34;
    }
    collectHeart(tx * TILE, ty * TILE - 12, true);
  } else {
    audio_->play(SFX_BUMP);
  }
  // un pigeon pose sur la case cognee est assomme
  for (int i = 0; i < nent_; i++) {
    Entity& e = ent_[i];
    if (e.type == E_PIGEON && e.state == 0 && fabsf(e.y + e.h - ty * TILE) < 2 &&
        e.x + e.w > tx * TILE && e.x < tx * TILE + TILE) {
      e.state = 1;
      e.timer = 30;
      audio_->play(SFX_STOMP);
    }
  }
}

// entre dans un faux mur : tout le passage secret se revele
void Game::revealSecrets() {
  if (lvl_.nsecrets == 0) return;
  int l = ifloor(p_.x) >> 4, r = (ifloor(p_.x) + PW - 1) >> 4;
  int t = ifloor(p_.y) >> 4, b = (ifloor(p_.y) + PH - 1) >> 4;
  for (int ty = t; ty <= b; ty++) {
    for (int tx = l; tx <= r; tx++) {
      if (lvl_.at(tx, ty) != T_SECRET) continue;
      int id = lvl_.regionAt(tx, ty);
      if (id <= 0 || secrets_[id].revealed) continue;
      secrets_[id] = SecretRegion{true, (int)frame_, (int16_t)tx, (int16_t)ty};
      secretsFound_++;
      audio_->play(SFX_LIFE);
      fx(E_TEXT, p_.x - 14, p_.y - 16, "Tajné!");
    }
  }
}

// un medovnik ou une bouteille dans un passage secret encore ferme n'est pas dessine
bool Game::hiddenBySecret(const Entity& e) const {
  if (e.type != E_HEART && e.type != E_BOTTLE) return false;
  int tx = (int)(e.x + e.w / 2) >> 4, ty = (int)(e.y + e.h / 2) >> 4;
  if (lvl_.at(tx, ty) != T_SECRET) return false;
  return !secrets_[lvl_.regionAt(tx, ty)].revealed;
}

void Game::collectHeart(float x, float y, bool popped) {
  hearts_++;
  levelHearts_++;
  audio_->play(SFX_COIN);
  if (!popped) fx(E_SPARK, x, y);
  if (hearts_ >= nextLife_) {
    nextLife_ += HEARTS_PER_LIFE;
    lives_++;
    audio_->play(SFX_LIFE);
    fx(E_TEXT, p_.x - 10, p_.y - 14, "+1 život");
  }
}

// ---------------------------------------------------------------- sol qui s'effondre
void Game::updateCrumbles() {
  // le renard debout sur une case fragile la met en route
  if (p_.onGround) {
    int by = (ifloor(p_.y) + PH) >> 4;
    for (int tx = ifloor(p_.x) >> 4; tx <= (ifloor(p_.x) + PW - 1) >> 4; tx++) {
      if (lvl_.at(tx, by) != T_CRUMBLE) continue;
      bool known = false;
      for (int i = 0; i < ncrumbles_; i++)
        if (crumbles_[i].tx == tx && crumbles_[i].ty == by) known = true;
      if (!known && ncrumbles_ < (int)(sizeof(crumbles_) / sizeof(crumbles_[0])))
        crumbles_[ncrumbles_++] = Crumble{(int16_t)tx, (int16_t)by, 0};
    }
  }
  for (int i = 0; i < ncrumbles_; i++) {
    Crumble& c = crumbles_[i];
    c.t++;
    if (c.t == CRUMBLE_DELAY) {
      lvl_.set(c.tx, c.ty, T_EMPTY);
      fx(E_DUST, c.tx * TILE, c.ty * TILE);
      audio_->play(SFX_CRUMBLE);
    }
    if (c.t >= CRUMBLE_DELAY + CRUMBLE_BACK) {
      // revient, sauf si le renard est dedans
      bool inside = overlap(p_.x, p_.y, PW, PH, c.tx * TILE, c.ty * TILE, TILE, TILE);
      if (inside) {
        c.t--;
        continue;
      }
      lvl_.set(c.tx, c.ty, T_CRUMBLE);
      crumbles_[i--] = crumbles_[--ncrumbles_];
    }
  }
}

// ---------------------------------------------------------------- la coulee de boue
void Game::updateMud() {
  if (mudEnd_ > 0 && p_.x > mudEnd_) dawn_ = true;
  if (mudStart_ <= 0 || mudDone_) return;
  if (!mudOn_) {
    if (p_.x < mudStart_) return;
    mudOn_ = true;
    mudX_ = camX_ - 60;
    shake_ = 20;
    audio_->play(SFX_THUNDER);
    fx(E_TEXT, p_.x - 16, p_.y - 20, "Bahno!");
    return;
  }
  float v = pk(MUD_V, MUD_V_HARD, 2.0f);
  if (p_.x - mudX_ > 220) v = MUD_V_FAR;   // jamais tres loin derriere
  mudX_ += v;
  if (frame_ % 40 == 0) shake_ = 3;
  if (mudX_ >= mudEnd_ - 60) {
    mudDone_ = true;
    mudOn_ = false;
    return;
  }
  if (p_.x < mudX_ + 2 && !switched_) loseBoth();
}

// ---------------------------------------------------------------- l'eau qui monte
void Game::updateFlood() {
  if (!lvl_.def->flood) return;
  float feet = p_.y + PH;
  if (!floodOn_) {
    if (feet > lvl_.startY - 150) return;
    floodOn_ = true;
    floodY_ = lvl_.pixelH();
    shake_ = 20;
    audio_->play(SFX_THUNDER);
    fx(E_TEXT, p_.x - 24, p_.y - 20, "Voda stúpa!");
    return;
  }
  float v = pk(FLOOD_V, FLOOD_V_HARD, 0.3125f);
  if (floodY_ - feet > FLOOD_GAP) v = FLOOD_V_FAR;   // jamais tres loin dessous
  floodY_ -= v;
  if (floodY_ < floodEnd_) floodY_ = floodEnd_;
  if (feet - 12 > floodY_ && !switched_) {
    fx(E_DUST, p_.x + PW / 2 - 8, floodY_ - 12);
    loseBoth();
  }
}

// ---------------------------------------------------------------- les grilles des tuyaux
void Game::setGates(bool open) {
  for (int i = 0; i < nent_; i++) {
    Entity& e = ent_[i];
    if (e.type != E_GATE) continue;
    bool up = open && fabsf(e.x - gateX_) < GATE_REACH;
    e.state = up;
    for (int k = 0; k < 4; k++) lvl_.set((int)e.x >> 4, ((int)e.y >> 4) + k, up ? T_EMPTY : T_GATE);
  }
}

void Game::updateGates() {
  if (gateT_ <= 0) return;
  gateT_--;
  if (gateT_ > 0) {
    if (gateT_ <= 80 && gateT_ % 20 == 0) audio_->play(SFX_BUMP);   // ca va se refermer
    return;
  }
  for (int i = 0; i < nent_; i++)
    if (ent_[i].type == E_GATE && overlap(p_.x, p_.y, PW, PH, ent_[i].x, ent_[i].y, ent_[i].w, ent_[i].h)) {
      gateT_ = 1;   // jamais sur nous
      return;
    }
  setGates(false);
  audio_->play(SFX_CRUMBLE);
}

// ---------------------------------------------------------------- orage (niveau des Tatras)
void Game::updateWeather() {
  if (!lvl_.def->weather) return;
  int kind = lvl_.def->weather;
  float k = p_.x / (float)lvl_.pixelW();
  weatherLevel_ = k < 0.25f ? 0 : (k < 0.55f ? 1 : 2);
  if (kind == 2) weatherLevel_ = k < 0.55f ? 0 : 1;
  if (kind == 3) weatherLevel_ = dawn_ ? 0 : 1;
  if (flash_ > 0) flash_--;
  if (thunderIn_ > 0 && --thunderIn_ == 0) audio_->play(SFX_THUNDER);
  if (kind != 2 && weatherLevel_ >= 1 && --nextBolt_ <= 0) {
    // d'abord l'eclair, ensuite le tonnerre (najprv blesk, potom hrom)
    flash_ = kind == 3 ? 26 : 5;
    thunderIn_ = 18 + rnd() % 30;
    shake_ = 4;
    nextBolt_ = (weatherLevel_ == 2 ? 170 : 330) + rnd() % 200;
    if (kind == 3) nextBolt_ = (hard_ ? 190 : 130) + rnd() % 60;   // la nuit, ils montrent le chemin
  }
}

// ---------------------------------------------------------------- le train a attraper
float Game::carrySpeed() const {   // vitesse du train ou du tronc qui nous porte
  if (p_.riding < 0) return 0;
  const Entity& e = ent_[p_.riding];
  return e.type == E_WAGON ? trainMove_ : (e.type == E_RAFT ? e.vx : 0);
}

void Game::resetChasers() {   // le monsieur repart derriere le point de passage
  for (int i = 0; i < nent_; i++) {
    Entity& e = ent_[i];
    if (e.type != E_CHASER) continue;
    e.mode = checkX_ > e.baseX + 220 ? 1 : 0;
    e.x = e.mode ? checkX_ - 200 : e.baseX;
    e.y = (e.mode ? checkY_ : e.y + e.h) - e.h;
    e.timer = 0;
  }
}

void Game::resetTrain() {
  if (gateT_ > 0) {
    gateT_ = 0;
    setGates(false);
  }
  if (floodOn_) {
    floodY_ = checkY_ + 190;
    if (checkY_ >= lvl_.startY) floodOn_ = false;
  }
  mudOn_ = false;
  mudX_ = 0;
  for (int i = 0; i < nent_; i++)
    if (ent_[i].type == E_RAFT) {
      ent_[i].x = ent_[i].baseX;
      ent_[i].y = ent_[i].baseY;
      ent_[i].vx = ent_[i].vy = 0;
      ent_[i].mode = 0;
    }
  if (!train_) return;
  trainGo_ = false;
  trainV_ = trainMove_ = 0;
  for (int i = 0; i < nent_; i++)
    if (ent_[i].type == E_WAGON || ent_[i].type == E_GOAL) ent_[i].x = ent_[i].baseX;
}

void Game::updateTrain() {
  trainMove_ = 0;
  if (!train_ || state_ != S_PLAY) return;
  if (!trainGo_) {
    if (p_.x < trainStart_) return;
    trainGo_ = true;   // coup de sifflet, il part
    audio_->play(SFX_BELL);
    fx(E_TEXT, p_.x - 16, p_.y - 20, "Vlak!");
  }
  float top = pk(TRAIN_V, TRAIN_V_HARD, 2.0f);
  trainV_ += TRAIN_ACC;
  if (trainV_ > top) trainV_ = top;
  // au bout de la voie, il s'arrete
  if (ent_[trainHead_].x + CAR_W + trainV_ < lvl_.pixelW() - 24) trainMove_ = trainV_;
  // trop tard : la derniere voiture est partie sans nous
  bool aboard = p_.riding >= 0 && ent_[p_.riding].type == E_WAGON;
  if (!aboard && ent_[trainTail_].x > p_.x + 230) {
    fx(E_TEXT, p_.x - 24, p_.y - 20, "Neskoro!");
    loseBoth();   // les deux l'ont rate : pas de relais
  }
}

void Game::updateEntities() {
  updateTrain();
  updateGates();
  bool flowed = false;   // un seul courant a la fois
  for (int i = 0; i < nent_; i++) {
    Entity& e = ent_[i];
    switch (e.type) {
      case E_PIGEON:
        if (e.state == 0) {
          // demi-tour devant un mur, une butee ou un trou
          float nx = e.x + e.vx;
          int frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
          int ftx = frontX >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
          bool wall = lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.mark(ftx, fty);
          bool hole = lvl_.kindAt(ftx, fty + 1) == K_AIR;
          if (wall || hole) e.vx = -e.vx;
          else e.x = nx;
          e.timer++;
        } else if (--e.timer <= 0) {
          fx(E_SPARK, e.x + 2, e.y - 4);
          e.type = E_NONE;
        }
        break;
      case E_WASP:
        if (e.state == 0) {
          e.timer++;
          float t = e.timer * 0.025f;
          float ox = e.x;
          e.x = e.baseX + sinf(t) * 40;
          e.y = e.baseY + sinf(t * 3.1f) * 6;
          e.dir = e.x >= ox ? 1 : -1;
        } else {
          e.vy += GRAVITY;
          e.y += e.vy;
          if (e.y > lvl_.pixelH() + 20) e.type = E_NONE;
        }
        break;
      case E_SPRING:
        if (e.timer > 0) e.timer--;
        break;
      case E_TRAM: {
        if (e.state == 1) {
          // express : part quand on monte, reste au bout tant qu'on est dessus, puis revient tout seul
          if (e.dir > 0 && e.x <= e.baseX && e.timer == 0) {
            if (p_.riding != i) break;
            e.timer = 12;
          }
          if (e.timer > 0) {
            if (e.dir < 0 && p_.riding == i) break;
            if (--e.timer == 0) audio_->play(SFX_BELL);
            if (e.timer > 0) break;
          }
          float dx = EXPRESS_V * e.dir;
          if (e.dir < 0 && e.x + dx <= e.baseX) {
            e.x = e.baseX;
            e.dir = 1;
            break;
          }
          float lead = e.dir > 0 ? e.x + e.w + dx : e.x + dx;
          int ltx = ifloor(lead) >> 4, lty = (ifloor(e.y) + e.h - 1) >> 4;
          if (e.dir > 0 && (lvl_.mark(ltx, lty) || lvl_.kindAt(ltx, lty) == K_SOLID)) {
            e.dir = -1;
            e.timer = 90;
            break;
          }
          e.x += dx;
          if (p_.riding == i) {
            movePlayerX(dx);
            p_.y = e.y + TRAM_ROOF - PH;
          }
          break;
        }
        if (e.timer > 0) {   // arret aux butees
          if (--e.timer == 0) audio_->play(SFX_BELL);
          break;
        }
        float dx = 0.9f * e.dir;
        float lead = e.dir > 0 ? e.x + e.w + dx : e.x + dx;
        int ltx = ifloor(lead) >> 4, lty = (ifloor(e.y) + e.h - 1) >> 4;
        if (lvl_.mark(ltx, lty) || lvl_.kindAt(ltx, lty) == K_SOLID) {
          e.dir = -e.dir;
          e.timer = 70;
          break;
        }
        e.x += dx;
        if (p_.riding == i) {
          movePlayerX(dx);
          p_.y = e.y + TRAM_ROOF - PH;
        }
        break;
      }
      case E_PLATFORM: {
        // l'ascenseur reste en haut tant que le renard est dessus
        if (e.state == 1 && e.dir > 0 && e.y < e.baseY && p_.riding == i && e.timer < 30) e.timer = 30;
        if (e.timer > 0) {  // petite pause aux butees
          e.timer--;
          break;
        }
        float dx = 0, dy = 0;
        int tl = ifloor(e.x) >> 4;
        if (e.state == 0) {
          dx = PLATFORM_V * e.dir;
          float lead = e.dir > 0 ? e.x + e.w + dx : e.x + dx;
          int ltx = ifloor(lead) >> 4, lty = ifloor(e.y) >> 4;
          if (lvl_.mark(ltx, lty) || lvl_.kindAt(ltx, lty) == K_SOLID) {
            e.dir = -e.dir;
            e.timer = 30;
            break;
          }
        } else {
          // ascenseur : attend en bas qu'on monte dessus, monte, puis redescend tout seul
          bool atBase = e.dir > 0 && fabsf(e.y - e.baseY) < 0.5f;
          if (atBase && e.y >= e.baseY) {
            e.y = e.baseY;
            if (p_.riding != i) break;
            e.dir = -1;
          }
          if (e.dir > 0 && e.y + PLATFORM_VV >= e.baseY) {  // de retour en bas
            dy = e.baseY - e.y;
            e.y = e.baseY;
            if (p_.riding == i && !p_.climbing) p_.y = e.y - PH;
            break;
          }
          dy = PLATFORM_VV * e.dir;
          float lead = e.dir > 0 ? e.y + e.h + dy : e.y + dy;
          int lty = ifloor(lead) >> 4;
          if (lvl_.mark(tl, lty) || lvl_.kindAt(tl, lty) == K_SOLID || lty < 0 || lty >= lvl_.h) {
            // arret pile sur la grille : le dessus de la passerelle au ras de la roche voisine
            if (e.dir < 0) e.y = (float)((lty + 1) * TILE);
            if (p_.riding == i && !p_.climbing) p_.y = e.y - PH;
            e.dir = -e.dir;
            e.timer = 40;
            break;
          }
        }
        e.x += dx;
        e.y += dy;
        if (p_.riding == i && !p_.climbing) {
          if (dx) movePlayerX(dx);
          p_.y = e.y - PH;
        }
        break;
      }
      case E_SQUIRREL:
        if (e.state == 0) {
          e.vy += GRAVITY;
          if (e.vy > MAX_FALL) e.vy = MAX_FALL;
          // en l'air : avance ; a terre : attend puis bondit vers le renard
          float nx = e.x + e.vx;
          int frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
          int ftx = frontX >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
          if (e.vx && (lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.mark(ftx, fty))) e.vx = -e.vx;
          else e.x = nx;
          float prevB = e.y + e.h;
          e.y += e.vy;
          int bty = (ifloor(e.y) + e.h) >> 4;
          int bl = ifloor(e.x) >> 4, br = (ifloor(e.x) + e.w - 1) >> 4;
          bool landed = false;
          for (int tx = bl; tx <= br && !landed; tx++) {
            TileKind k = lvl_.kindAt(tx, bty);
            bool top = k == K_ONEWAY || (k == K_LADDER && lvl_.ladderTop(tx, bty));
            if (e.vy >= 0 && (k == K_SOLID || (top && prevB <= bty * TILE + 0.01f))) landed = true;
          }
          if (landed) {
            e.y = bty * TILE - e.h;
            e.vy = 0;
            e.vx = 0;
            if (++e.timer > 70 && fabsf(p_.x - e.x) < 150 && fabsf(p_.y - e.y) < 90) {
              e.dir = p_.x < e.x ? -1 : 1;
              e.vx = 1.3f * e.dir;
              e.vy = -4.2f;
              e.timer = 0;
            }
          }
          if (e.y > lvl_.pixelH() || lvl_.kindAt((ifloor(e.x) + 7) >> 4, (ifloor(e.y) + e.h - 2) >> 4) == K_WATER)
            e.type = E_NONE;
        } else if (--e.timer <= 0) {
          fx(E_SPARK, e.x, e.y - 4);
          e.type = E_NONE;
        }
        break;
      case E_BOTTLE:
      case E_PROOF:
        e.timer++;
        break;
      case E_DIVER: {
        if (e.state) {
          if (--e.timer <= 0) {
            fx(E_SPARK, e.x + 2, e.y - 4);
            e.type = E_NONE;
          }
          break;
        }
        float dv = pk(DIVE_V, DIVE_V_HARD, 2.25f);
        float gap = p_.x - (e.x + 10);
        if (e.mode == 0) {          // perche : guette le renard qui approche par dessous
          if (e.timer > 0) e.timer--;
          else if (fabsf(gap) < pk(DIVE_SEE, DIVE_SEE, 70) && p_.y + PH > e.y + e.h + 8 && p_.y - e.y < 200) {
            e.mode = 1;
            e.timer = pk(DIVE_ALERT, DIVE_ALERT_HARD, 60);
            e.dir = gap < 0 ? -1 : 1;
            fx(E_TEXT, e.x + 14, e.y - 16, "!");
          }
        } else if (e.mode == 1) {   // alerte, puis il vise l'endroit ou l'on sera
          if (--e.timer <= 0) {
            float dy = p_.y + PH - e.h - e.y;
            if (dy < 16) dy = 16;
            int n = (int)(dy / dv);
            float aim = easy_ ? gap : gap + p_.vx * (float)(n / 2);
            if (aim > 130) aim = 130;
            if (aim < -130) aim = -130;
            e.vx = aim / (float)n;
            e.vy = dv;
            e.dir = aim < 0 ? -1 : 1;
            e.timer = (int16_t)n;
            e.mode = 2;
          }
        } else if (e.mode == 2) {   // plongeon
          e.x += e.vx;
          e.y += e.vy;
          if (--e.timer <= 0) {
            e.mode = 3;
            e.vx = 0.75f * e.dir;
            e.vy = -1.5f;
          }
        } else if (e.mode == 3) {   // remontee
          e.x += e.vx;
          e.y += e.vy;
          if (e.y <= e.baseY) {
            e.y = e.baseY;
            e.mode = 4;
          }
        } else {                    // retour au perchoir
          e.dir = e.x < e.baseX ? 1 : -1;
          if (fabsf(e.x - e.baseX) <= 1.5f) {
            e.x = e.baseX;
            e.mode = 0;
            e.timer = 50;
          } else {
            e.x += 1.5f * e.dir;
          }
        }
        break;
      }
      case E_FROG: {
        if (e.state) {
          if (--e.timer <= 0) {
            fx(E_SPARK, e.x, e.y - 4);
            e.type = E_NONE;
          }
          break;
        }
        if (e.mode) {   // dans l'eau : elle attend, puis jaillit
          if (e.vy == 0 && e.y >= e.baseY + 14) {
            if (fabsf(p_.x - e.x) < 220 && ++e.timer > (pk(FROG_WAIT, FROG_WAIT_HARD, 75)) + 20) {
              e.timer = 0;
              e.vy = -FROG_LEAP;
              fx(E_DUST, e.x, e.baseY);
            }
          } else {
            e.vy += GRAVITY_HOLD;
            e.y += e.vy;
            if (e.vy > 0 && e.y >= e.baseY + 14) {
              e.y = e.baseY + 14;
              e.vy = 0;
              fx(E_DUST, e.x, e.baseY);
            }
          }
          if (e.vy == 0 && e.y < e.baseY + 14) e.vy = 0.5f;   // au depart elle glisse sous l'eau
          break;
        }
        e.vy += GRAVITY_HOLD;
        if (e.vy > MAX_FALL) e.vy = MAX_FALL;
        float nx = e.x + e.vx;
        int frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
        int ftx = frontX >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
        if (e.vx != 0 && (lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.mark(ftx, fty))) e.vx = -e.vx;
        else e.x = nx;
        float prevB = e.y + e.h;
        e.y += e.vy;
        int bty = (ifloor(e.y) + e.h) >> 4;
        int bl = ifloor(e.x) >> 4, br = (ifloor(e.x) + e.w - 1) >> 4;
        bool landed = false;
        for (int tx = bl; tx <= br && !landed; tx++) {
          TileKind k = lvl_.kindAt(tx, bty);
          bool top = k == K_ONEWAY || (k == K_LADDER && lvl_.ladderTop(tx, bty));
          if (e.vy >= 0 && (k == K_SOLID || (top && prevB <= bty * TILE + 0.01f))) landed = true;
        }
        if (landed) {
          e.y = bty * TILE - e.h;
          e.vy = 0;
          e.vx = 0;
          e.dir = p_.x < e.x ? -1 : 1;
          if (++e.timer > (pk(FROG_WAIT, FROG_WAIT_HARD, 75)) && fabsf(p_.x - e.x) < 190 && fabsf(p_.y - e.y) < 100) {
            e.vx = FROG_V * e.dir;
            e.vy = -FROG_JUMP;
            e.timer = 0;
          }
        }
        if (e.y > lvl_.pixelH() || lvl_.kindAt((ifloor(e.x) + 10) >> 4, (ifloor(e.y) + e.h - 2) >> 4) == K_WATER) {
          fx(E_DUST, e.x, e.y);
          e.type = E_NONE;
        }
        break;
      }
      case E_SHEEP: {
        if (e.mode > 0) e.mode--;   // le dos qui s'enfonce
        if (e.timer > 0) {
          e.timer--;
          break;
        }
        float gap = p_.x - e.x;
        bool near = fabsf(gap) < 110 && fabsf(gap) > 6 && fabsf(p_.y + PH - (e.y + e.h)) < 40;
        if (near) e.dir = gap < 0 ? -1 : 1;
        float nx = e.x + (near ? (pk(1.25f, 1.75f, 1.0f)) : 0.5f) * e.dir;
        int ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
        TileKind under = lvl_.kindAt(ftx, fty + 1);
        if (lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.kindAt(ftx, fty) == K_HAZARD || lvl_.mark(ftx, fty) ||
            (under != K_SOLID && under != K_ONEWAY)) {
          if (!near) e.dir = -e.dir;
        } else {
          e.x = nx;
          e.state = (e.state + 1) % 24;   // le pas
        }
        break;
      }
      case E_ROOSTER: {
        if (e.state) {
          if (--e.timer <= 0) {
            fx(E_SPARK, e.x, e.y);
            e.type = E_NONE;
          }
          break;
        }
        float gap = p_.x - e.x, dy = p_.y + PH - (e.y + e.h);
        if (e.mode == 0) {
          if (++e.timer > 40 && fabsf(gap) < 150 && fabsf(dy) < 70) {
            e.mode = 1;
            e.timer = pk(26, 16, 36);
            e.dir = gap < 0 ? -1 : 1;
            fx(E_TEXT, e.x - 12, e.y - 14, "Kikirikí!");
          }
        } else if (e.mode == 1) {
          if (--e.timer <= 0) {
            e.mode = 2;
            e.timer = 150;
          }
        } else {
          if (e.vy == 0 && e.timer % 40 == 0) e.dir = gap < 0 ? -1 : 1;
          if (e.vy == 0 && dy < -24 && fabsf(gap) < 64) e.vy = -4.75f;   // il saute quand on saute
          float nx = e.x + (pk(ROOSTER_V, ROOSTER_V_HARD, 1.5f)) * e.dir;
          int ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
          TileKind under = lvl_.kindAt(ftx, fty + 1);
          bool wall = lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.kindAt(ftx, fty) == K_HAZARD || lvl_.mark(ftx, fty);
          bool hole = e.vy == 0 && under != K_SOLID && under != K_ONEWAY;
          if (wall || hole) e.dir = -e.dir;
          else e.x = nx;
          if (--e.timer <= 0) {
            e.mode = 0;
            e.timer = 0;
          }
        }
        float prevB = e.y + e.h;
        e.vy += GRAVITY_HOLD;
        e.y += e.vy;
        if (e.vy > 0) {
          int bty = (ifloor(e.y) + e.h) >> 4;
          for (int tx = ifloor(e.x) >> 4; tx <= (ifloor(e.x) + e.w - 1) >> 4; tx++) {
            TileKind k = lvl_.kindAt(tx, bty);
            if (k == K_SOLID || (k == K_ONEWAY && prevB <= bty * TILE + 0.01f)) {
              e.y = bty * TILE - e.h;
              e.vy = 0;
              break;
            }
          }
          if (e.y > lvl_.pixelH() + 20) e.type = E_NONE;
        }
        break;
      }
      case E_FLOW:
        if (!flowed && state_ == S_PLAY && !p_.climbing && overlap(p_.x, p_.y, PW, PH, e.x, e.y, e.w, e.h)) {
          movePlayerX(FLOW_V * e.dir);
          flowed = true;
        }
        break;
      case E_DUCK:
        e.timer++;
        if (e.mode == 0) {
          if (floodOn_ && e.y + 12 > floodY_) e.y = floodY_ - 12;   // il flotte
        } else {
          Snap s = trailAt(TRAIL_DELAY + 8 * e.state);
          e.x = s.x - 1;
          e.y = s.y + PH - 16;
          e.dir = s.left ? -1 : 1;
        }
        break;
      case E_GOAT: {
        if (e.state) {
          if (--e.timer <= 0) {
            fx(E_SPARK, e.x + 4, e.y);
            e.type = E_NONE;
          }
          break;
        }
        float gap = p_.x - e.x;
        if (e.mode == 0) {
          e.timer++;
          if (fabsf(gap) < 175 && fabsf(p_.y + PH - (e.y + e.h)) < 44 && e.timer > 45) {
            e.mode = 1;
            e.timer = pk(GOAT_PAW, GOAT_PAW_HARD, 40);
            e.dir = gap < 0 ? -1 : 1;
            fx(E_TEXT, e.x + 10, e.y - 14, "!");
          }
        } else if (e.mode == 1) {
          if (--e.timer <= 0) {
            e.mode = 2;
            e.timer = 90;
          }
        } else {
          float nx = e.x + (pk(GOAT_V, GOAT_V_HARD, 2.5f)) * e.dir;
          int ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
          TileKind under = lvl_.kindAt(ftx, fty + 1);
          bool stop = lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.kindAt(ftx, fty) == K_HAZARD || lvl_.mark(ftx, fty) ||
                      (under != K_SOLID && under != K_ONEWAY && under != K_LADDER);
          if (stop || --e.timer <= 0) {   // un mur, un trou, ou essouffle
            e.mode = 0;
            e.timer = 0;
            fx(E_DUST, e.x + (e.dir < 0 ? 0 : 12), e.y + 14);
          } else {
            e.x = nx;
            if (e.timer % 10 == 0) fx(E_DUST, e.x + 6, e.y + 16);
          }
        }
        break;
      }
      case E_RAVEN: {
        if (e.state) {
          e.vy += GRAVITY;
          e.y += e.vy;
          if (e.y > lvl_.pixelH() + 20) e.type = E_NONE;
          break;
        }
        float gap = p_.x - e.x;
        e.timer++;
        if (e.mode == 0) {
          if (fabsf(gap) < 155 && e.timer > 60) {
            e.mode = 1;
            e.timer = 0;
            e.vx = e.vy = 0;
          }
        } else if (e.mode == 1) {   // il vise la tete, avec de l'inertie
          e.vx += gap > 0 ? RAVEN_ACC : -RAVEN_ACC;
          e.vy += p_.y + 6 > e.y ? RAVEN_ACC : -RAVEN_ACC;
          if (e.vx > RAVEN_V) e.vx = RAVEN_V;
          if (e.vx < -RAVEN_V) e.vx = -RAVEN_V;
          if (e.vy > RAVEN_V) e.vy = RAVEN_V;
          if (e.vy < -RAVEN_V) e.vy = -RAVEN_V;
          e.dir = e.vx < 0 ? -1 : 1;
          e.x += e.vx;
          e.y += e.vy;
          if (e.timer > 420) {
            e.mode = 2;
            e.timer = 0;
          }
        } else {                    // il file avec le butin
          e.x += 1.5f * e.dir;
          e.y -= 1.75f;
          if (e.y < -60) {
            e.x = e.baseX;
            e.y = e.baseY;
            e.mode = 0;
            e.timer = -240;
            loot_ = 0;
          }
        }
        break;
      }
      case E_UPDRAFT:
        e.timer = (e.timer + 1) % 240;
        break;
      case E_TORCH: {
        e.timer = (e.timer + 1) % 390;
        float aim = e.x + 8 + sinf(e.timer * 0.0161107f) * TORCH_RANGE;   // un aller-retour en 390 images
        e.vx = aim;
        e.dir = aim < e.x + 8 ? -1 : 1;
        float px = p_.x + PW / 2, ground = (float)(lvl_.pixelH() - 2 * TILE);
        bool lit = state_ == S_PLAY && fabsf(px - aim) < TORCH_HALF && p_.y + PH > ground - 56;
        if (lit && p_.onGround)
          for (int k = 0; k < nent_; k++)
            if (ent_[k].type == E_BOULDER && fabsf(px - (ent_[k].x + 16)) < 17 && fabsf(p_.y + PH - (ent_[k].y + 32)) < 4) lit = false;
        if (!lit) {
          e.mode = 0;
        } else {
          if (e.mode == 0) fx(E_TEXT, p_.x + 2, p_.y - 18, "!");
          if (++e.mode >= (pk(TORCH_GRACE, TORCH_GRACE - 4, TORCH_GRACE + 8))) {
            e.mode = 0;
            caught_ = true;
            fx(E_TEXT, e.x - 24, e.y - 14, "Baguette!");
          }
        }
        break;
      }
      case E_CAMERA: {
        e.timer = (e.timer + 1) % CAM_PERIOD;
        float aim = e.baseX + sinf(e.timer * CAM_W) * CAM_RANGE;
        e.vx = aim;
        float px = p_.x + PW / 2, py = p_.y + PH / 2, tip = e.y + 14;
        float t = (py - tip) / (e.baseY - tip);
        float cx = e.baseX + (aim - e.baseX) * t;
        bool lit = state_ == S_PLAY && t > 0 && t < 1.1f && fabsf(px - cx) < CAM_HALF * t + 3;
        if (lit && p_.onGround)
          for (int k = 0; k < nent_; k++)
            if (ent_[k].type == E_BOULDER && fabsf(px - (ent_[k].x + 16)) < 17 && fabsf(p_.y + PH - (ent_[k].y + 32)) < 4) lit = false;
        if (!lit) {
          e.mode = 0;
        } else {
          if (e.mode == 0) fx(E_TEXT, p_.x + 2, p_.y - 18, "!");
          if (++e.mode >= (pk(CAM_GRACE, CAM_GRACE - 4, CAM_GRACE + 10))) {
            e.mode = 0;
            caught_ = true;
            fx(E_TEXT, e.x - 24, e.y + 20, "Zamknuté!");
          }
        }
        break;
      }
      case E_CHASER: {
        float px = p_.x + PW / 2;
        if (e.mode == 0 && px > e.baseX + 220) e.mode = 1;
        if (e.mode == 0) break;
        e.x += pk(CHASER_V, CHASER_V_HARD, 1.875f);
        e.timer++;
        if (p_.onGround && e.x < p_.x) e.y = p_.y + PH - e.h;
        if (state_ == S_PLAY && overlap(p_.x + 2, p_.y + 2, PW - 4, PH - 2, e.x + 3, e.y + 2, e.w - 6, e.h - 2)) {
          caught_ = true;
          fx(E_TEXT, e.x - 6, e.y - 12, "Úsmev!");
        }
        break;
      }
      case E_ROBOT: {
        float nx = e.x + (pk(ROBOT_V, ROBOT_V_HARD, 0.375f)) * e.dir;
        int ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
        TileKind under = lvl_.kindAt(ftx, fty + 1);
        if (lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.kindAt(ftx, fty) == K_HAZARD || lvl_.mark(ftx, fty) ||
            (under != K_SOLID && under != K_ONEWAY)) {
          e.dir = -e.dir;
        } else {
          e.x = nx;
          e.state = (e.state + 1) % 24;
        }
        break;
      }
      case E_LOGSPAWN: {
        if (fabsf(p_.x - e.x) > 340) break;
        if (++e.timer < (pk(LOG_PERIOD, LOG_PERIOD_HARD, 220))) break;
        e.timer = 0;
        bool wallLeft = lvl_.kindAt(((int)e.x >> 4) - 1, (int)e.y >> 4) == K_SOLID;
        int k = spawn(E_LOG, e.x - 1, e.y - 2);
        if (k >= 0) {
          ent_[k].w = 18;
          ent_[k].h = 18;
          ent_[k].vx = (pk(LOG_V, LOG_V_HARD, 1.25f)) * (wallLeft ? 1 : -1);
        }
        break;
      }
      case E_LOG: {
        e.vy += GRAVITY;
        if (e.vy > MAX_FALL) e.vy = MAX_FALL;
        float nx = e.x + e.vx;
        int frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
        int ftx = frontX >> 4, fty = (ifloor(e.y) + 9) >> 4;
        if (lvl_.kindAt(ftx, fty) == K_SOLID || lvl_.mark(ftx, fty)) e.vx = -e.vx;   // contre un mur, il repart
        else e.x = nx;
        float prevB = e.y + e.h;
        e.y += e.vy;
        int bty = (ifloor(e.y) + e.h) >> 4;
        int mid = (ifloor(e.x) + 9) >> 4;   // il tombe des que son milieu depasse le bord
        TileKind k = lvl_.kindAt(mid, bty);
        bool top = k == K_ONEWAY || (k == K_LADDER && lvl_.ladderTop(mid, bty));
        if (k == K_SOLID || (top && prevB <= bty * TILE + 0.01f)) {
          e.y = bty * TILE - e.h;
          e.vy = 0;
        }
        e.timer++;
        if (e.timer > LOG_LIFE || e.y > lvl_.pixelH() || k == K_WATER || k == K_HAZARD || fabsf(e.x - p_.x) > 700) {
          fx(E_DUST, e.x, e.y);
          e.type = E_NONE;
        }
        break;
      }
      case E_BAT:
        if (e.state) {
          e.vy += GRAVITY;
          e.y += e.vy;
          if (e.y > lvl_.pixelH() + 20) e.type = E_NONE;
          break;
        }
        if (e.mode == 0) {
          if (e.timer > 0) e.timer--;
          else if (e.x - p_.x < (pk(150, 190, 110)) && e.x > p_.x - 20) {
            e.mode = 1;
            e.timer = 0;
          }
        } else {
          e.timer++;
          e.x -= pk(1.5f, 2.0f, 1.0f);
          e.y = e.baseY + 30 - cosf(e.timer * 0.05f) * 30;   // elle plonge, puis remonte, en douceur
          if (e.x < camX_ - 50) {   // loin derriere : elle retourne se pendre
            e.x = e.baseX;
            e.y = e.baseY;
            e.mode = 0;
            e.timer = 240;
          }
        }
        break;
      case E_BEAVER: {
        e.timer = (e.timer + 1) % BEAVER_PERIOD;
        if (e.timer == BEAVER_UP && fabsf(p_.x - e.x) < 180) audio_->play(SFX_BUMP);
        if (e.timer == BEAVER_HIT) {
          shake_ = fabsf(p_.x - e.x) < 180 ? 3 : shake_;
          // la queue : 26 px a gauche du castor
          if (p_.onGround && p_.x + PW > e.x - 24 && p_.x < e.x + 2 && fabsf(p_.y + PH - (e.y + e.h)) < 3) {
            p_.vy = holdA_ ? -BEAVER_V_HOLD : -BEAVER_V;
            p_.onGround = false;
            p_.coyote = 0;
            p_.jumpBuf = 0;
            p_.riding = -1;
            audio_->play(SFX_SPRING);
          }
        }
        break;
      }
      case E_RAFT: {
        bool on = p_.riding == i;
        if (e.mode == 0) {   // a la rive : part quand on monte
          e.vx = 0;
          if (on) {
            e.mode = 1;
            audio_->play(SFX_CHECK);
          }
          break;
        }
        float dx = pk(RAFT_V, RAFT_V_HARD, 1.625f);
        int ltx = ifloor(e.x + e.w + dx) >> 4, lty = (ifloor(e.y) + 8) >> 4;
        if (e.mode == 2 || lvl_.mark(ltx, lty) || lvl_.kindAt(ltx, lty) == K_SOLID) {
          e.mode = 2;        // l'autre rive
          dx = 0;
        }
        e.vx = dx;
        e.x += dx;
        // une cascade : il tombe quand son arriere a passe le bord
        int bx = (ifloor(e.x) - 6) >> 4;
        float floor_ = e.y;
        int row = (ifloor(e.y) + 4) >> 4;
        while (row < lvl_.h && lvl_.kindAt(bx, row) != K_WATER) row++;
        floor_ = (float)(row * TILE - 2);
        if (e.y < floor_) {
          e.vy += GRAVITY;
          e.y += e.vy;
          if (e.y >= floor_) {
            e.y = floor_;
            e.vy = 0;
            shake_ = 6;
            fx(E_DUST, e.x + 4, e.y - 8);
            fx(E_DUST, e.x + 44, e.y - 8);
            audio_->play(SFX_CRUMBLE);
          }
        }
        if (on) {
          if (dx != 0) movePlayerX(dx);
          p_.y = e.y - PH;
        }
        break;
      }
      case E_SCOOTSPAWN: {
        if (p_.x < e.x || p_.x > e.x + SCOOT_ZONE) break;
        int period = pk(SCOOT_PERIOD, SCOOT_PERIOD_HARD, 270);
        e.timer++;
        if (e.timer == period - SCOOT_BELL) {   // la sonnette previent
          audio_->play(SFX_BELL);
          e.mode = 1;
        }
        if (e.timer >= period) {
          e.timer = 0;
          e.mode = 0;
          float sx = (float)((int)camX_ + SCREEN_W + 12);
          if (lvl_.kindAt(((int)sx + 16) >> 4, (int)e.y >> 4) == K_SOLID) break;
          int k = spawn(E_SCOOTER, sx, e.y + TILE - 30);
          if (k >= 0) {
            ent_[k].w = 26;
            ent_[k].h = 30;
            ent_[k].vx = pk(-SCOOT_V, -SCOOT_V_HARD, -1.75f);
            ent_[k].dir = -1;
          }
        }
        break;
      }
      case E_SCOOTER:
        if (e.state) {              // renversee : elle glisse un peu
          if (--e.timer <= 0) {
            fx(E_SPARK, e.x + 4, e.y + 6);
            e.type = E_NONE;
          }
          break;
        }
        e.timer++;
        e.x += e.vx;
        {
          int feet = ifloor(e.y) + e.h;
          int mid = (ifloor(e.x) + 13) >> 4;
          TileKind under = lvl_.kindAt(mid, feet >> 4);
          if (under != K_SOLID && under != K_ONEWAY) {   // plus de rue : elle tombe
            e.vy += GRAVITY;
            e.y += e.vy;
          }
          if (lvl_.kindAt(ifloor(e.x) >> 4, (feet - 2) >> 4) == K_SOLID) {
            fx(E_DUST, e.x, e.y + 14);
            e.type = E_NONE;
          }
        }
        if (e.x < camX_ - 60 || e.y > lvl_.pixelH() + 20) e.type = E_NONE;
        break;
      case E_JET:
        e.timer = gateT_ > 0 ? 0 : (e.timer + 1) % JET_PERIOD;   // une vanne ouverte coupe les jets
        if (e.state > 0) e.state--;   // pas de double propulsion
        break;
      case E_WIND:
        e.timer = (e.timer + 1) % WIND_PERIOD;
        break;
      case E_ROCKSPAWN:
        if (fabsf(p_.x - e.x) < 220 && ++e.timer >= ROCK_PERIOD) {
          e.timer = 0;
          int k = spawn(E_ROCK, e.x + 2, e.y);
          if (k >= 0) {
            ent_[k].w = 12;
            ent_[k].h = 12;
          }
        }
        break;
      case E_ROCK: {
        e.vy += 0.22f;
        if (e.vy > 6) e.vy = 6;
        e.y += e.vy;
        e.timer++;
        int bx = (ifloor(e.x) + 6) >> 4, by = (ifloor(e.y) + e.h) >> 4;
        TileKind k = lvl_.kindAt(bx, by);
        if (e.timer > 8 && (k == K_SOLID || k == K_WATER || e.y > lvl_.pixelH())) {
          fx(E_DUST, e.x - 2, (float)(by * TILE - 14));
          e.type = E_NONE;
        }
        break;
      }
      case E_POP:
        e.vy += 0.3f;
        e.y += e.vy;
        if (--e.timer <= 0) {
          fx(E_SPARK, e.x, e.y);
          e.type = E_NONE;
        }
        break;
      case E_DUST:
      case E_SPARK:
        if (--e.timer <= 0) e.type = E_NONE;
        break;
      case E_TEXT:
        e.y -= 0.5f;
        if (--e.timer <= 0) e.type = E_NONE;
        break;
      case E_WAGON:
        e.x += trainMove_;
        if (trainMove_ > 0 && p_.riding == i && !p_.climbing) {
          movePlayerX(trainMove_);
          p_.y = e.y - PH;
        }
        break;
      case E_GOAL:
        if (train_) e.x += trainMove_;
        e.timer++;
        break;
      case E_CHECK:
        e.timer++;
        break;
      default:
        break;
    }
  }
}

void Game::interact() {
  Player& p = p_;
  revealSecrets();
  float px = p.x, py = p.y;
  // pointes
  int l = ifloor(px) >> 4, r = (ifloor(px) + PW - 1) >> 4;
  int t = ifloor(py) >> 4, b = (ifloor(py) + PH - 1) >> 4;
  for (int ty = t; ty <= b; ty++)
    for (int tx = l; tx <= r; tx++)
      if (lvl_.kindAt(tx, ty) == K_HAZARD && overlap(px, py, PW, PH, tx * TILE + 1, ty * TILE + 7, 14, 9))
        hurtPlayer(tx * TILE + 8);
  // l'eau du torrent : plouf
  if (lvl_.kindAt((ifloor(px) + PW / 2) >> 4, (ifloor(py) + PH - 4) >> 4) == K_WATER) {
    fx(E_DUST, px + PW / 2 - 8, (float)(((ifloor(py) + PH - 4) >> 4) * TILE - 12));
    killPlayer();
    return;
  }

  for (int i = 0; i < nent_ && !switched_; i++) {
    Entity& e = ent_[i];
    if (e.type == E_NONE) continue;
    switch (e.type) {
      case E_HEART:
        if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          collectHeart(e.x - 2, e.y - 2, false);
          e.type = E_NONE;
        }
        break;
      case E_JET: {
        // colonne d'eau au-dessus de la buse, seulement quand le jet est plein
        if (e.timer < JET_FULL) break;
        float top = e.y + TILE - JET_H;
        bool in = overlap(px, py, PW, PH, e.x + 2, top, e.w, JET_H);
        if (in && e.state) e.state = 20;   // une seule propulsion tant qu'on reste dans la colonne
        if (in && !e.state) {
          p.vy = holdA_ ? -JET_V_HOLD : -JET_V;
          p.onGround = false;
          p.riding = -1;
          p.climbing = false;
          p.coyote = 0;
          e.state = 20;
          audio_->play(SFX_SPRING);
        }
        break;
      }
      case E_WIND:
        if (e.dir == -2) {   // aspiration sans arret : la fuite des ventilateurs
          if (!p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
            p.vx -= p.onGround ? 0.07f : 0.10f;
            if (p.vx < -1.6f) p.vx = -1.6f;
            windT_ = 2;
          }
          break;
        }
        if (e.dir > 0) {   // vent arriere, sans arret
          if (!p.onGround && !p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h) && p.vx < 4.0f) p.vx += 0.1f;
          break;
        }
        if (e.timer > 30 && e.timer < WIND_ON && !p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          // rafale de face : on avance encore en marchant, mieux en courant (B)
          p.vx -= p.onGround ? 0.07f : 0.10f;
          if (p.vx < -1.6f) p.vx = -1.6f;
          windT_ = 2;
        }
        break;
      case E_ROCK:
        if (overlap(px + 2, py + 2, PW - 4, PH - 4, e.x, e.y, e.w, e.h)) {
          hurtPlayer(e.x + 6);
          fx(E_DUST, e.x - 2, e.y);
          e.type = E_NONE;
        }
        break;
      case E_BOTTLE:
        if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          if (p.hp < maxHp()) p.hp++;
          audio_->play(SFX_CHECK);
          fx(E_SPARK, e.x - 3, e.y - 2);
          fx(E_TEXT, e.x - 14, e.y - 14, "Voda!");
          e.type = E_NONE;
        }
        break;
      case E_SHEEP:
        if (overlap(px + 1, py + 2, PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
          if (p.vy > 0 && py + PH - p.vy <= e.y + 8) {   // un trampoline en laine
            p.vy = holdA_ ? -SHEEP_V_HOLD : -SHEEP_V;
            p.onGround = false;
            p.coyote = 0;
            e.timer = 30;
            e.mode = 14;
            audio_->play(SFX_SPRING);
            fx(E_TEXT, e.x + 2, e.y - 14, "Béé!");
          } else if (e.timer == 0) {                       // un coup de tete, sans mal
            p.vx = px + PW / 2 < e.x + e.w / 2 ? -3.0f : 3.0f;
            p.vy = -2;
            p.onGround = false;
            p.climbing = false;
            e.timer = 45;
            audio_->play(SFX_BUMP);
          }
        }
        break;
      case E_PLATE:
        if (e.state == 0 && holdDown_ && p.onGround && fabsf(py + PH - e.y) < 1 && px + PW / 2 > e.x && px + PW / 2 < e.x + e.w) {
          e.state = 1;
          lvl_.set((int)e.x >> 4, (int)e.y >> 4, T_EMPTY);
          lvl_.set(((int)e.x >> 4) + 1, (int)e.y >> 4, T_EMPTY);
          audio_->play(SFX_CRUMBLE);
          fx(E_DUST, e.x + 8, e.y - 8);
          fx(E_TEXT, e.x, e.y - 50, "Cvak!");
        }
        break;
      case E_VALVE:
        if (gateT_ == 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          gateT_ = pk(GATE_OPEN, GATE_OPEN_HARD, 340);
          gateX_ = e.x;
          setGates(true);
          audio_->play(SFX_CHECK);
          fx(E_TEXT, e.x - 18, e.y - 14, "Otvorené!");
        }
        break;
      case E_DUCK:
        if (e.mode == 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          e.mode = 1;
          e.state = (uint8_t)++ducks_;
          for (int k = 0; k < 3; k++) collectHeart(e.x, e.y, true);
          audio_->play(SFX_CHECK);
          fx(E_TEXT, e.x - 4, e.y - 14, "Píp!");
        }
        break;
      case E_MATO:
        if (e.timer < 0) {
          e.timer++;
        } else if (p.onGround && fabsf(py + PH - e.y) < 1 && px + PW > e.x && px < e.x + e.w) {
          if (++e.timer == 1) fx(E_TEXT, e.x + 2, e.y - 56, "Drž sa!");
          if (e.timer >= MATO_WAIT) {
            p.vy = holdA_ ? -MATO_V_HOLD : -MATO_V;
            p.onGround = false;
            p.riding = -1;
            p.coyote = 0;
            e.timer = -30;
            audio_->play(SFX_SPRING);
          }
        } else {
          e.timer = 0;
        }
        break;
      case E_UPDRAFT:   // Andrea, oreilles ouvertes (A tenu) : l'air la porte
        if (rabbit_ && holdA_ && !p.onGround && !p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          p.vy -= 0.5f;
          if (p.vy < -3.0f) p.vy = -3.0f;
        }
        break;
      case E_RAVEN:
        if (e.state != 0 || e.mode != 1) {
          if (e.state != 0 || e.mode == 0) break;
        }
        if (overlap(px + 1, py + 2, PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
          if (p.vy > 0 && py + PH - p.vy <= e.y + 8) {   // on lui saute dessus : il rend tout
            e.state = 1;
            e.vy = -2;
            p.vy = holdA_ ? -STOMP_V_HOLD : -STOMP_V;
            p.coyote = 0;
            audio_->play(SFX_STOMP);
            for (; loot_ > 0; loot_--) collectHeart(e.x, e.y, true);
          } else if (e.mode == 1) {
            int n = hearts_ < 5 ? hearts_ : 5;
            hearts_ -= n;
            loot_ += n;
            e.mode = 2;
            e.timer = 0;
            audio_->play(SFX_BUMP);
            fx(E_TEXT, e.x - 10, e.y - 14, "Zlodej!");   // voleur
          }
        }
        break;
      case E_PROOF:
        if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          proof_ = true;
          audio_->play(SFX_LIFE);
          fx(E_SPARK, e.x, e.y);
          fx(E_TEXT, e.x - 14, e.y - 14, "Dôkaz!");
          e.type = E_NONE;
        }
        break;
      case E_LOG:   // on peut rebondir dessus, il continue de rouler
        if (overlap(px + 1, py + 2, PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
          if (p.vy > 0 && py + PH - p.vy <= e.y + 8) {
            p.vy = holdA_ ? -STOMP_V_HOLD : -STOMP_V;
            p.coyote = 0;
            audio_->play(SFX_STOMP);
          } else {
            hurtPlayer(e.x + 9);
          }
        }
        break;
      case E_ROBOT:
        if (overlap(px + 1, py + 2, PW - 2, PH - 2, e.x, e.y, e.w, e.h)) hurtPlayer(e.x + e.w / 2);   // pas de saut dessus : les brosses
        break;
      case E_PIGEON:
      case E_WASP:
      case E_SQUIRREL:
      case E_DIVER:
      case E_SCOOTER:
      case E_FROG:
      case E_BAT:
      case E_GOAT:
      case E_ROOSTER:
        if (e.state != 0) break;
        if (e.type == E_FROG && e.mode && e.vy == 0) break;   // sous l'eau
        if (overlap(px + 1, py + 2, PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
          if (p.vy > 0 && py + PH - p.vy <= e.y + 8) {
            // on lui saute dessus
            e.state = 1;
            e.timer = 30;
            if (e.type == E_WASP || e.type == E_BAT) e.vy = -2;
            p.vy = holdA_ ? -STOMP_V_HOLD : -STOMP_V;
            p.coyote = 0;
            audio_->play(SFX_STOMP);
            fx(E_SPARK, e.x + e.w / 2 - 8, e.y - 6);
          } else {
            hurtPlayer(e.x + e.w / 2);
          }
        }
        break;
      case E_SPRING:
        if (p.vy >= 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h) && py + PH - p.vy <= e.y + 5) {
          p.y = e.y - PH;
          p.vy = holdA_ ? -SPRING_V_HOLD : -SPRING_V;
          p.onGround = false;
          p.coyote = 0;
          e.timer = 12;
          audio_->play(SFX_SPRING);
        }
        break;
      case E_CHECK:
        if (e.state == 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          e.state = 1;
          checkX_ = e.x;
          checkY_ = e.y + e.h;
          if (hard_ && compDown_ > 0) compDown_ = 1;   // Tazke : le compagnon revient ici
          audio_->play(SFX_CHECK);
          fx(E_SPARK, e.x, e.y - 4);
        }
        break;
      case E_TRAM:
        if (e.state == 1 && e.dir > 0 && e.x <= e.baseX) break;   // express a l'arret : sans danger
        if (p.riding != i && p.invuln == 0 &&
            overlap(px + 2, py + 4, PW - 4, PH - 6, e.x + 4, e.y + TRAM_ROOF + 6, e.w - 8, e.h - TRAM_ROOF - 8))
          hurtPlayer(e.x + e.w / 2);
        break;
      case E_GOAL:
        if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
          state_ = S_CLEAR;
          stateTime_ = 0;
          levelCleared();
          p.vx = 0;
          p.climbing = false;
          p.anim = A_WIN;
          p.animTime = 0;
          p.facingLeft = false;
          audio_->music(-1);
          audio_->play(SFX_WIN);
        }
        break;
      default:
        break;
    }
  }
}

void Game::hurtPlayer(float fromX) {
  Player& p = p_;
  if (p.invuln > 0 || state_ != S_PLAY) return;
  p.hp--;
  shake_ = 8;
  if (p.hp <= 0) {
    killPlayer();
    return;
  }
  p.invuln = INVULN;
  p.climbing = false;
  p.vx = (p.x + PW / 2 < fromX) ? -2.5f : 2.5f;
  p.vy = -3.5f;
  p.onGround = false;
  p.riding = -1;
  audio_->play(SFX_HURT);
}

void Game::killPlayer() {
  if (state_ != S_PLAY) return;
  if (duo() && compDown_ == 0) {   // l'autre est debout : on bascule, sans perdre de vie
    switchChar(true);
    switched_ = true;
    fx(E_TEXT, p_.x - 6, p_.y - 16, "Hop!");
    return;
  }
  state_ = S_DYING;
  stateTime_ = 0;
  p_.vy = -6.5f;
  p_.vx = 0;
  p_.anim = A_HURT;
  p_.riding = -1;
  p_.climbing = false;
  audio_->music(-1);
  audio_->play(SFX_DIE);
}

void Game::updateCamera(bool snap) {
  float target = p_.x + PW / 2 - 150;
  lookAhead_ += (p_.vx * 22 - lookAhead_) * 0.04f;
  target += lookAhead_;
  float maxX = lvl_.pixelW() - SCREEN_W;
  float ty = p_.y + PH - 160;
  float maxY = lvl_.pixelH() - SCREEN_H;
  if (snap) {
    camX_ = target;
    camY_ = ty;
  } else {
    camX_ += (target - camX_) * 0.18f;
    camY_ += (ty - camY_) * 0.12f;
  }
  if (camX_ < 0) camX_ = 0;
  if (camX_ > maxX) camX_ = maxX;
  if (camY_ > maxY) camY_ = maxY;
  if (camY_ < 0) camY_ = 0;
}

// ---------------------------------------------------------------- rendu
void Game::renderBand(Band& b) {
  drawWorld(b);
  postProcess(b);
  if (state_ == S_TITLE) {
    drawTitle(b);
    return;
  }
  drawHud(b);
  drawOverlay(b);
}

// pluie, nuit qui tombe et eclairs (niveau des Tatras), sur le decor mais sous le HUD
void Game::postProcess(Band& b) {
  if (lvl_.def->light == 1) {   // le soir : un quart de vert et de bleu en moins
    int n = SCREEN_W * b.h;
    for (int i = 0; i < n; i++) b.buf[i] -= (b.buf[i] >> 2) & 0x01E7;
  }
  if (lvl_.def->light == 2 && dawn_) {   // le matin se leve
    int n = SCREEN_W * b.h;
    for (int i = 0; i < n; i++) b.buf[i] |= 0x1020;
  }
  if (mudOn_ || mudDone_) drawMud(b);
  if (floodOn_) {   // l'eau : tout ce qui est dessous devient bleu
    int top = (int)floodY_ - (int)camY_;
    for (int r = 0; r < b.h; r++) {
      int y = b.y0 + r;
      if (y < top - 1) continue;
      uint16_t* row = b.buf + r * SCREEN_W;
      for (int x = 0; x < SCREEN_W; x++) {
        int wave = ((x + (int)camX_ + (int)(frame_ / 3)) / 12) % 2;
        if (y < top + wave) continue;
        row[x] = y < top + wave + 2 ? 0xAEBC : ((row[x] >> 1) & 0x7BEF) + 0x1250;
      }
    }
  }
  if (!lvl_.def->weather || state_ == S_TITLE) return;
  int n = SCREEN_W * b.h;
  if (night()) {
    darkness(b);
  } else if (flash_ > 0) {
    for (int i = 0; i < n; i++) b.buf[i] = b.buf[i] - ((b.buf[i] >> 2) & 0x39E7) + 0x39E7;   // tout s'eclaire : un quart de blanc
  } else if (weatherLevel_ == 2) {
    for (int i = 0; i < n; i++) b.buf[i] = (b.buf[i] >> 1) & 0x7BEF;   // moitie moins de lumiere
  } else if (weatherLevel_ == 1) {
    for (int i = 0; i < n; i++) {
      uint16_t c = b.buf[i];
      b.buf[i] = c - ((c >> 2) & 0x39E7);   // un quart de moins
    }
  }
  if (weatherLevel_ >= 1) {
    // pluie : traits obliques qui tombent vite, plus nombreux quand l'orage est la
    int drops = weatherLevel_ == 2 ? 90 : 45;
    uint16_t col = weatherLevel_ == 2 ? 0x8C71 : 0xAD97;
    for (int i = 0; i < drops; i++) {
      int x = (int)((i * 2654435761u >> 7) % 340) - (int)((frame_ * 3) % 340) ;
      int y = (int)(((i * 40503u) + frame_ * 11u) % 260) - 10;
      x = ((x % 340) + 340) % 340 - 10;
      for (int k = 0; k < 6; k++) {
        int yy = y + k, xx = x - k / 2;
        if (yy < b.y0 || yy >= b.y0 + b.h || xx < 0 || xx >= SCREEN_W) continue;
        b.buf[(yy - b.y0) * SCREEN_W + xx] = col;
      }
    }
  }
}

// la nuit : un halo autour du joueur, le faisceau des lampes, et tout le reste presque noir ; un eclair montre tout
void Game::darkness(Band& b) {
  int cx = (int)camX_, cy = (int)camY_;
  int px = (int)p_.x + PW / 2 - cx, py = (int)p_.y + PH / 2 - cy;
  const Entity* lamp[3];
  int nl = 0;
  for (int i = 0; i < nent_ && nl < 3; i++)
    if (ent_[i].type == E_TORCH && fabsf(ent_[i].x - p_.x) < 420) lamp[nl++] = &ent_[i];
  int ground = lvl_.pixelH() - 2 * TILE - cy;
  for (int r = 0; r < b.h; r++) {
    int y = b.y0 + r;
    uint16_t* row = b.buf + r * SCREEN_W;
    int dy = y - py, hw = -1;
    if (dy > -HALO && dy < HALO) {
      hw = HALO;
      while (hw * hw > HALO * HALO - dy * dy) hw--;
    }
    if (flash_ > 20) {
      for (int x = 0; x < SCREEN_W; x++) row[x] = row[x] - ((row[x] >> 2) & 0x39E7) + 0x39E7;   // un quart de blanc
    } else if (flash_ == 0) {
      for (int x = 0; x < SCREEN_W; x++) {
        uint16_t c = row[x];
        int dx = x - px;
        if (dx >= -hw && dx <= hw) row[x] = c - ((c >> 2) & 0x39E7);
        else row[x] = ((c >> 2) & 0x39E7) | 0x0002;
      }
    }
    for (int k = 0; k < nl; k++) {   // le faisceau : de la lampe au sol
      int lx = (int)lamp[k]->x + 8 - cx, ly = (int)lamp[k]->y + 20 - cy, gx = (int)lamp[k]->vx - cx;
      if (y < ly || y >= ground || ground <= ly) continue;
      int t = y - ly, full = ground - ly;
      int mid = lx + (gx - lx) * t / full, half = 2 + (TORCH_HALF + 2) * t / full;
      int a = mid - half < 0 ? 0 : mid - half, z = mid + half >= SCREEN_W ? SCREEN_W - 1 : mid + half;
      for (int x = a; x <= z; x++) row[x] = ((row[x] >> 1) & 0x7BEF) + 0x7B88;   // moitie decor, moitie lumiere jaune
    }
  }
}

// la boue : une masse brune qui avance, au front bombe, avec des pierres
void Game::drawMud(Band& b) {
  int cy = (int)camY_, mx = (int)mudX_ - (int)camX_;
  int ground = lvl_.pixelH() - 2 * TILE - cy;
  for (int r = 0; r < b.h; r++) {
    int y = b.y0 + r, d = y - (ground - 130);
    if (d < 0 || y > ground + 6) continue;
    int wave = (int)((frame_ * 2 + y * 5) % 32);
    int edge = mx - (d < 70 ? (70 - d) : 0) + (wave < 16 ? wave : 31 - wave) / 2;
    if (edge <= 0) continue;
    if (edge > SCREEN_W) edge = SCREEN_W;
    b.fillRect(0, y, edge, 1, d < 4 ? 0x9B68 : ((d / 9 + (int)(frame_ / 10)) % 3 ? 0x6A25 : 0x59C4));
    if (edge > 6) b.fillRect(edge - 4, y, 4, 1, 0x9B68);
  }
  if (mx > -16) b.frame(spr_bahno, 0, mx - 52, ground - 58);   // le front peint de la coulee
}

void Game::drawWorld(Band& b) {
  const Theme& th = *lvl_.def->theme;
  int cx = (int)camX_ + (shake_ ? ((frame_ & 2) ? 2 : -2) : 0);
  int cy = (int)camY_;
  int ground = lvl_.pixelH() - 2 * TILE - cy;
  if (lvl_.h > 20) {   // niveau vertical : le decor descend doucement pendant qu'on monte
    b.wrapRow(*th.far, cx / 5, 0);
    b.wrapRow(*th.mid, cx / 2, SCREEN_H - 2 * TILE - th.mid->h + (lvl_.pixelH() - SCREEN_H - cy) / 14);
  } else {
    b.wrapRow(*th.far, cx / 5, -(cy / 10));
    b.wrapRow(*th.mid, cx / 2, ground - th.mid->h);
  }
  // sous le niveau de la rue : terre sombre (les trous ne montrent pas le ciel)
  b.fillRect(0, ground, SCREEN_W, SCREEN_H - ground, th.under);
  b.fillRect(0, ground + 20, SCREEN_W, SCREEN_H - ground - 20, th.under2);

  if (lvl_.def->cave > 0) {   // sous terre : la paroi du tuyau
    int y0 = lvl_.def->cave * TILE - cy;
    b.fillRect(0, y0, SCREEN_W, SCREEN_H - y0, 0x31A8);
    for (int i = 0; i < 5; i++) b.fillRect(0, y0 + 6 + i * 16, SCREEN_W, 1, 0x2966);
    for (int x = -(cx % 64); x < SCREEN_W; x += 64) b.fillRect(x, y0, 3, 5 * TILE, 0x4A8B);
  }

  // decor et objets derriere le joueur
  for (int i = 0; i < nent_; i++) {
    const Entity& e = ent_[i];
    if (e.type == E_BENCH || e.type == E_FLOWERS || e.type == E_CHECK || e.type == E_GOAL || e.type == E_TRAM ||
        e.type == E_HUT || e.type == E_TIP || e.type == E_MATO || e.type == E_VALVE || (e.type == E_FROG && e.mode))
      drawEntity(b, e);
  }

  if (train_) drawTrack(b, cx, cy);
  // tuiles
  const Image8& ts = *th.tiles;
  int ty0 = (b.y0 + cy) >> 4, ty1 = (b.y0 + b.h - 1 + cy) >> 4;
  int tx0 = cx >> 4, tx1 = (cx + SCREEN_W - 1) >> 4;
  for (int ty = ty0; ty <= ty1; ty++) {
    for (int tx = tx0; tx <= tx1; tx++) {
      uint8_t t = lvl_.at(tx, ty);
      if (t == T_EMPTY || t == T_HIDDEN || t >= T_PLATE || tx < 0 || tx >= lvl_.w) continue;
      if (t == T_SECRET) {
        const SecretRegion& sr = secrets_[lvl_.regionAt(tx, ty)];
        if (sr.revealed) {
          // le mur s'efface en vague a partir de l'endroit ou l'on est entre
          int age = (int)frame_ - sr.t0, d = abs(tx - sr.ox) + abs(ty - sr.oy);
          if (age >= 5 * d + 10) continue;
          if (age >= 5 * d && (frame_ / 2) % 2) continue;
        }
        t = lvl_.lookAt(tx, ty);
      }
      int dy = ty * TILE - cy;
      if (bumpT_ > 0 && tx == bumpTx_ && ty == bumpTy_) dy -= (bumpT_ > 4 ? 8 - bumpT_ : bumpT_);
      if (t == T_WATER_TOP && ((frame_ / 16 + tx) & 1)) t = T_WATER_TOP2;  // vaguelettes
      int dx = 0;
      if (t == T_CRUMBLE) {
        for (int i = 0; i < ncrumbles_; i++)
          if (crumbles_[i].tx == tx && crumbles_[i].ty == ty && crumbles_[i].t < CRUMBLE_DELAY) {
            t = T_CRUMBLE_HIT;                               // ca se fissure...
            dx = (crumbles_[i].t / 2) % 2 ? 1 : -1;         // ... et ca tremble
          }
      }
      if (t == T_SPIKES && lvl_.at(tx, ty + 1) == T_EMPTY) t = 22 + (frame_ / 5) % 2;   // en l'air : un fil electrique
      b.blit(ts, (t % 8) * TILE, (t / 8) * TILE, TILE, TILE, tx * TILE - cx + dx, dy);
    }
  }

  for (int i = 0; i < nent_; i++) {
    const Entity& e = ent_[i];
    if (e.type == E_NONE || e.type == E_BENCH || e.type == E_FLOWERS || e.type == E_CHECK ||
        e.type == E_GOAL || e.type == E_TRAM || e.type == E_DUST || e.type == E_SPARK || e.type == E_TEXT ||
        e.type == E_HUT || e.type == E_WAGON || e.type == E_TIP || e.type == E_MATO || e.type == E_VALVE || e.type == E_FLOW || (e.type == E_FROG && e.mode) || e.type == E_BOULDER || hiddenBySecret(e))
      continue;
    drawEntity(b, e);
  }
  if (state_ != S_TITLE) {
    if (duo()) drawFollower(b);
    drawPlayer(b);
  }
  for (int i = 0; i < nent_; i++) {
    const Entity& e = ent_[i];
    if (e.type == E_DUST || e.type == E_SPARK || e.type == E_TEXT || e.type == E_BOULDER || e.type == E_FLOW) drawEntity(b, e);
  }
}

// la voie : un rail et les piles du viaduc, derriere le quai ; puis le train
void Game::drawTrack(Band& b, int cx, int cy) {
  int y = lvl_.pixelH() - 2 * TILE - cy + 5;
  int from = (int)ent_[trainTail_].baseX - 40;
  int x0 = from - cx < 0 ? 0 : from - cx;
  if (x0 >= SCREEN_W) return;
  b.fillRect(x0, y, SCREEN_W - x0, 2, 0xA514);
  b.fillRect(x0, y + 2, SCREEN_W - x0, 5, 0x6B2B);
  for (int px = (cx + x0) / 160 * 160; px < cx + SCREEN_W; px += 160)
    if (px >= from) b.fillRect(px - cx, y + 7, 18, 40, 0x83AC);
  for (int i = 0; i < nent_; i++)
    if (ent_[i].type == E_WAGON) drawEntity(b, ent_[i]);
}

void Game::drawEntity(Band& b, const Entity& e) {
  int cx = (int)camX_, cy = (int)camY_;
  int sx = (int)lroundf(e.x) - cx, sy = (int)lroundf(e.y) - cy;
  if (sx < -136 || sx > SCREEN_W + 10) return;
  if (sy - 26 > b.y0 + b.h || sy + (e.h > 64 ? e.h + 16 : 64) < b.y0) return;
  switch (e.type) {
    case E_HEART: {
      int bob = ((frame_ + (int)e.baseX) / 20) % 2;
      b.frame(spr_medovnik, (frame_ / 8 + (int)e.baseX / 16) % 4, sx - 2, sy - 2 - bob);
      break;
    }
    case E_POP:
      b.frame(spr_medovnik, (frame_ / 4) % 4, sx - 2, sy - 2);
      break;
    case E_PIGEON:
      {
        const Sheet& bird = levelIndex_ >= 10 ? spr_racek : spr_holub;   // monde 6 : mouettes
        static const uint8_t WALK[4] = { 0, 1, 3, 1 };   // pas ou battement d'ailes (2 : assomme)
        if (e.state == 0) b.frame(bird, WALK[(e.timer / 7) % 4], sx - 7, sy - 8, e.vx < 0);
        else b.frame(bird, 2, sx - 7, sy - 8, e.vx < 0);
      }
      break;
    case E_DIVER: {
      // 0 perche, 1-2 vol, 3 plongeon, 4 assomme
      int f = e.state ? 4 : (e.mode == 0 ? 0 : (e.mode == 2 ? 3 : 1 + (frame_ / 5) % 2));
      if (e.mode == 1 && !e.state && levelIndex_ < 8) f = 5;   // le pigeon se redresse : il va plonger
      if (e.mode == 1 && !e.state) sx += (e.timer / 2) % 2 ? 1 : -1;
      b.frame(levelIndex_ >= 8 ? spr_dron : spr_letec, f, sx - 7, sy - 8, e.dir < 0);
      break;
    }
    case E_SCOOTSPAWN:
      // la sonnette : un signe au bord droit de l'ecran, a la hauteur de la rue
      if (e.mode && (frame_ / 6) % 2) b.text(font_big, SCREEN_W - 36, sy - 22, "‹‹!", YELLOW, BLACK);
      break;
    case E_SCOOTER:
      b.frame(spr_kolobezka, e.state ? 2 : e.timer < 45 ? 3 : (e.timer / 6) % 2, sx - 11, sy - 18, false);
      break;
    case E_FROG:
      b.frame(spr_zaba, e.state ? 2 : (e.vy != 0 ? 1 : 0), sx - 6, sy - 12, e.dir < 0);
      break;
    case E_SHEEP:
      b.frame(spr_ovca, e.mode ? 2 : (e.state / 12) % 2, sx - 10, sy - 8, e.dir < 0);
      break;
    case E_ROOSTER:
      b.frame(spr_kohut, e.state ? 3 : (e.mode == 1 ? 2 : (e.mode == 2 ? (e.timer / 5) % 2 : 0)), sx - 6, sy - 8, e.dir < 0);
      break;
    case E_PLATE:
      b.fillRect(sx, sy + (e.state ? 0 : 16), 32, lvl_.def->cave * TILE - (int)e.y - (e.state ? 0 : 16), 0x31A8);
      if (!e.state) {
        b.frame(spr_poklop, 0, sx, sy);
        if (fabsf(p_.x - e.x) < 90) {   // une fleche qui danse
          int by = sy - 60 + (int)(frame_ / 8) % 4;
          b.fillRect(sx + 14, by, 4, 6, YELLOW);
          for (int r = 0; r < 5; r++) b.fillRect(sx + 11 + r, by + 6 + r, 10 - 2 * r, 1, YELLOW);
        }
      } else {
        b.fillRect(sx, sy, 2, lvl_.def->cave * TILE - (int)e.y, 0x4A8B);
        b.fillRect(sx + 30, sy, 2, lvl_.def->cave * TILE - (int)e.y, 0x4A8B);
      }
      break;
    case E_VALVE:
      b.frame(spr_ventil, gateT_ > 0 && (gateT_ > 80 || (gateT_ / 10) % 2) ? 1 : 0, sx, sy);
      break;
    case E_GATE:
      if (e.state) {
        b.fillRect(sx + 1, sy, 14, 5, 0x6B4D);
        if (gateT_ <= 80) b.fillRect(sx + 1, sy + 5, 14, 2, YELLOW);
      } else {
        b.frame(spr_mreza, 0, sx, sy);
      }
      break;
    case E_FLOW:
      for (int i = 0; i < e.w; i += 4) {   // une lame d'eau, des traits qui filent
        int wy = ((i + (int)e.x) / 8 + (int)(frame_ / 8)) % 2;
        b.fillRect(sx + i, sy + e.h - 7 + wy, 4, 7 - wy, 0x3CB5);
      }
      for (int i = 0; i < 6; i++) {
        int d = (int)((frame_ * 3 + i * 43) % (e.w - 12));
        b.fillRect(sx + (e.dir > 0 ? d : e.w - 12 - d), sy + e.h - 6 + (i * 5) % 5, 12, 1, 0xCF1C);
      }
      break;
    case E_DUCK:
      b.frame(spr_kaca, (e.timer / 10) % 2, sx, sy, e.dir < 0);
      break;
    case E_MATO:
      b.frame(spr_mato, e.timer < 0 ? 1 : 0, sx, sy + (e.timer > 0 ? e.timer / 8 : 0));
      break;
    case E_GOAT: {
      int f = e.state ? 3 : (e.mode == 2 ? 1 + (e.timer / 5) % 2 : 0);
      if (e.mode == 1 && !e.state) sx += (e.timer / 2) % 2 ? 1 : -1;
      b.frame(spr_kamzik, f, sx - 11, sy - 20, e.dir < 0);
      break;
    }
    case E_RAVEN:
      b.frame(spr_krkavec, e.state ? 3 : (e.mode || lvl_.kindAt((ifloor(e.x) + 11) >> 4, (ifloor(e.y) + e.h) >> 4) == K_AIR ? 1 + (frame_ / 6) % 2 : 0), sx - 5, sy - 8, e.dir < 0);
      break;
    case E_UPDRAFT:
      // colonne d'air : deux files d'images peintes empilees, qui ondulent
      for (int c = 0; c < 2; c++)
        for (int k = 0, y = sy + e.h - spr_vzduch.fh; y > sy - spr_vzduch.fh / 2; k++, y -= spr_vzduch.fh)
          b.frame(spr_vzduch, (frame_ / 8 + k + c * 2) % 3, sx + 8 + c * 32, y, c == 1);
      break;
    case E_CAMERA: {
      int ox = sx - (int)e.x, oy = sy - (int)e.y;
      int tipX = (int)e.baseX + ox, tipY = sy + 14, floorY = (int)e.baseY + oy, aimX = (int)e.vx + ox;
      for (int r = 0; r < b.h; r++) {
        int y = b.y0 + r;
        if (y < tipY || y > floorY) continue;
        int dy = y - tipY, span = floorY - tipY;
        int c = tipX + (aimX - tipX) * dy / span, hw = (int)CAM_HALF * dy / span + 1;
        uint16_t* row = b.buf + r * SCREEN_W;
        for (int x = c - hw; x <= c + hw; x++)
          if (x >= 0 && x < SCREEN_W) row[x] = row[x] - ((row[x] >> 2) & 0x39E7) + 0x39E7;
      }
      b.frame(levelIndex_ >= 11 ? spr_projektor : spr_kamera, e.mode ? 1 : 0, (int)e.baseX + ox - 8, sy, false);
      break;
    }
    case E_CHASER:
      if (e.mode) b.frame(spr_usmev, (e.timer / 5) % 2, sx - 14, sy - 8, false);
      else b.frame(spr_usmev, 0, sx - 14, sy - 8, false);
      break;
    case E_ROBOT:
      b.frame(spr_robot, (e.state / 6) % 2, sx - 4, sy - 2, e.dir < 0);
      break;
    case E_TORCH:
      b.frame(spr_pan, 0, sx - 8, sy, e.dir < 0);
      b.fillRect(sx + (e.dir < 0 ? -4 : 16), sy - 2, 4, 3, 0xFFF0);   // la flamme au bout de la torche levee
      break;
    case E_BOULDER:
      b.frame(levelIndex_ >= 11 ? spr_zahon : levelIndex_ >= 8 ? spr_baie : spr_balvan, 0, sx - 4, sy);
      break;
    case E_LOG:
      b.frame(spr_klada, (e.timer / 5) % 4, sx - 3, sy - 3, e.vx > 0);
      break;
    case E_BAT:
      b.frame(spr_netopier, e.state ? 1 : (e.mode ? 1 + (frame_ / 6) % 2 : 0), sx - 6, sy - 4);
      break;
    case E_BEAVER:
      b.frame(spr_chvost, e.timer >= BEAVER_HIT ? 2 : (e.timer >= BEAVER_UP ? 1 : 0), sx - 28, sy - 13);
      break;
    case E_RAFT:
      b.frame(spr_plt, 0, sx, sy - 6);
      break;
    case E_WAGON:
      b.frame(spr_vagon, e.state, sx - 4, sy - 10);
      break;
    case E_TIP: {
      // un panneau ; de pres, le conseil du niveau
      b.fillRect(sx + 7, sy + 12, 2, 20, 0x5269);
      b.fillRect(sx, sy, 16, 14, 0xFFFF);
      b.fillRect(sx + 1, sy + 1, 14, 12, 0x1C9F);
      b.text(font_small, sx + 6, sy, "!", WHITE, -1);
      if (fabsf(p_.x - e.x) < 90) {
        int w = textWidth(font_small, lvl_.def->tip) + 12;
        int bx = sx + 8 - w / 2, by = sy - 48 < 18 ? 18 : sy - 48;   // toujours lisible : dans l'ecran, sous le score
        if (bx > SCREEN_W - w - 2) bx = SCREEN_W - w - 2;
        if (bx < 2) bx = 2;
        b.fillRect(bx, by, w, 18, WHITE);
        b.text(font_small, bx + 6, by + 3, lvl_.def->tip, DARKBLUE, -1);
      }
      break;
    }
    case E_PROOF:
      b.frame(spr_dokaz, levelIndex_ % spr_dokaz.cols, sx, sy - ((e.timer / 20) % 2));
      if ((e.timer / 10) % 4 == 0) b.fillRect(sx + 13, sy - 2, 2, 2, WHITE);
      break;
    case E_WASP:
      b.frame(spr_osa, e.state ? 2 : (frame_ / 3) % 2, sx - 5, sy - 8, e.dir < 0);
      break;
    case E_SPRING:
      b.frame(spr_pruzina, e.timer > 0 ? 1 : 0, sx - 1, sy - 6);
      break;
    case E_CHECK:
      b.frame(*lvl_.def->theme->check, e.state ? 1 : 0, sx + 8 - lvl_.def->theme->check->fw / 2, sy);
      break;
    case E_GOAL: {
      bool cleared = state_ == S_CLEAR;
      int row = cleared ? A_WIN : A_IDLE;
      int f = cleared ? (stateTime_ / 14) % 2 : (e.timer / 14) % 4;
      if (train_) {   // une fleche qui danse au-dessus de la locomotive
        int by = sy - 6 + (e.timer / 8) % 4;
        for (int r = 0; r < 6; r++) b.fillRect(sx + 24 + r, by + r, 12 - 2 * r, 1, YELLOW);
        break;
      }
      if (lvl_.def->npc) {
        // le personnage du niveau (pan Orol, le jardinier, le chatar), Andrea a cote
        // (en duo, elle est deja la, avec le joueur : on ne la dessine pas deux fois)
        if (!duo()) b.frame(spr_rabbit, row * spr_rabbit.cols + f, sx, sy, true);
        b.frame(*lvl_.def->npc, cleared && stateTime_ > 40 ? (stateTime_ / 20) % 2 : 0, sx + 26, sy);
      } else if (duo()) {
        b.frame(*lvl_.def->theme->check, 1, sx + 44 - lvl_.def->theme->check->fw / 2, sy);   // un simple poteau : ils sont deja deux
      } else {
        // Andrea attend a l'arret de tram
        b.frame(spr_zastavka, 0, sx - 4, sy);
        b.frame(spr_rabbit, row * spr_rabbit.cols + f, sx + 20, sy, true);
      }
      break;
    }
    case E_PLATFORM:
      b.frame(levelIndex_ >= 2 && levelIndex_ < 8 ? spr_plosina : spr_platforma, 0, sx, sy);   // en bois a la campagne
      break;
    case E_JET: {
      // buse au sol, colonne d'eau au-dessus (image 0 eteint, 1 crachote, 2-3 plein)
      int f = e.timer < JET_SPUTTER ? 0 : (e.timer < JET_FULL ? 1 : 2 + (frame_ / 4) % 2);
      const Sheet& nz = levelIndex_ >= 6 ? spr_potrubie : spr_tryska;   // monde 4 et suivants : tuyau a vapeur
      b.frame(nz, f, sx - (nz.fw - 16) / 2, sy + TILE - nz.fh);
      break;
    }
    case E_WIND:
      if (e.dir == -2) {
        for (int i = 0; i < 3; i++) {
          int lx = sx + e.w - (int)((frame_ * 3 + i * 97) % (e.w + 64));
          b.frame(spr_vietor, (frame_ / 6 + i) % 2, lx, sy + 10 + (i * 47) % (e.h - 34), true);
        }
        break;
      }
      if (e.dir > 0) {
        for (int i = 0; i < 3; i++) {
          int lx = sx - 64 + (int)((frame_ * 3 + i * 97) % (e.w + 64));
          b.frame(spr_vietor, (frame_ / 6 + i) % 2, lx, sy + 10 + (i * 47) % (e.h - 34), false);
        }
        break;
      }
      if (e.timer > 30 && e.timer < WIND_ON) {
        // rafale : quelques traits blancs qui filent vers la gauche
        for (int i = 0; i < 4; i++) {
          int lx = sx + e.w - (int)((frame_ * 6 + i * 83) % (e.w + 64));
          int ly = sy + 10 + (i * 37) % (e.h - 34);
          b.frame(spr_vietor, (frame_ / 5 + i) % 2, lx, ly, true);
        }
      }
      break;
    case E_ROCK:
      b.frame(spr_kamen, (e.timer / 6) % 2, sx - 2, sy - 2);
      break;
    case E_HUT:
      b.frame(spr_chata, 0, sx, sy);
      break;
    case E_BOTTLE:
      b.frame(spr_flasa, 0, sx - 3, sy - 2 - ((frame_ / 20) % 2));
      break;
    case E_SQUIRREL:
      b.frame(spr_vevericka, e.state ? 2 : (e.vy < 0 || e.vx ? 1 : 0), sx - 6, sy - 12, e.dir < 0);
      break;
    case E_TRAM:
      if (e.dir < 0) {
        // le tram repart dans l'autre sens : le corps est retourne, mais le pantographe reste a sa place
        const Image8& im = *spr_elektricka.img;
        b.blit(im, 0, TRAM_ROOF, im.w, im.h - TRAM_ROOF, sx, sy + TRAM_ROOF, true);
        b.blit(im, 0, 0, im.w, TRAM_ROOF, sx, sy, false);
      } else {
        b.frame(spr_elektricka, 0, sx, sy);
      }
      break;
    case E_BENCH:
      b.frame(*lvl_.def->theme->decor, 0, sx, sy);
      break;
    case E_FLOWERS:
      b.frame(*lvl_.def->theme->decor, 1, sx, sy);
      break;
    case E_DUST:
      b.frame(spr_fx, 2 - e.timer / 6, sx, sy);
      break;
    case E_SPARK:
      b.frame(spr_fx, 3 + (e.timer / 7) % 2, sx, sy);
      break;
    case E_TEXT:
      if (e.text) b.text(font_small, sx, sy, e.text, YELLOW, SHADOW);
      break;
    default:
      break;
  }
}

void Game::drawPlayer(Band& b) {
  const Player& p = p_;
  if (p.invuln > 0 && p.invuln < INVULN - 20 && (frame_ / 3) % 2 && state_ == S_PLAY) return;  // clignote
  int row = p.anim, f = p.animFrame;
  bool flip = p.facingLeft;
  if (state_ == S_CLEAR) f = (stateTime_ / 14) % 2;
  if (state_ == S_DYING) row = A_HURT, f = 0;
  drawChar(b, rabbit_, row, f, flip, p.x, p.y);
}

// le compagnon : son image est celle du trace, 10 images plus tot (il n'est pas dans la logique)
void Game::drawFollower(Band& b) {
  if (compDown_ > 0) return;
  if (state_ == S_CLEAR && p_.onGround) {   // a l'arrivee, il fete ca a cote de l'autre
    drawChar(b, !rabbit_, A_WIN, (stateTime_ / 14 + 1) % 2, false, p_.x - 26, p_.y);
    return;
  }
  Snap s = trailAt(TRAIL_DELAY);
  drawChar(b, !rabbit_, s.anim, s.frame, s.left, s.x, s.y);
}

// dessine le renard (rabbit = false) ou Andrea ; (x, y) = coin haut-gauche de la boite de collision
void Game::drawChar(Band& b, bool rabbit, int row, int f, bool flip, float x, float y) {
  int cx = (int)camX_, cy = (int)camY_;
  int hx = (int)lroundf(x + PW / 2.0f) - cx;
  int feet = (int)lroundf(y + PH) - cy;
  const Sheet& sh = rabbit ? spr_rabbit : spr_fox;  // meme format de cases (48x48) et memes lignes
  if (row == A_CLIMB && sh.img->h / sh.fh <= A_CLIMB) {
    // pas encore d'images d'echelle : la pose du saut, retournee a chaque pas
    row = A_JUMP;
    flip = f != 0;
    f = 0;
  }
  if (row == A_GLIDE && sh.img->h / sh.fh <= A_GLIDE) {   // pas encore de planche de vol : la chute
    row = A_FALL;
    f = 0;
  }
  int sx = flip ? hx - (sh.fw - 1 - FOX_ANCHOR) : hx - FOX_ANCHOR;
  b.frame(sh, row * sh.cols + f, sx, feet - 47, flip);
}

void Game::drawHud(Band& b) {
  if (b.y0 > 20) return;
  // fond discret
  for (int i = 0; i < maxHp(); i++) b.frame(spr_hud, i < p_.hp ? 0 : 1, 6 + i * 10, 6);
  b.frame(spr_hud, 2, 44, 6);
  char s[24];
  snprintf(s, sizeof s, "%d", hearts_);
  b.text(font_small, 55, 3, s, WHITE, SHADOW);
  b.frame(spr_hud, 3, 88, 6);
  if (proof_) b.frame(spr_dokaz, levelIndex_ % spr_dokaz.cols, 122, 2);
  snprintf(s, sizeof s, "×%d", lives_);
  b.text(font_small, 98, 3, s, WHITE, SHADOW);
  int secs = levelTime_ / 60;
  bool lowTime = false;
  if (lvl_.def->limit) {   // chrono a rebours
    secs = limitSec() - (levelTime_ + 59) / 60;
    secs = secs < 0 ? limitSec() : limitSec() - (levelTime_ + 59) / 60;
    lowTime = secs <= 30;
  }
  snprintf(s, sizeof s, "%d:%02d", secs / 60, secs % 60);
  b.text(font_small, SCREEN_W - 8 - textWidth(font_small, s), 3, s, lowTime && (frame_ / 15) % 2 ? YELLOW : WHITE, SHADOW);
  const char* name = lvl_.def->name;
  b.text(font_small, SCREEN_W - 52 - textWidth(font_small, name), 3, name, WHITE, SHADOW);
}

void Game::centerText(Band& b, const Font& f, int y, const char* s, uint16_t c, int shadow) {
  b.text(f, (SCREEN_W - textWidth(f, s)) / 2, y, s, c, shadow);
}

void Game::drawTitle(Band& b) {
  // personnages au milieu de l'ecran
  int ground = SCREEN_H - 2 * TILE;
  int run = (frame_ / 6) % 6;
  b.frame(spr_fox, A_RUN * spr_fox.cols + run, 136 - FOX_ANCHOR, ground - 47);
  b.frame(spr_rabbit, A_RUN * spr_rabbit.cols + (frame_ / 8 + 2) % RABBIT_RUN_FRAMES, 168, ground - 47);
  // titre
  b.fillRect(0, 26, SCREEN_W, 58, 0x18E6);
  b.fillRect(0, 26, SCREEN_W, 2, ORANGE);
  b.fillRect(0, 82, SCREEN_W, 2, ORANGE);
  centerText(b, font_title, 30, "ZAJKO RUN", ORANGE, BLACK);
  centerText(b, font_small, 66, "Košice  →  Bratislava", WHITE, BLACK);
  if (sel_ < 0) {
    // niveau de l'utilisateur : < Vlastná úroveň 1/3 · nom >, ou pourquoi son fichier ne va pas
    char s[128];
    if (cdef_) snprintf(s, sizeof s, "%s  Vlastná %d/%d · %s  ›", -sel_ < customs() ? "‹" : " ", -sel_, customs(), cdef_->name);
    else snprintf(s, sizeof s, "%s  %s : %s  ›", -sel_ < customs() ? "‹" : " ", custom_->file(-1 - sel_), custom_->error());
    b.fillRect(0, 88, SCREEN_W, 16, 0x18E6);
    centerText(b, font_small, 89, s, cdef_ ? YELLOW : ORANGE, BLACK);
  } else if (save_.unlocked > 1 || customs()) {
    // choix du niveau : < SVET 1-2 · Slovensky raj >
    char s[64];
    snprintf(s, sizeof s, "%s  SVET %d-%d · %s  %s", sel_ > -customs() ? "‹" : " ", sel_ / 2 + 1, sel_ % 2 + 1, ALL_LEVELS[sel_]->name,
             sel_ + 1 < save_.unlocked ? "›" : " ");
    b.fillRect(0, 88, SCREEN_W, 16, 0x18E6);
    centerText(b, font_small, 89, s, YELLOW, BLACK);
  }
  if ((frame_ / 30) % 2 == 0) centerText(b, font_big, 108, "Stlač START", WHITE, BLACK);
  {   // haut / bas : la difficulté
    bool ho = hardOpen(sel_);
    b.fillRect(52, 134, 216, 16, 0x18E6);
    b.text(font_small, 58, 135, "Ľahké", easy_ ? YELLOW : 0x8410, BLACK);
    b.text(font_small, 128, 135, "Normálne", !easy_ && !hard_ ? YELLOW : 0x8410, BLACK);
    b.text(font_small, 218, 135, "Ťažké", hard_ ? YELLOW : ho ? 0x8410 : 0x4208, BLACK);
  }
  if (sel_ >= 0 && sel_ < MAX_SAVED && (save_.proofs >> sel_ & 1)) b.frame(spr_dokaz, sel_ % spr_dokaz.cols, 8, 88);
  b.fillRect(0, SCREEN_H - 14, SCREEN_W, 14, 0x18E6);
  centerText(b, font_small, SCREEN_H - 13, "Slovingo · Zajko Friends", 0xBDF7, -1);
  if (volumeShow_) drawOverlay(b);
}

void Game::drawOverlay(Band& b) {
  char s[64];
  switch (state_) {
    case S_INTRO: {
      if (respawn_) {
        // retour au point de passage : juste les vies
        b.fillRect(110, 100, 100, 36, DARKBLUE);
        b.frame(spr_hud, 3, 140, 113);
        snprintf(s, sizeof s, "×%d", lives_);
        b.text(font_big, 154, 106, s, WHITE, BLACK);
        break;
      }
      int m = hard_ ? 1 : 0;
      bool rec = !easy_ && !custom() && levelIndex_ < MAX_SAVED && save_.bestTime[m][levelIndex_];
      b.fillRect(0, 70, SCREEN_W, rec ? 112 : 96, DARKBLUE);
      b.fillRect(0, 70, SCREEN_W, 2, ORANGE);
      b.fillRect(0, rec ? 180 : 164, SCREEN_W, 2, ORANGE);
      snprintf(s, sizeof s, hard_ ? "SVET %d-%d · ŤAŽKÉ" : easy_ ? "SVET %d-%d · ĽAHKÉ" : "SVET %d-%d", levelIndex_ / 2 + 1, levelIndex_ % 2 + 1);
      if (custom()) snprintf(s, sizeof s, "VLASTNÁ ÚROVEŇ%s", hard_ ? " · ŤAŽKÉ" : easy_ ? " · ĽAHKÉ" : "");
      centerText(b, font_small, 78, s, YELLOW, BLACK);
      centerText(b, font_title, 92, lvl_.def->name, WHITE, BLACK);
      centerText(b, font_small, 128, lvl_.def->subtitle, 0xBDF7, BLACK);
      b.frame(spr_hud, 3, 140, 148);
      snprintf(s, sizeof s, "×%d", lives_);
      b.text(font_small, 152, 145, s, WHITE, BLACK);
      if (rec) {
        int bt = save_.bestTime[m][levelIndex_];
        snprintf(s, sizeof s, "Rekord  %d:%02d  ·  medovníky : %d", bt / 60, bt % 60, save_.bestHearts[m][levelIndex_]);
        centerText(b, font_small, 163, s, YELLOW, BLACK);
      }
      break;
    }
    case S_PAUSE:
      b.fillRect(80, 80, 160, 80, DARKBLUE);
      b.fillRect(80, 80, 160, 2, ORANGE);
      centerText(b, font_big, 88, "PAUZA", WHITE, BLACK);
      centerText(b, font_small, 118, "START  pokračovať", 0xBDF7, -1);
      centerText(b, font_small, 134, "SELECT  koniec", 0xBDF7, -1);
      break;
    case S_GAMEOVER:
      b.fillRect(0, 90, SCREEN_W, 60, DARKBLUE);
      centerText(b, font_title, 96, "KONIEC HRY", WHITE, BLACK);
      if (stateTime_ > 90) centerText(b, font_small, 132, "Stlač START", 0xBDF7, -1);
      break;
    case S_CLEAR: {
      // bulle d'Andrea
      if (stateTime_ > 40) {
        for (int i = 0; i < nent_; i++) {
          if (ent_[i].type != E_GOAL) continue;
          // la bulle sort de la bouche de pan Orol, ou d'Andrea a l'arret de tram
          int ax = (int)ent_[i].x - (int)camX_ + (lvl_.def->npc ? 44 : 36);
          int ay = (int)ent_[i].y - (int)camY_ - 26;
          const char* hint = lvl_.def->hint;
          int w = textWidth(font_small, hint) + 12;
          int bx = ax - w / 2;
          if (bx + w > SCREEN_W - 4) bx = SCREEN_W - 4 - w;
          if (train_) {   // sur le train, la bulle est a gauche des personnages
            bx = (int)p_.x - (int)camX_ - w - 34;
            if (bx < 4) bx = 4;
            ay = (int)p_.y - (int)camY_ + 18;
            ax = bx + w - 8;
          }
          int feet = (int)ent_[i].y - (int)camY_ + 48;
          bool below = !train_ && feet + 26 <= SCREEN_H;   // sous les pieds : le panneau des resultats ne la cache pas
          if (below) ay = feet + 7;
          b.fillRect(bx, ay, w, 18, WHITE);
          b.fillRect(bx - 1, ay + 1, 1, 16, WHITE);
          b.fillRect(bx + w, ay + 1, 1, 16, WHITE);
          b.fillRect(ax - 3, below ? ay - 2 : ay + 18, 7, 2, WHITE);
          b.fillRect(ax - 1, below ? ay - 4 : ay + 20, 3, 2, WHITE);
          b.text(font_small, bx + 6, ay + 3, hint, DARKBLUE, -1);
        }
      }
      if (stateTime_ > 90) {
        int total = lvl_.nsecrets + lvl_.nhidden;
        bool hasProof = false;   // ce niveau a-t-il une piece a conviction ?
        for (int i = 0; i < lvl_.nspawns; i++) hasProof |= lvl_.spawns[i].kind == 'D';
        int flock = 0;           // des canetons a ramener ?
        for (int i = 0; i < lvl_.nspawns; i++) flock += lvl_.spawns[i].kind == 'd';
        int y = 90 + (total > 0 ? 14 : 0) + (flock ? 14 : 0) + (hasProof ? 14 : 0);
        b.fillRect(60, 30, 200, y - 13, DARKBLUE);
        b.fillRect(60, 30, 200, 2, ORANGE);
        centerText(b, font_big, 36, "Výborne!", YELLOW, BLACK);
        snprintf(s, sizeof s, "Medovníky : %d", levelHearts_);
        centerText(b, font_small, 62, s, WHITE, -1);
        int secs = levelTime_ / 60;
        bool gold = lvl_.def->gold > 0 && secs <= lvl_.def->gold;
        snprintf(s, sizeof s, gold ? "Čas : %d:%02d · zlatý čas!" : "Čas : %d:%02d", secs / 60, secs % 60);
        centerText(b, font_small, 76, s, gold ? YELLOW : WHITE, -1);
        if (total > 0) {
          snprintf(s, sizeof s, "Tajomstvá : %d/%d", secretsFound_, total);
          centerText(b, font_small, 90, s, secretsFound_ == total ? YELLOW : WHITE, -1);
        }
        if (flock) {
          snprintf(s, sizeof s, "Káčatká : %d/%d", ducks_, flock);
          centerText(b, font_small, y - (hasProof ? 28 : 14), s, ducks_ == flock ? YELLOW : WHITE, -1);
        }
        if (hasProof) centerText(b, font_small, y - 14, proof_ ? "Dôkaz : áno" : "Dôkaz : nie", proof_ ? YELLOW : WHITE, -1);
        if (stateTime_ > 150 && (frame_ / 30) % 2 == 0) centerText(b, font_small, y, "Stlač A", 0xBDF7, -1);
      }
      break;
    }
    case S_END:
      b.fillRect(0, 60, SCREEN_W, 110, DARKBLUE);
      centerText(b, font_big, 70, "Pokračovanie nabudúce…", WHITE, BLACK);
      snprintf(s, sizeof s, "Ďalšia zastávka : %s", lvl_.def->next);
      centerText(b, font_small, 100, s, 0xBDF7, -1);
      snprintf(s, sizeof s, "Medovníky : %d", hearts_);
      centerText(b, font_small, 120, s, YELLOW, -1);
      if (stateTime_ > 90) centerText(b, font_small, 146, "Stlač START", WHITE, -1);
      break;
    default:
      break;
  }
  if (volumeShow_ > 0) {
    b.fillRect(100, 200, 120, 24, DARKBLUE);
    b.text(font_small, 108, 206, "Hlasitosť", WHITE, -1);
    for (int i = 0; i < 4; i++) b.fillRect(170 + i * 10, 208, 7, 8, i < audio_->volume() ? YELLOW : 0x4208);
  }
}
