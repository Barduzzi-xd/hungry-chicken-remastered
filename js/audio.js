HC.Audio = (() => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  let bgmBuffer = null;
  let painBuffer = null;
  let positiveBuffer = null;
  let eggBuffer = null;
  let bgmSource = null;
  let bgmGain = null;
  let sfxGain = null;
  let musicVolume = 0.5;
  let sfxVolume = 0.7;
  let bgmPlaying = false;

  function decode(path) {
    return fetch(path).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b));
  }

  function init() {
    bgmGain = ctx.createGain();
    bgmGain.gain.value = musicVolume;
    bgmGain.connect(ctx.destination);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = sfxVolume;
    sfxGain.connect(ctx.destination);
    return Promise.all([
      decode(HC.PATHS.BGM).then(b => bgmBuffer = b),
      decode(HC.PATHS.PAIN).then(b => painBuffer = b),
      decode(HC.PATHS.POSITIVE).then(b => positiveBuffer = b),
      decode(HC.PATHS.EGG_SFX).then(b => eggBuffer = b).catch(() => { eggBuffer = null; })
    ]);
  }

  function playBGM() {
    if (bgmPlaying) return;
    if (!bgmBuffer) return;
    bgmSource = ctx.createBufferSource();
    bgmSource.buffer = bgmBuffer;
    bgmSource.loop = true;
    bgmSource.connect(bgmGain);
    bgmSource.start(0);
    bgmPlaying = true;
  }

  function stopBGM() {
    if (bgmSource) {
      try { bgmSource.stop(); } catch(e) {}
      bgmSource = null;
    }
    bgmPlaying = false;
  }

  function playSFX(buffer, volumeMult) {
    if (!buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = sfxVolume * (volumeMult || 1);
    src.connect(g);
    g.connect(ctx.destination);
    src.start(0);
  }

  function playPain() { playSFX(painBuffer); }
  function playPositive() { playSFX(positiveBuffer); }
  function playEgg() { playSFX(eggBuffer, 3.5); }

  function setMusicVolume(v) {
    musicVolume = v;
    if (bgmGain) bgmGain.gain.value = v;
  }
  function setSFXVolume(v) { sfxVolume = v; }
  function getMusicVolume() { return musicVolume; }
  function getSFXVolume() { return sfxVolume; }

  function resume() {
    if (ctx.state === 'suspended') ctx.resume();
  }

  return { init, playBGM, stopBGM, playPain, playPositive, playEgg, setMusicVolume, setSFXVolume,
           getMusicVolume, getSFXVolume, resume };
})();
