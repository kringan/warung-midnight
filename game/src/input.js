// Pointer and click plumbing: find the hotspot under the cursor, promise its
// verb on the canvas cursor, and route clicks - dialogue first, then the
// room. Keyboard M mutes; everything else is the mouse.

import { hotspotAt, WARUNG, PIER } from './data/scenes.js';
import { resolveClick } from './actions.js';
import { clickDialogue, active } from './dialogue.js';

export function createInput(canvas, state, dialogue, audio) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    state.cursor.x = p.x;
    state.cursor.y = p.y;
    const scene = state.scene === 'warung' ? WARUNG : PIER;
    const hit = p.y < 540 ? hotspotAt(scene, p.x, p.y) : null;
    state.hover = hit ? hit.id : null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    audio.click();
    if (active(dialogue)) {
      clickDialogue(dialogue);
      return;
    }
    const p = toCanvas(event);
    if (p.y >= 540) return; // the inventory strip is display-only
    const scene = state.scene === 'warung' ? WARUNG : PIER;
    const hit = hotspotAt(scene, p.x, p.y);
    resolveClick(state, dialogue, hit);
  });

  return { toCanvas };
}
