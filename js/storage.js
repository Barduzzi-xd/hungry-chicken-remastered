HC.Storage = (() => {
  const KEY = 'hc_save';

  const _scrambled = [
    0xf9, 0xf5, 0xf7, 0xb4, 0xea, 0xef, 0xee, 0xe8,
    0xff, 0xfc, 0xfb, 0xf9, 0xee, 0xf3, 0xf5, 0xf4,
    0xb4, 0xf2, 0xef, 0xf4, 0xfd, 0xe8, 0xe3, 0xf9,
    0xf2, 0xf3, 0xf9, 0xf1, 0xff, 0xf4, 0xe8, 0xff,
    0xf7
  ];

  function _rebuildKey() {
    const mask = 0x9a;
    return String.fromCharCode(..._scrambled.map(c => c ^ mask));
  }

  function _generateMask(dataLen) {
    const key = _rebuildKey();
    const mask = new Uint8Array(dataLen);
    for (let i = 0; i < dataLen; i++) {
      const ki = key.charCodeAt(i % key.length);
      mask[i] = (ki + i * 7) & 0xff;
    }
    return mask;
  }

  function _xor(buf) {
    const mask = _generateMask(buf.length);
    for (let i = 0; i < buf.length; i++) buf[i] ^= mask[i];
    return buf;
  }

  function encrypt(obj) {
    const json = JSON.stringify(obj);
    const enc = new TextEncoder().encode(json);
    return _xor(enc);
  }

  function decrypt(data) {
    const dec = _xor(new Uint8Array(data));
    const json = new TextDecoder().decode(dec);
    return JSON.parse(json);
  }

  function save(obj) {
    const encrypted = encrypt(obj);
    const b64 = btoa(String.fromCharCode(...encrypted));
    try { localStorage.setItem(KEY, b64); } catch(e) {}
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const bin = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
      return decrypt(bin);
    } catch(e) { return null; }
  }

  function remove() {
    try { localStorage.removeItem(KEY); } catch(e) {}
  }

  function exportSave() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw || '';
    } catch(e) { return ''; }
  }

  function importSave(b64) {
    try {
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      const obj = decrypt(bin);
      save(obj);
      return true;
    } catch(e) { return false; }
  }

  function getDefaultStats() {
    return {
      username: '',
      highScore: 0,
      maxLevel: 0,
      totalEggs: 0,
      recordEggs: 0,
      lastScore: 0,
      lastLevel: 0,
      lastEggs: 0,
      firstLaunch: true
    };
  }

  return { save, load, remove, exportSave, importSave, getDefaultStats };
})();
