// Gobble Dash — boot, input, game loop and screen flow.
// One job: wire the modules together and run the game.
import { VIEW_W, VIEW_H, GROUND_Y, WIN_DISTANCE } from './config.js';
import { SoundBank } from './audio.js';
import { Turkey } from './player.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { drawBackdrop } from './render.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { applyShot } from './shots.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = new SoundBank();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World();
    this.screen = 'title'; // title | playing | end
    this.result = null;
    this.t = 0;
    this.input = { left: false, right: false };
    this.mouse = { x: 0, y: 0 };
    this.mouseHot = false;
    this.startButton = null;
    this.restartButton = null;
    this.last = performance.now();
    this.bindInput();
  }
  bindInput() {
    const key = (e, down) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault();
      if (k === 'arrowleft' || k === 'a') this.input.left = down;
      if (k === 'arrowright' || k === 'd') this.input.right = down;
      if (down && (k === ' ' || k === 'arrowup' || k === 'w')) this.pressJump();
      if (down && (k === 'arrowdown' || k === 's')) this.pressHide();
      if (down && k === 'enter') this.pressConfirm();
      if (down && k === 'm') this.sound.toggleMute();
    };
    window.addEventListener('keydown', (e) => key(e, true));
    window.addEventListener('keyup', (e) => key(e, false));
    this.canvas.addEventListener('mousemove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - r.left) / r.width) * VIEW_W;
      this.mouse.y = ((e.clientY - r.top) / r.height) * VIEW_H;
      this.mouseHot = this.overButton(this.mouse.x, this.mouse.y);
    });
    this.canvas.addEventListener('click', (e) => {
      const r = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * VIEW_W;
      const y = ((e.clientY - r.top) / r.height) * VIEW_H;
      this.sound.ensure();
      if (this.screen === 'title' && this.over(this.startButton, x, y)) this.start();
      else if (this.screen === 'end' && this.over(this.restartButton, x, y)) this.start();
      else if (this.screen === 'playing') this.pressJump();
    });
  }
  over(btn, x, y) {
    return !!btn && x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
  }
  overButton(x, y) {
    if (this.screen === 'title') return this.over(this.startButton, x, y);
    if (this.screen === 'end') return this.over(this.restartButton, x, y);
    return false;
  }
  pressJump() {
    if (this.screen === 'playing') this.turkey.jump(this.sound);
    else this.pressConfirm();
  }
  pressHide() {
    if (this.screen === 'playing') this.turkey.hide();
  }
  pressConfirm() {
    if (this.screen === 'title' || this.screen === 'end') this.start();
  }
  start() {
    this.sound.ensure();
    this.sound.gobble();
    this.turkey.reset();
    this.farmer.reset(2.1);
    this.world.reset();
    this.screen = 'playing';
    this.result = null;
    this.world.say('Run! The farmer is coming for Thanksgiving dinner!', 3);
  }
  step(dt) {
    this.t += dt;
    if (this.screen !== 'playing') return;
    this.sound.tick(dt);
    const t = this.turkey;
    const f = this.farmer;
    const w = this.world;
    t.update(this.input, dt);
    f.update(t, dt, this.sound);
    const outcome = w.update(dt, t, f);
    if (outcome === 'escaped') {
      this.result = 'escaped';
      this.screen = 'end';
      this.sound.escaped();
      return;
    }
    // Corn pickup.
    for (const c of w.corns) {
      if (!c.taken && Math.abs(c.x - (t.x + t.w / 2)) < 34 && t.y + t.h > c.y - 20) {
        c.taken = true;
        t.corn += 1;
        t.score += 10;
        this.sound.pickup();
      }
    }
    // Farmer catch.
    if (
      Math.abs(f.x + f.w / 2 - (t.x + t.w / 2)) < 44 &&
      Math.abs(f.y - t.y) < 60 &&
      !t.hidden
    ) {
      if (t.hurt()) {
        this.sound.hit();
        w.say('Caught by the farmer! ' + t.lives + (t.lives === 1 ? ' life' : ' lives') + ' left — run!', 2.5);
        f.x = Math.max(-40, f.x - 260); // knocked back: a fair narrow escape
        f.state = 'search';
        f.stateTimer = 0;
        if (t.lives <= 0) {
          this.result = 'caught';
          this.screen = 'end';
          this.sound.caught();
          return;
        }
      }
    }
    // Knife hit.
    for (const k of w.knives) {
      if (k.hits(t) && t.hurt()) {
        this.sound.hit();
        w.say('Ouch! The carving knife got you — ' + t.lives + ' lives left!', 2);
        if (t.lives <= 0) {
          this.result = 'caught';
          this.screen = 'end';
          this.sound.caught();
          return;
        }
      }
    }
    // Oven burn, kitchen stage only.
    if (w.stageIndex === 1 && w.oven.hits(t) && t.hurt()) {
      this.sound.hit();
      w.say('The oven is HOT! ' + t.lives + ' lives left!', 2);
      if (t.lives <= 0) {
        this.result = 'caught';
        this.screen = 'end';
        this.sound.caught();
      }
    }
    // Score trickles in with distance, a little faster than a walk.
    t.score += dt * 2.5;
    if (t.score > 0) t.score = Math.round(t.score);
  }
  draw() {
    const ctx = this.ctx;
    const w = this.world;
    drawBackdrop(ctx, w.stage, this.t);
    w.drawScenery(ctx, this.t);
    for (const c of w.corns) c.draw(ctx, this.t);
    for (const k of w.knives) k.draw(ctx);
    if (this.screen !== 'title') {
      this.farmer.draw(ctx);
      this.turkey.draw(ctx);
    } else {
      // Title screen still shows the turkey, front and centre.
      this.turkey.draw(ctx);
    }
    if (this.screen === 'title') drawTitle(ctx, this);
    else if (this.screen === 'playing') drawHud(ctx, this);
    else if (this.screen === 'end') drawEnd(ctx, this);
  }
  loop(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.step(dt);
    this.draw();
    requestAnimationFrame((n) => this.loop(n));
  }
  run() {
    requestAnimationFrame((n) => this.loop(n));
  }
}

function boot() {
  const canvas = document.getElementById('game');
  const game = new Game(canvas);
  window.__game = game;
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(game, shot);
    // Render one settled frame for the screenshot, then keep looping.
    game.t = 1.2;
    game.draw();
  }
  game.run();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
