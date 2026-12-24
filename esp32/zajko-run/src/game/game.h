// Zajko Run : plateformer. Logique a 60 Hz (step), rendu par bandes (renderBand).
#pragma once
#include <stdint.h>

#include "audio.h"
#include "gfx.h"
#include "input.h"
#include "level.h"
#include "level_text.h"

enum EType : uint8_t {
  E_NONE, E_HEART, E_PIGEON, E_WASP, E_SPRING, E_CHECK, E_GOAL, E_TRAM,
  E_BENCH, E_FLOWERS, E_POP, E_DUST, E_SPARK, E_TEXT,
  E_PLATFORM,   // passerelle mobile (state 0 horizontale, 1 verticale)
  E_BOTTLE,     // bouteille d'eau : rend un coeur
  E_SQUIRREL,   // ecureuil qui bondit vers le renard
  E_JET,        // jet de la fontaine : crachote, puis propulse vers le haut
  E_WIND,       // zone de vent (rafales vers la gauche)
  E_ROCKSPAWN,  // en haut d'une paroi : laisse tomber des pierres
  E_ROCK,       // pierre qui tombe
  E_HUT,        // decor : la chata (refuge) des Tatras
  E_DIVER,      // pigeon perche qui plonge (mode : 0 perche, 1 alerte, 2 plongeon, 3 remontee, 4 retour)
  E_SCOOTSPAWN, // zone ou passent des trottinettes
  E_SCOOTER,    // trottinette qui traverse l'ecran vers la gauche
  E_PROOF,      // piece a conviction du niveau
  E_WAGON,      // voiture du train a attraper (state : 0 voiture, 1 derniere voiture, 2 locomotive)
  E_FROG,       // grenouille : bondit vers nous ; posee dans l'eau, elle en jaillit a la verticale
  E_LOGSPAWN,   // d'ou partent les rondins
  E_LOG,        // rondin qui roule, tombe d'etage en etage et repart dans l'autre sens contre un mur
  E_BAT,        // chauve-souris (mode : 0 suspendue, 1 en vol, sur une courbe)
  E_BEAVER,     // castor : leve la queue, puis le coup propulse qui se tient dessus
  E_RAFT,       // tronc qui descend le torrent avec nous
  E_GOAT,       // chamois (mode : 0 broute, 1 gratte le sol, 2 charge)
  E_RAVEN,      // corbeau voleur de medovniky (mode : 0 perche, 1 en chasse, 2 s'enfuit)
  E_UPDRAFT,    // colonne d'air : souleve Andrea quand elle plane
  E_TORCH,      // le monsieur au sourire et sa lampe, qui balaie la rue
  E_BOULDER,    // rocher devant lequel on passe : on est cache derriere
  E_SHEEP,      // mouton : ne blesse pas, pousse, et on rebondit tres haut sur son dos
  E_ROOSTER,    // coq (mode : 0 picore, 1 chante, 2 nous court apres)
  E_PLATE,      // plaque OPTIKA : s'ouvre sous nos pieds avec BAS
  E_VALVE,      // vanne : ouvre les grilles voisines pour quelques secondes
  E_GATE,       // grille
  E_FLOW,       // courant au fond du tuyau (dir : son sens)
  E_DUCK,       // caneton (mode : 0 attend, 1 nous suit ; state : sa place dans la file)
  E_MATO,       // Mato et sa planche : il nous lance vers le haut
  E_TIP,        // panneau : montre le conseil du niveau quand on s'approche
  E_CAMERA,     // camera de surveillance au plafond : son faisceau balaie la salle (baseX : son axe, baseY : le sol)
  E_ROBOT,      // robot aspirateur : patrouille, ses brosses blessent meme par-dessus
  E_CHASER,     // le monsieur au sourire : court derriere nous, plus vite qu'on ne marche, moins vite qu'on ne court
};

