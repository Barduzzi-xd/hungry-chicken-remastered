HC.Game = (() => {
  let running = false;
  let paused = false;
  let chicken, bg;
  let objects = [];
  let score = 0;
  let level = 0;
  let lives = HC.STARTING_LIVES;
  let totalEggsInRun = 0;
  let speed = HC.BASE_SPEED;
  let spawnTimer = 0;
  let spawnInterval = HC.SPAWN_INTERVAL_BASE;
  let turboTimer = 0;
  let levelUpFlash = 0;
  let gameOver = false;
  let stats = {};
  let saved = false;
  let passiveScoreTimer = 0;

  const R = HC.Renderer;
  const Entities = HC.Entities;

  function reset() {
    chicken = new Entities.Chicken();
    bg = new Entities.Background();
    objects = [];
    score = 0;
    level = 0;
    lives = HC.STARTING_LIVES;
    totalEggsInRun = 0;
    speed = HC.BASE_SPEED;
    spawnTimer = 0;
    spawnInterval = HC.SPAWN_INTERVAL_BASE;
    turboTimer = 0;
    levelUpFlash = 0;
    gameOver = false;
    paused = false;
    saved = false;
    passiveScoreTimer = 0;
    stats = HC.Storage.load() || HC.Storage.getDefaultStats();
    running = true;
  }

  function stop() {
    running = false;
    paused = false;
    HC.Audio.stopBGM();
  }

  function togglePause() {
    if (gameOver) return;
    paused = !paused;
  }

  function isPaused() { return paused; }
  function isRunning() { return running; }
  function isGameOver() { return gameOver; }
  function getScore() { return score; }
  function getLevel() { return level; }
  function getLives() { return lives; }
  function getEggs() { return totalEggsInRun; }
  function getBgOffset() { return bg ? bg.getOffset() : 0; }
  function getTurboFraction() { return turboTimer > 0 ? turboTimer / HC.TURBO_DURATION : 0; }
  function getLevelUpFlash() { return levelUpFlash; }

  function spawnObject() {
    const effectiveSpeed = turboTimer > 0 ? speed * HC.TURBO_MULT : speed;
    const axeRatio = Math.min(HC.AXE_RATIO_MAX, HC.AXE_RATIO_BASE + level * HC.AXE_RATIO_PER_LEVEL);
    const margin = 40;
    const y = margin + Math.random() * (HC.CANVAS_H - 2 * margin - 60);
    const roll = Math.random();
    let type;
    if (roll < 0.03 && turboTimer <= 0) {
      type = 'turbo';
    } else if (roll < axeRatio) {
      type = 'axe';
    } else {
      type = 'egg';
    }
    objects.push(new Entities.FallingObject(type, y, effectiveSpeed));
  }

  function onLevelUp() {
    level++;
    levelUpFlash = 1.5;
    speed = HC.BASE_SPEED + level * HC.SPEED_PER_LEVEL;
    spawnInterval = Math.max(HC.SPAWN_INTERVAL_MIN, HC.SPAWN_INTERVAL_BASE - level * HC.SPAWN_INTERVAL_DECAY);
    if (lives < HC.MAX_LIVES) lives++;
  }

  function update(dt) {
    if (!running || paused || gameOver) return;
    if (!chicken) return;

    const gravity = HC.GRAVITY * (1 + level * HC.GRAVITY_PER_LEVEL);
    if (HC.Input.isJump()) {
      chicken.noInputTimer = 0;
      if (HC.Input.justJump()) {
        chicken.vy = HC.JUMP_FORCE;
      }
    } else {
      chicken.noInputTimer += dt;
      if (chicken.noInputTimer >= HC.FALL_DELAY) {
        chicken.vy += gravity * dt;
      }
    }

    chicken.update(dt);

    passiveScoreTimer += dt;
    while (passiveScoreTimer >= 0.5) {
      passiveScoreTimer -= 0.5;
      score++;
      if (score >= (level + 1) * HC.LEVEL_INTERVAL) onLevelUp();
    }

    if (turboTimer > 0) {
      turboTimer -= dt;
      if (turboTimer < 0) turboTimer = 0;
    }

    const currentSpeed = turboTimer > 0 ? speed * HC.TURBO_MULT : speed;
    bg.update(dt, currentSpeed);

    spawnTimer += dt;
    if (spawnTimer >= spawnInterval) {
      spawnTimer = 0;
      spawnObject();
    }

    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      obj.speed = currentSpeed;
      obj.update(dt);
      if (!obj.alive) { objects.splice(i, 1); continue; }
      if (Entities.rectsOverlap(chicken.rect, obj.hitRect)) {
        if (obj.type === 'egg') {
          const eggValue = Math.min(HC.EGG_MAX, HC.EGG_BASE + level * HC.EGG_PER_LEVEL);
          score += eggValue;
          totalEggsInRun++;
          HC.Audio.playEgg();
          objects.splice(i, 1);
          if (score >= (level + 1) * HC.LEVEL_INTERVAL) onLevelUp();
        } else if (obj.type === 'axe') {
          lives--;
          HC.Audio.playPain();
          objects.splice(i, 1);
          if (lives <= 0) {
            gameOver = true;
            saveStats();
          }
        } else if (obj.type === 'turbo') {
          turboTimer = HC.TURBO_DURATION;
          HC.Audio.playPositive();
          objects.splice(i, 1);
        }
      }
    }

    if (levelUpFlash > 0) levelUpFlash -= dt;
  }

  function saveStats() {
    if (saved) return;
    saved = true;
    stats = HC.Storage.load() || HC.Storage.getDefaultStats();
    stats.lastScore = score;
    stats.lastLevel = level;
    stats.lastEggs = totalEggsInRun;
    if (score > stats.highScore) stats.highScore = score;
    if (level > stats.maxLevel) stats.maxLevel = level;
    if (totalEggsInRun > stats.recordEggs) stats.recordEggs = totalEggsInRun;
    stats.totalEggs = (stats.totalEggs || 0) + totalEggsInRun;
    stats.firstLaunch = false;
    HC.Storage.save(stats);
  }

  function render() {
    if (!running) return;
    if (!chicken) return;
    R.drawBackground(bg.getOffset());
    for (const obj of objects) R.drawObject(obj);
    R.drawChicken(chicken);
    if (levelUpFlash > 0) {
      const a = Math.min(1, levelUpFlash / 0.5);
      R.ctx.fillStyle = `rgba(255,255,0,${a * 0.3})`;
      R.ctx.fillRect(0, 0, HC.CANVAS_W, HC.CANVAS_H);
      R.drawText('LEVEL ' + level, HC.CANVAS_W/2, HC.CANVAS_H/2 - 20, 48, '#ffff00', 'center', 'middle');
    }
    R.drawText('SCORE: ' + score, 10, 10, 18, '#fff', 'left', 'top');
    if (turboTimer > 0) {
      R.drawText('TURBO', 10, 32, 14, '#ff4444', 'left', 'top');
      R.drawTurboBar(65, 34, 100, 12, getTurboFraction());
    }
    R.drawText('[ PAUSE ]', HC.CANVAS_W - 10, 10, 14, '#aaa', 'right', 'top');
    R.drawText('\u2764 ' + lives, HC.CANVAS_W - 80, 12, 18, '#ff3333', 'right', 'top');
    if (paused) {
      R.drawBlurOverlay(0.6);
      R.drawText('GAME PAUSED', HC.CANVAS_W/2, 200, 36, '#ffcc00', 'center', 'middle');
      R.drawButton('Resume', HC.CANVAS_W/2 - 110, 280, 220, 44);
      R.drawButton('Quit', HC.CANVAS_W/2 - 110, 340, 220, 44);
    }
  }

  function handlePauseClick(mx, my) {
    if (gameOver) return false;
    if (R.isInsideRect(mx, my, { x: HC.CANVAS_W - 110, y: 6, w: 100, h: 24 })) {
      togglePause();
      return true;
    }
    return false;
  }

  function handlePauseMenuClick(mx, my) {
    if (!paused || gameOver) return false;
    if (R.isInsideRect(mx, my, { x: HC.CANVAS_W/2 - 110, y: 280, w: 220, h: 44 })) {
      paused = false;
      return true;
    }
    if (R.isInsideRect(mx, my, { x: HC.CANVAS_W/2 - 110, y: 340, w: 220, h: 44 })) {
      if (confirm('Are you sure you want to surrender? Your score will be saved.')) {
        saveStats();
        paused = false;
        gameOver = true;
        stop();
        HC.Scenes.setCurrentScene('menu');
        return true;
      }
    }
    return false;
  }

  return { reset, stop, update, render, togglePause, isPaused, isRunning, isGameOver,
           getScore, getLevel, getLives, getEggs, getBgOffset, getTurboFraction,
           getLevelUpFlash, handlePauseClick, handlePauseMenuClick,
           get stats() { return stats; }, getObjects: () => objects };
})();
