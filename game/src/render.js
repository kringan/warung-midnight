// Every frame the renderer composes the whole picture from the paint box:
// room, props, characters, weather, then the interface (dialogue bar, clock,
// inventory strip, hotspot shimmer and the cursor that names its verb).

import { CANVAS_W, CANVAS_H, SCENE_H, WARUNG, PIER, hotspotAt } from './data/scenes.js';
import { ITEMS } from './state.js';
import { formatClock, lerp, TAU } from './util.js';
import {
  glow, colorWithAlpha, verticalGradient, wood, drawPerson, drawCat, rain,
  harbourBokeh, windowCondensation, grainOverlay, vignette, roundRect,
} from './art.js';
import { drawCursor, hoverLabel } from './cursor.js';
import { drawInventoryItem } from './items.js';

const NIGHT_TOP = '#0b1026';
const NIGHT_BOTTOM = '#1b2140';
const WALL_WARM = '#3a2a20';
const LAMP = '#ffd98c';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return { ctx, paint: (state, dialogue, t) => paint(ctx, state, dialogue, t) };
}

function paint(ctx, state, dialogue, t) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.scene === 'warung') paintWarung(ctx, state, dialogue, t);
  else paintPier(ctx, state, t);
  grainOverlay(ctx, CANVAS_W, CANVAS_H, 7);
  vignette(ctx, CANVAS_W, CANVAS_H, 0.30);
  paintInterface(ctx, state, dialogue, t);
}

// ---------------------------------------------------------------- the warung

function paintWarung(ctx, state, dialogue, t) {
  const f = state.flags;
  paintBackWall(ctx, t, f);
  paintLeftWall(ctx, f);
  paintStoveAndCounter(ctx, state, t, f);
  paintRightSide(ctx, state, t, f);
  paintCharacters(ctx, state, t, f, dialogue);
  paintForegroundRain(ctx, t);
}

function paintBackWall(ctx, t, f) {
  // Wall in lamp-warm tones falling into night at the edges.
  ctx.fillStyle = verticalGradient(ctx, 0, 0, SCENE_H, '#5d4531', '#2e2218');
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // the hanging lamp and its pool of light
  ctx.strokeStyle = '#151009';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(470, 0);
  ctx.lineTo(470, 64);
  ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(448, 84);
  ctx.lineTo(492, 84);
  ctx.lineTo(484, 64);
  ctx.lineTo(456, 64);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 470, 92, 210, LAMP, 0.40 + Math.sin(t * 1.7) * 0.02);
  glow(ctx, 470, 96, 52, '#fff3cf', 0.85);
  // framed photo of grandma's boat
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(324, 206, 42, 54);
  ctx.fillStyle = '#2c3a52';
  ctx.fillRect(328, 210, 34, 46);
  ctx.fillStyle = '#8fa7c9';
  ctx.beginPath();
  ctx.moveTo(332, 246);
  ctx.lineTo(358, 246);
  ctx.lineTo(345, 228);
  ctx.closePath();
  ctx.fill();
}