// Sauvegarde : niveaux debloques, meilleurs temps et medovniky par niveau.
constexpr int MAX_SAVED = 16;   // niveaux dans la sauvegarde
struct SaveData {
  uint32_t magic = 0x5A52554E;  // "ZRUN"
  uint8_t version = 4, unlocked = 1, pad[2] = {0, 0};
  // premier indice : 0 normal, 1 Tazke
  uint16_t bestTime[2][MAX_SAVED] = {{0}};   // en secondes, 0 = jamais termine
  uint8_t bestHearts[2][MAX_SAVED] = {{0}};
  uint8_t bestSecrets[2][MAX_SAVED] = {{0}};   // passages secrets trouves par niveau
  uint16_t proofs = 0;   // pieces a conviction trouvees (un bit par niveau)
  uint16_t pad2 = 0;
};

// Stockage de la sauvegarde, fourni par la plateforme (NVS sur la console, fichier sur PC).
class Storage {
 public:
  virtual ~Storage() {}
  virtual bool load(SaveData& d) = 0;
  virtual void save(const SaveData& d) = 0;
};

struct Entity {
  EType type = E_NONE;
  float x = 0, y = 0, vx = 0, vy = 0;  // x, y : coin haut-gauche de la boite de collision
  int16_t w = 0, h = 0;
  int16_t timer = 0;
  uint8_t state = 0;
  uint8_t mode = 0;
  int8_t dir = 1;
  float baseX = 0, baseY = 0;
  const char* text = nullptr;
};

enum GameState : uint8_t { S_TITLE, S_INTRO, S_PLAY, S_PAUSE, S_DYING, S_CLEAR, S_GAMEOVER, S_END };

// Position et pose d'un personnage, pour le trace du compagnon (sans collisions)
struct Snap {
  float x = 0, y = 0;
  uint8_t anim = 0, frame = 0;
  bool left = false;
};

struct Player {
  float x = 0, y = 0, vx = 0, vy = 0;
  bool onGround = false;
  int coyote = 0, jumpBuf = 0;
  bool facingLeft = false;
  int invuln = 0;
  int hp = 3;
  int anim = 0, animTime = 0, animFrame = 0;
  int riding = -1;  // index de l'entite qui le porte (tram, passerelle)
  int squash = 0;
  bool climbing = false;  // sur une echelle
  float climbDist = 0;
  float carry = 0;        // elan du train, garde en l'air apres un saut depuis son toit
};

class Game {
 public:
  static const LevelDef* levelAt(int i);   // niveau du jeu
  static constexpr int PW = 14, PH = 38;    // boite de collision du renard
  static constexpr int MAX_ENT = 280;

  void begin(Audio* audio, Storage* storage = nullptr);
  // niveaux de l'utilisateur (carte SD) : a gauche du premier niveau sur l'ecran titre, numeros -1, -2... (avant begin)
  void setCustom(CustomLevels* c) { custom_ = c; }
  void selectCharacter(bool rabbit) { rabbit_ = rabbit; }  // simulateur : Andrea (true) ou le renard (avant le debut)
  void selectLevel(int i) { sel_ = i; }  // simulateur : niveau choisi sur l'ecran titre
  void selectHard(bool h) { hard_ = h; easy_ = false; }  // simulateur : mode Tazke (apres begin)
  void selectEasy(bool e) { easy_ = e; hard_ = false; }  // simulateur : mode facile (apres begin)
  void applySavedDiff() { easy_ = save_.pad[0] != 2; }   // plateformes : dernier choix, ou facile la premiere fois (apres begin)
  bool easy() const { return easy_; }
  bool hard() const { return hard_; }
  bool rabbit() const { return rabbit_; }
  bool proof() const { return proof_; }
  void step(const Input& in);               // 1/60 s
  void renderBand(Band& b);
  uint32_t frameCount() const { return frame_; }
  GameState state() const { return state_; }
  // pour le simulateur et les tests
  const Player& player() const { return p_; }
  int hearts() const { return hearts_; }
  int lives() const { return lives_; }
  void startLevel(int index, bool fresh);
  const Level& level() const { return lvl_; }
  const Entity* entities(int& n) const { n = nent_; return ent_; }
  float camX() const { return camX_; }
  void debugTeleport(float x, float feetY = -1);  // simulateur : place le renard (et le point de passage)
  bool companionDown() const { return compDown_ > 0; }

