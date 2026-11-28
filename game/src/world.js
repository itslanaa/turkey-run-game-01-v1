// Gobble Dash — the farm and the kitchen: scenery, stages and spawns.
// One job: where things are, and how the run gets harder as you go.
import { STAGES, VIEW_W, GROUND_Y } from './config.js';
import { Corn, Haystack, Knife, Oven } from './hazards.js';

export class World {
  constructor() {
    this.reset();
  }
  reset() {
    this.distance = 0;
    this.stageIndex = 0;
    this.knives = [];
    this.corns = [];
    this.haystacks = [new Haystack(330), new Haystack(620)];
    this.oven = new Oven();
    this.spawnTimer = 0;
    this.cornTimer = 0;
    this.doorX = VIEW_W - 60;
    this.message = '';
    this.messageTimer = 0;
    for (let i = 0; i < 4; i++) this.corns.push(new Corn(420 + i * 110));
  }
  get stage() {
    return STAGES[this.stageIndex];
  }
  say(msg, seconds) {
    this.message = msg;
    this.messageTimer = seconds || 2.5;
  }
  update(dt, turkey, farmer) {
    if (this.messageTimer > 0) this.messageTimer -= dt;
    // Distance grows while the turkey runs right and is not hiding.
    if (!turkey.hidden) this.distance += dt * 9;
    // Stage 2 begins at 400 m: the kitchen door opens.
    if (this.stageIndex === 0 && this.distance >= 400) {
      this.stageIndex = 1;
      farmer.baseSpeed = this.stage.baseSpeed;
      this.say('You reached the KITCHEN! The oven is hot — keep running!', 3);
    }
    if (this.distance >= 1000) return 'escaped';
    // Knives: falling in the farmyard, sliding across the kitchen floor too.
    // One knife roughly every 1.8 s (farmyard) / 1.1 s (kitchen): tense, not a wall.
    this.spawnTimer += dt;
    const interval = this.stageIndex === 1 ? 1.1 : 1.8;
    if (this.spawnTimer > interval) {
      this.spawnTimer = 0;
      const kind = this.stageIndex === 1 && Math.random() < 0.45 ? 'slide' : 'fall';
      // Fairness: a falling knife never spawns right on top of the turkey.
      let x = kind === 'fall' ? 120 + Math.random() * (VIEW_W - 240) : VIEW_W + 20;
      if (kind === 'fall' && Math.abs(x - turkey.x) < 80) x = turkey.x + (x < turkey.x ? -110 : 110);
      this.knives.push(new Knife(x, kind));
    }
    for (const k of this.knives) k.update(dt);
    this.knives = this.knives.filter((k) => !k.offScreen());
    // Corn respawns so there is always a reason to keep moving.
    this.cornTimer += dt;
    if (this.cornTimer > 2.2) {
      this.cornTimer = 0;
      this.corns = this.corns.filter((c) => !c.taken);
      if (this.corns.length < 4) this.corns.push(new Corn(300 + Math.random() * 500));
    }
    return null;
  }
  drawScenery(ctx, t) {
    if (this.stageIndex === 0) {
      // Barn + fence, farmyard.
      ctx.fillStyle = '#a33b2e';
      ctx.fillRect(30, GROUND_Y - 150, 150, 150);
      ctx.fillStyle = '#7a2a20';
      ctx.beginPath();
      ctx.moveTo(20, GROUND_Y - 150);
      ctx.lineTo(105, GROUND_Y - 200);
      ctx.lineTo(190, GROUND_Y - 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(78, GROUND_Y - 84, 54, 84);
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(30, GROUND_Y - 40);
      ctx.lineTo(190, GROUND_Y - 40);
      ctx.moveTo(30, GROUND_Y - 70);
      ctx.lineTo(190, GROUND_Y - 70);
      ctx.stroke();
    } else {
      // Kitchen: counter, pots, window, and the oven.
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(0, GROUND_Y - 92, 260, 20);
      ctx.fillStyle = '#3a3a42';
      ctx.beginPath();
      ctx.arc(70, GROUND_Y - 108, 22, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(160, GROUND_Y - 104, 18, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#bfe3f0';
      ctx.fillRect(300, 90, 120, 110);
      ctx.strokeStyle = '#6b4a2f';
      ctx.lineWidth = 6;
      ctx.strokeRect(300, 90, 120, 110);
      ctx.beginPath();
      ctx.moveTo(360, 90);
      ctx.lineTo(360, 200);
      ctx.moveTo(300, 145);
      ctx.lineTo(420, 145);
      ctx.stroke();
      this.oven.draw(ctx, t);
      // Back-door exit, glowing: the way out.
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(this.doorX, GROUND_Y - 130, 44, 130);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 13px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EXIT', this.doorX + 22, GROUND_Y - 140);
    }
    for (const h of this.haystacks) h.draw(ctx);
  }
}
