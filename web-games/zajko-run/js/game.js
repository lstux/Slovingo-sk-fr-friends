// Zajko Run : plateformer. Port de esp32/zajko-run/src/game/game.{h,cpp}.
// Logique a 60 Hz (step), rendu dans un tampon RGB565 (renderBand). On garde les memes noms de
// fonctions et de variables que le C++ pour que les deux versions restent faciles a comparer.
(function (root) {
  'use strict';

  const C = root.ZajkoCommon, R = root.ZajkoRun;
  const { SCREEN_W, SCREEN_H, textWidth,
    BTN_UP, BTN_DOWN, BTN_LEFT, BTN_RIGHT, BTN_A, BTN_B, BTN_START, BTN_SELECT, BTN_VOLUME } = C;
  const { TILE, T_EMPTY, T_BLOCK, T_BONUS, T_BONUS_USED, T_LADDER, T_WATER_TOP, T_WATER, T_WATER_TOP2, T_CRUMBLE,
    T_CRUMBLE_HIT, T_SECRET, T_HIDDEN, T_PLATE, T_GATE, T_SPIKES, K_AIR, K_SOLID, K_ONEWAY, K_HAZARD, K_LADDER, K_WATER, Level, kind } = R;

  // Les nombres a virgule du firmware sont des float 32 bits : on arrondit chaque operation avec
  // f() = Math.fround, pour que la physique donne exactement les memes valeurs que sur la console.
  const f = Math.fround;

  // ---------------------------------------------------------------- reglages de la physique (par image a 60 Hz)
  const WALK_MAX = 2.0, RUN_MAX = f(3.4), ACCEL = f(0.10), RUN_ACCEL = f(0.13), AIR_ACCEL = f(0.08);
  const FRICTION = f(0.12), SKID = f(0.28), GRAVITY = f(0.32);
  const GRAVITY_HOLD = f(0.18);   // A tenu en montant : saut plus haut
  const JUMP_V = f(5.6), JUMP_SPEED_BONUS = f(0.18), MAX_FALL = 6.5;
  const STOMP_V = f(4.4), STOMP_V_HOLD = f(6.2);
  const SPRING_V = 8.0, SPRING_V_HOLD = f(9.4);
  const COYOTE = 6, JUMP_BUFFER = 7;
  const INVULN = 90;
  const HEARTS_PER_LIFE = 50;
  const TRAM_ROOF = 20;      // ligne du toit dans l'image 96x48 du tram
  const FOX_ANCHOR = 27;     // x du centre de la tete dans la case de 48 px
  const RABBIT_RUN_FRAMES = 4;
  const CLIMB_V = f(1.6);
  const GLIDE_GRAVITY = f(0.05), GLIDE_FALL = 1.5;   // Andrea plane : A tenu en tombant
  const PLATFORM_V = f(0.8), PLATFORM_VV = f(0.6);
  const PLATFORM_W = 48, PLATFORM_H = 8;
  const CRUMBLE_DELAY = 50, CRUMBLE_BACK = 300;   // images avant l'effondrement, avant le retour
  const JET_PERIOD = 200, JET_SPUTTER = 110, JET_FULL = 140, JET_H = 64;
  const JET_V = 6.0, JET_V_HOLD = f(6.6);
  const WIND_W = 8 * 16, WIND_H = 10 * 16, WIND_PERIOD = 240, WIND_ON = 150;
  const ROCK_PERIOD = 150;
  // pigeon plongeur, trottinette, tram express (valeurs : normal, puis Tazke)
  const DIVE_SEE = 92, DIVE_ALERT = 30, DIVE_ALERT_HARD = 18, DIVE_V = 3.0, DIVE_V_HARD = 3.75;
  const SCOOT_ZONE = 24 * 16, SCOOT_PERIOD = 210, SCOOT_PERIOD_HARD = 160, SCOOT_BELL = 50;
  const SCOOT_V = 2.25, SCOOT_V_HARD = 3.0;
  const EXPRESS_V = 1.5;
  // train : voitures de 120 px espacees de 136, toit a 48 px au-dessus du quai
  const TRAIN_CARS = 7, CAR_W = 120, CAR_STEP = 136, CAR_ROOF = 48;
  const TRAIN_V = 2.5, TRAIN_V_HARD = 2.75, TRAIN_ACC = 0.015625;
  // monde 2 : grenouilles, rondins, chauves-souris, castors, tronc du torrent
  const FROG_V = 1.5, FROG_JUMP = 5.5, FROG_LEAP = 7.5, FROG_WAIT = 55, FROG_WAIT_HARD = 38;
  const LOG_V = 1.5, LOG_V_HARD = 2.0, LOG_PERIOD = 170, LOG_PERIOD_HARD = 125, LOG_LIFE = 1100;
  const BEAVER_PERIOD = 130, BEAVER_UP = 80, BEAVER_HIT = 115, BEAVER_V = 7.25, BEAVER_V_HOLD = 8.5;
  const RAFT_V = 2.0, RAFT_V_HARD = 2.375, RAFT_W = 64, F005 = f(0.05);
  // monde 3 : chamois, corbeaux, colonnes d'air, lampe, coulee de boue
  const GOAT_V = 3.25, GOAT_V_HARD = 4.0, GOAT_PAW = 28, GOAT_PAW_HARD = 18;
  const RAVEN_ACC = 0.0625, RAVEN_V = 1.875, UPDRAFT_W = 80, UPDRAFT_H = 208;
  const TORCH_HALF = 24, TORCH_GRACE = 12, TORCH_RANGE = 120, TORCH_W = f(0.0161107);
  // monde 5 : cameras, robots aspirateurs
  const CHASER_V = f(2.3), CHASER_V_HARD = f(2.6);
  const CAM_PERIOD = 360, CAM_GRACE = 14, CAM_RANGE = 96, CAM_HALF = 13, CAM_W = f(0.0174533), ROBOT_V = 0.5, ROBOT_V_HARD = 0.75;
  const MUD_V = 2.5, MUD_V_HARD = 2.75, MUD_V_FAR = 3.25, HALO = 76, F10w = f(0.1);
  // monde 4 : moutons, coqs, tuyaux, vannes, canetons, Mato, crue
  const SHEEP_V = 6.0, SHEEP_V_HOLD = 7.75, MATO_V = 7.0, MATO_V_HOLD = 8.0;
  const ROOSTER_V = 1.75, ROOSTER_V_HARD = 2.25, FLOW_V = 1.0;
  const GATE_OPEN = 280, GATE_OPEN_HARD = 220, MATO_WAIT = 26;
  const GATE_REACH = 640, FLOOD_V = 0.4375, FLOOD_V_HARD = 0.625, FLOOD_V_FAR = 1.5, FLOOD_GAP = 200;
  const RABBIT_RUN_MAX = 3.0;   // Andrea court un peu moins vite que Gab

  // animations de la planche du renard / d'Andrea (une ligne par animation)
  const A_IDLE = 0, A_RUN = 1, A_JUMP = 2, A_FALL = 3, A_HURT = 4, A_WIN = 5, A_CLIMB = 6, A_GLIDE = 7;
  const ANIM_LEN = [4, 6, 1, 1, 1, 2, 2, 2];

  const F01 = f(0.01), F015 = f(0.15), F03 = f(0.3), F04 = f(0.04), F06 = f(0.6), F07 = f(0.07), F09 = f(0.9),
    F10 = f(0.10), F12 = f(1.2), F13 = f(1.3), F14 = f(1.4), F16 = f(1.6), F18 = f(0.18), F12c = f(0.12),
    F022 = f(0.22), F025 = f(0.025), F31 = f(3.1), F36 = f(3.6), F35 = f(3.5), F42 = f(4.2), F055 = f(0.55);

  const WHITE = 0xFFFF, BLACK = 0x0000, SHADOW = 0x18C3;
  const YELLOW = 0xFF2A, ORANGE = 0xFB00, DARKBLUE = 0x1926;

  // effets sonores (ordre de SFX_TABLE dans audio.cpp)
  const SFX_JUMP = 0, SFX_COIN = 1, SFX_STOMP = 2, SFX_HURT = 3, SFX_SPRING = 4, SFX_BUMP = 5, SFX_LIFE = 6,
    SFX_DIE = 7, SFX_WIN = 8, SFX_CHECK = 9, SFX_PAUSE = 10, SFX_BELL = 11, SFX_GAMEOVER = 12,
    SFX_THUNDER = 13, SFX_CRUMBLE = 14;

  // types d'entites
  const E_NONE = 0, E_HEART = 1, E_PIGEON = 2, E_WASP = 3, E_SPRING = 4, E_CHECK = 5, E_GOAL = 6, E_TRAM = 7,
    E_BENCH = 8, E_FLOWERS = 9, E_POP = 10, E_DUST = 11, E_SPARK = 12, E_TEXT = 13,
    E_PLATFORM = 14,    // passerelle mobile (state 0 horizontale, 1 verticale)
    E_BOTTLE = 15,      // bouteille d'eau : rend un coeur
    E_SQUIRREL = 16,    // ecureuil qui bondit vers le renard
    E_JET = 17,         // jet de la fontaine : crachote, puis propulse vers le haut
    E_WIND = 18,        // zone de vent (rafales vers la gauche)
    E_ROCKSPAWN = 19,   // en haut d'une paroi : laisse tomber des pierres
    E_ROCK = 20,        // pierre qui tombe
    E_HUT = 21,         // decor : la chata (refuge) des Tatras
    E_DIVER = 22,       // pigeon perche qui plonge (mode : 0 perche, 1 alerte, 2 plongeon, 3 remontee, 4 retour)
    E_SCOOTSPAWN = 23,  // zone ou passent des trottinettes
    E_SCOOTER = 24,     // trottinette qui traverse l'ecran vers la gauche
    E_PROOF = 25,       // piece a conviction du niveau
    E_WAGON = 26,       // voiture du train a attraper (state : 0 voiture, 1 derniere voiture, 2 locomotive)
    E_FROG = 28,        // grenouille : bondit vers nous ; posee dans l'eau, elle en jaillit a la verticale
    E_LOGSPAWN = 29,    // d'ou partent les rondins
    E_LOG = 30,         // rondin qui roule, tombe d'etage en etage et repart dans l'autre sens contre un mur
    E_BAT = 31,         // chauve-souris (mode : 0 suspendue, 1 en vol, sur une courbe)
    E_BEAVER = 32,      // castor : leve la queue, puis le coup propulse qui se tient dessus
    E_RAFT = 33,        // tronc qui descend le torrent avec nous
    E_GOAT = 34,        // chamois (mode : 0 broute, 1 gratte le sol, 2 charge)
    E_RAVEN = 35,       // corbeau voleur de medovniky (mode : 0 perche, 1 en chasse, 2 s'enfuit)
    E_UPDRAFT = 36,     // colonne d'air : souleve Andrea quand elle plane
    E_TORCH = 37,       // le monsieur au sourire et sa lampe, qui balaie la rue
    E_BOULDER = 38,     // rocher devant lequel on passe : on est cache derriere
    E_SHEEP = 39,       // mouton : ne blesse pas, pousse, et on rebondit tres haut sur son dos
    E_ROOSTER = 40,     // coq (mode : 0 picore, 1 chante, 2 nous court apres)
    E_PLATE = 41,       // plaque OPTIKA : s'ouvre sous nos pieds avec BAS
    E_VALVE = 42,       // vanne : ouvre les grilles voisines pour quelques secondes
    E_GATE = 43,        // grille
    E_FLOW = 44,        // courant au fond du tuyau (dir : son sens)
    E_DUCK = 45,        // caneton (mode : 0 attend, 1 nous suit ; state : sa place dans la file)
    E_MATO = 46,        // Mato et sa planche : il nous lance vers le haut
    E_TIP = 27, E_CAMERA = 47, E_ROBOT = 48, E_CHASER = 49;         // panneau : montre le conseil du niveau quand on s'approche

  const S_TITLE = 0, S_INTRO = 1, S_PLAY = 2, S_PAUSE = 3, S_DYING = 4, S_CLEAR = 5, S_GAMEOVER = 6, S_END = 7;

  const ifloor = Math.floor;
  const lroundf = (v) => (v < 0 ? -Math.round(-v) : Math.round(v));
  const overlap = (ax, ay, aw, ah, bx, by, bw, bh) =>
    ax < f(bx + bw) && f(ax + aw) > bx && ay < f(by + bh) && f(ay + ah) > by;
  const clock = (secs) => `${(secs / 60) | 0}:${String(secs % 60).padStart(2, '0')}`;

  // Sauvegarde : niveaux debloques, meilleurs temps et medovniky par niveau.
  const SAVE_MAGIC = 0x5A52554E, SAVE_VERSION = 4, MAX_SAVED = 16;
  const zeros = () => new Array(MAX_SAVED).fill(0);
  class SaveData {
    constructor() {
      this.magic = SAVE_MAGIC;
      this.version = SAVE_VERSION;
      this.unlocked = 1;
      this.pad0 = 0;                          // dernier choix : 1 facile, 2 normal
      // premier indice : 0 normal, 1 Tazke
      this.bestTime = [zeros(), zeros()];     // en secondes, 0 = jamais termine
      this.bestHearts = [zeros(), zeros()];
      this.bestSecrets = [zeros(), zeros()];  // passages secrets trouves par niveau
      this.proofs = 0;                        // pieces a conviction trouvees (un bit par niveau)
    }
    static from(o) {
      const d = new SaveData();
      if (o && typeof o === 'object') {
        d.magic = o.magic; d.version = o.version; d.unlocked = o.unlocked | 0;
        d.proofs = o.proofs | 0; d.pad0 = o.pad0 | 0;
        for (const k of ['bestTime', 'bestHearts', 'bestSecrets'])
          for (let m = 0; m < 2; m++)
            for (let i = 0; i < MAX_SAVED; i++) d[k][m][i] = (o[k] && o[k][m] && o[k][m][i]) | 0;
      }
      return d;
    }
  }

  class Entity {
    constructor() { this.reset(); }
    reset() {
      this.type = E_NONE;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;   // x, y : coin haut-gauche de la boite de collision
      this.w = 0; this.h = 0;
      this.timer = 0;
      this.state = 0;
      this.mode = 0;
      this.dir = 1;
      this.baseX = 0; this.baseY = 0;
      this.text = null;
    }
  }

  // Position et pose d'un personnage, pour le trace du compagnon (sans collisions)
  class Snap {
    constructor() { this.x = 0; this.y = 0; this.anim = 0; this.frame = 0; this.left = false; }
  }

  class Player {
    constructor() {
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.onGround = false;
      this.coyote = 0; this.jumpBuf = 0;
      this.facingLeft = false;
      this.invuln = 0;
      this.hp = 3;
      this.anim = 0; this.animTime = 0; this.animFrame = 0;
      this.riding = -1;     // index de l'entite qui le porte (tram, passerelle)
      this.squash = 0;
      this.climbing = false;   // sur une echelle
      this.climbDist = 0;
      this.carry = 0;       // elan du train, garde en l'air apres un saut depuis son toit
    }
  }

  class Game {
    // assets : voir assets.js (planches, themes, polices, niveaux)
    constructor(assets) {
      this.A = assets;
      this.ALL_LEVELS = assets.levels;
      this.NUM_LEVELS = assets.levels.length;
      this.audio_ = null;
      this.lvl_ = new Level();
      this.levelIndex_ = 0;   // niveau du jeu ; pour un niveau de l'utilisateur, celui dont il a le decor
      this.runIndex_ = 0;     // niveau joue : comme levelIndex_, ou -1, -2... pour ceux de l'utilisateur
      this.custom_ = [];      // niveaux de l'utilisateur : { file, def, error }
      this.p_ = new Player();
      this.ent_ = [];
      for (let i = 0; i < Game.MAX_ENT; i++) this.ent_.push(new Entity());
      this.nent_ = 0;
      this.state_ = S_TITLE;
      this.stateTime_ = 0;
      this.frame_ = 0;
      this.camX_ = 0; this.camY_ = 0; this.lookAhead_ = 0;
      this.hearts_ = 0; this.lives_ = 3; this.levelHearts_ = 0;
      this.checkX_ = 0; this.checkY_ = 0;
      this.levelTime_ = 0;
      this.bumpTx_ = -1; this.bumpTy_ = -1; this.bumpT_ = 0;
      this.shake_ = 0;
      this.volumeShow_ = 0;
      this.holdA_ = false;
      this.respawn_ = false;
      this.still_ = false;
      this.storage_ = null;
      this.save_ = new SaveData();
      this.sel_ = 0;          // niveau choisi sur l'ecran titre
      this.rabbit_ = false;   // personnage actif : false = le renard, true = Andrea
      // compagnon : l'autre personnage suit le trace du personnage actif, avec un retard de TRAIL_DELAY images
      this.trail_ = [];
      for (let i = 0; i < Game.TRAIL_LEN; i++) this.trail_.push(new Snap());
      this.trailHead_ = 0;
      this.compHp_ = 3;       // points de vie du compagnon (echanges avec ceux du personnage actif)
      this.compDown_ = 0;     // images avant le retour du compagnon tombe (0 = debout)
      this.switched_ = false; // un personnage vient de tomber : ne pas traiter le reste de la logique
      // passages secrets du niveau : faux murs qui disparaissent quand on y entre
      this.secrets_ = [];
      for (let i = 0; i < 16; i++) this.secrets_.push({ revealed: false, t0: 0, ox: 0, oy: 0 });
      this.secretsFound_ = 0;
      // coulee de boue : part au repere 'g', s'arrete au repere 'e' (c'est le matin)
      this.mudStart_ = this.mudEnd_ = this.mudX_ = 0;
      this.mudOn_ = this.mudDone_ = this.dawn_ = false;
      this.caught_ = false;                  // pris dans la lampe
      this.timeUp_ = false;                  // chrono a zero
      this.floodY_ = this.floodEnd_ = 0;     // surface de l'eau, niveau ou elle s'arrete
      this.floodOn_ = this.holdDown_ = false;
      this.ducks_ = 0;                       // canetons qui nous suivent
      this.gateT_ = 0;                       // images avant la fermeture des grilles
      this.gateX_ = 0;                       // la vanne qui les a ouvertes
      this.loot_ = 0; this.nextLife_ = 50;   // butin des corbeaux ; medovniky pour la prochaine vie
      // train : attend au quai, demarre quand on passe le repere 'G'
      this.train_ = this.trainGo_ = false;
      this.trainV_ = this.trainMove_ = this.trainStart_ = 0;
      this.trainTail_ = this.trainHead_ = -1;   // derniere voiture, locomotive
      this.hard_ = false;     // mode Tazke
      this.easy_ = false;     // mode facile (aucun record enregistre)
      this.proof_ = false;    // piece a conviction ramassee dans ce niveau
      this.crumbles_ = [];    // { tx, ty, t }
      this.ncrumbles_ = 0;
      this.weatherLevel_ = 0; // 0 rien, 1 pluie, 2 pluie et nuit
      this.windT_ = 0;        // dans une rafale (images restantes)
      this.flash_ = 0; this.thunderIn_ = 0; this.nextBolt_ = 240;
      this.rng_ = 12345;
    }

    rnd() {
      this.rng_ = (Math.imul(this.rng_, 1103515245) + 12345) >>> 0;
      return this.rng_ >>> 8;
    }

    // ---------------------------------------------------------------- mise en route
    begin(audio, storage) {
      this.audio_ = audio;
      if (storage) this.storage_ = storage;
      if (this.storage_) {
        const d = this.storage_.load();
        if (d && d.magic === SAVE_MAGIC && d.version === SAVE_VERSION) this.save_ = SaveData.from(d);
      }
      if (this.save_.unlocked < 1) this.save_.unlocked = 1;
      if (this.save_.unlocked > this.NUM_LEVELS) this.save_.unlocked = this.NUM_LEVELS;
      if (this.sel_ >= this.save_.unlocked) this.sel_ = this.save_.unlocked - 1;
      this.state_ = S_TITLE;
      this.stateTime_ = 0;
      if (this.sel_ < -this.custom_.length) this.sel_ = 0;
      // le niveau choisi sert de decor a l'ecran titre
      this.startLevel(this.sel_, true);
      this.audio_.music(this.lvl_.def.music);
      this.camX_ = 0;
    }

    // niveaux de l'utilisateur : a gauche du premier niveau sur l'ecran titre, numeros -1, -2... (avant begin)
    setCustom(list) { this.custom_ = list; }
    defOf(i) { return i < 0 ? this.custom_[-1 - i].def : this.ALL_LEVELS[i]; }
    custom() { return this.runIndex_ < 0; }
    selectCharacter(rabbit) { this.rabbit_ = rabbit; }   // simulateur : Andrea (true) ou le renard (avant le debut)
    selectLevel(i) { this.sel_ = i; }                    // simulateur : niveau choisi sur l'ecran titre
    selectHard(h) { this.hard_ = h; this.easy_ = false; }
    selectEasy(e) { this.easy_ = e; this.hard_ = false; }
    applySavedDiff() { this.easy_ = this.save_.pad0 !== 2; }   // plateformes : dernier choix, ou facile la premiere fois (apres begin)
    easy() { return this.easy_; }                    // simulateur : mode Tazke (apres begin)
    hard() { return this.hard_; }
    proof() { return this.proof_; }
    maxHp() { return this.hard_ ? 2 : this.easy_ ? 4 : 3; }
    pk(normal, hard, easy) { return this.hard_ ? hard : this.easy_ ? easy : normal; }
    limitSec() { return this.easy_ ? ((this.lvl_.def.limit * 3 / 2) | 0) : this.lvl_.def.limit; }
    setDiff(d) {   // 0 facile, 1 normal, 2 Tazke
      this.hard_ = d === 2;
      this.easy_ = d === 0;
      if (d < 2 && this.save_.pad0 !== (d === 0 ? 1 : 2)) {
        this.save_.pad0 = d === 0 ? 1 : 2;
        if (this.storage_) this.storage_.save(this.save_);
      }
    }
    hasHard(i) { const d = this.defOf(i); return !!(d && d.hardRows); }   // le mode Tazke existe pour ce niveau
    hardOpen(i) { return this.hasHard(i) && (i < 0 || (i < MAX_SAVED && this.save_.bestTime[0][i] > 0)); }   // ... et il est debloque
    frameCount() { return this.frame_; }
    state() { return this.state_; }
    player() { return this.p_; }
    hearts() { return this.hearts_; }
    lives() { return this.lives_; }
    level() { return this.lvl_; }
    entities() { return this.ent_; }
    camX() { return this.camX_; }
    companionDown() { return this.compDown_ > 0; }

    levelCleared() {
      if (this.custom()) return;   // les niveaux de l'utilisateur ne touchent pas a la sauvegarde
      const i = this.levelIndex_, s = this.save_;
      const secs = (this.levelTime_ / 60) | 0;
      const m = this.hard_ ? 1 : 0;
      if (i < MAX_SAVED) {
        if (!this.easy_ && (s.bestTime[m][i] === 0 || secs < s.bestTime[m][i])) s.bestTime[m][i] = secs;
        if (!this.easy_ && this.levelHearts_ > s.bestHearts[m][i]) s.bestHearts[m][i] = this.levelHearts_ > 255 ? 255 : this.levelHearts_;
        if (!this.easy_ && this.secretsFound_ > s.bestSecrets[m][i]) s.bestSecrets[m][i] = this.secretsFound_;
        if (this.proof_) s.proofs |= 1 << i;
      }
      if (i + 2 > s.unlocked) s.unlocked = i + 2 > this.NUM_LEVELS ? this.NUM_LEVELS : i + 2;
      if (this.storage_) this.storage_.save(s);
    }

    spawn(t, x, y) {
      let slot = -1;
      for (let i = 0; i < this.nent_; i++) {
        if (this.ent_[i].type === E_NONE) { slot = i; break; }
      }
      if (slot < 0) {
        if (this.nent_ >= Game.MAX_ENT) return -1;
        slot = this.nent_++;
      }
      const e = this.ent_[slot];
      e.reset();
      e.type = t;
      e.x = f(x);
      e.y = f(y);
      e.baseX = e.x;
      e.baseY = e.y;
      return slot;
    }

    fx(t, x, y, text) {
      const i = this.spawn(t, x, y);
      if (i < 0) return;
      this.ent_[i].timer = t === E_TEXT ? 60 : (t === E_DUST ? 15 : 14);
      this.ent_[i].text = text === undefined ? null : text;
    }

    startLevel(index, fresh) {
      this.runIndex_ = this.levelIndex_ = index;
      const def = this.defOf(index);
      if (index < 0)   // le premier niveau qui a ce decor : ses betes, ses objets
        this.levelIndex_ = Math.max(0, def ? this.ALL_LEVELS.findIndex((l) => l.theme === def.theme) : 0);
      const lvl = this.lvl_;
      if (!this.hasHard(index)) this.hard_ = false;
      lvl.load(def || this.ALL_LEVELS[0], this.hard_);
      this.train_ = this.trainGo_ = false;
      this.trainV_ = this.trainMove_ = this.trainStart_ = 0;
      this.trainTail_ = this.trainHead_ = -1;
      this.mudStart_ = this.mudEnd_ = this.mudX_ = 0;
      this.mudOn_ = this.mudDone_ = this.dawn_ = this.caught_ = this.timeUp_ = false;
      this.loot_ = 0;
      this.nent_ = 0;
      const ent = this.ent_;
      for (let i = 0; i < lvl.nspawns; i++) {
        const s = lvl.spawns[i];
        const tx = s.tx * TILE, ty = s.ty * TILE;
        let k = -1;
        switch (s.kind) {
          case 'o': k = this.spawn(E_HEART, tx + 2, ty + 2); ent[k].w = 12; ent[k].h = 12; break;
          case 'p': k = this.spawn(E_PIGEON, tx - 9, ty - 8); ent[k].w = 34; ent[k].h = 24; ent[k].vx = -0.5; break;
          case 'w': k = this.spawn(E_WASP, tx - 3, ty); ent[k].w = 22; ent[k].h = 16; break;
          case 'P': k = this.spawn(E_SPRING, tx + 1, ty + 6); ent[k].w = 14; ent[k].h = 10; break;
          case 'C': k = this.spawn(E_CHECK, tx, ty + TILE - 48); ent[k].w = 16; ent[k].h = 48; break;
          case 'F': k = this.spawn(E_GOAL, tx, ty + TILE - 48); ent[k].w = 52; ent[k].h = 48; break;
          case 'T': k = this.spawn(E_TRAM, tx, ty + TILE - 48); ent[k].w = 96; ent[k].h = 48; ent[k].dir = 1; break;
          case 'M':
          case 'V':
            k = this.spawn(E_PLATFORM, tx, ty);
            ent[k].w = PLATFORM_W;
            ent[k].h = PLATFORM_H;
            ent[k].state = s.kind === 'V' ? 1 : 0;
            ent[k].dir = 1;   // l'ascenseur ('V') attend en bas qu'on monte dessus
            break;
          case 'b': k = this.spawn(E_BOTTLE, tx + 3, ty + 2); ent[k].w = 10; ent[k].h = 14; break;
          case 's': k = this.spawn(E_SQUIRREL, tx - 2, ty - 4); ent[k].w = 20; ent[k].h = 20; ent[k].dir = -1; break;
          case 'J':
            k = this.spawn(E_JET, tx, ty);
            ent[k].w = 12;
            ent[k].h = JET_H;
            ent[k].timer = (s.tx * 37) % JET_PERIOD;   // jets decales les uns des autres
            break;
          case 'z':
          case '>':   // 'z' souffle par rafales vers la gauche, '>' sans arret vers la droite
            k = this.spawn(E_WIND, tx, ty + TILE - WIND_H);
            ent[k].w = WIND_W;
            ent[k].h = WIND_H;
            ent[k].dir = s.kind === 'z' ? -1 : 1;
            break;
          case '1': {   // camera au plafond : son axe est la case, le sol est la premiere case pleine dessous
            k = this.spawn(E_CAMERA, tx, ty);
            ent[k].w = 16;
            ent[k].h = 16;
            ent[k].baseX = tx + 8;
            let fy = s.ty + 1;
            while (fy < this.lvl_.h - 1 && this.lvl_.kindAt(s.tx, fy) !== K_SOLID && this.lvl_.kindAt(s.tx, fy) !== K_ONEWAY) fy++;
            ent[k].baseY = fy * TILE;
            ent[k].timer = (s.tx * 37) % CAM_PERIOD;
            break;
          }
          case '3': k = this.spawn(E_CHASER, tx, ty + TILE - 40); ent[k].w = 20; ent[k].h = 40; ent[k].baseX = tx; ent[k].dir = 1; break;   // attend qu'on soit loin devant
          case '2': k = this.spawn(E_ROBOT, tx - 4, ty + 2); ent[k].w = 24; ent[k].h = 14; ent[k].dir = -1; break;
          case '<': k = this.spawn(E_WIND, tx, ty + TILE - WIND_H); ent[k].w = WIND_W; ent[k].h = WIND_H; ent[k].dir = -2; break;   // aspiration sans arret vers la gauche
          case 'a': k = this.spawn(E_GOAT, tx - 4, ty - 12); ent[k].w = 26; ent[k].h = 28; ent[k].dir = -1; break;
          case 'j': k = this.spawn(E_RAVEN, tx - 3, ty); ent[k].w = 22; ent[k].h = 16; ent[k].dir = -1; break;
          case 'y': k = this.spawn(E_UPDRAFT, tx, ty + TILE - UPDRAFT_H); ent[k].w = UPDRAFT_W; ent[k].h = UPDRAFT_H; break;
          case 'Z': k = this.spawn(E_TORCH, tx, ty + TILE - 48); ent[k].w = 16; ent[k].h = 48; ent[k].timer = (s.tx * 31) % 390; ent[k].vx = tx + 8; break;
          case 'Q': k = this.spawn(E_BOULDER, tx, ty + TILE - 32); ent[k].w = 32; ent[k].h = 32; break;
          case 'm': k = this.spawn(E_SHEEP, tx - 6, ty - 8); ent[k].w = 28; ent[k].h = 24; ent[k].dir = -1; break;
          case 'h': k = this.spawn(E_ROOSTER, tx - 2, ty - 8); ent[k].w = 20; ent[k].h = 24; ent[k].dir = -1; break;
          case 't': k = this.spawn(E_MATO, tx - 16, ty + TILE - 48); ent[k].w = 48; ent[k].h = 48; break;
          case 'd': k = this.spawn(E_DUCK, tx, ty); ent[k].w = 16; ent[k].h = 16; break;
          case 'v': k = this.spawn(E_VALVE, tx, ty - TILE); ent[k].w = 16; ent[k].h = 32; break;
          case 'N': k = this.spawn(E_GATE, tx, ty + TILE - 64); ent[k].w = 16; ent[k].h = 64; break;
          case 'E':
          case 'A': k = this.spawn(E_FLOW, tx, ty - 32); ent[k].w = 128; ent[k].h = 48; ent[k].dir = s.kind === 'E' ? 1 : -1; break;
          case 'I':
            k = this.spawn(E_PLATE, tx, ty);
            ent[k].w = 32;
            ent[k].h = 16;
            lvl.set(s.tx, s.ty, T_PLATE);
            lvl.set(s.tx + 1, s.ty, T_PLATE);
            break;
          case 'g': this.mudStart_ = tx; break;
          case 'e': this.mudEnd_ = tx; break;
          case 'r': k = this.spawn(E_ROCKSPAWN, tx, ty); ent[k].timer = (s.tx * 23) % ROCK_PERIOD; break;
          case 'R': k = this.spawn(E_HUT, tx, ty + TILE - 64); break;
          case 'Y':   // tram express : attend qu'on monte sur son toit
            k = this.spawn(E_TRAM, tx, ty + TILE - 48);
            ent[k].w = 96;
            ent[k].h = 48;
            ent[k].state = 1;
            break;
          case 'q': k = this.spawn(E_DIVER, tx - 9, ty - 8); ent[k].w = 34; ent[k].h = 24; ent[k].dir = -1; break;
          case 'K':
            k = this.spawn(E_SCOOTSPAWN, tx, ty);
            ent[k].timer = (this.pk(SCOOT_PERIOD, SCOOT_PERIOD_HARD, 270)) - SCOOT_BELL - 20;   // la premiere arrive vite
            break;
          case 'W':   // le train, de la derniere voiture a la locomotive ; l'arrivee est sur la locomotive
            this.train_ = true;
            for (let c = 0; c <= TRAIN_CARS; c++) {
              k = this.spawn(E_WAGON, tx + c * CAR_STEP, ty + TILE - CAR_ROOF);
              ent[k].w = CAR_W;
              ent[k].h = 8;
              ent[k].state = c === 0 ? 1 : (c === TRAIN_CARS ? 2 : 0);
              if (c === 0) this.trainTail_ = k;
              if (c === TRAIN_CARS) this.trainHead_ = k;
            }
            k = this.spawn(E_GOAL, tx + TRAIN_CARS * CAR_STEP + 36, ty + TILE - CAR_ROOF - 40);
            ent[k].w = 60;
            ent[k].h = 40;
            break;
          case 'f': {
            k = this.spawn(E_FROG, tx - 2, ty - 4); ent[k].w = 20; ent[k].h = 20; ent[k].dir = -1;
            const under = lvl.at(s.tx, s.ty + 1);
            ent[k].mode = under === T_WATER || under === T_WATER_TOP ? 1 : 0;
            ent[k].timer = (s.tx * 13) % FROG_WAIT;
            break;
          }
          case 'L': k = this.spawn(E_LOGSPAWN, tx, ty); ent[k].timer = (this.pk(LOG_PERIOD, LOG_PERIOD_HARD, 220)) - 30; break;
          case 'n': k = this.spawn(E_BAT, tx - 2, ty); ent[k].w = 20; ent[k].h = 16; break;
          case 'c': k = this.spawn(E_BEAVER, tx, ty + TILE - 34); ent[k].w = 26; ent[k].h = 34; ent[k].timer = (s.tx * 29) % BEAVER_PERIOD; break;
          case 'U': k = this.spawn(E_RAFT, tx, ty + TILE - 2); ent[k].w = RAFT_W; ent[k].h = 14; break;
          case 'G': this.trainStart_ = tx; break;
          case 'i': k = this.spawn(E_TIP, tx, ty + TILE - 32); break;
          case 'D': k = this.spawn(E_PROOF, tx, ty); ent[k].w = 16; ent[k].h = 16; break;
          case 'l': k = this.spawn(E_BENCH, tx, ty); break;
          case 'k': k = this.spawn(E_FLOWERS, tx, ty); break;
          default: break;
        }
      }
      this.ducks_ = this.gateT_ = 0;
      this.floodOn_ = this.holdDown_ = false;
      this.floodY_ = this.floodEnd_ = 0;
      for (let i = 0; i < this.nent_; i++)
        if (ent[i].type === E_GOAL) this.floodEnd_ = ent[i].y + 48 + 44;
      this.gateX_ = -1;
      this.setGates(false);
      this.respawn_ = false;
      this.still_ = !fresh;
      this.proof_ = false;
      for (const sr of this.secrets_) { sr.revealed = false; sr.t0 = 0; sr.ox = 0; sr.oy = 0; }
      this.secretsFound_ = 0;
      this.ncrumbles_ = 0;
      this.crumbles_ = [];
      this.weatherLevel_ = 0;
      this.flash_ = this.thunderIn_ = 0;
      if (fresh) {
        this.checkX_ = lvl.startX;
        this.checkY_ = lvl.startY;
        this.levelHearts_ = 0;
        this.levelTime_ = 0;
      }
      this.p_ = new Player();
      this.p_.hp = this.maxHp();
      this.p_.x = f(this.checkX_ + 1);
      this.p_.y = f(this.checkY_ - Game.PH);
      this.compHp_ = this.maxHp();
      this.compDown_ = 0;
      this.switched_ = false;
      this.resetTrail();
      this.updateCamera(true);
    }

    debugTeleport(x, feetY) {
      if (feetY === undefined) feetY = -1;
      this.checkX_ = f(x);
      this.checkY_ = feetY >= 0 ? f(feetY) : this.lvl_.startY;
      this.p_.x = f(x);
      this.p_.y = f(this.checkY_ - Game.PH);
      this.p_.vx = this.p_.vy = 0;
      this.resetTrail();
      this.updateCamera(true);
    }

    // ---------------------------------------------------------------- compagnon
    duo() { return this.levelIndex_ >= 1; }   // a partir du niveau 2, les deux personnages avancent ensemble

    resetTrail() {
      const p = this.p_;
      for (let i = 0; i < Game.TRAIL_LEN; i++) {
        const s = this.trail_[i];
        s.x = p.x; s.y = p.y; s.anim = p.anim; s.frame = p.animFrame; s.left = p.facingLeft;
      }
      this.trailHead_ = 0;
    }

    recordTrail() {
      const s = this.trail_[this.trailHead_], p = this.p_;
      s.x = p.x; s.y = p.y; s.anim = p.anim; s.frame = p.animFrame; s.left = p.facingLeft;
      this.trailHead_ = (this.trailHead_ + 1) % Game.TRAIL_LEN;
    }

    // position du personnage actif, 'age' images plus tot
    trailAt(age) {
      const i = (this.trailHead_ - 1 - age + 2 * Game.TRAIL_LEN) % Game.TRAIL_LEN;
      return this.trail_[i];
    }

    // bascule sur le compagnon, la ou il se trouve sur le trace ; les points de vie suivent chaque personnage
    switchChar(onDeath) {
      const s = this.trailAt(Game.TRAIL_DELAY), p = this.p_;
      const sx = s.x, sy = s.y, sleft = s.left;
      const hp = p.hp;
      p.hp = this.compHp_;
      this.compHp_ = hp;
      // sur le train ou le tronc, le trace est deja loin derriere : il prend la place de l'autre
      if (p.carry === 0 && this.carrySpeed() === 0) {
        p.x = sx;
        p.y = sy;
      } else if (p.carry === 0) {
        p.carry = this.carrySpeed();
      }
      p.vx = p.vy = 0;
      p.onGround = false;
      p.coyote = p.jumpBuf = 0;
      p.climbing = false;
      p.riding = -1;
      p.squash = 0;
      p.facingLeft = sleft;
      p.anim = A_IDLE;
      p.animTime = p.animFrame = 0;
      p.invuln = onDeath ? 60 : 0;   // pas de coup immediat sur la meme bete
      this.rabbit_ = !this.rabbit_;
      if (onDeath) this.compDown_ = this.hard_ ? 30000 : this.easy_ ? ((Game.REVIVE_FRAMES / 3) | 0) : Game.REVIVE_FRAMES;   // Tazke : il attend le point de passage
      this.audio_.play(SFX_BUMP);
    }

    // ---------------------------------------------------------------- boucle logique
    step(inp) {
      this.frame_ = (this.frame_ + 1) >>> 0;
      this.stateTime_++;
      if (this.volumeShow_ > 0) this.volumeShow_--;
      if (inp.hit(BTN_VOLUME)) {
        this.audio_.setVolume((this.audio_.volume() + 1) % 5);
        this.volumeShow_ = 90;
        this.audio_.play(SFX_COIN);
      }
      const p = this.p_;
      switch (this.state_) {
        case S_TITLE:
          this.camX_ = f(this.camX_ + F06);
          if (this.camX_ > this.lvl_.pixelW() - SCREEN_W) this.camX_ = 0;
          if ((this.save_.unlocked > 1 || this.custom_.length) && (inp.hit(BTN_LEFT) || inp.hit(BTN_RIGHT))) {
            const n = this.sel_ + (inp.hit(BTN_RIGHT) ? 1 : -1);
            if (n >= -this.custom_.length && n < this.save_.unlocked && n < this.NUM_LEVELS) {
              this.sel_ = n;
              this.hard_ = false;
              this.startLevel(this.sel_, true);
              this.camX_ = 0;
              this.audio_.music(this.lvl_.def.music);
              this.audio_.play(SFX_BUMP);
            }
          }
          if (inp.hit(BTN_UP) || inp.hit(BTN_DOWN)) {   // haut / bas : facile, normal, Tazke (si ouvert)
            let d = (this.hard_ ? 2 : this.easy_ ? 0 : 1) + (inp.hit(BTN_DOWN) ? 1 : -1);
            if (d < 0) d = this.hardOpen(this.sel_) ? 2 : 1;
            if (d > 2 || (d === 2 && !this.hardOpen(this.sel_))) d = 0;
            this.setDiff(d);
            this.audio_.play(SFX_BUMP);
          }
          if (inp.hit(BTN_START) || inp.hit(BTN_A)) {
            if (this.sel_ < 0 && !this.defOf(this.sel_)) {   // fichier illisible : la raison est a l'ecran
              this.audio_.play(SFX_BUMP);
              break;
            }
            if (this.sel_ === 0 || (this.sel_ < 0 && this.levelIndex_ === 0)) this.rabbit_ = false;   // au niveau 1 le renard joue seul : Andrea arrive a la fin
            this.lives_ = 3;
            this.hearts_ = 0;
            this.nextLife_ = HEARTS_PER_LIFE;
            this.startLevel(this.sel_, true);
            this.state_ = S_INTRO;
            this.stateTime_ = 0;
            this.audio_.music(-1);
            this.audio_.play(SFX_PAUSE);
          }
          break;
        case S_INTRO:
          if (this.stateTime_ > (this.respawn_ ? 70 : 130) || (this.stateTime_ > 30 && inp.hit(BTN_A | BTN_START))) {
            this.state_ = S_PLAY;
            this.stateTime_ = 0;
            this.audio_.music(this.lvl_.def.music);
          }
          break;
        case S_PLAY:
          if (inp.hit(BTN_START)) {
            this.state_ = S_PAUSE;
            this.audio_.music(-1);
            this.audio_.play(SFX_PAUSE);
            break;
          }
          if (inp.hit(BTN_SELECT) && this.duo() && this.compDown_ === 0) this.switchChar(false);
          this.updatePlay(inp);
          break;
        case S_PAUSE:
          if (inp.hit(BTN_START)) {
            this.state_ = S_PLAY;
            this.audio_.music(this.lvl_.def.music);
            this.audio_.play(SFX_PAUSE);
          } else if (inp.hit(BTN_SELECT)) {
            this.begin(this.audio_);
          }
          break;
        case S_DYING:
          p.vy = f(p.vy + GRAVITY);
          if (this.stateTime_ > 25) p.y = f(p.y + p.vy);
          this.updateEntities();
          if (this.stateTime_ > 130) {
            this.lives_--;
            if (this.lives_ <= 0) {
              this.state_ = S_GAMEOVER;
              this.stateTime_ = 0;
              this.audio_.play(SFX_GAMEOVER);
            } else if (this.timeUp_) {   // le chrono est a zero : on recommence le niveau
              this.compHp_ = this.maxHp();
              this.startLevel(this.runIndex_, true);
              this.state_ = S_INTRO;
              this.stateTime_ = 0;
            } else {
              this.compHp_ = this.maxHp();
              this.respawnAtCheck(this.maxHp());
            }
          }
          break;
        case S_CLEAR:
          this.updateEntities();
          p.animTime++;
          if (!p.onGround) {   // arrive en plein saut : il se pose
            const prevBottom = f(p.y + Game.PH);
            p.vy = f(p.vy + GRAVITY);
            if (p.vy > MAX_FALL) p.vy = MAX_FALL;
            this.movePlayerY(p.vy, prevBottom);
          }
          if (this.stateTime_ > 150 && inp.hit(BTN_A | BTN_START)) {
            if (this.custom()) {
              this.begin(this.audio_);
            } else if (this.levelIndex_ + 1 < this.NUM_LEVELS) {
              this.startLevel(this.levelIndex_ + 1, true);
              this.state_ = S_INTRO;
            } else {
              this.state_ = S_END;
              this.audio_.music(this.lvl_.def.music);
            }
            this.stateTime_ = 0;
          }
          break;
        case S_GAMEOVER:
        case S_END:
          if (this.stateTime_ > 90 && inp.hit(BTN_START | BTN_A)) this.begin(this.audio_);
          break;
      }
      if (this.shake_ > 0) this.shake_--;
      if (this.bumpT_ > 0) this.bumpT_--;
    }

    night() { return this.lvl_.def.light === 2 && !this.dawn_ && this.state_ !== S_TITLE; }

    respawnAtCheck(hp) {
      this.p_ = new Player();
      this.p_.hp = hp;
      this.p_.x = f(this.checkX_ + 1);
      this.p_.y = f(this.checkY_ - Game.PH);
      this.p_.invuln = INVULN;
      this.compDown_ = 0;
      this.resetTrain();
      this.resetChasers();
      this.resetTrail();
      this.updateCamera(true);
      this.state_ = S_INTRO;
      this.stateTime_ = 0;
      this.respawn_ = true;
      this.still_ = true;
    }

    loseBoth() {   // les deux personnages sont pris : pas de relais
      this.compDown_ = 1;
      this.killPlayer();
      this.switched_ = true;
    }

    timeOut() {   // plus de temps : une vie de moins, meme avec l'autre personnage debout
      if (this.state_ !== S_PLAY) return;
      this.timeUp_ = true;
      this.fx(E_TEXT, f(this.p_.x - 8), f(this.p_.y - 18), 'Čas!');
      this.state_ = S_DYING;
      this.stateTime_ = 0;
      this.p_.vy = -6.5;
      this.p_.vx = 0;
      this.p_.anim = A_HURT;
      this.p_.riding = -1;
      this.p_.climbing = false;
      this.audio_.music(-1);
      this.audio_.play(SFX_DIE);
    }

    updatePlay(inp) {
      this.levelTime_++;
      if (this.lvl_.def.limit && this.levelTime_ >= this.limitSec() * 60 && this.state_ === S_PLAY) {
        this.timeOut();
        return;
      }
      this.switched_ = false;
      this.updatePlayer(inp);
      this.recordTrail();
      if (this.compDown_ > 0 && --this.compDown_ === 0) {   // le personnage tombe revient, a cote de l'autre
        this.compHp_ = this.maxHp();
        const s = this.trailAt(Game.TRAIL_DELAY);
        this.fx(E_SPARK, f(f(s.x + Game.PW / 2) - 6), f(f(s.y + Game.PH) - 20));
        this.audio_.play(SFX_CHECK);
      }
      this.updateCrumbles();
      this.updateEntities();
      this.interact();
      this.updateMud();
      this.updateFlood();
      this.updateWeather();
      if (this.caught_) {   // pris dans la lampe : pas de blessure, mais on recommence du point de passage
        this.caught_ = false;
        if (this.state_ === S_PLAY) {
          this.audio_.play(SFX_HURT);
          this.respawnAtCheck(this.p_.hp);
          return;
        }
      }
      if (this.p_.y > this.lvl_.pixelH() + 8 && !this.switched_) this.killPlayer();
      this.updateCamera(false);
    }

    updatePlayer(inp) {
      const p = this.p_;
      this.holdDown_ = inp.down(BTN_DOWN);
      if (this.still_) {   // de retour au point de passage : rien ne nous touche tant qu'on n'a pas bouge
        if (inp.held & (BTN_LEFT | BTN_RIGHT | BTN_UP | BTN_DOWN | BTN_A)) this.still_ = false;
        else p.invuln = 60;
      }
      if (p.climbing || this.tryStartClimb(inp)) {
        if (p.invuln > 0) p.invuln--;
        this.updateClimb(inp);
        return;
      }
      let left = inp.down(BTN_LEFT), right = inp.down(BTN_RIGHT);
      const run = inp.down(BTN_B);
      let maxv = run ? (this.rabbit_ ? RABBIT_RUN_MAX : RUN_MAX) : WALK_MAX;
      if (this.windT_ > 0) {   // face au vent : on avance moins vite
        this.windT_--;
        maxv = f(maxv - F09);
      }
      const acc = p.onGround ? (run ? RUN_ACCEL : ACCEL) : AIR_ACCEL;
      if (p.invuln > INVULN - 20) { left = right = false; }  // recul apres un coup
      if (right && !left) {
        if (p.vx < 0 && p.onGround) p.vx = f(p.vx + SKID);
        else if (p.vx < maxv) p.vx = f(p.vx + acc);
        p.facingLeft = false;
      } else if (left && !right) {
        if (p.vx > 0 && p.onGround) p.vx = f(p.vx - SKID);
        else if (p.vx > -maxv) p.vx = f(p.vx - acc);
        p.facingLeft = true;
      } else if (p.onGround) {
        if (p.vx > 0) p.vx = p.vx > FRICTION ? f(p.vx - FRICTION) : 0;
        else if (p.vx < 0) p.vx = p.vx < -FRICTION ? f(p.vx + FRICTION) : 0;
      }
      // depasser la vitesse max (apres B relache) : on revient doucement
      if (p.vx > maxv) p.vx = f(p.vx - FRICTION * 0.5);
      if (p.vx < -maxv) p.vx = f(p.vx + FRICTION * 0.5);
      // poussiere au derapage
      if (p.onGround && ((right && p.vx < -F12) || (left && p.vx > F12)) && (this.frame_ % 5) === 0)
        this.fx(E_DUST, f(f(p.x + Game.PW / 2) - 8), f(f(p.y + Game.PH) - 14));

      // saut : tampon d'appui + tolerance apres le bord (coyote)
      if (inp.hit(BTN_A)) p.jumpBuf = JUMP_BUFFER;
      else if (p.jumpBuf > 0) p.jumpBuf--;
      if (p.onGround) p.coyote = COYOTE;
      else if (p.coyote > 0) p.coyote--;
      if (p.jumpBuf > 0 && p.coyote > 0) {
        p.vy = -f(JUMP_V + f(Math.abs(p.vx) * JUMP_SPEED_BONUS));
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.carry = this.carrySpeed();
        p.riding = -1;
        this.audio_.play(SFX_JUMP);
      }
      this.holdA_ = inp.down(BTN_A);
      const hold = this.holdA_ && p.vy < 0;
      // Andrea : A tenu en tombant = vol plane, chute lente
      const glide = this.rabbit_ && this.holdA_ && p.vy >= 0 && !p.onGround;
      if (glide) {
        p.vy = f(p.vy + GLIDE_GRAVITY);
        if (p.vy > GLIDE_FALL) p.vy = GLIDE_FALL;
      } else {
        p.vy = f(p.vy + (hold ? GRAVITY_HOLD : GRAVITY));
        if (p.vy > MAX_FALL) p.vy = MAX_FALL;
      }

      const wasGround = p.onGround;
      const prevBottom = f(p.y + Game.PH);
      if (p.onGround) p.carry = 0;
      if (p.carry !== 0) {   // en l'air, on garde l'elan du train
        const want = f(p.x + p.carry);
        const v = p.vx;
        this.movePlayerX(p.carry);
        if (p.x < want) p.carry = 0;   // un obstacle
        else p.vx = v;
      }
      this.movePlayerX(p.vx);
      p.onGround = false;
      this.movePlayerY(p.vy, prevBottom);
      if (p.onGround && !wasGround) {
        p.squash = 6;
        if (prevBottom < f(f(p.y + Game.PH) - 0.5) || p.vy === 0)
          this.fx(E_DUST, f(f(p.x + Game.PW / 2) - 8), f(f(p.y + Game.PH) - 14));
      }
      if (p.squash > 0) p.squash--;
      if (p.invuln > 0) p.invuln--;

      // animation
      let a;
      if (p.invuln > INVULN - 20) a = A_HURT;
      else if (!p.onGround) a = glide ? A_GLIDE : (p.vy < 0 ? A_JUMP : A_FALL);
      else if (Math.abs(p.vx) > F015) a = A_RUN;
      else a = A_IDLE;
      if (a !== p.anim) {
        p.anim = a;
        p.animTime = 0;
      }
      // la course s'accelere avec la vitesse
      let speed = a === A_RUN ? Math.trunc(f(8 - f(Math.abs(p.vx) * F14))) : 12;
      if (speed < 3) speed = 3;
      p.animTime++;
      p.animFrame = ((p.animTime / speed) | 0) % ANIM_LEN[a];
    }

    // ---------------------------------------------------------------- echelles
    tryStartClimb(inp) {
      const p = this.p_, lvl = this.lvl_;
      if (p.invuln > INVULN - 20) return false;
      const bottom = ifloor(p.y) + Game.PH;
      // colonne de l'echelle : celle du centre du corps, sinon celle d'un des bords
      const cols = [(ifloor(p.x) + Game.PW / 2 | 0) >> 4, ifloor(p.x) >> 4, (ifloor(p.x) + Game.PW - 1) >> 4];
      let cx = -1;
      for (let k = 0; k < 3 && cx < 0; k++) {
        const c = cols[k];
        if (inp.down(BTN_UP)) {
          let found = false;
          // une echelle derriere le corps (pas seulement au-dessus de la tete)
          for (let yy = bottom - 4; yy >= ifloor(p.y) + 12; yy -= 8)
            if (lvl.at(c, yy >> 4) === T_LADDER) found = true;
          // en haut d'une echelle, deja debout dessus : rien a monter
          if (found && p.onGround && lvl.ladderTop(c, bottom >> 4) && lvl.at(c, (bottom - 1) >> 4) !== T_LADDER)
            found = false;
          if (found) cx = c;
        } else if (inp.down(BTN_DOWN) && p.onGround && lvl.ladderTop(c, bottom >> 4)) {
          cx = c;
          p.y = f(p.y + 4);
        }
      }
      if (cx < 0) return false;
      p.climbing = true;
      p.vx = p.vy = 0;
      p.onGround = false;
      p.riding = -1;
      p.x = cx * TILE + TILE / 2 - Game.PW / 2;
      p.anim = A_CLIMB;
      return true;
    }

    updateClimb(inp) {
      const p = this.p_, lvl = this.lvl_;
      if (inp.hit(BTN_A)) {   // on saute de l'echelle
        p.climbing = false;
        p.vy = -4.5;
        p.vx = inp.down(BTN_LEFT) ? -2.0 : (inp.down(BTN_RIGHT) ? 2.0 : 0.0);
        if (p.vx) p.facingLeft = p.vx < 0;
        this.audio_.play(SFX_JUMP);
        return;
      }
      let dy = inp.down(BTN_UP) ? -CLIMB_V : (inp.down(BTN_DOWN) ? CLIMB_V : 0.0);
      const cx = (ifloor(p.x) + Game.PW / 2 | 0) >> 4;
      if (dy < 0 && lvl.kindAt(cx, ifloor(f(p.y + dy)) >> 4) === K_SOLID) dy = 0;   // plafond
      p.y = f(p.y + dy);
      p.climbDist = f(p.climbDist + (dy < 0 ? -dy : dy));
      const bottom = ifloor(p.y) + Game.PH;
      if (dy > 0) {   // en bas : on pose le pied
        const t = lvl.at(cx, bottom >> 4);
        const k = kind(t);
        if (t !== T_LADDER && (k === K_SOLID || k === K_ONEWAY)) {
          p.y = (bottom >> 4) * TILE - Game.PH;
          p.climbing = false;
          p.onGround = true;
          return;
        }
      }
      const onLadder = lvl.at(cx, (bottom - 1) >> 4) === T_LADDER ||
        lvl.at(cx, (ifloor(p.y) + Game.PH / 2) >> 4) === T_LADDER;
      if (!onLadder) {
        if (lvl.ladderTop(cx, bottom >> 4)) {   // en haut : debout sur l'echelle
          p.y = (bottom >> 4) * TILE - Game.PH;
          p.onGround = true;
        }
        p.climbing = false;
        return;
      }
      p.anim = A_CLIMB;
      p.animFrame = ((p.climbDist / 8) | 0) % 2;
    }

    solidAt(px, py) { return this.lvl_.kindAt(px >> 4, py >> 4) === K_SOLID; }

    movePlayerX(dx) {
      const p = this.p_, lvl = this.lvl_;
      p.x = f(p.x + dx);
      const top = ifloor(p.y) >> 4, bot = (ifloor(p.y) + Game.PH - 1) >> 4;
      if (dx > 0) {
        const tx = (ifloor(p.x) + Game.PW - 1) >> 4;
        for (let ty = top; ty <= bot; ty++) {
          if (lvl.kindAt(tx, ty) === K_SOLID) {
            p.x = tx * TILE - Game.PW;
            p.vx = 0;
            break;
          }
        }
      } else if (dx < 0) {
        const tx = ifloor(p.x) >> 4;
        for (let ty = top; ty <= bot; ty++) {
          if (lvl.kindAt(tx, ty) === K_SOLID) {
            p.x = (tx + 1) * TILE;
            p.vx = 0;
            break;
          }
        }
      }
      if (p.x < 0) p.x = 0;
    }

    movePlayerY(dy, prevBottom) {
      const p = this.p_, lvl = this.lvl_, PW = Game.PW, PH = Game.PH;
      p.y = f(p.y + dy);
      const l = ifloor(p.x) >> 4, r = (ifloor(p.x) + PW - 1) >> 4;
      if (dy > 0) {
        const bottom = f(p.y + PH);
        // la case qui contient le bord bas : on atterrit des qu'on y entre, meme d'une fraction de pixel
        const ty = ifloor(bottom) >> 4;
        for (let tx = l; tx <= r; tx++) {
          const k = lvl.kindAt(tx, ty);
          const top = k === K_ONEWAY || (k === K_LADDER && lvl.ladderTop(tx, ty));
          if (k === K_SOLID || (top && prevBottom <= f(ty * TILE + F01))) {
            p.y = ty * TILE - PH;
            p.vy = 0;
            p.onGround = true;
            p.riding = -1;
            return;
          }
        }
        // toit du tram, passerelles mobiles
        for (let i = 0; i < this.nent_; i++) {
          const e = this.ent_[i];
          if (e.type !== E_TRAM && e.type !== E_PLATFORM && e.type !== E_WAGON && e.type !== E_RAFT) continue;
          const roof = this.platformTop(e);
          const tol = e.type === E_PLATFORM ? 2.0 : 0.5;
          const inset = e.type === E_TRAM ? 4 : 0;
          if (prevBottom <= f(roof + tol) && bottom >= roof && f(p.x + PW) > f(e.x + inset) && p.x < f(f(e.x + e.w) - inset)) {
            p.y = f(roof - PH);
            p.vy = 0;
            p.onGround = true;
            p.riding = i;
            return;
          }
        }
        p.riding = -1;
      } else if (dy < 0) {
        const ty = ifloor(p.y) >> 4;
        // la case la plus proche du centre est celle qu'on cogne
        const cx = (ifloor(p.x) + PW / 2 | 0) >> 4;
        const order = [cx, l, r];
        for (let k = 0; k < 3; k++) {
          const tx = order[k];
          if (tx < l || tx > r) continue;
          const tt = lvl.at(tx, ty);
          if ((lvl.kindAt(tx, ty) === K_SOLID || tt === T_HIDDEN) && ty >= 0) {
            p.y = (ty + 1) * TILE;
            p.vy = 0.5;
            if (tt === T_HIDDEN) {   // un bloc cache : il devient un bloc bonus, avec 5 medovniky
              lvl.set(tx, ty, T_BONUS);
              this.secretsFound_++;
              for (let n = 0; n < 4; n++) this.collectHeart(tx * TILE, ty * TILE - 12, true);
              this.fx(E_TEXT, tx * TILE - 12, ty * TILE - 26, 'Tajné!');
            }
            this.bumpTile(tx, ty);
            return;
          }
        }
      }
    }

    platformTop(e) { return e.type === E_TRAM ? f(e.y + TRAM_ROOF) : e.y; }

    bumpTile(tx, ty) {
      const t = this.lvl_.at(tx, ty);
      this.bumpTx_ = tx;
      this.bumpTy_ = ty;
      this.bumpT_ = 8;
      if (t === T_BONUS) {
        this.lvl_.set(tx, ty, T_BONUS_USED);
        const i = this.spawn(E_POP, tx * TILE + 2, ty * TILE - 10);
        if (i >= 0) {
          this.ent_[i].vy = -F36;
          this.ent_[i].timer = 34;
        }
        this.collectHeart(tx * TILE, ty * TILE - 12, true);
      } else {
        this.audio_.play(SFX_BUMP);
      }
      // un pigeon pose sur la case cognee est assomme
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_PIGEON && e.state === 0 && Math.abs(f(f(e.y + e.h) - ty * TILE)) < 2 &&
            f(e.x + e.w) > tx * TILE && e.x < tx * TILE + TILE) {
          e.state = 1;
          e.timer = 30;
          this.audio_.play(SFX_STOMP);
        }
      }
    }

    // entre dans un faux mur : tout le passage secret se revele
    revealSecrets() {
      const lvl = this.lvl_, p = this.p_;
      if (lvl.nsecrets === 0) return;
      const l = ifloor(p.x) >> 4, r = (ifloor(p.x) + Game.PW - 1) >> 4;
      const t = ifloor(p.y) >> 4, b = (ifloor(p.y) + Game.PH - 1) >> 4;
      for (let ty = t; ty <= b; ty++) {
        for (let tx = l; tx <= r; tx++) {
          if (lvl.at(tx, ty) !== T_SECRET) continue;
          const id = lvl.regionAt(tx, ty);
          if (id <= 0 || this.secrets_[id].revealed) continue;
          this.secrets_[id] = { revealed: true, t0: this.frame_, ox: tx, oy: ty };
          this.secretsFound_++;
          this.audio_.play(SFX_LIFE);
          this.fx(E_TEXT, f(p.x - 14), f(p.y - 16), 'Tajné!');
        }
      }
    }

    // un medovnik ou une bouteille dans un passage secret encore ferme n'est pas dessine
    hiddenBySecret(e) {
      if (e.type !== E_HEART && e.type !== E_BOTTLE) return false;
      const tx = Math.trunc(f(e.x + e.w / 2)) >> 4, ty = Math.trunc(f(e.y + e.h / 2)) >> 4;
      if (this.lvl_.at(tx, ty) !== T_SECRET) return false;
      return !this.secrets_[this.lvl_.regionAt(tx, ty)].revealed;
    }

    collectHeart(x, y, popped) {
      this.hearts_++;
      this.levelHearts_++;
      this.audio_.play(SFX_COIN);
      if (!popped) this.fx(E_SPARK, x, y);
      if (this.hearts_ >= this.nextLife_) {
        this.nextLife_ += HEARTS_PER_LIFE;
        this.lives_++;
        this.audio_.play(SFX_LIFE);
        this.fx(E_TEXT, f(this.p_.x - 10), f(this.p_.y - 14), '+1 život');
      }
    }

    // ---------------------------------------------------------------- sol qui s'effondre
    updateCrumbles() {
      const p = this.p_, lvl = this.lvl_;
      // le renard debout sur une case fragile la met en route
      if (p.onGround) {
        const by = (ifloor(p.y) + Game.PH) >> 4;
        for (let tx = ifloor(p.x) >> 4; tx <= (ifloor(p.x) + Game.PW - 1) >> 4; tx++) {
          if (lvl.at(tx, by) !== T_CRUMBLE) continue;
          let known = false;
          for (let i = 0; i < this.ncrumbles_; i++)
            if (this.crumbles_[i].tx === tx && this.crumbles_[i].ty === by) known = true;
          if (!known && this.ncrumbles_ < 24) {
            this.crumbles_[this.ncrumbles_++] = { tx, ty: by, t: 0 };
          }
        }
      }
      for (let i = 0; i < this.ncrumbles_; i++) {
        const c = this.crumbles_[i];
        c.t++;
        if (c.t === CRUMBLE_DELAY) {
          lvl.set(c.tx, c.ty, T_EMPTY);
          this.fx(E_DUST, c.tx * TILE, c.ty * TILE);
          this.audio_.play(SFX_CRUMBLE);
        }
        if (c.t >= CRUMBLE_DELAY + CRUMBLE_BACK) {
          // revient, sauf si le renard est dedans
          const inside = overlap(p.x, p.y, Game.PW, Game.PH, c.tx * TILE, c.ty * TILE, TILE, TILE);
          if (inside) {
            c.t--;
            continue;
          }
          lvl.set(c.tx, c.ty, T_CRUMBLE);
          this.crumbles_[i--] = this.crumbles_[--this.ncrumbles_];
        }
      }
      this.crumbles_.length = this.ncrumbles_;
    }

    // ---------------------------------------------------------------- la coulee de boue
    updateMud() {
      const p = this.p_;
      if (this.mudEnd_ > 0 && p.x > this.mudEnd_) this.dawn_ = true;
      if (this.mudStart_ <= 0 || this.mudDone_) return;
      if (!this.mudOn_) {
        if (p.x < this.mudStart_) return;
        this.mudOn_ = true;
        this.mudX_ = f(this.camX_ - 60);
        this.shake_ = 20;
        this.audio_.play(SFX_THUNDER);
        this.fx(E_TEXT, f(p.x - 16), f(p.y - 20), 'Bahno!');
        return;
      }
      let v = this.pk(MUD_V, MUD_V_HARD, 2.0);
      if (f(p.x - this.mudX_) > 220) v = MUD_V_FAR;   // jamais tres loin derriere
      this.mudX_ = f(this.mudX_ + v);
      if (this.frame_ % 40 === 0) this.shake_ = 3;
      if (this.mudX_ >= this.mudEnd_ - 60) {
        this.mudDone_ = true;
        this.mudOn_ = false;
        return;
      }
      if (p.x < f(this.mudX_ + 2) && !this.switched_) this.loseBoth();
    }

    // ---------------------------------------------------------------- l'eau qui monte
    updateFlood() {
      const p = this.p_, lvl = this.lvl_;
      if (!lvl.def.flood) return;
      const feet = f(p.y + Game.PH);
      if (!this.floodOn_) {
        if (feet > lvl.startY - 150) return;
        this.floodOn_ = true;
        this.floodY_ = lvl.pixelH();
        this.shake_ = 20;
        this.audio_.play(SFX_THUNDER);
        this.fx(E_TEXT, f(p.x - 24), f(p.y - 20), 'Voda stúpa!');
        return;
      }
      let v = this.pk(FLOOD_V, FLOOD_V_HARD, 0.3125);
      if (f(this.floodY_ - feet) > FLOOD_GAP) v = FLOOD_V_FAR;   // jamais tres loin dessous
      this.floodY_ = f(this.floodY_ - v);
      if (this.floodY_ < this.floodEnd_) this.floodY_ = this.floodEnd_;
      if (f(feet - 12) > this.floodY_ && !this.switched_) {
        this.fx(E_DUST, f(p.x + (Game.PW >> 1) - 8), f(this.floodY_ - 12));
        this.loseBoth();
      }
    }

    // ---------------------------------------------------------------- les grilles des tuyaux
    setGates(open) {
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type !== E_GATE) continue;
        const up = open && Math.abs(f(e.x - this.gateX_)) < GATE_REACH;
        e.state = up ? 1 : 0;
        for (let k = 0; k < 4; k++) this.lvl_.set(Math.trunc(e.x) >> 4, (Math.trunc(e.y) >> 4) + k, up ? T_EMPTY : T_GATE);
      }
    }

    updateGates() {
      if (this.gateT_ <= 0) return;
      this.gateT_--;
      if (this.gateT_ > 0) {
        if (this.gateT_ <= 80 && this.gateT_ % 20 === 0) this.audio_.play(SFX_BUMP);   // ca va se refermer
        return;
      }
      const p = this.p_;
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_GATE && overlap(p.x, p.y, Game.PW, Game.PH, e.x, e.y, e.w, e.h)) {
          this.gateT_ = 1;   // jamais sur nous
          return;
        }
      }
      this.setGates(false);
      this.audio_.play(SFX_CRUMBLE);
    }

    // ---------------------------------------------------------------- orage (niveau des Tatras)
    updateWeather() {
      const lvl = this.lvl_;
      if (!lvl.def.weather) return;
      const k = f(this.p_.x / lvl.pixelW());
      const kind = lvl.def.weather;
      this.weatherLevel_ = k < 0.25 ? 0 : (k < F055 ? 1 : 2);
      if (kind === 2) this.weatherLevel_ = k < F055 ? 0 : 1;
      if (kind === 3) this.weatherLevel_ = this.dawn_ ? 0 : 1;
      if (this.flash_ > 0) this.flash_--;
      if (this.thunderIn_ > 0 && --this.thunderIn_ === 0) this.audio_.play(SFX_THUNDER);
      if (kind !== 2 && this.weatherLevel_ >= 1 && --this.nextBolt_ <= 0) {
        // d'abord l'eclair, ensuite le tonnerre (najprv blesk, potom hrom)
        this.flash_ = kind === 3 ? 26 : 5;
        this.thunderIn_ = 18 + this.rnd() % 30;
        this.shake_ = 4;
        this.nextBolt_ = (this.weatherLevel_ === 2 ? 170 : 330) + this.rnd() % 200;
        if (kind === 3) this.nextBolt_ = (this.hard_ ? 190 : 130) + this.rnd() % 60;   // la nuit, ils montrent le chemin
      }
    }

    // ---------------------------------------------------------------- le train a attraper
    carrySpeed() {   // vitesse du train ou du tronc qui nous porte
      if (this.p_.riding < 0) return 0;
      const e = this.ent_[this.p_.riding];
      return e.type === E_WAGON ? this.trainMove_ : (e.type === E_RAFT ? e.vx : 0);
    }

    resetChasers() {   // le monsieur repart derriere le point de passage
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type !== E_CHASER) continue;
        e.mode = this.checkX_ > e.baseX + 220 ? 1 : 0;
        e.x = e.mode ? f(this.checkX_ - 200) : e.baseX;
        e.y = f((e.mode ? this.checkY_ : e.y + e.h) - e.h);
        e.timer = 0;
      }
    }

    resetTrain() {   // et les troncs du torrent
      if (this.gateT_ > 0) {
        this.gateT_ = 0;
        this.setGates(false);
      }
      if (this.floodOn_) {
        this.floodY_ = f(this.checkY_ + 190);
        if (this.checkY_ >= this.lvl_.startY) this.floodOn_ = false;
      }
      this.mudOn_ = false;
      this.mudX_ = 0;
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_RAFT) {
          e.x = e.baseX;
          e.y = e.baseY;
          e.vx = e.vy = 0;
          e.mode = 0;
        }
      }
      if (!this.train_) return;
      this.trainGo_ = false;
      this.trainV_ = this.trainMove_ = 0;
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_WAGON || e.type === E_GOAL) e.x = e.baseX;
      }
    }

    updateTrain() {
      const p = this.p_, ent = this.ent_;
      this.trainMove_ = 0;
      if (!this.train_ || this.state_ !== S_PLAY) return;
      if (!this.trainGo_) {
        if (p.x < this.trainStart_) return;
        this.trainGo_ = true;   // coup de sifflet, il part
        this.audio_.play(SFX_BELL);
        this.fx(E_TEXT, f(p.x - 16), f(p.y - 20), 'Vlak!');
      }
      const top = this.pk(TRAIN_V, TRAIN_V_HARD, 2.0);
      this.trainV_ = f(this.trainV_ + TRAIN_ACC);
      if (this.trainV_ > top) this.trainV_ = top;
      // au bout de la voie, il s'arrete
      if (f(f(ent[this.trainHead_].x + CAR_W) + this.trainV_) < this.lvl_.pixelW() - 24) this.trainMove_ = this.trainV_;
      // trop tard : la derniere voiture est partie sans nous
      const aboard = p.riding >= 0 && ent[p.riding].type === E_WAGON;
      if (!aboard && ent[this.trainTail_].x > f(p.x + 230)) {
        this.fx(E_TEXT, f(p.x - 24), f(p.y - 20), 'Neskoro!');
        this.loseBoth();   // les deux l'ont rate : pas de relais
      }
    }

    updateEntities() {
      this.updateTrain();
      this.updateGates();
      let flowed = false;   // un seul courant a la fois
      const lvl = this.lvl_, p = this.p_, ent = this.ent_;
      for (let i = 0; i < this.nent_; i++) {
        const e = ent[i];
        switch (e.type) {
          case E_PIGEON:
            if (e.state === 0) {
              // demi-tour devant un mur, une butee ou un trou
              const nx = f(e.x + e.vx);
              const frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
              const ftx = frontX >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
              const wall = lvl.kindAt(ftx, fty) === K_SOLID || lvl.mark(ftx, fty);
              const hole = lvl.kindAt(ftx, fty + 1) === K_AIR;
              if (wall || hole) e.vx = -e.vx;
              else e.x = nx;
              e.timer++;
            } else if (--e.timer <= 0) {
              this.fx(E_SPARK, f(e.x + 2), f(e.y - 4));
              e.type = E_NONE;
            }
            break;
          case E_WASP:
            if (e.state === 0) {
              e.timer++;
              const t = f(e.timer * F025);
              const ox = e.x;
              e.x = f(e.baseX + f(f(Math.sin(t)) * 40));
              e.y = f(e.baseY + f(f(Math.sin(f(t * F31))) * 6));
              e.dir = e.x >= ox ? 1 : -1;
            } else {
              e.vy = f(e.vy + GRAVITY);
              e.y = f(e.y + e.vy);
              if (e.y > lvl.pixelH() + 20) e.type = E_NONE;
            }
            break;
          case E_SPRING:
            if (e.timer > 0) e.timer--;
            break;
          case E_TRAM: {
            if (e.state === 1) {
              // express : part quand on monte, reste au bout tant qu'on est dessus, puis revient tout seul
              if (e.dir > 0 && e.x <= e.baseX && e.timer === 0) {
                if (p.riding !== i) break;
                e.timer = 12;
              }
              if (e.timer > 0) {
                if (e.dir < 0 && p.riding === i) break;
                if (--e.timer === 0) this.audio_.play(SFX_BELL);
                if (e.timer > 0) break;
              }
              const dx = EXPRESS_V * e.dir;
              if (e.dir < 0 && f(e.x + dx) <= e.baseX) {
                e.x = e.baseX;
                e.dir = 1;
                break;
              }
              const lead = e.dir > 0 ? f(f(e.x + e.w) + dx) : f(e.x + dx);
              const ltx = ifloor(lead) >> 4, lty = (ifloor(e.y) + e.h - 1) >> 4;
              if (e.dir > 0 && (lvl.mark(ltx, lty) || lvl.kindAt(ltx, lty) === K_SOLID)) {
                e.dir = -1;
                e.timer = 90;
                break;
              }
              e.x = f(e.x + dx);
              if (p.riding === i) {
                this.movePlayerX(dx);
                p.y = f(f(e.y + TRAM_ROOF) - Game.PH);
              }
              break;
            }
            if (e.timer > 0) {   // arret aux butees
              if (--e.timer === 0) this.audio_.play(SFX_BELL);
              break;
            }
            const dx = f(F09 * e.dir);
            const lead = e.dir > 0 ? f(f(e.x + e.w) + dx) : f(e.x + dx);
            const ltx = ifloor(lead) >> 4, lty = (ifloor(e.y) + e.h - 1) >> 4;
            if (lvl.mark(ltx, lty) || lvl.kindAt(ltx, lty) === K_SOLID) {
              e.dir = -e.dir;
              e.timer = 70;
              break;
            }
            e.x = f(e.x + dx);
            if (p.riding === i) {
              this.movePlayerX(dx);
              p.y = f(f(e.y + TRAM_ROOF) - Game.PH);
            }
            break;
          }
          case E_PLATFORM: {
            // l'ascenseur reste en haut tant que le renard est dessus
            if (e.state === 1 && e.dir > 0 && e.y < e.baseY && p.riding === i && e.timer < 30) e.timer = 30;
            if (e.timer > 0) {   // petite pause aux butees
              e.timer--;
              break;
            }
            let dx = 0, dy = 0;
            const tl = ifloor(e.x) >> 4;
            if (e.state === 0) {
              dx = f(PLATFORM_V * e.dir);
              const lead = e.dir > 0 ? f(f(e.x + e.w) + dx) : f(e.x + dx);
              const ltx = ifloor(lead) >> 4, lty = ifloor(e.y) >> 4;
              if (lvl.mark(ltx, lty) || lvl.kindAt(ltx, lty) === K_SOLID) {
                e.dir = -e.dir;
                e.timer = 30;
                break;
              }
            } else {
              // ascenseur : attend en bas qu'on monte dessus, monte, puis redescend tout seul
              const atBase = e.dir > 0 && Math.abs(e.y - e.baseY) < 0.5;
              if (atBase && e.y >= e.baseY) {
                e.y = e.baseY;
                if (p.riding !== i) break;
                e.dir = -1;
              }
              if (e.dir > 0 && f(e.y + PLATFORM_VV) >= e.baseY) {   // de retour en bas
                dy = f(e.baseY - e.y);
                e.y = e.baseY;
                if (p.riding === i && !p.climbing) p.y = f(e.y - Game.PH);
                break;
              }
              dy = f(PLATFORM_VV * e.dir);
              const lead = e.dir > 0 ? f(f(e.y + e.h) + dy) : f(e.y + dy);
              const lty = ifloor(lead) >> 4;
              if (lvl.mark(tl, lty) || lvl.kindAt(tl, lty) === K_SOLID || lty < 0 || lty >= lvl.h) {
                // arret pile sur la grille : le dessus de la passerelle au ras de la roche voisine
                if (e.dir < 0) e.y = (lty + 1) * TILE;
                if (p.riding === i && !p.climbing) p.y = f(e.y - Game.PH);
                e.dir = -e.dir;
                e.timer = 40;
                break;
              }
            }
            e.x = f(e.x + dx);
            e.y = f(e.y + dy);
            if (p.riding === i && !p.climbing) {
              if (dx) this.movePlayerX(dx);
              p.y = f(e.y - Game.PH);
            }
            break;
          }
          case E_SQUIRREL:
            if (e.state === 0) {
              e.vy = f(e.vy + GRAVITY);
              if (e.vy > MAX_FALL) e.vy = MAX_FALL;
              // en l'air : avance ; a terre : attend puis bondit vers le renard
              const nx = f(e.x + e.vx);
              const frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
              const ftx = frontX >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
              if (e.vx && (lvl.kindAt(ftx, fty) === K_SOLID || lvl.mark(ftx, fty))) e.vx = -e.vx;
              else e.x = nx;
              const prevB = f(e.y + e.h);
              e.y = f(e.y + e.vy);
              const bty = (ifloor(e.y) + e.h) >> 4;
              const bl = ifloor(e.x) >> 4, br = (ifloor(e.x) + e.w - 1) >> 4;
              let landed = false;
              for (let tx = bl; tx <= br && !landed; tx++) {
                const k = lvl.kindAt(tx, bty);
                const top = k === K_ONEWAY || (k === K_LADDER && lvl.ladderTop(tx, bty));
                if (e.vy >= 0 && (k === K_SOLID || (top && prevB <= f(bty * TILE + F01)))) landed = true;
              }
              if (landed) {
                e.y = bty * TILE - e.h;
                e.vy = 0;
                e.vx = 0;
                if (++e.timer > 70 && Math.abs(f(p.x - e.x)) < 150 && Math.abs(f(p.y - e.y)) < 90) {
                  e.dir = p.x < e.x ? -1 : 1;
                  e.vx = f(F13 * e.dir);
                  e.vy = -F42;
                  e.timer = 0;
                }
              }
              if (e.y > lvl.pixelH() || lvl.kindAt((ifloor(e.x) + 7) >> 4, (ifloor(e.y) + e.h - 2) >> 4) === K_WATER)
                e.type = E_NONE;
            } else if (--e.timer <= 0) {
              this.fx(E_SPARK, e.x, f(e.y - 4));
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
                this.fx(E_SPARK, f(e.x + 2), f(e.y - 4));
                e.type = E_NONE;
              }
              break;
            }
            const dv = this.pk(DIVE_V, DIVE_V_HARD, 2.25);
            const gap = f(p.x - f(e.x + 10));
            if (e.mode === 0) {          // perche : guette le renard qui approche par dessous
              if (e.timer > 0) e.timer--;
              else if (Math.abs(gap) < this.pk(DIVE_SEE, DIVE_SEE, 70) && f(p.y + Game.PH) > f(f(e.y + e.h) + 8) && f(p.y - e.y) < 200) {
                e.mode = 1;
                e.timer = this.pk(DIVE_ALERT, DIVE_ALERT_HARD, 60);
                e.dir = gap < 0 ? -1 : 1;
                this.fx(E_TEXT, f(e.x + 14), f(e.y - 16), '!');
              }
            } else if (e.mode === 1) {   // alerte, puis il vise l'endroit ou l'on sera
              if (--e.timer <= 0) {
                let dy = f(f(f(p.y + Game.PH) - e.h) - e.y);
                if (dy < 16) dy = 16;
                const n = Math.trunc(f(dy / dv));
                let aim = this.easy_ ? gap : f(gap + f(p.vx * ((n / 2) | 0)));
                if (aim > 130) aim = 130;
                if (aim < -130) aim = -130;
                e.vx = f(aim / n);
                e.vy = dv;
                e.dir = aim < 0 ? -1 : 1;
                e.timer = n;
                e.mode = 2;
              }
            } else if (e.mode === 2) {   // plongeon
              e.x = f(e.x + e.vx);
              e.y = f(e.y + e.vy);
              if (--e.timer <= 0) {
                e.mode = 3;
                e.vx = 0.75 * e.dir;
                e.vy = -1.5;
              }
            } else if (e.mode === 3) {   // remontee
              e.x = f(e.x + e.vx);
              e.y = f(e.y + e.vy);
              if (e.y <= e.baseY) {
                e.y = e.baseY;
                e.mode = 4;
              }
            } else {                     // retour au perchoir
              e.dir = e.x < e.baseX ? 1 : -1;
              if (Math.abs(f(e.x - e.baseX)) <= 1.5) {
                e.x = e.baseX;
                e.mode = 0;
                e.timer = 50;
              } else {
                e.x = f(e.x + 1.5 * e.dir);
              }
            }
            break;
          }
          case E_FROG: {
            const wait = this.pk(FROG_WAIT, FROG_WAIT_HARD, 75);
            if (e.state) {
              if (--e.timer <= 0) {
                this.fx(E_SPARK, e.x, f(e.y - 4));
                e.type = E_NONE;
              }
              break;
            }
            const low = f(e.baseY + 14);
            if (e.mode) {   // dans l'eau : elle attend, puis jaillit
              if (e.vy === 0 && e.y >= low) {
                if (Math.abs(f(p.x - e.x)) < 220 && ++e.timer > wait + 20) {
                  e.timer = 0;
                  e.vy = -FROG_LEAP;
                  this.fx(E_DUST, e.x, e.baseY);
                }
              } else {
                e.vy = f(e.vy + GRAVITY_HOLD);
                e.y = f(e.y + e.vy);
                if (e.vy > 0 && e.y >= low) {
                  e.y = low;
                  e.vy = 0;
                  this.fx(E_DUST, e.x, e.baseY);
                }
              }
              if (e.vy === 0 && e.y < low) e.vy = 0.5;   // au depart elle glisse sous l'eau
              break;
            }
            e.vy = f(e.vy + GRAVITY_HOLD);
            if (e.vy > MAX_FALL) e.vy = MAX_FALL;
            const nx = f(e.x + e.vx);
            const frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
            const ftx = frontX >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
            if (e.vx !== 0 && (lvl.kindAt(ftx, fty) === K_SOLID || lvl.mark(ftx, fty))) e.vx = -e.vx;
            else e.x = nx;
            const prevB = f(e.y + e.h);
            e.y = f(e.y + e.vy);
            const bty = (ifloor(e.y) + e.h) >> 4;
            const bl = ifloor(e.x) >> 4, br = (ifloor(e.x) + e.w - 1) >> 4;
            let landed = false;
            for (let tx = bl; tx <= br && !landed; tx++) {
              const k = lvl.kindAt(tx, bty);
              const top = k === K_ONEWAY || (k === K_LADDER && lvl.ladderTop(tx, bty));
              if (e.vy >= 0 && (k === K_SOLID || (top && prevB <= f(bty * TILE + F01)))) landed = true;
            }
            if (landed) {
              e.y = bty * TILE - e.h;
              e.vy = 0;
              e.vx = 0;
              e.dir = p.x < e.x ? -1 : 1;
              if (++e.timer > wait && Math.abs(f(p.x - e.x)) < 190 && Math.abs(f(p.y - e.y)) < 100) {
                e.vx = FROG_V * e.dir;
                e.vy = -FROG_JUMP;
                e.timer = 0;
              }
            }
            if (e.y > lvl.pixelH() || lvl.kindAt((ifloor(e.x) + 10) >> 4, (ifloor(e.y) + e.h - 2) >> 4) === K_WATER) {
              this.fx(E_DUST, e.x, e.y);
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
            const gap = f(p.x - e.x);
            const near = Math.abs(gap) < 110 && Math.abs(gap) > 6 && Math.abs(f(f(p.y + Game.PH) - f(e.y + e.h))) < 40;
            if (near) e.dir = gap < 0 ? -1 : 1;
            const nx = f(e.x + (near ? (this.pk(1.25, 1.75, 1.0)) : 0.5) * e.dir);
            const ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
            const under = lvl.kindAt(ftx, fty + 1), front = lvl.kindAt(ftx, fty);
            if (front === K_SOLID || front === K_HAZARD || lvl.mark(ftx, fty) || (under !== K_SOLID && under !== K_ONEWAY)) {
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
                this.fx(E_SPARK, e.x, e.y);
                e.type = E_NONE;
              }
              break;
            }
            const gap = f(p.x - e.x), dy = f(f(p.y + Game.PH) - f(e.y + e.h));
            if (e.mode === 0) {
              if (++e.timer > 40 && Math.abs(gap) < 150 && Math.abs(dy) < 70) {
                e.mode = 1;
                e.timer = this.pk(26, 16, 36);
                e.dir = gap < 0 ? -1 : 1;
                this.fx(E_TEXT, f(e.x - 12), f(e.y - 14), 'Kikirikí!');
              }
            } else if (e.mode === 1) {
              if (--e.timer <= 0) {
                e.mode = 2;
                e.timer = 150;
              }
            } else {
              if (e.vy === 0 && e.timer % 40 === 0) e.dir = gap < 0 ? -1 : 1;
              if (e.vy === 0 && dy < -24 && Math.abs(gap) < 64) e.vy = -4.75;   // il saute quand on saute
              const nx = f(e.x + (this.pk(ROOSTER_V, ROOSTER_V_HARD, 1.5)) * e.dir);
              const ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
              const under = lvl.kindAt(ftx, fty + 1), front = lvl.kindAt(ftx, fty);
              const wall = front === K_SOLID || front === K_HAZARD || lvl.mark(ftx, fty);
              const hole = e.vy === 0 && under !== K_SOLID && under !== K_ONEWAY;
              if (wall || hole) e.dir = -e.dir;
              else e.x = nx;
              if (--e.timer <= 0) {
                e.mode = 0;
                e.timer = 0;
              }
            }
            const prevB = f(e.y + e.h);
            e.vy = f(e.vy + GRAVITY_HOLD);
            e.y = f(e.y + e.vy);
            if (e.vy > 0) {
              const bty = (ifloor(e.y) + e.h) >> 4;
              for (let tx = ifloor(e.x) >> 4; tx <= (ifloor(e.x) + e.w - 1) >> 4; tx++) {
                const k = lvl.kindAt(tx, bty);
                if (k === K_SOLID || (k === K_ONEWAY && prevB <= f(bty * TILE + F01))) {
                  e.y = bty * TILE - e.h;
                  e.vy = 0;
                  break;
                }
              }
              if (e.y > lvl.pixelH() + 20) e.type = E_NONE;
            }
            break;
          }
          case E_FLOW:
            if (!flowed && this.state_ === S_PLAY && !p.climbing && overlap(p.x, p.y, Game.PW, Game.PH, e.x, e.y, e.w, e.h)) {
              this.movePlayerX(FLOW_V * e.dir);
              flowed = true;
            }
            break;
          case E_DUCK:
            e.timer++;
            if (e.mode === 0) {
              if (this.floodOn_ && f(e.y + 12) > this.floodY_) e.y = f(this.floodY_ - 12);   // il flotte
            } else {
              const s = this.trailAt(Game.TRAIL_DELAY + 8 * e.state);
              e.x = f(s.x - 1);
              e.y = f(f(s.y + Game.PH) - 16);
              e.dir = s.left ? -1 : 1;
            }
            break;
          case E_GOAT: {
            if (e.state) {
              if (--e.timer <= 0) {
                this.fx(E_SPARK, f(e.x + 4), e.y);
                e.type = E_NONE;
              }
              break;
            }
            const gap = f(p.x - e.x);
            if (e.mode === 0) {
              e.timer++;
              if (Math.abs(gap) < 175 && Math.abs(f(f(p.y + Game.PH) - f(e.y + e.h))) < 44 && e.timer > 45) {
                e.mode = 1;
                e.timer = this.pk(GOAT_PAW, GOAT_PAW_HARD, 40);
                e.dir = gap < 0 ? -1 : 1;
                this.fx(E_TEXT, f(e.x + 10), f(e.y - 14), '!');
              }
            } else if (e.mode === 1) {
              if (--e.timer <= 0) {
                e.mode = 2;
                e.timer = 90;
              }
            } else {
              const nx = f(e.x + (this.pk(GOAT_V, GOAT_V_HARD, 2.5)) * e.dir);
              const ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
              const under = lvl.kindAt(ftx, fty + 1), front = lvl.kindAt(ftx, fty);
              const stop = front === K_SOLID || front === K_HAZARD || lvl.mark(ftx, fty) ||
                (under !== K_SOLID && under !== K_ONEWAY && under !== K_LADDER);
              if (stop || --e.timer <= 0) {   // un mur, un trou, ou essouffle
                e.mode = 0;
                e.timer = 0;
                this.fx(E_DUST, f(e.x + (e.dir < 0 ? 0 : 12)), f(e.y + 14));
              } else {
                e.x = nx;
                if (e.timer % 10 === 0) this.fx(E_DUST, f(e.x + 6), f(e.y + 16));
              }
            }
            break;
          }
          case E_RAVEN: {
            if (e.state) {
              e.vy = f(e.vy + GRAVITY);
              e.y = f(e.y + e.vy);
              if (e.y > lvl.pixelH() + 20) e.type = E_NONE;
              break;
            }
            const gap = f(p.x - e.x);
            e.timer++;
            if (e.mode === 0) {
              if (Math.abs(gap) < 155 && e.timer > 60) {
                e.mode = 1;
                e.timer = 0;
                e.vx = e.vy = 0;
              }
            } else if (e.mode === 1) {   // il vise la tete, avec de l'inertie
              e.vx = f(e.vx + (gap > 0 ? RAVEN_ACC : -RAVEN_ACC));
              e.vy = f(e.vy + (f(p.y + 6) > e.y ? RAVEN_ACC : -RAVEN_ACC));
              if (e.vx > RAVEN_V) e.vx = RAVEN_V;
              if (e.vx < -RAVEN_V) e.vx = -RAVEN_V;
              if (e.vy > RAVEN_V) e.vy = RAVEN_V;
              if (e.vy < -RAVEN_V) e.vy = -RAVEN_V;
              e.dir = e.vx < 0 ? -1 : 1;
              e.x = f(e.x + e.vx);
              e.y = f(e.y + e.vy);
              if (e.timer > 420) {
                e.mode = 2;
                e.timer = 0;
              }
            } else {                     // il file avec le butin
              e.x = f(e.x + 1.5 * e.dir);
              e.y = f(e.y - 1.75);
              if (e.y < -60) {
                e.x = e.baseX;
                e.y = e.baseY;
                e.mode = 0;
                e.timer = -240;
                this.loot_ = 0;
              }
            }
            break;
          }
          case E_UPDRAFT:
            e.timer = (e.timer + 1) % 240;
            break;
          case E_TORCH: {
            e.timer = (e.timer + 1) % 390;
            const aim = f(f(e.x + 8) + f(f(Math.sin(f(e.timer * TORCH_W))) * TORCH_RANGE));   // un aller-retour en 390 images
            e.vx = aim;
            e.dir = aim < f(e.x + 8) ? -1 : 1;
            const px = f(p.x + (Game.PW >> 1)), ground = lvl.pixelH() - 2 * TILE;
            let lit = this.state_ === S_PLAY && Math.abs(f(px - aim)) < TORCH_HALF && f(p.y + Game.PH) > ground - 56;
            if (lit && p.onGround) {
              for (let k = 0; k < this.nent_; k++) {
                const q = ent[k];
                if (q.type === E_BOULDER && Math.abs(f(px - f(q.x + 16))) < 17 && Math.abs(f(f(p.y + Game.PH) - f(q.y + 32))) < 4) lit = false;
              }
            }
            if (!lit) {
              e.mode = 0;
            } else {
              if (e.mode === 0) this.fx(E_TEXT, f(p.x + 2), f(p.y - 18), '!');
              if (++e.mode >= (this.pk(TORCH_GRACE, TORCH_GRACE - 4, TORCH_GRACE + 8))) {
                e.mode = 0;
                this.caught_ = true;
                this.fx(E_TEXT, f(e.x - 24), f(e.y - 14), 'Baguette!');
              }
            }
            break;
          }
          case E_CAMERA: {
            e.timer = (e.timer + 1) % CAM_PERIOD;
            const aim = f(e.baseX + f(f(Math.sin(f(e.timer * CAM_W))) * CAM_RANGE));
            e.vx = aim;
            const px = f(p.x + (Game.PW >> 1)), py = f(p.y + (Game.PH >> 1)), tip = f(e.y + 14);
            const t = f(f(py - tip) / f(e.baseY - tip));
            const cx = f(e.baseX + f(f(aim - e.baseX) * t));
            let lit = this.state_ === S_PLAY && t > 0 && t < f(1.1) && Math.abs(f(px - cx)) < f(f(CAM_HALF * t) + 3);
            if (lit && p.onGround) {
              for (let k = 0; k < this.nent_; k++) {
                const q = ent[k];
                if (q.type === E_BOULDER && Math.abs(f(px - f(q.x + 16))) < 17 && Math.abs(f(f(p.y + Game.PH) - f(q.y + 32))) < 4) lit = false;
              }
            }
            if (!lit) {
              e.mode = 0;
            } else {
              if (e.mode === 0) this.fx(E_TEXT, f(p.x + 2), f(p.y - 18), '!');
              if (++e.mode >= (this.pk(CAM_GRACE, CAM_GRACE - 4, CAM_GRACE + 10))) {
                e.mode = 0;
                this.caught_ = true;
                this.fx(E_TEXT, f(e.x - 24), f(e.y + 20), 'Zamknuté!');
              }
            }
            break;
          }
          case E_CHASER: {
            const px0 = f(p.x + (Game.PW >> 1));
            if (e.mode === 0 && px0 > f(e.baseX + 220)) e.mode = 1;
            if (e.mode === 0) break;
            e.x = f(e.x + (this.pk(CHASER_V, CHASER_V_HARD, 1.875)));
            e.timer++;
            if (p.onGround && e.x < p.x) e.y = f(f(p.y + Game.PH) - e.h);
            if (this.state_ === S_PLAY && overlap(f(p.x + 2), f(p.y + 2), Game.PW - 4, Game.PH - 2, f(e.x + 3), f(e.y + 2), e.w - 6, e.h - 2)) {
              this.caught_ = true;
              this.fx(E_TEXT, f(e.x - 6), f(e.y - 12), 'Úsmev!');
            }
            break;
          }
          case E_ROBOT: {
            const nx = f(e.x + (this.pk(ROBOT_V, ROBOT_V_HARD, 0.375)) * e.dir);
            const ftx = (e.dir < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1) >> 4, fty = (ifloor(e.y) + e.h - 1) >> 4;
            const under = lvl.kindAt(ftx, fty + 1), front = lvl.kindAt(ftx, fty);
            if (front === K_SOLID || front === K_HAZARD || lvl.mark(ftx, fty) || (under !== K_SOLID && under !== K_ONEWAY)) {
              e.dir = -e.dir;
            } else {
              e.x = nx;
              e.state = (e.state + 1) % 24;
            }
            break;
          }
          case E_LOGSPAWN: {
            if (Math.abs(f(p.x - e.x)) > 340) break;
            if (++e.timer < (this.pk(LOG_PERIOD, LOG_PERIOD_HARD, 220))) break;
            e.timer = 0;
            const wallLeft = lvl.kindAt((Math.trunc(e.x) >> 4) - 1, Math.trunc(e.y) >> 4) === K_SOLID;
            const k = this.spawn(E_LOG, e.x - 1, e.y - 2);
            if (k >= 0) {
              ent[k].w = 18;
              ent[k].h = 18;
              ent[k].vx = (this.pk(LOG_V, LOG_V_HARD, 1.25)) * (wallLeft ? 1 : -1);
            }
            break;
          }
          case E_LOG: {
            e.vy = f(e.vy + GRAVITY);
            if (e.vy > MAX_FALL) e.vy = MAX_FALL;
            const nx = f(e.x + e.vx);
            const frontX = e.vx < 0 ? ifloor(nx) : ifloor(nx) + e.w - 1;
            const ftx = frontX >> 4, fty = (ifloor(e.y) + 9) >> 4;
            if (lvl.kindAt(ftx, fty) === K_SOLID || lvl.mark(ftx, fty)) e.vx = -e.vx;   // contre un mur, il repart
            else e.x = nx;
            const prevB = f(e.y + e.h);
            e.y = f(e.y + e.vy);
            const bty = (ifloor(e.y) + e.h) >> 4;
            const mid = (ifloor(e.x) + 9) >> 4;   // il tombe des que son milieu depasse le bord
            const k = lvl.kindAt(mid, bty);
            const top = k === K_ONEWAY || (k === K_LADDER && lvl.ladderTop(mid, bty));
            if (k === K_SOLID || (top && prevB <= f(bty * TILE + F01))) {
              e.y = bty * TILE - e.h;
              e.vy = 0;
            }
            e.timer++;
            if (e.timer > LOG_LIFE || e.y > lvl.pixelH() || k === K_WATER || k === K_HAZARD || Math.abs(f(e.x - p.x)) > 700) {
              this.fx(E_DUST, e.x, e.y);
              e.type = E_NONE;
            }
            break;
          }
          case E_BAT:
            if (e.state) {
              e.vy = f(e.vy + GRAVITY);
              e.y = f(e.y + e.vy);
              if (e.y > lvl.pixelH() + 20) e.type = E_NONE;
              break;
            }
            if (e.mode === 0) {
              if (e.timer > 0) e.timer--;
              else if (f(e.x - p.x) < (this.pk(150, 190, 110)) && e.x > f(p.x - 20)) {
                e.mode = 1;
                e.timer = 0;
              }
            } else {
              e.timer++;
              e.x = f(e.x - (this.pk(1.5, 2.0, 1.0)));
              e.y = f(f(e.baseY + 30) - f(f(Math.cos(f(e.timer * F005))) * 30));   // elle plonge, puis remonte, en douceur
              if (e.x < f(this.camX_ - 50)) {   // loin derriere : elle retourne se pendre
                e.x = e.baseX;
                e.y = e.baseY;
                e.mode = 0;
                e.timer = 240;
              }
            }
            break;
          case E_BEAVER: {
            e.timer = (e.timer + 1) % BEAVER_PERIOD;
            const near = Math.abs(f(p.x - e.x)) < 180;
            if (e.timer === BEAVER_UP && near) this.audio_.play(SFX_BUMP);
            if (e.timer === BEAVER_HIT) {
              if (near) this.shake_ = 3;
              // la queue : 26 px a gauche du castor
              if (p.onGround && f(p.x + Game.PW) > f(e.x - 24) && p.x < f(e.x + 2) &&
                  Math.abs(f(f(p.y + Game.PH) - f(e.y + e.h))) < 3) {
                p.vy = this.holdA_ ? -BEAVER_V_HOLD : -BEAVER_V;
                p.onGround = false;
                p.coyote = 0;
                p.jumpBuf = 0;
                p.riding = -1;
                this.audio_.play(SFX_SPRING);
              }
            }
            break;
          }
          case E_RAFT: {
            const on = p.riding === i;
            if (e.mode === 0) {   // a la rive : part quand on monte
              e.vx = 0;
              if (on) {
                e.mode = 1;
                this.audio_.play(SFX_CHECK);
              }
              break;
            }
            let dx = this.pk(RAFT_V, RAFT_V_HARD, 1.625);
            const ltx = ifloor(f(f(e.x + e.w) + dx)) >> 4, lty = (ifloor(e.y) + 8) >> 4;
            if (e.mode === 2 || lvl.mark(ltx, lty) || lvl.kindAt(ltx, lty) === K_SOLID) {
              e.mode = 2;        // l'autre rive
              dx = 0;
            }
            e.vx = dx;
            e.x = f(e.x + dx);
            // une cascade : il tombe quand son arriere a passe le bord
            const bx = (ifloor(e.x) - 6) >> 4;
            let row = (ifloor(e.y) + 4) >> 4;
            while (row < lvl.h && lvl.kindAt(bx, row) !== K_WATER) row++;
            const bottom = row * TILE - 2;
            if (e.y < bottom) {
              e.vy = f(e.vy + GRAVITY);
              e.y = f(e.y + e.vy);
              if (e.y >= bottom) {
                e.y = bottom;
                e.vy = 0;
                this.shake_ = 6;
                this.fx(E_DUST, f(e.x + 4), f(e.y - 8));
                this.fx(E_DUST, f(e.x + 44), f(e.y - 8));
                this.audio_.play(SFX_CRUMBLE);
              }
            }
            if (on) {
              if (dx !== 0) this.movePlayerX(dx);
              p.y = f(e.y - Game.PH);
            }
            break;
          }
          case E_SCOOTSPAWN: {
            if (p.x < e.x || p.x > e.x + SCOOT_ZONE) break;
            const period = this.pk(SCOOT_PERIOD, SCOOT_PERIOD_HARD, 270);
            e.timer++;
            if (e.timer === period - SCOOT_BELL) {   // la sonnette previent
              this.audio_.play(SFX_BELL);
              e.mode = 1;
            }
            if (e.timer >= period) {
              e.timer = 0;
              e.mode = 0;
              const sx = Math.trunc(this.camX_) + SCREEN_W + 12;
              if (lvl.kindAt((sx + 16) >> 4, Math.trunc(e.y) >> 4) === K_SOLID) break;
              const k = this.spawn(E_SCOOTER, sx, e.y + TILE - 30);
              if (k >= 0) {
                ent[k].w = 26;
                ent[k].h = 30;
                ent[k].vx = this.pk(-SCOOT_V, -SCOOT_V_HARD, -1.75);
                ent[k].dir = -1;
              }
            }
            break;
          }
          case E_SCOOTER:
            if (e.state) {               // renversee : elle glisse un peu
              if (--e.timer <= 0) {
                this.fx(E_SPARK, f(e.x + 4), f(e.y + 6));
                e.type = E_NONE;
              }
              break;
            }
            e.timer++;
            e.x = f(e.x + e.vx);
            {
              const feet = ifloor(e.y) + e.h;
              const mid = (ifloor(e.x) + 13) >> 4;
              const under = lvl.kindAt(mid, feet >> 4);
              if (under !== K_SOLID && under !== K_ONEWAY) {   // plus de rue : elle tombe
                e.vy = f(e.vy + GRAVITY);
                e.y = f(e.y + e.vy);
              }
              if (lvl.kindAt(ifloor(e.x) >> 4, (feet - 2) >> 4) === K_SOLID) {
                this.fx(E_DUST, e.x, f(e.y + 14));
                e.type = E_NONE;
              }
            }
            if (e.x < f(this.camX_ - 60) || e.y > lvl.pixelH() + 20) e.type = E_NONE;
            break;
          case E_JET:
            e.timer = this.gateT_ > 0 ? 0 : (e.timer + 1) % JET_PERIOD;   // une vanne ouverte coupe les jets
            if (e.state > 0) e.state--;   // pas de double propulsion
            break;
          case E_WIND:
            e.timer = (e.timer + 1) % WIND_PERIOD;
            break;
          case E_ROCKSPAWN:
            if (Math.abs(f(p.x - e.x)) < 220 && ++e.timer >= ROCK_PERIOD) {
              e.timer = 0;
              const k = this.spawn(E_ROCK, e.x + 2, e.y);
              if (k >= 0) {
                ent[k].w = 12;
                ent[k].h = 12;
              }
            }
            break;
          case E_ROCK: {
            e.vy = f(e.vy + F022);
            if (e.vy > 6) e.vy = 6;
            e.y = f(e.y + e.vy);
            e.timer++;
            const bx = (ifloor(e.x) + 6) >> 4, by = (ifloor(e.y) + e.h) >> 4;
            const k = lvl.kindAt(bx, by);
            if (e.timer > 8 && (k === K_SOLID || k === K_WATER || e.y > lvl.pixelH())) {
              this.fx(E_DUST, f(e.x - 2), by * TILE - 14);
              e.type = E_NONE;
            }
            break;
          }
          case E_POP:
            e.vy = f(e.vy + F03);
            e.y = f(e.y + e.vy);
            if (--e.timer <= 0) {
              this.fx(E_SPARK, e.x, e.y);
              e.type = E_NONE;
            }
            break;
          case E_DUST:
          case E_SPARK:
            if (--e.timer <= 0) e.type = E_NONE;
            break;
          case E_TEXT:
            e.y = f(e.y - 0.5);
            if (--e.timer <= 0) e.type = E_NONE;
            break;
          case E_WAGON:
            e.x = f(e.x + this.trainMove_);
            if (this.trainMove_ > 0 && p.riding === i && !p.climbing) {
              this.movePlayerX(this.trainMove_);
              p.y = f(e.y - Game.PH);
            }
            break;
          case E_GOAL:
            if (this.train_) e.x = f(e.x + this.trainMove_);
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

    interact() {
      const p = this.p_, lvl = this.lvl_, PW = Game.PW, PH = Game.PH;
      this.revealSecrets();
      const px = p.x, py = p.y;
      // pointes
      const l = ifloor(px) >> 4, r = (ifloor(px) + PW - 1) >> 4;
      const t = ifloor(py) >> 4, b = (ifloor(py) + PH - 1) >> 4;
      for (let ty = t; ty <= b; ty++)
        for (let tx = l; tx <= r; tx++)
          if (lvl.kindAt(tx, ty) === K_HAZARD && overlap(px, py, PW, PH, tx * TILE + 1, ty * TILE + 7, 14, 9))
            this.hurtPlayer(tx * TILE + 8);
      // l'eau du torrent : plouf
      if (lvl.kindAt((ifloor(px) + PW / 2 | 0) >> 4, (ifloor(py) + PH - 4) >> 4) === K_WATER) {
        this.fx(E_DUST, f(f(px + PW / 2) - 8), (((ifloor(py) + PH - 4) >> 4) * TILE - 12));
        this.killPlayer();
        return;
      }

      for (let i = 0; i < this.nent_ && !this.switched_; i++) {
        const e = this.ent_[i];
        if (e.type === E_NONE) continue;
        switch (e.type) {
          case E_HEART:
            if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              this.collectHeart(f(e.x - 2), f(e.y - 2), false);
              e.type = E_NONE;
            }
            break;
          case E_JET: {
            // colonne d'eau au-dessus de la buse, seulement quand le jet est plein
            if (e.timer < JET_FULL) break;
            const top = f(f(e.y + TILE) - JET_H);
            const inside = overlap(px, py, PW, PH, e.x + 2, top, e.w, JET_H);
            if (inside && e.state) e.state = 20;   // une seule propulsion tant qu'on reste dans la colonne
            if (inside && !e.state) {
              p.vy = this.holdA_ ? -JET_V_HOLD : -JET_V;
              p.onGround = false;
              p.riding = -1;
              p.climbing = false;
              p.coyote = 0;
              e.state = 20;
              this.audio_.play(SFX_SPRING);
            }
            break;
          }
          case E_WIND:
            if (e.dir === -2) {   // aspiration sans arret : la fuite des ventilateurs
              if (!p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
                p.vx = f(p.vx - (p.onGround ? F07 : F10));
                if (p.vx < -F16) p.vx = -F16;
                this.windT_ = 2;
              }
              break;
            }
            if (e.dir > 0) {   // vent arriere, sans arret
              if (!p.onGround && !p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h) && p.vx < 4.0) p.vx = f(p.vx + F10w);
              break;
            }
            if (e.timer > 30 && e.timer < WIND_ON && !p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              // rafale de face : on avance encore en marchant, mieux en courant (B)
              p.vx = f(p.vx - (p.onGround ? F07 : F10));
              if (p.vx < -F16) p.vx = -F16;
              this.windT_ = 2;
            }
            break;
          case E_ROCK:
            if (overlap(f(px + 2), f(py + 2), PW - 4, PH - 4, e.x, e.y, e.w, e.h)) {
              this.hurtPlayer(f(e.x + 6));
              this.fx(E_DUST, f(e.x - 2), e.y);
              e.type = E_NONE;
            }
            break;
          case E_BOTTLE:
            if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              if (p.hp < this.maxHp()) p.hp++;
              this.audio_.play(SFX_CHECK);
              this.fx(E_SPARK, f(e.x - 3), f(e.y - 2));
              this.fx(E_TEXT, f(e.x - 14), f(e.y - 14), 'Voda!');
              e.type = E_NONE;
            }
            break;
          case E_SHEEP:
            if (overlap(f(px + 1), f(py + 2), PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
              if (p.vy > 0 && f(f(py + PH) - p.vy) <= f(e.y + 8)) {   // un trampoline en laine
                p.vy = this.holdA_ ? -SHEEP_V_HOLD : -SHEEP_V;
                p.onGround = false;
                p.coyote = 0;
                e.timer = 30;
                e.mode = 14;
                this.audio_.play(SFX_SPRING);
                this.fx(E_TEXT, f(e.x + 2), f(e.y - 14), 'Béé!');
              } else if (e.timer === 0) {                       // un coup de tete, sans mal
                p.vx = f(px + (PW >> 1)) < f(e.x + (e.w >> 1)) ? -3.0 : 3.0;
                p.vy = -2;
                p.onGround = false;
                p.climbing = false;
                e.timer = 45;
                this.audio_.play(SFX_BUMP);
              }
            }
            break;
          case E_PLATE:
            if (e.state === 0 && this.holdDown_ && p.onGround && Math.abs(f(f(py + PH) - e.y)) < 1 &&
                f(px + (PW >> 1)) > e.x && f(px + (PW >> 1)) < f(e.x + e.w)) {
              e.state = 1;
              lvl.set(Math.trunc(e.x) >> 4, Math.trunc(e.y) >> 4, T_EMPTY);
              lvl.set((Math.trunc(e.x) >> 4) + 1, Math.trunc(e.y) >> 4, T_EMPTY);
              this.audio_.play(SFX_CRUMBLE);
              this.fx(E_DUST, f(e.x + 8), f(e.y - 8));
              this.fx(E_TEXT, e.x, f(e.y - 50), 'Cvak!');
            }
            break;
          case E_VALVE:
            if (this.gateT_ === 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              this.gateT_ = this.pk(GATE_OPEN, GATE_OPEN_HARD, 340);
              this.gateX_ = e.x;
              this.setGates(true);
              this.audio_.play(SFX_CHECK);
              this.fx(E_TEXT, f(e.x - 18), f(e.y - 14), 'Otvorené!');
            }
            break;
          case E_DUCK:
            if (e.mode === 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              e.mode = 1;
              e.state = ++this.ducks_;
              for (let k = 0; k < 3; k++) this.collectHeart(e.x, e.y, true);
              this.audio_.play(SFX_CHECK);
              this.fx(E_TEXT, f(e.x - 4), f(e.y - 14), 'Píp!');
            }
            break;
          case E_MATO:
            if (e.timer < 0) {
              e.timer++;
            } else if (p.onGround && Math.abs(f(f(py + PH) - e.y)) < 1 && f(px + PW) > e.x && px < f(e.x + e.w)) {
              if (++e.timer === 1) this.fx(E_TEXT, f(e.x + 2), f(e.y - 56), 'Drž sa!');
              if (e.timer >= MATO_WAIT) {
                p.vy = this.holdA_ ? -MATO_V_HOLD : -MATO_V;
                p.onGround = false;
                p.riding = -1;
                p.coyote = 0;
                e.timer = -30;
                this.audio_.play(SFX_SPRING);
              }
            } else {
              e.timer = 0;
            }
            break;
          case E_UPDRAFT:   // Andrea, oreilles ouvertes (A tenu) : l'air la porte
            if (this.rabbit_ && this.holdA_ && !p.onGround && !p.climbing && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              p.vy = f(p.vy - 0.5);
              if (p.vy < -3.0) p.vy = -3.0;
            }
            break;
          case E_RAVEN:
            if (e.state !== 0 || e.mode === 0) break;
            if (overlap(f(px + 1), f(py + 2), PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
              if (p.vy > 0 && f(f(py + PH) - p.vy) <= f(e.y + 8)) {   // on lui saute dessus : il rend tout
                e.state = 1;
                e.vy = -2;
                p.vy = this.holdA_ ? -STOMP_V_HOLD : -STOMP_V;
                p.coyote = 0;
                this.audio_.play(SFX_STOMP);
                for (; this.loot_ > 0; this.loot_--) this.collectHeart(e.x, e.y, true);
              } else if (e.mode === 1) {
                const n = this.hearts_ < 5 ? this.hearts_ : 5;
                this.hearts_ -= n;
                this.loot_ += n;
                e.mode = 2;
                e.timer = 0;
                this.audio_.play(SFX_BUMP);
                this.fx(E_TEXT, f(e.x - 10), f(e.y - 14), 'Zlodej!');   // voleur
              }
            }
            break;
          case E_PROOF:
            if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              this.proof_ = true;
              this.audio_.play(SFX_LIFE);
              this.fx(E_SPARK, e.x, e.y);
              this.fx(E_TEXT, f(e.x - 14), f(e.y - 14), 'Dôkaz!');
              e.type = E_NONE;
            }
            break;
          case E_LOG:   // on peut rebondir dessus, il continue de rouler
            if (overlap(f(px + 1), f(py + 2), PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
              if (p.vy > 0 && f(f(py + PH) - p.vy) <= f(e.y + 8)) {
                p.vy = this.holdA_ ? -STOMP_V_HOLD : -STOMP_V;
                p.coyote = 0;
                this.audio_.play(SFX_STOMP);
              } else {
                this.hurtPlayer(f(e.x + 9));
              }
            }
            break;
          case E_ROBOT:
            if (overlap(f(px + 1), f(py + 2), PW - 2, PH - 2, e.x, e.y, e.w, e.h)) this.hurtPlayer(f(e.x + (e.w >> 1)));   // pas de saut dessus : les brosses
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
            if (e.state !== 0) break;
            if (e.type === E_FROG && e.mode && e.vy === 0) break;   // sous l'eau
            if (overlap(f(px + 1), f(py + 2), PW - 2, PH - 2, e.x, e.y, e.w, e.h)) {
              if (p.vy > 0 && f(f(py + PH) - p.vy) <= f(e.y + 8)) {
                // on lui saute dessus
                e.state = 1;
                e.timer = 30;
                if (e.type === E_WASP || e.type === E_BAT) e.vy = -2;
                p.vy = this.holdA_ ? -STOMP_V_HOLD : -STOMP_V;
                p.coyote = 0;
                this.audio_.play(SFX_STOMP);
                this.fx(E_SPARK, f(f(e.x + (e.w >> 1)) - 8), f(e.y - 6));
              } else {
                this.hurtPlayer(f(e.x + (e.w >> 1)));
              }
            }
            break;
          case E_SPRING:
            if (p.vy >= 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h) && f(f(py + PH) - p.vy) <= f(e.y + 5)) {
              p.y = f(e.y - PH);
              p.vy = this.holdA_ ? -SPRING_V_HOLD : -SPRING_V;
              p.onGround = false;
              p.coyote = 0;
              e.timer = 12;
              this.audio_.play(SFX_SPRING);
            }
            break;
          case E_CHECK:
            if (e.state === 0 && overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              e.state = 1;
              this.checkX_ = e.x;
              this.checkY_ = f(e.y + e.h);
              if (this.hard_ && this.compDown_ > 0) this.compDown_ = 1;   // Tazke : le compagnon revient ici
              this.audio_.play(SFX_CHECK);
              this.fx(E_SPARK, e.x, f(e.y - 4));
            }
            break;
          case E_TRAM:
            if (e.state === 1 && e.dir > 0 && e.x <= e.baseX) break;   // express a l'arret : sans danger
            if (p.riding !== i && p.invuln === 0 &&
                overlap(f(px + 2), f(py + 4), PW - 4, PH - 6, f(e.x + 4), f(f(e.y + TRAM_ROOF) + 6), e.w - 8, e.h - TRAM_ROOF - 8))
              this.hurtPlayer(f(e.x + (e.w >> 1)));
            break;
          case E_GOAL:
            if (overlap(px, py, PW, PH, e.x, e.y, e.w, e.h)) {
              this.state_ = S_CLEAR;
              this.stateTime_ = 0;
              this.levelCleared();
              p.vx = 0;
              p.climbing = false;
              p.anim = A_WIN;
              p.animTime = 0;
              p.facingLeft = false;
              this.audio_.music(-1);
              this.audio_.play(SFX_WIN);
            }
            break;
          default:
            break;
        }
      }
    }

    hurtPlayer(fromX) {
      const p = this.p_;
      if (p.invuln > 0 || this.state_ !== S_PLAY) return;
      p.hp--;
      this.shake_ = 8;
      if (p.hp <= 0) {
        this.killPlayer();
        return;
      }
      p.invuln = INVULN;
      p.climbing = false;
      p.vx = (f(p.x + Game.PW / 2) < fromX) ? -2.5 : 2.5;
      p.vy = -F35;
      p.onGround = false;
      p.riding = -1;
      this.audio_.play(SFX_HURT);
    }

    killPlayer() {
      if (this.state_ !== S_PLAY) return;
      if (this.duo() && this.compDown_ === 0) {   // l'autre est debout : on bascule, sans perdre de vie
        this.switchChar(true);
        this.switched_ = true;
        this.fx(E_TEXT, f(this.p_.x - 6), f(this.p_.y - 16), 'Hop!');
        return;
      }
      this.state_ = S_DYING;
      this.stateTime_ = 0;
      this.p_.vy = -6.5;
      this.p_.vx = 0;
      this.p_.anim = A_HURT;
      this.p_.riding = -1;
      this.p_.climbing = false;
      this.audio_.music(-1);
      this.audio_.play(SFX_DIE);
    }

    updateCamera(snap) {
      const p = this.p_, lvl = this.lvl_;
      let target = f(f(p.x + Game.PW / 2) - 150);
      this.lookAhead_ = f(this.lookAhead_ + f(f(f(p.vx * 22) - this.lookAhead_) * F04));
      target = f(target + this.lookAhead_);
      const maxX = lvl.pixelW() - SCREEN_W;
      const ty = f(f(p.y + Game.PH) - 160);
      const maxY = lvl.pixelH() - SCREEN_H;
      if (snap) {
        this.camX_ = target;
        this.camY_ = ty;
      } else {
        this.camX_ = f(this.camX_ + f(f(target - this.camX_) * F18));
        this.camY_ = f(this.camY_ + f(f(ty - this.camY_) * F12c));
      }
      if (this.camX_ < 0) this.camX_ = 0;
      if (this.camX_ > maxX) this.camX_ = maxX;
      if (this.camY_ > maxY) this.camY_ = maxY;
      if (this.camY_ < 0) this.camY_ = 0;
    }

    // ---------------------------------------------------------------- rendu
    renderBand(b) {
      this.drawWorld(b);
      this.postProcess(b);
      if (this.state_ === S_TITLE) {
        this.drawTitle(b);
        return;
      }
      this.drawHud(b);
      this.drawOverlay(b);
    }

    // pluie, nuit qui tombe et eclairs (niveau des Tatras), sur le decor mais sous le HUD
    postProcess(b) {
      if (this.lvl_.def.light === 1) {   // le soir : un quart de vert et de bleu en moins
        const n = SCREEN_W * b.h;
        for (let i = 0; i < n; i++) b.buf[i] -= (b.buf[i] >> 2) & 0x01E7;
      }
      if (this.lvl_.def.light === 2 && this.dawn_) {   // le matin se leve
        const n = SCREEN_W * b.h;
        for (let i = 0; i < n; i++) b.buf[i] |= 0x1020;
      }
      if (this.mudOn_ || this.mudDone_) this.drawMud(b);
      if (this.floodOn_) {   // l'eau : tout ce qui est dessous devient bleu
        const top = Math.trunc(this.floodY_) - Math.trunc(this.camY_), off = Math.trunc(this.camX_) + ((this.frame_ / 3) | 0);
        for (let r = 0; r < b.h; r++) {
          const y = b.y0 + r, o = r * SCREEN_W;
          if (y < top - 1) continue;
          for (let x = 0; x < SCREEN_W; x++) {
            const wave = (((x + off) / 12) | 0) % 2;
            if (y < top + wave) continue;
            b.buf[o + x] = y < top + wave + 2 ? 0xAEBC : ((b.buf[o + x] >> 1) & 0x7BEF) + 0x1250;
          }
        }
      }
      if (!this.lvl_.def.weather || this.state_ === S_TITLE) return;
      const n = SCREEN_W * b.h, buf = b.buf, frame_ = this.frame_;
      if (this.night()) {
        this.darkness(b);
      } else if (this.flash_ > 0) {
        for (let i = 0; i < n; i++) buf[i] = buf[i] - ((buf[i] >> 2) & 0x39E7) + 0x39E7;   // tout s'eclaire : un quart de blanc
      } else if (this.weatherLevel_ === 2) {
        for (let i = 0; i < n; i++) buf[i] = (buf[i] >> 1) & 0x7BEF;   // moitie moins de lumiere
      } else if (this.weatherLevel_ === 1) {
        for (let i = 0; i < n; i++) {
          const c = buf[i];
          buf[i] = c - ((c >> 2) & 0x39E7);   // un quart de moins
        }
      }
      if (this.weatherLevel_ >= 1) {
        // pluie : traits obliques qui tombent vite, plus nombreux quand l'orage est la
        const drops = this.weatherLevel_ === 2 ? 90 : 45;
        const col = this.weatherLevel_ === 2 ? 0x8C71 : 0xAD97;
        for (let i = 0; i < drops; i++) {
          let x = ((Math.imul(i, 2654435761) >>> 7) % 340) - (((frame_ * 3) >>> 0) % 340);
          const y = ((((Math.imul(i, 40503) + Math.imul(frame_, 11)) >>> 0) % 260)) - 10;
          x = ((x % 340) + 340) % 340 - 10;
          for (let k = 0; k < 6; k++) {
            const yy = y + k, xx = x - ((k / 2) | 0);
            if (yy < b.y0 || yy >= b.y0 + b.h || xx < 0 || xx >= SCREEN_W) continue;
            buf[(yy - b.y0) * SCREEN_W + xx] = col;
          }
        }
      }
    }

    // la nuit : un halo autour du joueur, le faisceau des lampes, et tout le reste presque noir ; un eclair montre tout
    darkness(b) {
      const cx = Math.trunc(this.camX_), cy = Math.trunc(this.camY_), buf = b.buf, p = this.p_;
      const px = Math.trunc(p.x) + (Game.PW >> 1) - cx, py = Math.trunc(p.y) + (Game.PH >> 1) - cy;
      const lamp = [];
      for (let i = 0; i < this.nent_ && lamp.length < 3; i++) {
        const e = this.ent_[i];
        if (e.type === E_TORCH && Math.abs(f(e.x - p.x)) < 420) lamp.push(e);
      }
      const ground = this.lvl_.pixelH() - 2 * TILE - cy;
      for (let r = 0; r < b.h; r++) {
        const y = b.y0 + r, o = r * SCREEN_W;
        const dy = y - py;
        let hw = -1;
        if (dy > -HALO && dy < HALO) {
          hw = HALO;
          while (hw * hw > HALO * HALO - dy * dy) hw--;
        }
        if (this.flash_ > 20) {
          for (let x = 0; x < SCREEN_W; x++) buf[o + x] = buf[o + x] - ((buf[o + x] >> 2) & 0x39E7) + 0x39E7;   // un quart de blanc
        } else if (this.flash_ === 0) {
          for (let x = 0; x < SCREEN_W; x++) {
            const c = buf[o + x], dx = x - px;
            if (dx >= -hw && dx <= hw) buf[o + x] = c - ((c >> 2) & 0x39E7);
            else buf[o + x] = ((c >> 2) & 0x39E7) | 0x0002;
          }
        }
        for (const q of lamp) {   // le faisceau : de la lampe au sol
          const lx = Math.trunc(q.x) + 8 - cx, ly = Math.trunc(q.y) + 20 - cy, gx = Math.trunc(q.vx) - cx;
          if (y < ly || y >= ground || ground <= ly) continue;
          const t = y - ly, full = ground - ly;
          const mid = lx + Math.trunc((gx - lx) * t / full), half = 2 + Math.trunc((TORCH_HALF + 2) * t / full);
          const a = mid - half < 0 ? 0 : mid - half, z = mid + half >= SCREEN_W ? SCREEN_W - 1 : mid + half;
          for (let x = a; x <= z; x++) buf[o + x] = ((buf[o + x] >> 1) & 0x7BEF) + 0x7B88;   // moitie decor, moitie lumiere jaune
        }
      }
    }

    // la boue : une masse brune qui avance, au front bombe, avec des pierres
    drawMud(b) {
      const cy = Math.trunc(this.camY_), mx = Math.trunc(this.mudX_) - Math.trunc(this.camX_), frame_ = this.frame_;
      const ground = this.lvl_.pixelH() - 2 * TILE - cy;
      for (let r = 0; r < b.h; r++) {
        const y = b.y0 + r, d = y - (ground - 130);
        if (d < 0 || y > ground + 6) continue;
        const wave = (frame_ * 2 + y * 5) % 32;
        let edge = mx - (d < 70 ? (70 - d) : 0) + (((wave < 16 ? wave : 31 - wave) / 2) | 0);
        if (edge <= 0) continue;
        if (edge > SCREEN_W) edge = SCREEN_W;
        b.fillRect(0, y, edge, 1, d < 4 ? 0x9B68 : ((((d / 9) | 0) + ((frame_ / 10) | 0)) % 3 ? 0x6A25 : 0x59C4));
        if (edge > 6) b.fillRect(edge - 4, y, 4, 1, 0x9B68);
      }
      if (mx > -16) b.frame(this.A.spr_bahno, 0, mx - 52, ground - 58);   // le front peint de la coulee
    }

    drawWorld(b) {
      const lvl = this.lvl_, th = lvl.def.theme, frame_ = this.frame_;
      const cx = Math.trunc(this.camX_) + (this.shake_ ? ((frame_ & 2) ? 2 : -2) : 0);
      const cy = Math.trunc(this.camY_);
      const ground = lvl.pixelH() - 2 * TILE - cy;
      if (lvl.h > 20) {   // niveau vertical : le decor descend doucement pendant qu'on monte
        b.wrapRow(th.far, (cx / 5) | 0, 0);
        b.wrapRow(th.mid, (cx / 2) | 0, SCREEN_H - 2 * TILE - th.mid.h + (((lvl.pixelH() - SCREEN_H - cy) / 14) | 0));
      } else {
        b.wrapRow(th.far, (cx / 5) | 0, -((cy / 10) | 0));
        b.wrapRow(th.mid, (cx / 2) | 0, ground - th.mid.h);
      }
      // sous le niveau de la rue : terre sombre (les trous ne montrent pas le ciel)
      b.fillRect(0, ground, SCREEN_W, SCREEN_H - ground, th.under);
      b.fillRect(0, ground + 20, SCREEN_W, SCREEN_H - ground - 20, th.under2);

      if (lvl.def.cave > 0) {   // sous terre : la paroi du tuyau
        const y0 = lvl.def.cave * TILE - cy;
        b.fillRect(0, y0, SCREEN_W, SCREEN_H - y0, 0x31A8);
        for (let i = 0; i < 5; i++) b.fillRect(0, y0 + 6 + i * 16, SCREEN_W, 1, 0x2966);
        for (let x = -(cx % 64); x < SCREEN_W; x += 64) b.fillRect(x, y0, 3, 5 * TILE, 0x4A8B);
      }

      // decor et objets derriere le joueur
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_BENCH || e.type === E_FLOWERS || e.type === E_CHECK || e.type === E_GOAL ||
            e.type === E_TRAM || e.type === E_HUT || e.type === E_TIP || e.type === E_MATO || e.type === E_VALVE || (e.type === E_FROG && e.mode))
          this.drawEntity(b, e);
      }

      if (this.train_) this.drawTrack(b, cx, cy);
      // tuiles
      const ts = th.tiles;
      const ty0 = (b.y0 + cy) >> 4, ty1 = (b.y0 + b.h - 1 + cy) >> 4;
      const tx0 = cx >> 4, tx1 = (cx + SCREEN_W - 1) >> 4;
      for (let ty = ty0; ty <= ty1; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          let t = lvl.at(tx, ty);
          if (t === T_EMPTY || t === T_HIDDEN || t >= T_PLATE || tx < 0 || tx >= lvl.w) continue;
          if (t === T_SECRET) {
            const sr = this.secrets_[lvl.regionAt(tx, ty)];
            if (sr.revealed) {
              // le mur s'efface en vague a partir de l'endroit ou l'on est entre
              const age = frame_ - sr.t0, d = Math.abs(tx - sr.ox) + Math.abs(ty - sr.oy);
              if (age >= 5 * d + 10) continue;
              if (age >= 5 * d && ((frame_ / 2) | 0) % 2) continue;
            }
            t = lvl.lookAt(tx, ty);
          }
          let dy = ty * TILE - cy;
          if (this.bumpT_ > 0 && tx === this.bumpTx_ && ty === this.bumpTy_) dy -= (this.bumpT_ > 4 ? 8 - this.bumpT_ : this.bumpT_);
          if (t === T_WATER_TOP && ((((frame_ / 16) | 0) + tx) & 1)) t = T_WATER_TOP2;   // vaguelettes
          let dx = 0;
          if (t === T_CRUMBLE) {
            for (let i = 0; i < this.ncrumbles_; i++) {
              const c = this.crumbles_[i];
              if (c.tx === tx && c.ty === ty && c.t < CRUMBLE_DELAY) {
                t = T_CRUMBLE_HIT;                               // ca se fissure...
                dx = ((c.t / 2) | 0) % 2 ? 1 : -1;               // ... et ca tremble
              }
            }
          }
          if (t === T_SPIKES && this.lvl_.at(tx, ty + 1) === T_EMPTY) t = 22 + ((frame_ / 5) | 0) % 2;   // en l'air : un fil electrique
          b.blit(ts, (t % 8) * TILE, ((t / 8) | 0) * TILE, TILE, TILE, tx * TILE - cx + dx, dy);
        }
      }

      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_NONE || e.type === E_BENCH || e.type === E_FLOWERS || e.type === E_CHECK ||
            e.type === E_GOAL || e.type === E_TRAM || e.type === E_DUST || e.type === E_SPARK || e.type === E_TEXT ||
            e.type === E_HUT || e.type === E_WAGON || e.type === E_TIP || e.type === E_MATO || e.type === E_VALVE || e.type === E_FLOW ||
            (e.type === E_FROG && e.mode) || e.type === E_BOULDER || this.hiddenBySecret(e))
          continue;
        this.drawEntity(b, e);
      }
      if (this.state_ !== S_TITLE) {
        if (this.duo()) this.drawFollower(b);
        this.drawPlayer(b);
      }
      for (let i = 0; i < this.nent_; i++) {
        const e = this.ent_[i];
        if (e.type === E_DUST || e.type === E_SPARK || e.type === E_TEXT || e.type === E_BOULDER || e.type === E_FLOW) this.drawEntity(b, e);
      }
    }

    // la voie : un rail et les piles du viaduc, derriere le quai ; puis le train
    drawTrack(b, cx, cy) {
      const y = this.lvl_.pixelH() - 2 * TILE - cy + 5;
      const from = Math.trunc(this.ent_[this.trainTail_].baseX) - 40;
      const x0 = from - cx < 0 ? 0 : from - cx;
      if (x0 >= SCREEN_W) return;
      b.fillRect(x0, y, SCREEN_W - x0, 2, 0xA514);
      b.fillRect(x0, y + 2, SCREEN_W - x0, 5, 0x6B2B);
      for (let px = (((cx + x0) / 160) | 0) * 160; px < cx + SCREEN_W; px += 160)
        if (px >= from) b.fillRect(px - cx, y + 7, 18, 40, 0x83AC);
      for (let i = 0; i < this.nent_; i++)
        if (this.ent_[i].type === E_WAGON) this.drawEntity(b, this.ent_[i]);
    }

    drawEntity(b, e) {
      const A = this.A, frame_ = this.frame_, lvl = this.lvl_;
      const cx = Math.trunc(this.camX_), cy = Math.trunc(this.camY_);
      const sx = lroundf(e.x) - cx, sy = lroundf(e.y) - cy;
      if (sx < -136 || sx > SCREEN_W + 10) return;
      if (sy - 26 > b.y0 + b.h || sy + (e.h > 64 ? e.h + 16 : 64) < b.y0) return;
      switch (e.type) {
        case E_HEART: {
          const bob = (((frame_ + Math.trunc(e.baseX)) / 20) | 0) % 2;
          b.frame(A.spr_medovnik, (((frame_ / 8) | 0) + ((Math.trunc(e.baseX) / 16) | 0)) % 4, sx - 2, sy - 2 - bob);
          break;
        }
        case E_POP:
          b.frame(A.spr_medovnik, ((frame_ / 4) | 0) % 4, sx - 2, sy - 2);
          break;
        case E_PIGEON:
          const bird = this.levelIndex_ >= 10 ? A.spr_racek : A.spr_holub;   // monde 6 : mouettes
          if (e.state === 0) b.frame(bird, [0, 1, 3, 1][((e.timer / 7) | 0) % 4], sx - 7, sy - 8, e.vx < 0);
          else b.frame(bird, 2, sx - 7, sy - 8, e.vx < 0);
          break;
        case E_DIVER: {
          // 0 perche, 1-2 vol, 3 plongeon, 4 assomme
          let n = e.state ? 4 : (e.mode === 0 ? 0 : (e.mode === 2 ? 3 : 1 + ((frame_ / 5) | 0) % 2));
          if (e.mode === 1 && !e.state && this.levelIndex_ < 8) n = 5;   // le pigeon se redresse : il va plonger
          const shake = e.mode === 1 && !e.state ? (((e.timer / 2) | 0) % 2 ? 1 : -1) : 0;
          b.frame(this.levelIndex_ >= 8 ? A.spr_dron : A.spr_letec, n, sx + shake - 7, sy - 8, e.dir < 0);
          break;
        }
        case E_SCOOTSPAWN:
          // la sonnette : un signe au bord droit de l'ecran, a la hauteur de la rue
          if (e.mode && ((frame_ / 6) | 0) % 2) b.text(A.fonts.font_big, SCREEN_W - 36, sy - 22, '‹‹!', YELLOW, BLACK);
          break;
        case E_SCOOTER:
          b.frame(A.spr_kolobezka, e.state ? 2 : e.timer < 45 ? 3 : ((e.timer / 6) | 0) % 2, sx - 11, sy - 18, false);
          break;
        case E_FROG:
          b.frame(A.spr_zaba, e.state ? 2 : (e.vy !== 0 ? 1 : 0), sx - 6, sy - 12, e.dir < 0);
          break;
        case E_SHEEP:
          b.frame(A.spr_ovca, e.mode ? 2 : ((e.state / 12) | 0) % 2, sx - 10, sy - 8, e.dir < 0);
          break;
        case E_ROOSTER:
          b.frame(A.spr_kohut, e.state ? 3 : (e.mode === 1 ? 2 : (e.mode === 2 ? ((e.timer / 5) | 0) % 2 : 0)), sx - 6, sy - 8, e.dir < 0);
          break;
        case E_PLATE: {
          const deep = lvl.def.cave * TILE - Math.trunc(e.y);
          b.fillRect(sx, sy + (e.state ? 0 : 16), 32, deep - (e.state ? 0 : 16), 0x31A8);
          if (!e.state) {
            b.frame(A.spr_poklop, 0, sx, sy);
            if (Math.abs(f(this.p_.x - e.x)) < 90) {   // une fleche qui danse
              const by = sy - 60 + ((frame_ / 8) | 0) % 4;
              b.fillRect(sx + 14, by, 4, 6, YELLOW);
              for (let r = 0; r < 5; r++) b.fillRect(sx + 11 + r, by + 6 + r, 10 - 2 * r, 1, YELLOW);
            }
          } else {
            b.fillRect(sx, sy, 2, deep, 0x4A8B);
            b.fillRect(sx + 30, sy, 2, deep, 0x4A8B);
          }
          break;
        }
        case E_VALVE:
          b.frame(A.spr_ventil, this.gateT_ > 0 && (this.gateT_ > 80 || ((this.gateT_ / 10) | 0) % 2) ? 1 : 0, sx, sy);
          break;
        case E_GATE:
          if (e.state) {
            b.fillRect(sx + 1, sy, 14, 5, 0x6B4D);
            if (this.gateT_ <= 80) b.fillRect(sx + 1, sy + 5, 14, 2, YELLOW);
          } else {
            b.frame(A.spr_mreza, 0, sx, sy);
          }
          break;
        case E_FLOW:
          for (let i = 0; i < e.w; i += 4) {   // une lame d'eau, des traits qui filent
            const wy = ((((i + Math.trunc(e.x)) / 8) | 0) + ((frame_ / 8) | 0)) % 2;
            b.fillRect(sx + i, sy + e.h - 7 + wy, 4, 7 - wy, 0x3CB5);
          }
          for (let i = 0; i < 6; i++) {
            const d = ((frame_ * 3 + i * 43) >>> 0) % (e.w - 12);
            b.fillRect(sx + (e.dir > 0 ? d : e.w - 12 - d), sy + e.h - 6 + (i * 5) % 5, 12, 1, 0xCF1C);
          }
          break;
        case E_DUCK:
          b.frame(A.spr_kaca, ((e.timer / 10) | 0) % 2, sx, sy, e.dir < 0);
          break;
        case E_MATO:
          b.frame(A.spr_mato, e.timer < 0 ? 1 : 0, sx, sy + (e.timer > 0 ? (e.timer / 8) | 0 : 0));
          break;
        case E_GOAT: {
          const n = e.state ? 3 : (e.mode === 2 ? 1 + ((e.timer / 5) | 0) % 2 : 0);
          const shake = e.mode === 1 && !e.state ? (((e.timer / 2) | 0) % 2 ? 1 : -1) : 0;
          b.frame(A.spr_kamzik, n, sx + shake - 11, sy - 20, e.dir < 0);
          break;
        }
        case E_RAVEN:
          b.frame(A.spr_krkavec, e.state ? 3 : (e.mode || this.lvl_.kindAt((ifloor(e.x) + 11) >> 4, (ifloor(e.y) + e.h) >> 4) === K_AIR ? 1 + ((frame_ / 6) | 0) % 2 : 0), sx - 5, sy - 8, e.dir < 0);
          break;
        case E_UPDRAFT: {
          // colonne d'air : deux files d'images peintes empilees, qui ondulent
          const V = A.spr_vzduch;
          for (let c = 0; c < 2; c++)
            for (let k = 0, y = sy + e.h - V.fh; y > sy - ((V.fh / 2) | 0); k++, y -= V.fh)
              b.frame(V, (((frame_ / 8) | 0) + k + c * 2) % 3, sx + 8 + c * 32, y, c === 1);
          break;
        }
        case E_CAMERA: {
          const ox = sx - ifloor(e.x), oy = sy - ifloor(e.y);
          const tipX = ifloor(e.baseX) + ox, tipY = sy + 14, floorY = ifloor(e.baseY) + oy, aimX = ifloor(e.vx) + ox;
          for (let r = 0; r < b.h; r++) {
            const y = b.y0 + r;
            if (y < tipY || y > floorY) continue;
            const dy = y - tipY, span = floorY - tipY;
            const c = tipX + Math.trunc((aimX - tipX) * dy / span), hw = Math.trunc(CAM_HALF * dy / span) + 1;
            const row = r * SCREEN_W;
            for (let x = c - hw; x <= c + hw; x++)
              if (x >= 0 && x < SCREEN_W) { const v = b.buf[row + x]; b.buf[row + x] = v - ((v >> 2) & 0x39E7) + 0x39E7; }
          }
          b.frame(this.levelIndex_ >= 11 ? A.spr_projektor : A.spr_kamera, e.mode ? 1 : 0, ifloor(e.baseX) + ox - 8, sy, false);
          break;
        }
        case E_CHASER:
          if (e.mode) b.frame(A.spr_usmev, ((e.timer / 5) | 0) % 2, sx - 14, sy - 8, false);
          else b.frame(A.spr_usmev, 0, sx - 14, sy - 8, false);
          break;
        case E_ROBOT:
          b.frame(A.spr_robot, ((e.state / 6) | 0) % 2, sx - 4, sy - 2, e.dir < 0);
          break;
        case E_TORCH:
          b.frame(A.spr_pan, 0, sx - 8, sy, e.dir < 0);
          b.fillRect(sx + (e.dir < 0 ? -4 : 16), sy - 2, 4, 3, 0xFFF0);   // la flamme au bout de la torche levee
          break;
        case E_BOULDER:
          b.frame(this.levelIndex_ >= 11 ? A.spr_zahon : this.levelIndex_ >= 8 ? A.spr_baie : A.spr_balvan, 0, sx - 4, sy);
          break;
        case E_LOG:
          b.frame(A.spr_klada, ((e.timer / 5) | 0) % 4, sx - 3, sy - 3, e.vx > 0);
          break;
        case E_BAT:
          b.frame(A.spr_netopier, e.state ? 1 : (e.mode ? 1 + ((frame_ / 6) | 0) % 2 : 0), sx - 6, sy - 4);
          break;
        case E_BEAVER:
          b.frame(A.spr_chvost, e.timer >= BEAVER_HIT ? 2 : (e.timer >= BEAVER_UP ? 1 : 0), sx - 28, sy - 13);
          break;
        case E_RAFT:
          b.frame(A.spr_plt, 0, sx, sy - 6);
          break;
        case E_WAGON:
          b.frame(A.spr_vagon, e.state, sx - 4, sy - 10);
          break;
        case E_TIP: {
          // un panneau ; de pres, le conseil du niveau
          const small = A.fonts.font_small, tip = lvl.def.tip;
          b.fillRect(sx + 7, sy + 12, 2, 20, 0x5269);
          b.fillRect(sx, sy, 16, 14, 0xFFFF);
          b.fillRect(sx + 1, sy + 1, 14, 12, 0x1C9F);
          b.text(small, sx + 6, sy, '!', WHITE, -1);
          if (Math.abs(f(this.p_.x - e.x)) < 90) {
            const w = textWidth(small, tip) + 12, half = (w / 2) | 0;
            let bx = sx + 8 - half;
            const by = sy - 48 < 18 ? 18 : sy - 48;   // toujours lisible : dans l'ecran, sous le score
            if (bx > SCREEN_W - w - 2) bx = SCREEN_W - w - 2;
            if (bx < 2) bx = 2;
            b.fillRect(bx, by, w, 18, WHITE);
            b.text(small, bx + 6, by + 3, tip, DARKBLUE, -1);
          }
          break;
        }
        case E_PROOF:
          b.frame(A.spr_dokaz, this.levelIndex_ % A.spr_dokaz.cols, sx, sy - (((e.timer / 20) | 0) % 2));
          if (((e.timer / 10) | 0) % 4 === 0) b.fillRect(sx + 13, sy - 2, 2, 2, WHITE);
          break;
        case E_WASP:
          b.frame(A.spr_osa, e.state ? 2 : ((frame_ / 3) | 0) % 2, sx - 5, sy - 8, e.dir < 0);
          break;
        case E_SPRING:
          b.frame(A.spr_pruzina, e.timer > 0 ? 1 : 0, sx - 1, sy - 6);
          break;
        case E_CHECK:
          b.frame(lvl.def.theme.check, e.state ? 1 : 0, sx + 8 - (lvl.def.theme.check.fw >> 1), sy);
          break;
        case E_GOAL: {
          const cleared = this.state_ === S_CLEAR;
          const row = cleared ? A_WIN : A_IDLE;
          const f = cleared ? ((this.stateTime_ / 14) | 0) % 2 : ((e.timer / 14) | 0) % 4;
          if (this.train_) {   // une fleche qui danse au-dessus de la locomotive
            const by = sy - 6 + ((e.timer / 8) | 0) % 4;
            for (let r = 0; r < 6; r++) b.fillRect(sx + 24 + r, by + r, 12 - 2 * r, 1, YELLOW);
            break;
          }
          const rabbit = A.spr_rabbit;
          if (lvl.def.npc) {
            // le personnage du niveau (pan Orol, le jardinier, le chatar), Andrea a cote
            // (en duo, elle est deja la, avec le joueur : on ne la dessine pas deux fois)
            if (!this.duo()) b.frame(rabbit, row * rabbit.cols + f, sx, sy, true);
            b.frame(lvl.def.npc, cleared && this.stateTime_ > 40 ? ((this.stateTime_ / 20) | 0) % 2 : 0, sx + 26, sy);
          } else if (this.duo()) {
            b.frame(lvl.def.theme.check, 1, sx + 44 - (lvl.def.theme.check.fw >> 1), sy);   // un simple poteau : ils sont deja deux
          } else {
            // Andrea attend a l'arret de tram
            b.frame(A.spr_zastavka, 0, sx - 4, sy);
            b.frame(rabbit, row * rabbit.cols + f, sx + 20, sy, true);
          }
          break;
        }
        case E_PLATFORM:
          b.frame(this.levelIndex_ >= 2 && this.levelIndex_ < 8 ? A.spr_plosina : A.spr_platforma, 0, sx, sy);   // en bois a la campagne
          break;
        case E_JET: {
          // buse au sol, colonne d'eau au-dessus (image 0 eteint, 1 crachote, 2-3 plein)
          const f = e.timer < JET_SPUTTER ? 0 : (e.timer < JET_FULL ? 1 : 2 + ((frame_ / 4) | 0) % 2);
          const nz = this.levelIndex_ >= 6 ? A.spr_potrubie : A.spr_tryska;   // monde 4 et suivants : tuyau a vapeur
          b.frame(nz, f, sx - ((nz.fw - 16) >> 1), sy + TILE - nz.fh);
          break;
        }
        case E_WIND:
          if (e.dir === -2) {
            for (let i = 0; i < 3; i++) {
              const lx = sx + e.w - (((frame_ * 3 + i * 97) >>> 0) % (e.w + 64));
              b.frame(A.spr_vietor, (((frame_ / 6) | 0) + i) % 2, lx, sy + 10 + (i * 47) % (e.h - 34), true);
            }
            break;
          }
          if (e.dir > 0) {
            for (let i = 0; i < 3; i++) {
              const lx = sx - 64 + (((frame_ * 3 + i * 97) >>> 0) % (e.w + 64));
              b.frame(A.spr_vietor, (((frame_ / 6) | 0) + i) % 2, lx, sy + 10 + (i * 47) % (e.h - 34), false);
            }
            break;
          }
          if (e.timer > 30 && e.timer < WIND_ON) {
            // rafale : quelques traits blancs qui filent vers la gauche
            for (let i = 0; i < 4; i++) {
              const lx = sx + e.w - ((frame_ * 6 + i * 83) % (e.w + 64));
              const ly = sy + 10 + (i * 37) % (e.h - 34);
              b.frame(A.spr_vietor, (((frame_ / 5) | 0) + i) % 2, lx, ly, true);
            }
          }
          break;
        case E_ROCK:
          b.frame(A.spr_kamen, ((e.timer / 6) | 0) % 2, sx - 2, sy - 2);
          break;
        case E_HUT:
          b.frame(A.spr_chata, 0, sx, sy);
          break;
        case E_BOTTLE:
          b.frame(A.spr_flasa, 0, sx - 3, sy - 2 - (((frame_ / 20) | 0) % 2));
          break;
        case E_SQUIRREL:
          b.frame(A.spr_vevericka, e.state ? 2 : (e.vy < 0 || e.vx ? 1 : 0), sx - 6, sy - 12, e.dir < 0);
          break;
        case E_TRAM:
          if (e.dir < 0) {
            // le tram repart dans l'autre sens : le corps est retourne, mais le pantographe reste a sa place
            const im = A.spr_elektricka.img;
            b.blit(im, 0, TRAM_ROOF, im.w, im.h - TRAM_ROOF, sx, sy + TRAM_ROOF, true);
            b.blit(im, 0, 0, im.w, TRAM_ROOF, sx, sy, false);
          } else {
            b.frame(A.spr_elektricka, 0, sx, sy);
          }
          break;
        case E_BENCH:
          b.frame(lvl.def.theme.decor, 0, sx, sy);
          break;
        case E_FLOWERS:
          b.frame(lvl.def.theme.decor, 1, sx, sy);
          break;
        case E_DUST:
          b.frame(A.spr_fx, 2 - ((e.timer / 6) | 0), sx, sy);
          break;
        case E_SPARK:
          b.frame(A.spr_fx, 3 + ((e.timer / 7) | 0) % 2, sx, sy);
          break;
        case E_TEXT:
          if (e.text) b.text(A.fonts.font_small, sx, sy, e.text, YELLOW, SHADOW);
          break;
        default:
          break;
      }
    }

    drawPlayer(b) {
      const p = this.p_;
      if (p.invuln > 0 && p.invuln < INVULN - 20 && ((this.frame_ / 3) | 0) % 2 && this.state_ === S_PLAY) return;   // clignote
      let row = p.anim, f = p.animFrame;
      const flip = p.facingLeft;
      if (this.state_ === S_CLEAR) f = ((this.stateTime_ / 14) | 0) % 2;
      if (this.state_ === S_DYING) { row = A_HURT; f = 0; }
      this.drawChar(b, this.rabbit_, row, f, flip, p.x, p.y);
    }

    // le compagnon : son image est celle du trace, 10 images plus tot (il n'est pas dans la logique)
    drawFollower(b) {
      if (this.compDown_ > 0) return;
      if (this.state_ === S_CLEAR && this.p_.onGround) {   // a l'arrivee, il fete ca a cote de l'autre
        this.drawChar(b, !this.rabbit_, A_WIN, (((this.stateTime_ / 14) | 0) + 1) % 2, false, f(this.p_.x - 26), this.p_.y);
        return;
      }
      const s = this.trailAt(Game.TRAIL_DELAY);
      this.drawChar(b, !this.rabbit_, s.anim, s.frame, s.left, s.x, s.y);
    }

    // dessine le renard (rabbit = false) ou Andrea ; (x, y) = coin haut-gauche de la boite de collision
    drawChar(b, rabbit, row, frameNo, flip, x, y) {
      const cx = Math.trunc(this.camX_), cy = Math.trunc(this.camY_);
      const hx = lroundf(f(x + Game.PW / 2)) - cx;
      const feet = lroundf(f(y + Game.PH)) - cy;
      const sh = rabbit ? this.A.spr_rabbit : this.A.spr_fox;   // meme format de cases (48x48) et memes lignes
      if (row === A_CLIMB && ((sh.img.h / sh.fh) | 0) <= A_CLIMB) {
        // pas encore d'images d'echelle : la pose du saut, retournee a chaque pas
        row = A_JUMP;
        flip = frameNo !== 0;
        frameNo = 0;
      }
      if (row === A_GLIDE && ((sh.img.h / sh.fh) | 0) <= A_GLIDE) {   // pas encore de planche de vol : la chute
        row = A_FALL;
        frameNo = 0;
      }
      const sx = flip ? hx - (sh.fw - 1 - FOX_ANCHOR) : hx - FOX_ANCHOR;
      b.frame(sh, row * sh.cols + frameNo, sx, feet - 47, flip);
    }

    drawHud(b) {
      if (b.y0 > 20) return;
      const A = this.A, small = A.fonts.font_small;
      for (let i = 0; i < this.maxHp(); i++) b.frame(A.spr_hud, i < this.p_.hp ? 0 : 1, 6 + i * 10, 6);
      b.frame(A.spr_hud, 2, 44, 6);
      b.text(small, 55, 3, `${this.hearts_}`, WHITE, SHADOW);
      b.frame(A.spr_hud, 3, 88, 6);
      if (this.proof_) b.frame(A.spr_dokaz, this.levelIndex_ % A.spr_dokaz.cols, 122, 2);
      b.text(small, 98, 3, `×${this.lives_}`, WHITE, SHADOW);
      let secs = (this.levelTime_ / 60) | 0;
      let lowTime = false;
      if (this.lvl_.def.limit) {   // chrono a rebours
        secs = this.limitSec() - (((this.levelTime_ + 59) / 60) | 0);
        if (secs < 0) secs = this.limitSec();
        lowTime = secs <= 30;
      }
      const s = clock(secs);
      b.text(small, SCREEN_W - 8 - textWidth(small, s), 3, s, lowTime && ((this.frame_ / 15) | 0) % 2 ? YELLOW : WHITE, SHADOW);
      const name = this.lvl_.def.name;
      b.text(small, SCREEN_W - 52 - textWidth(small, name), 3, name, WHITE, SHADOW);
    }

    centerText(b, f, y, s, c, shadow) {
      b.text(f, ((SCREEN_W - textWidth(f, s)) / 2) | 0, y, s, c, shadow);
    }

    drawTitle(b) {
      const A = this.A, F = A.fonts, frame_ = this.frame_;
      // personnages au milieu de l'ecran
      const ground = SCREEN_H - 2 * TILE;
      const run = ((frame_ / 6) | 0) % 6;
      b.frame(A.spr_fox, A_RUN * A.spr_fox.cols + run, 136 - FOX_ANCHOR, ground - 47);
      b.frame(A.spr_rabbit, A_RUN * A.spr_rabbit.cols + (((frame_ / 8) | 0) + 2) % RABBIT_RUN_FRAMES, 168, ground - 47);
      // titre
      b.fillRect(0, 26, SCREEN_W, 58, 0x18E6);
      b.fillRect(0, 26, SCREEN_W, 2, ORANGE);
      b.fillRect(0, 82, SCREEN_W, 2, ORANGE);
      this.centerText(b, F.font_title, 30, 'ZAJKO RUN', ORANGE, BLACK);
      this.centerText(b, F.font_small, 66, 'Košice  →  Bratislava', WHITE, BLACK);
      const nc = this.custom_.length;
      if (this.sel_ < 0) {
        // niveau de l'utilisateur : < Vlastná 1/3 · nom >, ou pourquoi son fichier ne va pas
        const c = this.custom_[-1 - this.sel_], l = -this.sel_ < nc ? '‹' : ' ';
        b.fillRect(0, 88, SCREEN_W, 16, 0x18E6);
        this.centerText(b, F.font_small, 89, c.def ? `${l}  Vlastná ${-this.sel_}/${nc} · ${c.def.name}  ›` : `${l}  ${c.file} : ${c.error}  ›`,
          c.def ? YELLOW : ORANGE, BLACK);
      } else if (this.save_.unlocked > 1 || nc) {
        // choix du niveau : < SVET 1-2 · Slovensky raj >
        const sel = this.sel_;
        const s = `${sel > -nc ? '‹' : ' '}  SVET ${(sel >> 1) + 1}-${sel % 2 + 1} · ${this.ALL_LEVELS[sel].name}  ${sel + 1 < this.save_.unlocked ? '›' : ' '}`;
        b.fillRect(0, 88, SCREEN_W, 16, 0x18E6);
        this.centerText(b, F.font_small, 89, s, YELLOW, BLACK);
      }
      if (((frame_ / 30) | 0) % 2 === 0) this.centerText(b, F.font_big, 108, 'Stlač START', WHITE, BLACK);
      {   // haut / bas : la difficulté
        const ho = this.hardOpen(this.sel_);
        b.fillRect(52, 134, 216, 16, 0x18E6);
        b.text(F.font_small, 58, 135, 'Ľahké', this.easy_ ? YELLOW : 0x8410, BLACK);
        b.text(F.font_small, 128, 135, 'Normálne', !this.easy_ && !this.hard_ ? YELLOW : 0x8410, BLACK);
        b.text(F.font_small, 218, 135, 'Ťažké', this.hard_ ? YELLOW : ho ? 0x8410 : 0x4208, BLACK);
      }
      if (this.sel_ >= 0 && this.sel_ < MAX_SAVED && (this.save_.proofs >> this.sel_ & 1)) b.frame(A.spr_dokaz, this.sel_ % A.spr_dokaz.cols, 8, 88);
      b.fillRect(0, SCREEN_H - 14, SCREEN_W, 14, 0x18E6);
      this.centerText(b, F.font_small, SCREEN_H - 13, 'Slovingo · Zajko Friends', 0xBDF7, -1);
      if (this.volumeShow_) this.drawOverlay(b);
    }

    drawOverlay(b) {
      const A = this.A, F = A.fonts, frame_ = this.frame_, lvl = this.lvl_, save = this.save_;
      let s;
      switch (this.state_) {
        case S_INTRO: {
          if (this.respawn_) {
            // retour au point de passage : juste les vies
            b.fillRect(110, 100, 100, 36, DARKBLUE);
            b.frame(A.spr_hud, 3, 140, 113);
            b.text(F.font_big, 154, 106, `×${this.lives_}`, WHITE, BLACK);
            break;
          }
          const m = this.hard_ ? 1 : 0;
          const rec = !this.easy_ && !this.custom() && this.levelIndex_ < MAX_SAVED && save.bestTime[m][this.levelIndex_];
          b.fillRect(0, 70, SCREEN_W, rec ? 112 : 96, DARKBLUE);
          b.fillRect(0, 70, SCREEN_W, 2, ORANGE);
          b.fillRect(0, rec ? 180 : 164, SCREEN_W, 2, ORANGE);
          this.centerText(b, F.font_small, 78, `${this.custom() ? 'VLASTNÁ ÚROVEŇ' : `SVET ${(this.levelIndex_ >> 1) + 1}-${this.levelIndex_ % 2 + 1}`}${this.hard_ ? ' · ŤAŽKÉ' : this.easy_ ? ' · ĽAHKÉ' : ''}`, YELLOW, BLACK);
          this.centerText(b, F.font_title, 92, lvl.def.name, WHITE, BLACK);
          this.centerText(b, F.font_small, 128, lvl.def.subtitle, 0xBDF7, BLACK);
          b.frame(A.spr_hud, 3, 140, 148);
          b.text(F.font_small, 152, 145, `×${this.lives_}`, WHITE, BLACK);
          if (rec) {
            const bt = save.bestTime[m][this.levelIndex_];
            s = `Rekord  ${(bt / 60) | 0}:${String(bt % 60).padStart(2, '0')}  ·  medovníky : ${save.bestHearts[m][this.levelIndex_]}`;
            this.centerText(b, F.font_small, 163, s, YELLOW, BLACK);
          }
          break;
        }
        case S_PAUSE:
          b.fillRect(80, 80, 160, 80, DARKBLUE);
          b.fillRect(80, 80, 160, 2, ORANGE);
          this.centerText(b, F.font_big, 88, 'PAUZA', WHITE, BLACK);
          this.centerText(b, F.font_small, 118, 'START  pokračovať', 0xBDF7, -1);
          this.centerText(b, F.font_small, 134, 'SELECT  koniec', 0xBDF7, -1);
          break;
        case S_GAMEOVER:
          b.fillRect(0, 90, SCREEN_W, 60, DARKBLUE);
          this.centerText(b, F.font_title, 96, 'KONIEC HRY', WHITE, BLACK);
          if (this.stateTime_ > 90) this.centerText(b, F.font_small, 132, 'Stlač START', 0xBDF7, -1);
          break;
        case S_CLEAR: {
          // bulle d'Andrea
          if (this.stateTime_ > 40) {
            for (let i = 0; i < this.nent_; i++) {
              const e = this.ent_[i];
              if (e.type !== E_GOAL) continue;
              // la bulle sort de la bouche de pan Orol, ou d'Andrea a l'arret de tram
              let ax = Math.trunc(e.x) - Math.trunc(this.camX_) + (lvl.def.npc ? 44 : 36);
              let ay = Math.trunc(e.y) - Math.trunc(this.camY_) - 26;
              const hint = lvl.def.hint;
              const w = textWidth(F.font_small, hint) + 12;
              let bx = ax - ((w / 2) | 0);
              if (bx + w > SCREEN_W - 4) bx = SCREEN_W - 4 - w;
              if (this.train_) {   // sur le train, la bulle est a gauche des personnages
                bx = Math.trunc(this.p_.x) - Math.trunc(this.camX_) - w - 34;
                if (bx < 4) bx = 4;
                ay = Math.trunc(this.p_.y) - Math.trunc(this.camY_) + 18;
                ax = bx + w - 8;
              }
              const feet = Math.trunc(e.y) - Math.trunc(this.camY_) + 48;
              const below = !this.train_ && feet + 26 <= SCREEN_H;   // sous les pieds : le panneau des resultats ne la cache pas
              if (below) ay = feet + 7;
              b.fillRect(bx, ay, w, 18, WHITE);
              b.fillRect(bx - 1, ay + 1, 1, 16, WHITE);
              b.fillRect(bx + w, ay + 1, 1, 16, WHITE);
              b.fillRect(ax - 3, below ? ay - 2 : ay + 18, 7, 2, WHITE);
              b.fillRect(ax - 1, below ? ay - 4 : ay + 20, 3, 2, WHITE);
              b.text(F.font_small, bx + 6, ay + 3, hint, DARKBLUE, -1);
            }
          }
          if (this.stateTime_ > 90) {
            const total = lvl.nsecrets + lvl.nhidden;
            const hasProof = lvl.spawns.some((q) => q.kind === 'D');   // ce niveau a-t-il une piece a conviction ?
            const flock = lvl.spawns.filter((q) => q.kind === 'd').length;   // des canetons a ramener ?
            const y = 90 + (total > 0 ? 14 : 0) + (flock ? 14 : 0) + (hasProof ? 14 : 0);
            b.fillRect(60, 30, 200, y - 13, DARKBLUE);
            b.fillRect(60, 30, 200, 2, ORANGE);
            this.centerText(b, F.font_big, 36, 'Výborne!', YELLOW, BLACK);
            this.centerText(b, F.font_small, 62, `Medovníky : ${this.levelHearts_}`, WHITE, -1);
            const secs = (this.levelTime_ / 60) | 0;
            const gold = lvl.def.gold > 0 && secs <= lvl.def.gold;
            this.centerText(b, F.font_small, 76, `Čas : ${clock(secs)}${gold ? ' · zlatý čas!' : ''}`, gold ? YELLOW : WHITE, -1);
            if (total > 0) {
              this.centerText(b, F.font_small, 90, `Tajomstvá : ${this.secretsFound_}/${total}`,
                this.secretsFound_ === total ? YELLOW : WHITE, -1);
            }
            if (flock)
              this.centerText(b, F.font_small, y - (hasProof ? 28 : 14), `Káčatká : ${this.ducks_}/${flock}`, this.ducks_ === flock ? YELLOW : WHITE, -1);
            if (hasProof)
              this.centerText(b, F.font_small, y - 14, this.proof_ ? 'Dôkaz : áno' : 'Dôkaz : nie', this.proof_ ? YELLOW : WHITE, -1);
            if (this.stateTime_ > 150 && ((frame_ / 30) | 0) % 2 === 0)
              this.centerText(b, F.font_small, y, 'Stlač A', 0xBDF7, -1);
          }
          break;
        }
        case S_END:
          b.fillRect(0, 60, SCREEN_W, 110, DARKBLUE);
          this.centerText(b, F.font_big, 70, 'Pokračovanie nabudúce…', WHITE, BLACK);
          this.centerText(b, F.font_small, 100, `Ďalšia zastávka : ${lvl.def.next}`, 0xBDF7, -1);
          this.centerText(b, F.font_small, 120, `Medovníky : ${this.hearts_}`, YELLOW, -1);
          if (this.stateTime_ > 90) this.centerText(b, F.font_small, 146, 'Stlač START', WHITE, -1);
          break;
        default:
          break;
      }
      if (this.volumeShow_ > 0) {
        b.fillRect(100, 200, 120, 24, DARKBLUE);
        b.text(F.font_small, 108, 206, 'Hlasitosť', WHITE, -1);
        for (let i = 0; i < 4; i++) b.fillRect(170 + i * 10, 208, 7, 8, i < this.audio_.volume() ? YELLOW : 0x4208);
      }
    }
  }

  Game.PW = 14; Game.PH = 38;      // boite de collision du renard
  Game.MAX_ENT = 280;
  Game.TRAIL_LEN = 64; Game.TRAIL_DELAY = 10;
  Game.REVIVE_FRAMES = 360;        // 6 s avant le retour du personnage tombe

  Object.assign(R, {
    Game, SaveData, S_TITLE, S_INTRO, S_PLAY, S_PAUSE, S_DYING, S_CLEAR, S_GAMEOVER, S_END,
    E_NONE, E_HEART, E_PIGEON, E_WASP, E_TRAM, E_PLATFORM, E_DIVER, E_SCOOTER, E_SCOOTSPAWN, E_WIND, E_UPDRAFT, E_FLOW,
  });
})(globalThis);
