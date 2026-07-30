HC.Renderer = (() => {
  let ctx, canvas;

  function init(c) {
    canvas = c;
    ctx = canvas.getContext('2d');
    canvas.width = HC.CANVAS_W;
    canvas.height = HC.CANVAS_H;
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    const maxW = window.innerWidth;
    const maxH = window.innerHeight;
    const scale = Math.min(maxW / HC.CANVAS_W, maxH / HC.CANVAS_H);
    canvas.style.width = Math.floor(HC.CANVAS_W * scale) + 'px';
    canvas.style.height = Math.floor(HC.CANVAS_H * scale) + 'px';
  }

  function clear() {
    ctx.fillStyle = '#1a0e05';
    ctx.fillRect(0, 0, HC.CANVAS_W, HC.CANVAS_H);
  }

  function drawBackground(bgOffset) {
    const bg = HC.Sprites.get('bg');
    if (!bg || !bg.complete || bg.naturalWidth === 0) return;
    const cw = HC.CANVAS_W;
    const ch = HC.CANVAS_H;
    const scale = Math.max(cw / bg.width, ch / bg.height);
    const sw = bg.width * scale;
    const sh = bg.height * scale;
    const ox = bgOffset % cw;
    ctx.drawImage(bg, 0, 0, bg.width, bg.height, ox, 0, sw, sh);
    ctx.drawImage(bg, 0, 0, bg.width, bg.height, ox - cw, 0, sw, sh);
  }

  function drawBlurOverlay(alpha) {
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    ctx.fillRect(0, 0, HC.CANVAS_W, HC.CANVAS_H);
  }

  function drawSprite(img, sx, sy, sw, sh, dx, dy, dw, dh) {
    if (!img) return;
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  function drawCentered(img, x, y, w, h) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.drawImage(img, x - w/2, y - h/2, w, h);
  }

  function drawScaled(img, x, y, w, h) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.drawImage(img, x, y, w, h);
  }

  function drawChicken(entity) {
    const img = HC.Sprites.getChickenFrame(entity.frame);
    if (img) {
      ctx.drawImage(img, entity.x, entity.y, entity.w, entity.h);
    } else {
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(entity.x, entity.y, entity.w, entity.h);
    }
  }

  function drawObject(obj) {
    const key = obj.type === 'egg' ? 'egg' : obj.type === 'axe' ? 'axe' : 'turbo';
    const img = HC.Sprites.get(key);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, obj.x, obj.y, obj.w, obj.h);
    } else {
      const colors = { egg: '#ffdd44', axe: '#cc3333', turbo: '#44ddff' };
      ctx.fillStyle = colors[key] || '#fff';
      ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
    }
  }

  function drawText(text, x, y, size, color, align, baseline) {
    ctx.font = `bold ${size}px 'Segoe UI', Tahoma, sans-serif`;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = baseline || 'top';
    ctx.fillStyle = color || '#fff';
    ctx.fillText(text, x, y);
  }

  function drawButton(text, x, y, w, h, bgColor, textColor, fontSize) {
    ctx.fillStyle = bgColor || '#4a2c14';
    const r = 8;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6c44';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawText(text, x + w/2, y + h/2, fontSize || 22, textColor || '#fff', 'center', 'middle');
  }

  function isInsideRect(px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  function drawTurboBar(x, y, w, h, fraction) {
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ff2222';
    ctx.fillRect(x, y, w * fraction, h);
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }

  function drawHearts(count) {
    for (let i = 0; i < count; i++) {
      const hx = HC.CANVAS_W - 30 - i * 30;
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('\u2764', hx, 22);
    }
  }

  return { init, resize, clear, drawBackground, drawBlurOverlay, drawSprite, drawCentered,
           drawScaled, drawChicken, drawObject, drawText, drawButton, isInsideRect,
           drawTurboBar, drawHearts, get ctx() { return ctx; }, get canvas() { return canvas; } };
})();
