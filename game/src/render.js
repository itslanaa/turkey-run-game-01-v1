// Gobble Dash — small canvas helpers shared by every draw routine.
// One job: rounded boxes, outlined text, leaves and the autumn backdrop.
import { PALETTE, VIEW_W, VIEW_H, GROUND_Y } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color || '#fff';
  ctx.font = (weight || 'bold') + ' ' + size + 'px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function outlineText(ctx, str, x, y, size, color, align) {
  ctx.font = 'bold ' + size + 'px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(60,25,5,0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color || '#fff3d6';
  ctx.fillText(str, x, y);
}

export function drawBackdrop(ctx, stage, t) {
  // Sky gradient + sun + drifting autumn leaves.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.sky);
  grad.addColorStop(0.75, '#f2d492');
  grad.addColorStop(1, '#e8b96a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(830, 78, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,176,0.35)';
  ctx.beginPath();
  ctx.arc(830, 78, 52, 0, Math.PI * 2);
  ctx.fill();
  // Leaves.
  const leafColors = ['#c96a1e', '#d99a26', '#a34d12', '#7da23c'];
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 173 + t * (12 + i * 2)) % (VIEW_W + 40)) - 20;
    const ly = (i * 97) % 300 + Math.sin(t * 0.8 + i) * 12;
    ctx.fillStyle = leafColors[i % leafColors.length];
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(t + i) * 0.6);
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 24; i++) {
    ctx.fillRect((i * 97) % VIEW_W, GROUND_Y + 22 + ((i * 53) % 60), 26, 4);
  }
}

export function drawButton(ctx, x, y, w, h, label, hot) {
  ctx.fillStyle = hot ? '#ff8c1a' : '#e07b00';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 22, '#fff3d6', 'center');
}
