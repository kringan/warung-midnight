// The paint box: every reusable stroke, silhouette and light the renderer
// composes with. All art is drawn here in code - no images, no fonts, no
// assets - so the whole game is original by construction.

import { TAU, createRandom, lerp } from './util.js';

// A soft radial light: the single most important trick in a night scene.
export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, radius * 0.05, x, y, radius);
  g.addColorStop(0, colorWithAlpha(color, alpha));
  g.addColorStop(1, colorWithAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function colorWithAlpha(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function verticalGradient(ctx, x, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(x, y0, x, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

// Wooden planks with grain lines. toneA/B are the plank faces, line the gaps.
export function wood(ctx, x, y, w, h, toneA, toneB, gap) {
  const g = verticalGradient(ctx, x, y, y + h, toneA, toneB);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = gap;
  ctx.lineWidth = 1.2;
  const plank = Math.max(10, Math.floor(h / 4));
  for (let py = y + plank; py < y + h; py += plank) {
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
  ctx.strokeStyle = colorWithAlpha('#000000', 0.10);
  const rnd = createRandom(Math.floor(x * 7 + y * 13 + w));
  for (let i = 0; i < Math.floor(w / 26); i++) {
    const gx = x + rnd() * w;
    const gy = y + rnd() * h;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 8, gy + 3, gx + 20, gy + 1);
    ctx.stroke();
  }
}

// A standing person, painted as a warm-rimmed silhouette. pose shifts the
// shoulders and head so NPC lines read differently.
export function drawPerson(ctx, x, groundY, height, opts) {
  const headR = height * 0.09;
  const bodyH = height * 0.62;
  const shoulderW = height * (opts.broad ? 0.30 : 0.24);
  const hipY = groundY - bodyH * 0.28;
  const bodyTop = groundY - bodyH;
  const sway = Math.sin((opts.phase || 0)) * height * 0.008;
  ctx.save();
  // legs
  ctx.strokeStyle = opts.coat;
  ctx.lineWidth = height * 0.075;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - height * 0.05, hipY);
  ctx.lineTo(x - height * 0.05 + sway, groundY);
  ctx.moveTo(x + height * 0.05, hipY);
  ctx.lineTo(x + height * 0.05 + sway, groundY);
  ctx.stroke();
  // coat body
  ctx.fillStyle = opts.coat;
  ctx.beginPath();
  ctx.moveTo(x - shoulderW / 2, bodyTop + headR);
  ctx.quadraticCurveTo(x - shoulderW / 2 - height * 0.02, hipY - height * 0.05, x - height * 0.09, hipY);
  ctx.lineTo(x + height * 0.09, hipY);
  ctx.quadraticCurveTo(x + shoulderW / 2 + height * 0.02, hipY - height * 0.05, x + shoulderW / 2, bodyTop + headR);
  ctx.closePath();
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(x + sway, bodyTop - headR * 0.7, headR, 0, TAU);
  ctx.fill();
  // hat or hair: a flat brim reads "pilot cap" at small sizes
  if (opts.cap) {
    ctx.fillRect(x - headR * 1.5 + sway, bodyTop - headR * 1.5, headR * 3, headR * 0.5);
  }
  // warm rim light on one side: makes silhouettes pop from the dark
  ctx.strokeStyle = colorWithAlpha(opts.rim, 0.85);
  ctx.lineWidth = Math.max(2, height * 0.02);
  ctx.beginPath();
  ctx.arc(x + sway, bodyTop - headR * 0.7, headR, -Math.PI * 0.9, Math.PI * 0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + shoulderW / 2, bodyTop + headR);
  ctx.quadraticCurveTo(x + shoulderW / 2 + height * 0.02, hipY - height * 0.05, x + height * 0.09, hipY);
  ctx.stroke();
  ctx.restore();
}

// Sambal, the shop cat: a compact loaf that can curl, blink, or dig.
export function drawCat(ctx, x, y, w, opts) {
  const h = w * 0.5;
  const bob = opts.dig ? Math.sin(opts.t * 14) * 2 : Math.sin(opts.t * 2.1) * 1.2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = opts.tone;
  // body loaf
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.55, w * 0.48, h * 0.42, 0, 0, TAU);
  ctx.fill();
  // head with ears
  const hx = w * 0.78;
  ctx.beginPath();
  ctx.arc(hx, h * 0.28, w * 0.16, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx - w * 0.14, h * 0.14);
  ctx.lineTo(hx - w * 0.10, h * 0.0 - h * 0.12);
  ctx.lineTo(hx - w * 0.02, h * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx + w * 0.02, h * 0.06);
  ctx.lineTo(hx + w * 0.10, h * 0.0 - h * 0.14);
  ctx.lineTo(hx + w * 0.15, h * 0.12);
  ctx.closePath();
  ctx.fill();
  // tail curling over the loaf
  ctx.strokeStyle = opts.tone;
  ctx.lineWidth = w * 0.07;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.62);
  ctx.quadraticCurveTo(-w * 0.10, h * 0.30, w * 0.10, h * 0.10);
  ctx.stroke();
  if (opts.dig) {
    // digging paw flicks up
    ctx.strokeStyle = colorWithAlpha('#000000', 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.55, h * 0.6);
    ctx.lineTo(w * 0.62, h * 0.05 - Math.abs(Math.sin(opts.t * 14)) * h * 0.4);
    ctx.stroke();
  }
  // eyes: two warm dots, or happy arcs when fed
  if (opts.happy) {
    ctx.strokeStyle = '#ffd98c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hx - w * 0.06, h * 0.26, w * 0.045, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx + w * 0.07, h * 0.26, w * 0.045, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffd98c';
    ctx.beginPath();
    ctx.arc(hx - w * 0.05, h * 0.26, w * 0.028, 0, TAU);
    ctx.arc(hx + w * 0.08, h * 0.26, w * 0.028, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// Rain streaks drawn once per frame from a seeded stream plus time offset,
// positioned anywhere from a harbour window to a whole sky.
export function rain(ctx, x, y, w, h, t, seed, alpha) {
  const rnd = createRandom(seed);
  ctx.save();
  ctx.strokeStyle = `rgba(190,215,255,${alpha})`;
  ctx.lineWidth = 1;
  const drops = Math.floor(w * h / 2600);
  for (let i = 0; i < drops; i++) {
    const dx = x + rnd() * w;
    const baseY = y + rnd() * h;
    const speed = 380 + rnd() * 260;
    const dy = (baseY + t * speed) % (h + 40) - 20;
    const len = 14 + rnd() * 12;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 2, dy + len);
    ctx.stroke();
  }
  ctx.restore();
}

// Harbour bokeh seen through glass: soft dots that breathe slowly.
export function harbourBokeh(ctx, x, y, w, h, t) {
  const rnd = createRandom(20260207);
  const lights = 14;
  for (let i = 0; i < lights; i++) {
    const lx = x + 12 + rnd() * (w - 24);
    const ly = y + h * 0.45 + rnd() * (h * 0.5);
    const r = 3 + rnd() * 9;
    const breathe = 0.55 + 0.35 * Math.sin(t * (0.4 + rnd()) + i);
    const hue = rnd() > 0.72 ? '#ffd27a' : '#9fd8ff';
    glow(ctx, lx, ly, r * 3.2, hue, 0.5 * breathe);
    ctx.fillStyle = colorWithAlpha(hue, 0.85 * breathe);
    ctx.beginPath();
    ctx.arc(lx, ly, r * 0.5, 0, TAU);
    ctx.fill();
  }
}

// Raindrops crawling down the inside of the window pane.
export function windowCondensation(ctx, x, y, w, h, t, seed) {
  const rnd = createRandom(seed);
  ctx.save();
  ctx.strokeStyle = 'rgba(210,230,255,0.25)';
  for (let i = 0; i < 9; i++) {
    const lx = x + 8 + rnd() * (w - 16);
    const off = rnd() * h;
    const ly = y + ((t * 22 + off) % h);
    const len = 10 + rnd() * 26;
    ctx.lineWidth = 1 + rnd() * 1.6;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(lx + 2, ly + len * 0.6, lx - 1, ly + len);
    ctx.stroke();
  }
  ctx.restore();
}

// A subtle paper-grain overlay to make flat colours feel printed.
export function grainOverlay(ctx, w, h, seed) {
  const rnd = createRandom(seed);
  ctx.save();
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.restore();
}

export function vignette(ctx, w, h, strength) {
  const g = ctx.createRadialGradient(w / 2, h * 0.44, h * 0.35, w / 2, h * 0.5, w * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(4,6,14,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function mixColor(a, b, t) {
  return lerp(a, b, t);
}
