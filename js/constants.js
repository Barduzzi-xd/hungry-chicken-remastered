const HC = {};
HC.VERSION = '1.0.7';
HC.CANVAS_W = 480;
HC.CANVAS_H = 800;
HC.FPS = 60;

HC.PATHS = {
  BG: 'res/drawable-anydpi/bg.png',
  EGG: 'res/drawable-anydpi/egg.png',
  AXE: 'res/drawable-anydpi/axe.png',
  TURBO: 'res/drawable-anydpi/turbo.png',
  CHICKEN1: 'res/drawable-anydpi/chicken1.png',
  CHICKEN2: 'res/drawable-anydpi/chicken2.png',
  CHICKEN3: 'res/drawable-anydpi/chicken3.png',
  TITLE: 'res/misc/title.png',
  SPLASH: 'res/misc/splash.png',
  LOLZ: 'res/misc/lolz.png',
  PUTREFACTION: 'res/misc/putrefaction.png',
  BGM: 'raw/bgm.ogg',
  PAIN: 'raw/pain.ogg',
  POSITIVE: 'raw/positive.ogg',
  EGG_SFX: 'raw/egg.ogg'
};

HC.CHICKEN = { W: 80, H: 80, X: 70 };
HC.EGG = { W: 40, H: 50 };
HC.AXE = { W: 50, H: 32, HITBOX_INSET: 8 };
HC.TURBO = { W: 36, H: 48 };

HC.JUMP_FORCE = -150;
HC.GRAVITY = 150;
HC.GRAVITY_PER_LEVEL = 0.05;
HC.FALL_DELAY = 0.18;
HC.BASE_SPEED = 140;
HC.LEVEL_INTERVAL = 500;
HC.SPEED_PER_LEVEL = 8;
HC.EGG_BASE = 10;
HC.EGG_PER_LEVEL = 1;
HC.EGG_MAX = 30;
HC.SPAWN_INTERVAL_BASE = 1.2;
HC.SPAWN_INTERVAL_MIN = 0.45;
HC.SPAWN_INTERVAL_DECAY = 0.01;
HC.STARTING_LIVES = 3;
HC.MAX_LIVES = 5;
HC.TURBO_DURATION = 3;
HC.TURBO_MULT = 2;
HC.AXE_RATIO_BASE = 0.35;
HC.AXE_RATIO_MAX = 0.7;
HC.AXE_RATIO_PER_LEVEL = 0.005;
