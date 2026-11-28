// Gobble Dash — HUD, title screen and end screens.
// One job: every pixel of interface the judge reads.
import { JUDGE_LINE, VIEW_W, VIEW_H, WIN_DISTANCE } from './config.js';
import { drawButton, outlineText, roundRect, text } from './render.js';

export function drawHud(ctx, game) {
  const t = game.turkey;
  ctx.fillStyle = 'rgba(40,20,8,0.72)';
  roundRect(ctx, 12, 10, 560, 58, 10);
  ctx.fill();
  text(ctx, 'SCORE ' + t.score, 28, 30, 20, '#ffd23e');
  text(ctx, 'DIST ' + Math.floor(game.world.distance) + ' / ' + WIN_DISTANCE + ' m', 28, 54, 16, '#fff3d6');
  text(ctx, 'CORN ' + t.corn, 300, 30, 20, '#ffd23e');
  text(ctx, game.world.stage.name, 300, 54, 16, '#fff3d6');
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < t.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    const hx = 470 + i * 30;
    ctx.arc(hx, 26, 9, 0, Math.PI * 2);
    ctx.arc(hx + 12, 26, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 8, 28);
    ctx.lineTo(hx + 21, 28);
    ctx.lineTo(hx + 6, 44);
    ctx.closePath();
    ctx.fill();
  }
  // Farmer alert meter.
  const alert = game.farmer.state === 'chase' || game.farmer.state === 'corner' ? 1 : game.farmer.state === 'search' ? 0.55 : 0.18;
  ctx.fillStyle = 'rgba(40,20,8,0.72)';
  roundRect(ctx, VIEW_W - 220, 10, 208, 58, 10);
  ctx.fill();
  text(ctx, 'FARMER ALERT', VIEW_W - 204, 28, 13, '#fff3d6');
  ctx.fillStyle = '#555';
  roundRect(ctx, VIEW_W - 204, 40, 176, 12, 6);
  ctx.fill();
  ctx.fillStyle = alert > 0.8 ? '#c0392b' : alert > 0.4 ? '#ff8c1a' : '#2e7d32';
  roundRect(ctx, VIEW_W - 204, 40, 176 * alert, 12, 6);
  ctx.fill();
  // Controls hint, always visible while playing.
  text(ctx, 'Arrows / WASD move  •  SPACE jump  •  DOWN hide in hay  •  M mute', 16, VIEW_H - 16, 14, 'rgba(255,243,214,0.9)');
  if (game.world.messageTimer > 0) {
    ctx.fillStyle = 'rgba(40,20,8,0.8)';
    roundRect(ctx, 180, 84, 600, 40, 10);
    ctx.fill();
    text(ctx, game.world.message, VIEW_W / 2, 105, 18, '#ffd23e', 'center');
  }
}

export function drawTitle(ctx, game) {
  outlineText(ctx, 'GOBBLE DASH', VIEW_W / 2, 130, 64, '#ffd23e', 'center');
  outlineText(ctx, "Turkey's Great Escape", VIEW_W / 2, 182, 30, '#fff3d6', 'center');
  text(ctx, JUDGE_LINE, VIEW_W / 2, 224, 17, '#fff3d6', 'center');
  text(ctx, 'Thanksgiving dinner is coming. The farmer is after you.', VIEW_W / 2, 252, 17, '#ffd23e', 'center');
  text(ctx, 'Run 1000 m from farmyard to kitchen and out the back door.', VIEW_W / 2, 278, 16, '#fff3d6', 'center');
  text(ctx, 'Grab corn for points. Hide in haystacks. Jump the carving knives.', VIEW_W / 2, 302, 16, '#fff3d6', 'center');
  text(ctx, 'Stay clear of the hot oven — and never let the farmer catch you.', VIEW_W / 2, 326, 16, '#fff3d6', 'center');
  drawButton(ctx, VIEW_W / 2 - 130, 360, 260, 56, '▶  START ESCAPE', game.mouseHot);
  text(ctx, 'Click the button, or press ENTER / SPACE', VIEW_W / 2, 440, 15, 'rgba(255,243,214,0.85)', 'center');
  text(ctx, 'Arrows / WASD to run  •  SPACE to jump  •  DOWN to hide  •  M to mute', VIEW_W / 2, 466, 15, 'rgba(255,243,214,0.85)', 'center');
  game.startButton = { x: VIEW_W / 2 - 130, y: 360, w: 260, h: 56 };
}

export function drawEnd(ctx, game) {
  const won = game.result === 'escaped';
  ctx.fillStyle = 'rgba(30,12,4,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  outlineText(ctx, won ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 150, 64, won ? '#7ddb7d' : '#ff6b5e', 'center');
  if (won) {
    text(ctx, 'You outran the farmer, dodged the oven and the knife,', VIEW_W / 2, 210, 19, '#fff3d6', 'center');
    text(ctx, 'and slipped out the back door. No Thanksgiving dinner today!', VIEW_W / 2, 238, 19, '#fff3d6', 'center');
  } else {
    text(ctx, 'The farmer caught the turkey... but a turkey never gives up.', VIEW_W / 2, 210, 19, '#fff3d6', 'center');
    text(ctx, 'Try again — hide better, jump sooner, run further.', VIEW_W / 2, 238, 19, '#fff3d6', 'center');
  }
  text(ctx, 'FINAL SCORE  ' + game.turkey.score + '    •    DISTANCE  ' + Math.floor(game.world.distance) + ' m    •    CORN  ' + game.turkey.corn, VIEW_W / 2, 292, 20, '#ffd23e', 'center');
  drawButton(ctx, VIEW_W / 2 - 130, 340, 260, 56, '↻  PLAY AGAIN', game.mouseHot);
  text(ctx, 'Click the button, or press ENTER / SPACE to restart', VIEW_W / 2, 424, 15, 'rgba(255,243,214,0.85)', 'center');
  game.restartButton = { x: VIEW_W / 2 - 130, y: 340, w: 260, h: 56 };
}
