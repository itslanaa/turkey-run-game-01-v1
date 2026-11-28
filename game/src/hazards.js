// Gobble Dash — knives, the oven, fences and corn.
// One job: every danger and pickup, how it moves and how it hits.
import { GROUND_Y, VIEW_W, PALETTE } from './config.js';

export class Knife {
  constructor(x, kind) {
    this.x = x;
    this.y = -40;
    this.kind = kind || 'fall'; // fall | slide
    this.vy = kind === 'fall' ? 3.4 + Math.random() * 1.4 : 0;
    this.vx = kind === 'slide' ? -(3 + Math.random() * 2) : 0;
    this.w = 14;
    this.h = 46;
    this.spin = 0;
  }
  update(dt) {
    const f = (dt || 0.016) * 60; // frame-rate independent fall and slide
    if (this.kind === 'fall') {
      this.y += this.vy * f;
      this.spin += 0.25 * f;
    } else {
      this.x += this.vx * f;
      this.y = GROUND_Y - 30;
    }
  }
  offScreen() {
    return this.y > GROUND_Y + 20 || this.x < -60;
  }
  hits(t) {
    return (
      this.x < t.x + t.w &&
      this.x + this.w > t.x &&
      this.y < t.y + t.h &&
      this.y + this.h > t.y
    );
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x + 7, this.y + 23);
    if (this.kind === 'fall') ctx.rotate(this.spin);
    ctx.fillStyle = PALETTE.knife;
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.lineTo(7, -4);
    ctx.lineTo(4, 14);
    ctx.lineTo(-4, 14);
    ctx.lineTo(-7, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-4, 14, 8, 9);
    ctx.restore();
  }
}

export class Oven {
  constructor() {
    this.x = 700;
    this.y = GROUND_Y - 110;
    this.w = 190;
    this.h = 110;
    this.heat = 0;
  }
  // The oven door is a hot zone: standing in front of it burns.
  hotZone() {
    return { x: this.x - 46, y: GROUND_Y - 60, w: 120, h: 60 };
  }
  update(t) {
    this.heat = 0.5 + Math.sin(t * 2.2) * 0.5;
  }
  hits(t) {
    const z = this.hotZone();
    return t.x + t.w > z.x && t.x < z.x + z.w && t.y + t.h > z.y;
  }
  draw(ctx, t) {
    // Oven body + door + glow + chimney.
    ctx.fillStyle = PALETTE.oven;
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = '#33333a';
    ctx.fillRect(this.x + 14, this.y + 18, 110, 76);
    const glow = 0.55 + this.heat * 0.45;
    ctx.fillStyle = 'rgba(255,123,36,' + glow.toFixed(2) + ')';
    ctx.fillRect(this.x + 22, this.y + 28, 94, 56);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(this.x + 69, this.y + 56, 10 + this.heat * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT OVEN!', this.x + this.w / 2, this.y - 12);
    ctx.fillStyle = 'rgba(255,123,36,0.5)';
    for (let i = 0; i < 5; i++) {
      const ey = this.y - 8 - ((t * 40 + i * 23) % 46);
      ctx.beginPath();
      ctx.arc(this.x + 30 + i * 24, ey, 3 + this.heat * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export class Corn {
  constructor(x) {
    this.x = x;
    this.y = GROUND_Y - 26;
    this.taken = false;
  }
  draw(ctx, t) {
    if (this.taken) return;
    const bob = Math.sin(t * 3 + this.x) * 3;
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + bob, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7da23c';
    ctx.fillRect(this.x - 2, this.y + bob - 22, 4, 10);
  }
}

export class Haystack {
  constructor(x) {
    this.x = x;
    this.y = GROUND_Y - 52;
    this.w = 74;
    this.h = 52;
  }
  draw(ctx) {
    ctx.fillStyle = '#e0a83c';
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + this.h);
    ctx.quadraticCurveTo(this.x + this.w / 2, this.y - 14, this.x + this.w, this.y + this.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b57f1e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(this.x + 12 + i * 16, this.y + 44);
      ctx.lineTo(this.x + 16 + i * 16, this.y + 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE HERE', this.x + this.w / 2, this.y - 8);
  }
}
