// Inventory icons, each drawn from the same paint box as the room so the
// strip never breaks the art voice. One function per item family.

import { roundRect, glow } from './art.js';

export function drawInventoryItem(ctx, id, x, y, size, t, highlighted) {
  if (highlighted) glow(ctx, x + size / 2, y + size / 2, size * 0.8, '#ffd98c', 0.25);
  ctx.save();
  roundRect(ctx, x, y, size, size - 4, 6);
  ctx.fillStyle = 'rgba(60,44,26,0.9)';
  ctx.fill();
  ctx.strokeStyle = highlighted ? '#ffd98c' : '#8a6f47';
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, size, size - 4, 6);
  ctx.stroke();
  const cx = x + size / 2;
  const cy = y + (size - 4) / 2;
  if (id === 'matches') drawMatches(ctx, cx, cy);
  else if (id === 'cup') drawCupIcon(ctx, cx, cy, false);
  else if (id === 'coffeeTin') drawTin(ctx, cx, cy);
  else if (id === 'kopi') drawCupIcon(ctx, cx, cy, true);
  else if (id === 'driedFish') drawFish(ctx, cx, cy);
  else if (id === 'brassTicket' || id === 'stampedTicket') drawTicket(ctx, cx, cy, id === 'stampedTicket', t);
  else if (id === 'stamp') drawStamp(ctx, cx, cy);
  ctx.restore();
}

function drawMatches(ctx, cx, cy) {
  ctx.fillStyle = '#b3402e';
  roundRect(ctx, cx - 15, cy - 9, 30, 18, 2);
  ctx.fill();
  ctx.fillStyle = '#eadfc4';
  ctx.fillRect(cx - 15, cy - 2, 30, 4);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(cx + 9, cy - 7, 6, 4);
}

function drawCupIcon(ctx, cx, cy, full) {
  ctx.fillStyle = '#ddd6c4';
  roundRect(ctx, cx - 13, cy - 10, 24, 20, 3);
  ctx.fill();
  ctx.strokeStyle = '#8b7f6a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx + 12, cy, 6, -1.2, 1.2);
  ctx.stroke();
  if (full) {
    ctx.fillStyle = '#3a2414';
    ctx.beginPath();
    ctx.ellipse(cx - 1, cy - 9, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(235,240,248,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 13);
    ctx.quadraticCurveTo(cx + 2, cy - 22, cx - 2, cy - 28);
    ctx.stroke();
  }
}

function drawTin(ctx, cx, cy) {
  ctx.fillStyle = '#c9963f';
  roundRect(ctx, cx - 12, cy - 12, 24, 24, 3);
  ctx.fill();
  ctx.fillStyle = '#eadfc4';
  ctx.fillRect(cx - 12, cy - 3, 24, 6);
}

function drawFish(ctx, cx, cy) {
  ctx.fillStyle = '#c9a86a';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.4);
  ctx.beginPath();
  ctx.ellipse(-2, 0, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(17, -6);
  ctx.lineTo(17, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(-9, -1, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStamp(ctx, cx, cy) {
  ctx.fillStyle = '#7a3020';
  roundRect(ctx, cx - 14, cy - 4, 28, 12, 2);
  ctx.fill();
  ctx.fillStyle = '#5a2418';
  ctx.fillRect(cx - 4, cy - 12, 8, 8);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(cx - 10, cy + 1, 20, 3);
}

function drawTicket(ctx, cx, cy, stamped, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(t * 1.2) * 0.06);
  ctx.fillStyle = '#b08d3e';
  roundRect(ctx, -16, -9, 32, 18, 2);
  ctx.fill();
  ctx.fillStyle = '#6e5622';
  ctx.fillRect(-16, -3, 32, 1.5);
  if (stamped) {
    ctx.strokeStyle = '#a03028';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, 2, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(10, 2);
    ctx.stroke();
  }
  ctx.restore();
}
