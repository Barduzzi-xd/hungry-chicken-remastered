HC.Entities = (() => {
  class Chicken {
    constructor() {
      this.x = HC.CHICKEN.X;
      this.y = HC.CANVAS_H / 2;
      this.w = HC.CHICKEN.W;
      this.h = HC.CHICKEN.H;
      this.vy = 0;
      this.frame = 0;
      this.frameTimer = 0;
      this.noInputTimer = 0;
    }

    update(dt) {
      this.y += this.vy * dt;
      if (this.y < 0) { this.y = 0; this.vy = 0; }
      if (this.y + this.h > HC.CANVAS_H) { this.y = HC.CANVAS_H - this.h; this.vy = 0; }
      this.frameTimer += dt;
      if (this.frameTimer > 0.12) {
        this.frameTimer = 0;
        this.frame = (this.frame + 1) % HC.Sprites.getFrameCount();
      }
    }

    jump() {
      this.vy = HC.JUMP_FORCE;
    }

    get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  }

  class FallingObject {
    constructor(type, y, speed) {
      this.type = type;
      this.x = HC.CANVAS_W;
      this.y = y;
      this.speed = speed;
      const dims = { egg: HC.EGG, axe: HC.AXE, turbo: HC.TURBO };
      const d = dims[type] || HC.EGG;
      this.w = d.W;
      this.h = d.H;
    }

    update(dt) {
      this.x -= this.speed * dt;
    }

    get alive() { return this.x + this.w > -50; }
    get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
    get hitRect() {
      if (this.type === 'axe') {
        const p = HC.AXE.HITBOX_INSET;
        return { x: this.x + p, y: this.y + p, w: this.w - p * 2, h: this.h - p * 2 };
      }
      return this.rect;
    }
  }

  class Background {
    constructor() {
      this.x = 0;
    }

    update(dt, speed) {
      this.x -= speed * 0.3 * dt;
      if (this.x <= -HC.CANVAS_W) this.x += HC.CANVAS_W;
    }

    getOffset() { return this.x; }
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  return { Chicken, FallingObject, Background, rectsOverlap };
})();