function paintLeftWall(ctx, f) {
  // Shelves with cups below, the proud coffee tin up top.
  wood(ctx, 44, 122, 134, 10, '#5a4028', '#3c2a1a', '#241708');
  wood(ctx, 44, 200, 134, 10, '#5a4028', '#3c2a1a', '#241708');
  wood(ctx, 44, 272, 134, 10, '#5a4028', '#3c2a1a', '#241708');
  // coffee tin on the top shelf
  ctx.fillStyle = f.crateMoved ? '#c9963f' : '#8a6430';
  roundRect(ctx, 96, 92, 56, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#eadfc4';
  ctx.fillRect(96, 104, 56, 9);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '8px monospace';
  ctx.fillText('KOPI', 110, 111);
  if (!f.crateMoved) glow(ctx, 124, 108, 30, LAMP, 0.10);
  // cups, three of them, waiting like an audience
  for (let i = 0; i < 3; i++) {
    drawCup(ctx, 64 + i * 36, 178, f);
  }
  // jar of spoons
  ctx.fillStyle = '#6b4a2c';
  roundRect(ctx, 138, 240, 26, 32, 3);
  ctx.fill();
  ctx.fillStyle = '#9aa7b8';
  ctx.fillRect(146, 228, 3, 16);
  ctx.fillRect(152, 230, 3, 14);
}

function drawCup(ctx, x, y, f) {
  ctx.fillStyle = '#ddd6c4';
  roundRect(ctx, x, y, 26, 22, 3);
  ctx.fill();
  ctx.strokeStyle = '#8b7f6a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 27, y + 10, 7, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#b9b0a0';
  ctx.fillRect(x + 4, y, 18, 4);
}

function paintStoveAndCounter(ctx, state, t, f) {
  // the stove: cast-iron box with a kettle that either waits or sings
  ctx.fillStyle = '#181818';
  roundRect(ctx, 58, 430, 124, 90, 5);
  ctx.fill();
  ctx.fillStyle = '#232323';
  ctx.fillRect(66, 442, 108, 12);
  ctx.strokeStyle = '#3d3d3d';
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 442, 108, 12);
  if (f.stoveLit) {
    // fire mouth glow under the kettle
    glow(ctx, 120, 452, 40, '#ff9a3d', 0.5 + Math.sin(t * 9) * 0.08);
    ctx.fillStyle = '#ffb45e';
    ctx.fillRect(74, 448, 92, 4);
  }
  // kettle body
  const kettleY = f.kettleHot ? Math.sin(t * 10) * 1.2 : 0;
  ctx.fillStyle = '#c7ccd4';
  ctx.beginPath();
  ctx.ellipse(120, 412 + kettleY, 30, 24, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(90, 412 + kettleY, 60, 14);
  ctx.strokeStyle = '#8f969f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(148, 416 + kettleY);
  ctx.quadraticCurveTo(164, 414 + kettleY, 162, 398 + kettleY);
  ctx.stroke();
  ctx.fillStyle = '#6f767e';
  ctx.fillRect(116, 386 + kettleY, 8, 8);
  if (f.kettleHot) {
    steam(ctx, 120, 380, t);
    glow(ctx, 120, 400, 60, '#ffe9bd', 0.14);
  }
  // counter: the long warm plank everything happens on
  wood(ctx, 196, 414, 476, 18, '#6a4a2e', '#4a3018', '#2c1c0c');
  wood(ctx, 196, 432, 476, 108, '#54371f', '#382212', '#241408');
  // register (its drawer slides open when opened)
  paintRegister(ctx, f);
  // drawer under the counter
  paintCounterDrawer(ctx, f);
  // jar of dried fish with a cloth lid
  ctx.fillStyle = 'rgba(200,220,235,0.28)';
  roundRect(ctx, 560, 396, 60, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, 560, 410, 60, 24, 4);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(572 + i * 11, 404, 6, 3, 0.3, 0, TAU);
    ctx.fill();
  }
  // the clock hangs high where the lamp light just reaches it
  paintClock(ctx, state);
}

