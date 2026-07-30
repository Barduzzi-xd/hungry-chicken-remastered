HC.Sprites = (() => {
  const images = {};
  const chickenFrames = [];

  function load() {
    const paths = HC.PATHS;
    const toLoad = [
      ['bg', paths.BG], ['egg', paths.EGG], ['axe', paths.AXE],
      ['turbo', paths.TURBO], ['title', paths.TITLE], ['splash', paths.SPLASH],
      ['lolz', paths.LOLZ], ['putrefaction', paths.PUTREFACTION],
      ['chicken1', paths.CHICKEN1], ['chicken2', paths.CHICKEN2], ['chicken3', paths.CHICKEN3]
    ];
    const promises = toLoad.map(([key, src]) => {
      return new Promise(resolve => {
        const img = new Image();
        img.onload = () => { images[key] = img; console.log('Loaded image:', key, img.width, img.height); resolve(); };
        img.onerror = () => {
          console.warn('Retrying image load:', key, src);
          const retry = new Image();
          retry.onload = () => { images[key] = retry; console.log('Loaded image (retry):', key, retry.width, retry.height); resolve(); };
          retry.onerror = () => { console.error('Failed to load image:', key, src); resolve(); };
          retry.src = src + '?r=' + Date.now();
        };
        img.src = src;
      });
    });
    return Promise.all(promises).then(() => {
      chickenFrames.length = 0;
      ['chicken1', 'chicken2', 'chicken3'].forEach(k => {
        const img = images[k];
        if (img) chickenFrames.push(img);
      });
    });
  }

  function get(name) { return images[name]; }

  function getChickenFrame(frameIndex) {
    if (chickenFrames.length === 0) return null;
    const img = chickenFrames[frameIndex % chickenFrames.length];
    if (!img || !img.complete || img.naturalWidth === 0) return null;
    return img;
  }

  function getFrameCount() { return chickenFrames.length; }

  return { load, get, getChickenFrame, getFrameCount };
})();
