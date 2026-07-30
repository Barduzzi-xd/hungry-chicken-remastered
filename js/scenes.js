HC.Scenes = (() => {
  let currentScene = 'splash';
  let nextScene = null;
  let transitionAlpha = 1;
  let transitioning = false;
  let splashTimer = 0;
  let menuButtons = [];
  let subButtons = [];
  let settingsMusicVol = 0.5;
  let settingsSFXVol = 0.7;
  let promptUsername = false;
  let promptCallback = null;
  let promptValue = '';

  const R = HC.Renderer;
  const CW = HC.CANVAS_W;
  const CH = HC.CANVAS_H;

  function setScene(name) {
    currentScene = name;
  }

  function splashUpdate(dt) {
    splashTimer += dt;
    if (splashTimer > 3.5) setScene('menu');
  }

  function splashRender() {
    R.clear();
    const img = HC.Sprites.get('splash');
    if (img) {
      const scale = Math.min(CW / img.width, CH / img.height);
      const sw = img.width * scale;
      const sh = img.height * scale;
      R.drawScaled(img, (CW - sw) / 2, (CH - sh) / 2, sw, sh);
    } else {
      R.drawText('Hungry Chicken', CW/2, CH/2 - 40, 36, '#fff', 'center', 'middle');
    }
    let alpha = 0;
    if (splashTimer < 0.8) {
      alpha = 1 - splashTimer / 0.8;
    } else if (splashTimer > 2.5) {
      alpha = (splashTimer - 2.5) / 1.0;
    }
    if (alpha > 0) {
      R.ctx.fillStyle = `rgba(0,0,0,${alpha})`;
      R.ctx.fillRect(0, 0, CW, CH);
    }
  }

  function menuUpdate(dt) {
    menuButtons = [];
    const bw = 220, bh = 44, startY = 180, gap = 56;
    const labels = ['Play', 'Settings', 'Statistics', 'About', 'Exit'];
    for (let i = 0; i < labels.length; i++) {
      menuButtons.push({ label: labels[i], x: CW/2 - bw/2, y: startY + i * gap, w: bw, h: bh, action: labels[i].toLowerCase() });
    }
  }

  function menuRender() {
    R.drawBackground(HC.Game ? HC.Game.getBgOffset() : 0);
    R.drawBlurOverlay(0.55);
    const title = HC.Sprites.get('title');
    if (title) {
      const tw = 320, th = tw * title.height / title.width;
      R.drawCentered(title, CW/2, 80, tw, th);
    } else {
      R.drawText('HUNGRY CHICKEN', CW/2, 60, 40, '#ffcc00', 'center', 'top');
    }
    for (const b of menuButtons) {
      R.drawButton(b.label, b.x, b.y, b.w, b.h);
    }
    R.drawText('Copyright 2011 Lolz Studios  |  Copyright 2026 Putrefaction Studios', CW/2, CH - 20, 12, '#888', 'center', 'bottom');
  }

  function settingsUpdate() {
    const bw = 260, bh = 40, cx = CW/2 - bw/2;
    subButtons = [];
    let y = 100;
    subButtons.push({ type: 'slider-music', label: 'Music', x: cx, y, w: bw, h: bh });
    y += 60;
    subButtons.push({ type: 'slider-sfx', label: 'Sound', x: cx, y, w: bw, h: bh });
    y += 70;
    subButtons.push({ type: 'export', label: 'Export Save File', x: cx, y, w: bw, h: bh });
    y += 50;
    subButtons.push({ type: 'import', label: 'Import Save File', x: cx, y, w: bw, h: bh });
    y += 50;
    subButtons.push({ type: 'reset', label: 'Reset Progress', x: cx, y, w: bw, h: bh });
    y += 60;
    subButtons.push({ type: 'close', label: 'Close', x: cx, y, w: bw, h: bh });
  }

  function settingsRender() {
    R.drawBackground(HC.Game ? HC.Game.getBgOffset() : 0);
    R.drawBlurOverlay(0.6);
    R.drawText('Settings', CW/2, 30, 30, '#ffcc00', 'center', 'top');
    for (const b of subButtons) {
      if (b.type === 'slider-music') {
        R.drawText('Music', b.x, b.y, 18, '#fff', 'left', 'top');
        const s = 80;
        R.drawTurboBar(b.x + 100, b.y + 4, 150, 14, settingsMusicVol);
        R.drawText(Math.round(settingsMusicVol * 100) + '%', b.x + 255, b.y, 14, '#ccc', 'left', 'top');
      } else if (b.type === 'slider-sfx') {
        R.drawText('Sound', b.x, b.y, 18, '#fff', 'left', 'top');
        R.drawTurboBar(b.x + 100, b.y + 4, 150, 14, settingsSFXVol);
        R.drawText(Math.round(settingsSFXVol * 100) + '%', b.x + 255, b.y, 14, '#ccc', 'left', 'top');
      } else {
        R.drawButton(b.label, b.x, b.y, b.w, b.h);
      }
    }
  }

  function aboutUpdate() {
    subButtons = [];
    subButtons.push({ type: 'close', label: 'Close', x: CW/2 - 110, y: CH - 70, w: 220, h: 44 });
  }

  function aboutRender() {
    R.drawBackground(HC.Game ? HC.Game.getBgOffset() : 0);
    R.drawBlurOverlay(0.6);
    const lines = [
      'Copyright 2011 Lolz Studios, all rights reserved.',
      'Remastered game: Copyright by Putrefaction Studios, all rights reserved.',
      '',
      'This game is a tribute to the original Hungry Chicken game',
      'developed by Lolz Studios for older Symbian devices. Its only',
      'goal is to make the game playable on as many platforms as',
      'possible while improving its quality. It is not meant to',
      'deliberately copy or act as an original game.',
      '',
      'Some assets have been upscaled with AI.'
    ];
    let y = 50;
    for (const line of lines) {
      R.drawText(line, CW/2, y, 15, line ? '#ddd' : 'transparent', 'center', 'top');
      y += line ? 22 : 12;
    }
    y += 10;
    const lolz = HC.Sprites.get('lolz');
    const putr = HC.Sprites.get('putrefaction');
    if (lolz) {
      const lw = 260, lh = lw * lolz.height / lolz.width;
      R.drawCentered(lolz, CW/2, y + lh/2, lw, lh);
      y += lh + 30;
    }
    if (putr) {
      const pw = 200, ph = pw * putr.height / putr.width;
      R.drawCentered(putr, CW/2, y + ph/2, pw, ph);
      y += ph + 30;
    }
    for (const b of subButtons) {
      R.drawButton(b.label, b.x, b.y, b.w, b.h);
    }
  }

  function statsUpdate(stats) {
    subButtons = [];
    subButtons.push({ type: 'close', label: 'Close', x: CW/2 - 110, y: CH - 70, w: 220, h: 44 });
  }

  function statsRender(stats) {
    R.drawBackground(HC.Game ? HC.Game.getBgOffset() : 0);
    R.drawBlurOverlay(0.6);
    R.drawText('Statistics', CW/2, 20, 28, '#ffcc00', 'center', 'top');
    const s = stats || HC.Storage.getDefaultStats();
    const lines = [
      ['Player', s.username || '(not set)'],
      ['', ''],
      ['Best Score', s.highScore.toString()],
      ['Max Level', s.maxLevel.toString()],
      ['Total Eggs', s.totalEggs.toString()],
      ['Record Eggs', s.recordEggs.toString()],
      ['', ''],
      ['Last Score', s.lastScore.toString()],
      ['Last Level', s.lastLevel.toString()],
      ['Last Eggs', s.lastEggs.toString()]
    ];
    let y = 65;
    for (const [label, val] of lines) {
      if (!label) { y += 10; continue; }
      R.drawText(label + ':', CW/2 - 100, y, 16, '#aaa', 'right', 'top');
      R.drawText(val, CW/2 - 90, y, 16, '#fff', 'left', 'top');
      y += 24;
    }
    for (const b of subButtons) {
      R.drawButton(b.label, b.x, b.y, b.w, b.h);
    }
  }

  function gameOverRender(stats, score, level, eggs) {
    R.drawBlurOverlay(0.7);
    R.drawText('GAME OVER', CW/2, 120, 48, '#ff4444', 'center', 'middle');
    const lines = [
      ['Score', score.toString()],
      ['Level', level.toString()],
      ['Eggs Collected', eggs.toString()]
    ];
    let y = 200;
    for (const [label, val] of lines) {
      R.drawText(label + ':  ' + val, CW/2, y, 22, '#fff', 'center', 'top');
      y += 34;
    }
    if (stats) {
      R.drawText('High Score: ' + stats.highScore, CW/2, y + 10, 16, '#aaa', 'center', 'top');
    }
    const bw = 200, bh = 44;
    R.drawButton('Play Again', CW/2 - bw/2, 360, bw, bh);
    R.drawButton('Main Menu', CW/2 - bw/2, 415, bw, bh);
  }

  function handleSplashClick() {
    if (splashTimer > 1) setScene('menu');
  }

  function handleMenuClick(mx, my, stats) {
    for (const b of menuButtons) {
      if (R.isInsideRect(mx, my, b)) {
        if (b.action === 'play') {
          if (!stats || stats.firstLaunch) {
            promptUsername = true;
            promptValue = '';
            promptCallback = () => { setScene('game'); };
            return;
          }
          setScene('game');
          return;
        }
        if (b.action === 'settings') { currentScene = 'settings'; return; }
        if (b.action === 'statistics') { currentScene = 'statistics'; return; }
        if (b.action === 'about') { currentScene = 'about'; return; }
        if (b.action === 'exit') { /* no-op in PWA */ return; }
      }
    }
  }

  function handleSettingsClick(mx, my, stats) {
    for (const b of subButtons) {
      if (b.type === 'close' && R.isInsideRect(mx, my, b)) { currentScene = 'menu'; return; }
      if (b.type === 'export' && R.isInsideRect(mx, my, b)) {
        const data = HC.Storage.exportSave();
        if (data) {
          const blob = new Blob([data], { type: 'text/plain' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'playerdata.sav';
          a.click();
          URL.revokeObjectURL(a.href);
        }
        return;
      }
      if (b.type === 'import' && R.isInsideRect(mx, my, b)) {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.sav';
        inp.onchange = e => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            const b64 = ev.target.result.split(',')[1] || ev.target.result;
            if (HC.Storage.importSave(b64)) alert('Save imported!');
            else alert('Invalid save file.');
          };
          reader.readAsDataURL(file);
        };
        inp.click();
        return;
      }
      if (b.type === 'reset' && R.isInsideRect(mx, my, b)) {
        if (confirm('Reset all progress?')) {
          HC.Storage.remove();
          alert('Progress reset.');
        }
        return;
      }
    }
    if (R.isInsideRect(mx, my, { x: 180, y: 104, w: 150, h: 14 })) settingsMusicVol = Math.max(0, Math.min(1, (mx - 180) / 150));
    if (R.isInsideRect(mx, my, { x: 180, y: 164, w: 150, h: 14 })) settingsSFXVol = Math.max(0, Math.min(1, (mx - 180) / 150));
    HC.Audio.setMusicVolume(settingsMusicVol);
    HC.Audio.setSFXVolume(settingsSFXVol);
  }

  function handleAboutClick(mx, my) {
    for (const b of subButtons) {
      if (b.type === 'close' && R.isInsideRect(mx, my, b)) { currentScene = 'menu'; return; }
    }
  }

  function handleStatsClick(mx, my) {
    for (const b of subButtons) {
      if (b.type === 'close' && R.isInsideRect(mx, my, b)) { currentScene = 'menu'; return; }
    }
  }

  function handleGameOverClick(mx, my) {
    if (R.isInsideRect(mx, my, { x: CW/2 - 100, y: 360, w: 200, h: 44 })) {
      currentScene = 'game';
      HC.Game.reset();
      return true;
    }
    if (R.isInsideRect(mx, my, { x: CW/2 - 100, y: 415, w: 200, h: 44 })) {
      currentScene = 'menu';
      HC.Game.stop();
      return true;
    }
    return false;
  }

  function getCurrentScene() { return currentScene; }
  function setCurrentScene(s) { currentScene = s; }

  return {
    splashUpdate, splashRender, menuUpdate, menuRender,
    settingsUpdate, settingsRender, aboutUpdate, aboutRender,
    statsUpdate, statsRender, gameOverRender,
    handleSplashClick, handleMenuClick, handleSettingsClick,
    handleAboutClick, handleStatsClick, handleGameOverClick,
    getCurrentScene, setCurrentScene, setScene,
    get settingsMusicVol() { return settingsMusicVol; },
    set settingsMusicVol(v) { settingsMusicVol = v; },
    get settingsSFXVol() { return settingsSFXVol; },
    set settingsSFXVol(v) { settingsSFXVol = v; },
    get promptUsername() { return promptUsername; },
    set promptUsername(v) { promptUsername = v; },
    get promptValue() { return promptValue; },
    set promptValue(v) { promptValue = v; },
    get promptCallback() { return promptCallback; },
    set promptCallback(v) { promptCallback = v; }
  };
})();