 private:
  // logique
  void updatePlay(const Input& in);
  void updatePlayer(const Input& in);
  void movePlayerX(float dx);
  void movePlayerY(float dy, float prevBottom);
  bool tryStartClimb(const Input& in);
  void updateClimb(const Input& in);
  float platformTop(const Entity& e) const;
  void levelCleared();
  int maxHp() const { return hard_ ? 2 : easy_ ? 4 : 3; }
  template <class T> T pk(T normal, T hard, T easy) const { return hard_ ? hard : easy_ ? easy : normal; }
  int limitSec() const { return easy_ ? lvl_.def->limit * 3 / 2 : lvl_.def->limit; }   // facile : chrono x1,5
  void setDiff(int d);   // 0 facile, 1 normal, 2 Tazke
  const LevelDef* defOf(int i) const { return i < 0 ? cdef_ : levelAt(i); }
  int customs() const { return custom_ ? custom_->count() : 0; }
  bool custom() const { return runIndex_ < 0; }
  bool hasHard(int i) const;    // le mode Tazke existe pour ce niveau
  bool hardOpen(int i) const;   // ... et il est debloque (niveau termine en normal)
  void updateCrumbles();
  void updateWeather();
  void timeOut();
  void resetChasers();
  void resetTrain();      // et les troncs du torrent
  float carrySpeed() const;
  void respawnAtCheck(int hp);   // retour au point de passage
  void loseBoth();        // les deux personnages sont pris : pas de relais
  void updateMud();
  void updateFlood();     // l'eau qui monte
  void updateGates();
  void setGates(bool open);
  void drawMud(Band& b);
  void darkness(Band& b);
  bool night() const { return lvl_.def->light == 2 && !dawn_ && state_ != S_TITLE; }
  void updateTrain();
  void drawTrack(Band& b, int cx, int cy);
  void postProcess(Band& b);
  void updateEntities();
  void interact();
  void hurtPlayer(float fromX);
  void killPlayer();
  void bumpTile(int tx, int ty);
  void revealSecrets();
  bool hiddenBySecret(const Entity& e) const;
  void collectHeart(float x, float y, bool popped);
  int spawn(EType t, float x, float y);
  void fx(EType t, float x, float y, const char* text = nullptr);
  void updateCamera(bool snap);
  bool solidAt(int px, int py) const;
  // rendu
  void drawWorld(Band& b);
  void drawEntity(Band& b, const Entity& e);
  void drawPlayer(Band& b);
  void drawFollower(Band& b);
  void drawChar(Band& b, bool rabbit, int row, int f, bool flip, float x, float y);
  // duo : a partir du niveau 2, les deux personnages avancent ensemble
  bool duo() const { return levelIndex_ >= 1; }
  void resetTrail();
  void recordTrail();
  Snap trailAt(int age) const;
  void switchChar(bool onDeath);
  void drawHud(Band& b);
  void drawTitle(Band& b);
  void drawOverlay(Band& b);
  void centerText(Band& b, const Font& f, int y, const char* s, uint16_t c, int shadow = 0);

