// Gobble Dash — deterministic screenshot presets for the four submitted shots.
// One job: put the game in a photogenic, honest state for each screenshot name.
// These presets only set positions and state; every pixel is still rendered by
// the game's own draw code, so each shot is a real render of the game.
import { Knife } from './hazards.js';

export function applyShot(game, name) {
  const t = game.turkey;
  const f = game.farmer;
  const w = game.world;
  if (name === 'start') {
    game.screen = 'title';
    return;
  }
  if (name === 'play') {
    game.screen = 'playing';
    t.score = 240;
    t.corn = 5;
    t.lives = 3;
    t.x = 460;
    t.invuln = 0;
    w.distance = 186;
    w.stageIndex = 0;
    f.x = 80;
    f.state = 'chase';
    f.spotted = true;
    w.knives = [new Knife(520, 'fall'), new Knife(700, 'fall')];
    w.knives[0].y = 180;
    w.knives[1].y = 90;
    w.say('The farmer spotted you — RUN!', 3);
    return;
  }
  if (name === 'kitchen') {
    game.screen = 'playing';
    t.score = 610;
    t.corn = 9;
    t.lives = 2;
    t.x = 300;
    t.invuln = 0;
    w.distance = 640;
    w.stageIndex = 1;
    f.baseSpeed = 2.7;
    f.x = 120;
    f.state = 'chase';
    f.spotted = true;
    w.knives = [new Knife(700, 'slide'), new Knife(760, 'fall')];
    w.knives[0].y = 478;
    w.knives[1].y = 140;
    w.say('Stage 2 — Kitchen: the oven is hot!', 3);
    return;
  }
  if (name === 'end') {
    game.screen = 'end';
    game.result = 'escaped';
    t.score = 1020;
    t.corn = 12;
    t.lives = 2;
    w.distance = 1000;
    f.x = -300; // farmer off-screen, so no clipped label shows on the end screen
    return;
  }
  game.screen = 'title';
}