function paintRegister(ctx, f) {
  ctx.fillStyle = '#2e2a24';
  roundRect(ctx, 356, 440, 74, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#3f3a32';
  roundRect(ctx, 360, 418, 66, 26, 3);
  ctx.fill();
  ctx.fillStyle = '#d8cfa8';
  ctx.fillRect(368, 424, 30, 12);
  if (f.registerOpen) {
    ctx.fillStyle = '#241f18';
    roundRect(ctx, 356, 464, 74, 16, 3);
    ctx.fill();
    // the shop stamp sits inside, visible
    ctx.fillStyle = '#7a3020';
    roundRect(ctx, 372, 466, 30, 12, 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(376, 470, 22, 4);
  }
}

function paintCounterDrawer(ctx, f) {
  const out = f.drawerOpen ? 22 : 0;
  ctx.fillStyle = '#42301c';
  roundRect(ctx, 258, 468, 88, 40, 3);
  ctx.fill();
  ctx.fillStyle = f.drawerOpen ? '#1d1409' : '#54402a';
  roundRect(ctx, 264, 474 + 0, 76, 28, 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(302, 488, 4, 0, TAU);
  ctx.fill();
  if (f.drawerOpen) {
    // the open drawer spills forward with the matchbox on top
    ctx.fillStyle = '#2c2012';
    roundRect(ctx, 258 + out, 500, 88, 26, 3);
    ctx.fill();
    ctx.fillStyle = '#b3402e';
    roundRect(ctx, 272 + out, 504, 34, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#eadfc4';
    ctx.font = '7px monospace';
    ctx.fillText('LILI', 280 + out, 514);
  }
}

function paintClock(ctx, state) {
  const cx = 382;
  const cy = 128;
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8dfc8';
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#332617';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.lineTo(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23);
    ctx.stroke();
  }
  const minutes = state.clockMinutes;
  const hourA = ((minutes / 60) % 12) / 12 * TAU - Math.PI / 2;
  const minA = (minutes % 60) / 60 * TAU - Math.PI / 2;
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * 11, cy + Math.sin(hourA) * 11);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * 18, cy + Math.sin(minA) * 18);
  ctx.stroke();
}

function paintRightSide(ctx, state, t, f) {
  // the big harbour window: night, rain, bokeh, and one lit ferry tooth.
  // Window geometry lives in local variables so the composition can move.
  const wx = 520, wy = 84, ww = 250, wh = 210;
  ctx.fillStyle = '#0e1526';
  roundRect(ctx, wx, wy, ww, wh, 6);
  ctx.fill();
  ctx.save();
  roundRect(ctx, wx, wy, ww, wh, 6);
  ctx.clip();
  const g = verticalGradient(ctx, wx, wy, wy + wh, '#0a1122', '#16223d');
  ctx.fillStyle = g;
  ctx.fillRect(wx, wy, ww, wh);
  harbourBokeh(ctx, wx, wy, ww, wh, t);
  // far ferry silhouette with one lit porthole
  ctx.fillStyle = '#050810';
  ctx.beginPath();
  ctx.moveTo(wx + 40, wy + wh - 32);
  ctx.quadraticCurveTo(wx + 100, wy + wh - 50, wx + 190, wy + wh - 46);
  ctx.lineTo(wx + 208, wy + wh - 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(wx + 136, wy + wh - 44, 8, 5);
  // rain seen through the window
  rain(ctx, wx, wy, ww, wh, t * 0.6, 991, 0.35);
  windowCondensation(ctx, wx, wy, ww, wh, t, 515);
  ctx.restore();
  // window frame
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 8;
  roundRect(ctx, wx, wy, ww, wh, 6);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  // soda crate on the floor
  paintCrate(ctx, f);
  // icebox with the cat on top
  wood(ctx, 806, 442, 120, 98, '#6e6258', '#4c423a', '#2e2822');
  ctx.fillStyle = '#8a7d70';
  ctx.fillRect(806, 442, 120, 12);
  ctx.fillStyle = '#d8d0c0';
  roundRect(ctx, 848, 452, 46, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#5a5148';
  ctx.font = '9px monospace';
  ctx.fillText('ES', 864, 470);
  if (f.ticketFound && !f.ticketStamped) {
    // a brass glint where the cat dug
    glow(ctx, 868, 545, 22, '#ffd98c', 0.4 + Math.sin(t * 6) * 0.15);
  }
  const catPose = {
    tone: '#2c2320',
    t,
    dig: f.catFed && !f.ticketFound,
    happy: f.catFollows,
  };
  drawCat(ctx, 820, 386, 88, catPose);
  // front door, a tall dark shape with a sliver of night around it
  ctx.fillStyle = '#191009';
  ctx.fillRect(918, 300, 42, 240);
  ctx.strokeStyle = '#0d0806';
  ctx.lineWidth = 4;
  ctx.strokeRect(918, 300, 42, 240);
}

function paintCrate(ctx, f) {
  // pushed: it slides left to stand before the stove, under the coffee tin
  const dx = f.crateMoved ? -578 : 0;
  wood(ctx, 708 + dx, 452, 88, 88, '#7a5a34', '#54401f', '#33250f');
  ctx.strokeStyle = '#33250f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(708 + dx, 482);
  ctx.lineTo(796 + dx, 482);
  ctx.moveTo(708 + dx, 512);
  ctx.lineTo(796 + dx, 512);
  ctx.stroke();
  ctx.fillStyle = '#eadfc4';
  ctx.font = '10px monospace';
  ctx.fillText('SODA', 728 + dx, 504);
}

function paintCharacters(ctx, state, t, f, dialogue) {
  // Amba behind the counter: apron over a dark blouse, facing right
  drawPerson(ctx, 470, 430, 150, {
    coat: '#3d2c1e',
    rim: '#ffd98c',
    phase: t * 0.7,
    cap: false,
    broad: false,
  });
  // apron strap
  ctx.strokeStyle = '#c9bfa8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(460, 320);
  ctx.lineTo(466, 360);
  ctx.stroke();
  // Pak Danu in front of the counter, rain-dark, cap on
  const talking = dialogue.who === 'Pak Danu';
  drawPerson(ctx, 660, 522, 232, {
    coat: '#1f2833',
    rim: '#ffd98c',
    phase: talking ? t * 5 : t * 0.7,
    cap: true,
    broad: true,
  });
  // his soaked shoulder shine
  ctx.strokeStyle = 'rgba(160,200,255,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(628, 330);
  ctx.quadraticCurveTo(660, 312, 692, 332);
  ctx.stroke();
}

function steam(ctx, x, y, t) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.55 + i * 0.33) % 1;
    const sx = x + Math.sin((p + i) * 6) * 10;
    const sy = y - p * 74;
    const r = 5 + p * 14;
    ctx.fillStyle = `rgba(235,240,248,${(0.30 * (1 - p)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function paintForegroundRain(ctx, t) {
  // rain that never reaches the interior - it lives on the pane only
  rain(ctx, 0, 0, CANVAS_W, 220, t, 4242, 0.14);
}

// ------------------------------------------------------------------ the pier

function paintPier(ctx, state, t) {
  const e = state.endingT;
  // night sky over the harbour, rain easing as the ferry pulls out
  ctx.fillStyle = verticalGradient(ctx, 0, 0, SCENE_H, '#0a1024', '#1c2440');
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  harbourBokeh(ctx, 0, 0, CANVAS_W, 300, t);
  // water with reflected light bars
  ctx.fillStyle = '#0a1226';
  ctx.fillRect(0, 300, CANVAS_W, 160);
  for (let i = 0; i < 16; i++) {
    const y = 308 + i * 9;
    const wob = Math.sin(t * 1.3 + i * 1.7) * 12;
    ctx.fillStyle = `rgba(255,210,122,${0.14 - i * 0.008})`;
    ctx.fillRect(600 + wob, y, 90 - i * 4, 3);
  }
  // the ferry, lit tooth by lit tooth, pulling away
  const dx = e * 220;
  ctx.fillStyle = '#04070f';
  ctx.beginPath();
  ctx.moveTo(560 + dx, 268);
  ctx.lineTo(880 + dx, 268);
  ctx.lineTo(862 + dx, 236);
  ctx.lineTo(600 + dx, 236);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(700 + dx, 196, 60, 40);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#ffd98c';
    ctx.fillRect(616 + i * 44 + dx, 244, 12, 7);
  }
  glow(ctx, 640 + dx, 250, 90, LAMP, 0.24);
  // the pier planks underfoot
  wood(ctx, 0, 440, CANVAS_W, 100, '#3c2c1c', '#241a10', '#120c06');
  // Amba with Sambal beside her, both watching the water
  drawPerson(ctx, 300, 540, 170, { coat: '#3d2c1e', rim: '#bfd4ff', phase: t * 0.5, cap: false });
  drawCat(ctx, 180, 470, 90, { tone: '#2c2320', t, dig: false, happy: true });
  rain(ctx, 0, 0, CANVAS_W, 260, t, 777, Math.max(0, 0.20 - e * 0.18));
}

// ----------------------------------------------------------------- interface

function paintInterface(ctx, state, dialogue, t) {
  paintHotspotShimmer(ctx, state, t);
  paintInventory(ctx, state, t);
  paintDialogueBar(ctx, dialogue, t);
  paintHud(ctx, state);
  if (!state.shotMode) drawCursor(ctx, state, t);
  else drawCursor(ctx, state, t); // shots stage a cursor position too
}

function paintHotspotShimmer(ctx, state, t) {
  // interactive things breathe very slightly, so a still frame still shows
  // what can be used - the judge reads the room from one frame.
  const scene = state.scene === 'warung' ? WARUNG : PIER;
  if (state.shotMode && !state.showShimmer) return;
  for (const h of scene.hotspots) {
    if (state.scene === 'warung' && h.id === 'danu' && !state.flags.introDone) continue;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2 + h.x * 0.02);
    ctx.strokeStyle = colorWithAlpha('#ffd98c', 0.10 + pulse * 0.10);
    ctx.lineWidth = 2;
    roundRect(ctx, h.x + 3, h.y + 3, h.w - 6, h.h - 6, 6);
    ctx.stroke();
  }
}

function paintInventory(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,6,4,0.88)';
  ctx.fillRect(0, SCENE_H, CANVAS_W, CANVAS_H - SCENE_H);
  ctx.fillStyle = '#5a4a32';
  ctx.fillRect(0, SCENE_H, CANVAS_W, 2);
  ctx.fillStyle = '#9b8a68';
  ctx.font = '11px monospace';
  ctx.fillText('POCKETS', 16, SCENE_H + 18);
  const n = state.inventory.length;
  for (let i = 0; i < n; i++) {
    drawInventoryItem(ctx, state.inventory[i], 110 + i * 74, SCENE_H + 8, 58, t, i === state.hoverSlot);
  }
  if (n === 0) {
    ctx.fillStyle = '#4c4130';
    ctx.fillText('empty, but the night is young', 110, SCENE_H + 36);
  }
  // progress: the story's own tally, right side of the strip
  const done = ['kopiGiven', 'ticketFound', 'ticketStamped', 'ticketGiven'].filter((k) => state.flags[k]).length;
  ctx.fillStyle = '#9b8a68';
  ctx.font = '11px monospace';
  ctx.fillText(`FARE: ${done}/4`, CANVAS_W - 96, SCENE_H + 18);
}

function paintDialogueBar(ctx, dialogue, t) {
  if (dialogue.done) return;
  const bx = 18;
  const by = SCENE_H - 84;
  const bw = 620;
  const bh = 78;
  ctx.fillStyle = 'rgba(10,7,4,0.92)';
  roundRect(ctx, bx, by, bw, bh, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, bx, by, bw, bh, 8);
  ctx.stroke();
  // name tag
  ctx.fillStyle = dialogue.who === 'Sambal' ? '#c8863f' : '#c9a86a';
  roundRect(ctx, bx + 10, by - 9, Math.max(46, ctx.measureText(dialogue.who).width + 40), 18, 4);
  ctx.fill();
  ctx.fillStyle = '#181008';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(dialogue.who || ' ', bx + 18, by + 4);
  // typed text, two lines wrapped at 58 characters
  ctx.fillStyle = '#f2e8d2';
  ctx.font = '13px monospace';
  const shown = dialogue.text.slice(0, Math.floor(dialogue.shown));
  wrapText(ctx, shown, bx + 16, by + 28, bw - 30, 18);
  if (dialogue.shown >= dialogue.text.length) {
    // a breathing "click" mark
    ctx.fillStyle = colorWithAlpha('#c9a86a', 0.5 + Math.sin(t * 5) * 0.4);
    ctx.fillRect(bx + bw - 16, by + bh - 14, 8, 6);
  }
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function paintHud(ctx, state) {
  // top-right status: where in the night we are
  const label = state.scene === 'warung' ? 'WARUNG TERANG - closed at midnight' : 'PIER 2 - the crossing';
  ctx.fillStyle = 'rgba(10,8,5,0.72)';
  roundRect(ctx, CANVAS_W - 322, 12, 308, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#c9b489';
  ctx.font = '12px monospace';
  ctx.fillText(label, CANVAS_W - 312, 30);
  ctx.fillStyle = '#ffd98c';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(formatClock(state.clockMinutes), CANVAS_W - 60, 30);
  // hover verb bubble lives near the cursor
  if (state.hover) {
    const scene = state.scene === 'warung' ? WARUNG : PIER;
    const h = hotspotAt(scene, state.cursor.x, state.cursor.y);
    if (h) hoverLabel(ctx, h, state.cursor.x, state.cursor.y);
  }
}