  Audio* audio_ = nullptr;
  Level lvl_;
  int levelIndex_ = 0;   // niveau du jeu ; pour un niveau de l'utilisateur, celui dont il a le decor
  int runIndex_ = 0;     // niveau joue : comme levelIndex_, ou -1, -2... pour ceux de l'utilisateur
  CustomLevels* custom_ = nullptr;
  const LevelDef* cdef_ = nullptr;   // niveau de l'utilisateur charge (nullptr : fichier illisible)
  Player p_;
  Entity ent_[MAX_ENT];
  int nent_ = 0;
  GameState state_ = S_TITLE;
  int stateTime_ = 0;
  uint32_t frame_ = 0;
  float camX_ = 0, camY_ = 0, lookAhead_ = 0;
  int hearts_ = 0, lives_ = 3, levelHearts_ = 0;
  float checkX_ = 0, checkY_ = 0;
  int levelTime_ = 0;
  bool timeUp_ = false;   // le chrono du niveau est tombe a zero
  int bumpTx_ = -1, bumpTy_ = -1, bumpT_ = 0;
  int shake_ = 0;
  int volumeShow_ = 0;
  bool holdA_ = false;
  bool respawn_ = false;
  bool still_ = false;    // reapparu et pas encore bouge : protege
  Storage* storage_ = nullptr;
  SaveData save_;
  int sel_ = 0;          // niveau choisi sur l'ecran titre
  bool rabbit_ = false;  // personnage actif : false = le renard, true = Andrea (rejointe a la fin du niveau 1)
  // compagnon : l'autre personnage suit le trace du personnage actif, avec un retard de TRAIL_DELAY images
  static constexpr int TRAIL_LEN = 64, TRAIL_DELAY = 10;
  static constexpr int REVIVE_FRAMES = 360;   // 6 s avant le retour du personnage tombe
  Snap trail_[TRAIL_LEN];
  int trailHead_ = 0;
  int compHp_ = 3;      // points de vie du compagnon (echanges avec ceux du personnage actif)
  int compDown_ = 0;    // images avant le retour du compagnon tombe (0 = debout)
  bool switched_ = false;  // un personnage vient de tomber : ne pas traiter le reste de la logique
  struct Crumble {
    int16_t tx, ty, t;
  };
  // passages secrets du niveau : faux murs qui disparaissent quand on y entre
  struct SecretRegion {
    bool revealed;
    int t0;
    int16_t ox, oy;
  };
  SecretRegion secrets_[16];
  int secretsFound_ = 0;
  // coulee de boue : part au repere 'g', s'arrete au repere 'e' (c'est le matin)
  float mudStart_ = 0, mudEnd_ = 0, mudX_ = 0;
  bool mudOn_ = false, mudDone_ = false, dawn_ = false;
  bool caught_ = false;                 // pris dans la lampe
  float floodY_ = 0, floodEnd_ = 0;     // surface de l'eau, niveau ou elle s'arrete
  bool floodOn_ = false, holdDown_ = false;
  int ducks_ = 0;                       // canetons qui nous suivent
  int gateT_ = 0;                       // images avant la fermeture des grilles
  float gateX_ = 0;                     // la vanne qui les a ouvertes
  int loot_ = 0, nextLife_ = 50;        // butin des corbeaux ; medovniky pour la prochaine vie
  // train : attend au quai, demarre quand on passe le repere 'G'
  bool train_ = false, trainGo_ = false;
  float trainV_ = 0, trainMove_ = 0, trainStart_ = 0;
  int trainTail_ = -1, trainHead_ = -1;   // derniere voiture, locomotive
  bool hard_ = false;    // mode Tazke
  bool easy_ = false;    // mode facile (aucun record enregistre)
  bool proof_ = false;   // piece a conviction ramassee dans ce niveau
  Crumble crumbles_[24];
  int ncrumbles_ = 0;
  int weatherLevel_ = 0;  // 0 rien, 1 pluie, 2 pluie et nuit
  int windT_ = 0;         // dans une rafale (images restantes)
  int flash_ = 0, thunderIn_ = 0, nextBolt_ = 240;
  uint32_t rng_ = 12345;
  uint32_t rnd() { rng_ = rng_ * 1103515245u + 12345u; return rng_ >> 8; }
};
