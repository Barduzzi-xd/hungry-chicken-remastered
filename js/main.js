(async function() {
  let lastTime = 0;
  let canvas, ctx;

  function init() {
    canvas = document.getElementById('game');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'game';
      document.body.appendChild(canvas);
    }
    HC.Renderer.init(canvas);
    ctx = HC.Renderer.ctx;
    HC.Input.clearFrame();

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        const scene = HC.Scenes.getCurrentScene();
        if (scene === 'game' && HC.Game.isRunning()) HC.Game.togglePause();
      }
    });

    canvas.addEventListener('click', e => {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
      const my = (e.clientY - rect.top) * (canvas.height / rect.height);
      handleClick(mx, my);
    });

    canvas.addEventListener('touchstart', e => {
      e.preventDefault();
      const t = e.touches[0];
      const rect = canvas.getBoundingClientRect();
      const mx = (t.clientX - rect.left) * (canvas.width / rect.width);
      const my = (t.clientY - rect.top) * (canvas.height / rect.height);
      handleClick(mx, my);
    }, { passive: false });

    // Service worker disabled during development to avoid stale cache issues
    // if ('serviceWorker' in navigator) {
    //   navigator.serviceWorker.register('sw.js').catch(() => {});
    // }

    loop(0);
  }

  function handleClick(mx, my) {
    const scene = HC.Scenes.getCurrentScene();
    HC.Audio.resume();

    if (HC.Scenes.promptUsername) {
      return;
    }

    if (scene === 'splash') { HC.Scenes.handleSplashClick(); return; }

    if (scene === 'game') {
      if (HC.Game.isGameOver()) {
        if (HC.Scenes.handleGameOverClick(mx, my)) return;
      }
      if (HC.Game.isPaused()) {
        if (HC.Game.handlePauseMenuClick(mx, my)) return;
      }
      if (HC.Game.isRunning() && !HC.Game.isPaused() && !HC.Game.isGameOver()) {
        if (HC.Game.handlePauseClick(mx, my)) return;
      }
      return;
    }

    const stats = HC.Storage.load() || HC.Storage.getDefaultStats();
    if (scene === 'menu') { HC.Scenes.handleMenuClick(mx, my, stats); return; }
    if (scene === 'settings') { HC.Scenes.handleSettingsClick(mx, my, stats); return; }
    if (scene === 'about') { HC.Scenes.handleAboutClick(mx, my); return; }
    if (scene === 'statistics') { HC.Scenes.handleStatsClick(mx, my); return; }
  }

  function loop(time) {
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    update(dt);
    render();
    HC.Input.clearFrame();
    requestAnimationFrame(loop);
  }

  function updateUsernamePrompt() {
    const overlay = document.getElementById('prompt-overlay');
    if (HC.Scenes.promptUsername) {
      if (!overlay) {
        const div = document.createElement('div');
        div.id = 'prompt-overlay';
        div.innerHTML = `
          <div class="prompt-box">
            <p>Enter your username:</p>
            <input type="text" id="username-input" maxlength="20" placeholder="Player" autofocus>
            <button id="username-ok">OK</button>
          </div>
        `;
        document.body.appendChild(div);
        document.getElementById('username-ok').onclick = () => {
          const val = document.getElementById('username-input').value.trim() || 'Player';
          const stats = HC.Storage.load() || HC.Storage.getDefaultStats();
          stats.username = val;
          stats.firstLaunch = false;
          HC.Storage.save(stats);
          HC.Scenes.promptUsername = false;
          if (HC.Scenes.promptCallback) HC.Scenes.promptCallback();
          document.body.removeChild(div);
        };
        document.getElementById('username-input').addEventListener('keydown', e => {
          if (e.key === 'Enter') document.getElementById('username-ok').click();
        });
        setTimeout(() => {
          const inp = document.getElementById('username-input');
          if (inp) inp.focus();
        }, 100);
      }
    } else {
      if (overlay && overlay.parentNode) document.body.removeChild(overlay);
    }
  }

  function update(dt) {
    updateUsernamePrompt();
    const scene = HC.Scenes.getCurrentScene();
    if (scene === 'splash') { HC.Scenes.splashUpdate(dt); return; }
    if (scene === 'menu') { HC.Scenes.menuUpdate(dt); return; }
    if (scene === 'settings') { HC.Scenes.settingsUpdate(); return; }
    if (scene === 'about') { HC.Scenes.aboutUpdate(); return; }
    if (scene === 'statistics') {
      const stats = HC.Storage.load() || HC.Storage.getDefaultStats();
      HC.Scenes.statsUpdate(stats);
      return;
    }
    if (scene === 'game') {
      if (!HC.Game.isRunning()) {
        HC.Audio.playBGM();
        HC.Game.reset();
      }
      HC.Game.update(dt);
      return;
    }
  }

  function render() {
    HC.Renderer.clear();
    const scene = HC.Scenes.getCurrentScene();
    if (scene === 'splash') { HC.Scenes.splashRender(); return; }
    if (scene === 'menu') { HC.Scenes.menuRender(); return; }
    if (scene === 'settings') { HC.Scenes.settingsRender(); return; }
    if (scene === 'about') { HC.Scenes.aboutRender(); return; }
    if (scene === 'statistics') {
      const stats = HC.Storage.load() || HC.Storage.getDefaultStats();
      HC.Scenes.statsRender(stats);
      return;
    }
    if (scene === 'game') {
      if (HC.Game.isGameOver()) {
        HC.Game.render();
        const s = HC.Game.stats;
        HC.Scenes.gameOverRender(s, HC.Game.getScore(), HC.Game.getLevel(), HC.Game.getEggs());
      } else {
        HC.Game.render();
      }
      return;
    }
  }

  async function boot() {
    console.log('Hungry Chicken Remastered v' + HC.VERSION);
    await HC.Audio.init();
    await HC.Sprites.load();
    const stats = HC.Storage.load() || HC.Storage.getDefaultStats();
    HC.Scenes.settingsMusicVol = HC.Audio.getMusicVolume();
    HC.Scenes.settingsSFXVol = HC.Audio.getSFXVolume();
    init();
  }

  boot();
})();
