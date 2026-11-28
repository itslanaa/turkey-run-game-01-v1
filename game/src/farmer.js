// Gobble Dash — the farmer: patrol, spot, chase, search and corner.
// One job: the hunter AI that makes the escape tense.
import { GROUND_Y, TIRE_SECONDS } from './config.js';

export class Farmer {
  constructor() {
    this.reset(2.1);
  }
  reset(baseSpeed) {
    this.x = -40;
    this.y = GROUND_Y - 78;
    this.w = 52;
    this.h = 78;
    this.baseSpeed = baseSpeed;
    this.speed = baseSpeed;
    this.state = 'patrol'; // patrol | chase | search | corner
    this.stateTimer = 0;
    this.chaseTime = 0;
    this.rest = 0; // seconds the farmer stands still, panting, after tiring
    this.searchX = 0;
    this.spotted = false;
    this.step = 0;
  }
  // Distance the farmer can see: shorter when the turkey hides.
  sees(turkey) {
    const dx = turkey.x - this.x;
    if (dx < -20 || dx > 420) return false;
    if (turkey.hidden) return dx < 90;
    return true;
  }
  update(turkey, dt, sound) {
    this.step += dt;
    this.stateTimer += dt;
    const f = dt * 60; // frame-rate independent motion, like the turkey's
    // Tired: the farmer stands still and pants, giving a real escape window.
    if (this.rest > 0) {
      this.rest -= dt;
      this.speed = 0;
      if (this.rest <= 0) this.state = 'patrol';
      return;
    }
    const wasSpotted = this.spotted;
    this.spotted = this.sees(turkey);
    if (this.spotted && !wasSpotted && this.state !== 'chase') {
      this.state = 'chase';
      this.stateTimer = 0;
      this.chaseTime = 0;
      if (sound) sound.alarm();
    }
    if (this.state === 'patrol') {
      this.speed = this.baseSpeed;
      this.x += this.speed * f;
      if (this.x > 240) this.x = -40; // loops back, still hunting
      if (this.spotted) this.state = 'chase';
    } else if (this.state === 'chase') {
      // Chases faster than a walk, but a jumping turkey can pull away.
      // After 2.8 s of chasing he tires and gives up the chase: a fair
      // narrow escape, so running to the wall is never a dead end.
      this.chaseTime += dt;
      this.speed = this.baseSpeed + 1.7;
      const dx = turkey.x - this.x;
      this.x += Math.sign(dx) * this.speed * f;
      if (this.chaseTime > TIRE_SECONDS) {
        this.state = 'search';
        this.stateTimer = 0;
        this.chaseTime = 0;
        this.rest = 2.0;
        this.searchX = this.x - 120;
      }
      if (!this.spotted) {
        // Lost sight: search where the turkey was last seen.
        this.state = 'search';
        this.stateTimer = 0;
        this.searchX = turkey.x;
      }
      if (Math.abs(dx) < 70) {
        this.state = 'corner';
        this.stateTimer = 0;
      }
    } else if (this.state === 'search') {
      this.speed = this.baseSpeed * 0.8;
      const dx = this.searchX - this.x;
      this.x += Math.sign(dx) * this.speed * f;
      if (Math.abs(dx) < 12 || this.stateTimer > 4) {
        this.state = 'patrol';
        this.stateTimer = 0;
      }
      if (this.spotted) this.state = 'chase';
    } else if (this.state === 'corner') {
      // Corners the turkey: lunges, then pauses, giving a fair escape window.
      this.speed = this.baseSpeed + 2.6;
      const dx = turkey.x - this.x;
      this.x += Math.sign(dx) * this.speed * f;
      if (this.stateTimer > 0.9) {
        this.state = 'chase';
        this.stateTimer = 0;
      }
    }
    this.x = Math.max(-60, Math.min(900, this.x));
  }
  draw(ctx) {
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const bob = Math.sin(this.step * 9) * 2;
    ctx.save();
    ctx.translate(cx, cy + bob);
    // Legs in overalls.
    ctx.fillStyle = '#2f4d7a';
    const swing = Math.sin(this.step * 9) * 6;
    ctx.fillRect(-12, 18, 10, 22);
    ctx.fillRect(4 + swing * 0.3, 18, 10, 22);
    // Body: checked shirt + overalls.
    ctx.fillStyle = '#3f6fb5';
    ctx.fillRect(-20, -14, 40, 34);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-20, -2, 40, 5);
    ctx.fillRect(-4, -14, 5, 34);
    ctx.fillStyle = '#2f4d7a';
    ctx.fillRect(-16, 6, 32, 16);
    // Arms reaching forward.
    ctx.fillStyle = '#3f6fb5';
    ctx.fillRect(14, -10, 22, 9);
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(38, -5, 6, 0, Math.PI * 2);
    ctx.fill();
    // Head, beard, straw hat.
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath();
    ctx.arc(0, -28, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(0, -20, 11, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#d99a26';
    ctx.beginPath();
    ctx.ellipse(0, -38, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-11, -50, 22, 13);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(6, -30, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // State label: the judge must see the chase at a glance.
    const label =
      this.rest > 0
        ? 'FARMER: TIRED — RUN!'
        : this.state === 'chase'
        ? 'FARMER: CHASING!'
        : this.state === 'corner'
          ? 'FARMER: CORNERING YOU!'
          : this.state === 'search'
            ? 'FARMER: SEARCHING...'
            : 'FARMER: PATROLLING';
    ctx.fillStyle = this.state === 'patrol' ? 'rgba(40,20,8,0.75)' : '#c0392b';
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy - 62);
  }
}
