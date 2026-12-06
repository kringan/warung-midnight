// The cursor is part of the interface, not the OS: a warm ring with the verb
// it will perform written beside it, so the room answers before you click.

import { roundRect, colorWithAlpha } from './art.js';

export function drawCursor(ctx, state, t) {
  const { x, y } = state.cursor;
  const hot = Boolean(state.hover);
  const pulse = hot ? 1 + Math.sin(t * 7) * 0.12 : 1;
  ctx.save();
  ctx.strokeStyle = hot ? '#ffd98c' : 'rgba(230,220,200,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 9 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = hot ? '#ffd98c' : 'rgba(230,220,200,0.85)';
  ctx.beginPath();
  ctx.arc(x, y, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A small label plate under the cursor naming the target and the verb.
export function hoverLabel(ctx, hotspot, x, y) {
  const text = `${hotspot.verb} - ${hotspot.label}`;
  ctx.font = '12px monospace';
  const w = ctx.measureText(text).width + 18;
  const bx = Math.min(x + 16, 960 - w - 6);
  const by = y + 18;
  ctx.fillStyle = 'rgba(10,7,4,0.9)';
  roundRect(ctx, bx, by, w, 22, 5);
  ctx.fill();
  ctx.strokeStyle = colorWithAlpha('#c9a86a', 0.8);
  ctx.lineWidth = 1;
  roundRect(ctx, bx, by, w, 22, 5);
  ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.fillText(text, bx + 9, by + 15);
}
