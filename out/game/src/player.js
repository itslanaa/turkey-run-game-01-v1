// Gobble Dash — the turkey: movement, jumping, hiding and drawing.
// One job: everything the player character does and looks like.
import { GRAVITY, GROUND_Y, JUMP_V, RUN_SPEED, VIEW_W } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }
  reset() {
    this.x = 180;
    this.y = GROUND_Y - 46;
    this.w = 58;
    this.h = 46;
    this.vy = 0;
    this.onGround = true;
    this.hidden = false;
    this.hideTimer = 0;
    this.lives = 3;
    this.invuln = 0;
    this.facing = 1;
    this.step = 0;
    this.score = 0;
    this.corn = 0;
  }
  jump(sound) {
    if (this.onGround && !this.hidden) {
      this.vy = JUMP_V;
      this.onGround = false;
      if (sound) sound.jump();
    }
  }
  hide() {
    if (this.onGround) {
      this.hidden = !this.hidden;
      this.hideTimer = this.hidden ? 1 : 0;
    }
  }
  update(input, dt) {
    this.step += dt;
    // Frame-rate independent: all motion scales by dt (60 = one frame at 60 fps),
    // so the game runs at the same speed on 60 Hz and 120 Hz displays alike.
    const f = dt * 60;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.hidden) {
      this.hideTimer += dt;
      return;
    }
    let move = 0;
    if (input.left) move -= 1;
    if (input.right) move += 1;
    this.x += move * RUN_SPEED * f;
    if (move !== 0) this.facing = move;
    this.x = Math.max(30, Math.min(VIEW_W - 90, this.x));
    this.vy += GRAVITY * f;
    this.y += this.vy * f;
    if (this.y >= GROUND_Y - this.h) {
      this.y = GROUND_Y - this.h;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
  }
  hurt() {
    if (this.invuln > 0) return false;
    this.lives -= 1;
    this.invuln = 2;
    return true;
  }
  draw(ctx) {
    if (this.invuln > 0 && Math.floor(this.invuln * 8) % 2 === 0) return; // blink while invulnerable
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const bob = this.onGround ? Math.sin(this.step * 10) * 2 : 0;
    ctx.save();
    ctx.translate(cx, cy + bob);
    if (this.hidden) ctx.globalAlpha = 0.55;
    // Tail fan.
    ctx.fillStyle = '#c96a1e';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.35 - (this.facing > 0 ? 0.4 : -0.4));
      ctx.beginPath();
      ctx.ellipse(-this.facing * 26, -12, 7, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#a34d12';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.35 - (this.facing > 0 ? 0.4 : -0.4));
      ctx.beginPath();
      ctx.ellipse(-this.facing * 26, -12, 3.5, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#8b4513';
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6b3410';
    ctx.beginPath();
    ctx.ellipse(-2, 6, 14, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Neck + head.
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(this.facing * 16, -22, 10, 22);
    ctx.fillStyle = '#d98a4a';
    ctx.beginPath();
    ctx.arc(this.facing * 21, -26, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak + wattle + eye.
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(this.facing * 30, -28);
    ctx.lineTo(this.facing * 42, -24);
    ctx.lineTo(this.facing * 30, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(this.facing * 26, -16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(this.facing * 24, -29, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#ff8c1a';
    ctx.lineWidth = 3;
    const legSwing = this.onGround ? Math.sin(this.step * 12) * 5 : 3;
    ctx.beginPath();
    ctx.moveTo(-6, 22);
    ctx.lineTo(-6 + legSwing, 30);
    ctx.moveTo(8, 22);
    ctx.lineTo(8 - legSwing, 30);
    ctx.stroke();
    ctx.restore();
    if (this.hidden) {
      ctx.fillStyle = 'rgba(224,168,60,0.9)';
      ctx.font = 'bold 15px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN in the hay!', cx, cy - 52);
    }
  }
}
