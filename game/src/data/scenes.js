// Where everything is. Each hotspot carries its rectangle, the verb the cursor
// promises, and the label it shows. Geometry is in canvas units (960 x 600),
// scene band is y 0..540, the bottom strip owns y 540..600.

export const CANVAS_W = 960;
export const CANVAS_H = 600;
export const SCENE_H = 540;

export const WARUNG = {
  name: 'warung',
  hotspots: [
    { id: 'coffeeTin', x: 96, y: 96, w: 58, h: 40, verb: 'Reach', label: 'Top shelf' },
    { id: 'cupShelf', x: 52, y: 214, w: 120, h: 52, verb: 'Take', label: 'Cup shelf' },
    { id: 'radio', x: 226, y: 150, w: 86, h: 62, verb: 'Use', label: 'Radio' },
    { id: 'stove', x: 60, y: 402, w: 120, h: 118, verb: 'Use', label: 'Stove & kettle' },
    { id: 'drawer', x: 258, y: 468, w: 88, h: 46, verb: 'Open', label: 'Counter drawer' },
    { id: 'register', x: 356, y: 448, w: 74, h: 62, verb: 'Open', label: 'Cash register' },
    { id: 'fishJar', x: 560, y: 402, w: 60, h: 56, verb: 'Take', label: 'Jar of dried fish' },
    { id: 'danu', x: 616, y: 296, w: 88, h: 224, verb: 'Talk', label: 'Pak Danu, ferry pilot' },
    { id: 'crate', x: 708, y: 452, w: 88, h: 88, verb: 'Push', label: 'Soda crate' },
    { id: 'cat', x: 816, y: 386, w: 96, h: 52, verb: 'Pet', label: 'Sambal the cat' },
    { id: 'icebox', x: 806, y: 442, w: 120, h: 98, verb: 'Look', label: 'Icebox' },
    { id: 'window', x: 520, y: 84, w: 250, h: 210, verb: 'Look', label: 'Rainy window' },
    { id: 'clock', x: 350, y: 96, w: 64, h: 64, verb: 'Look', label: 'Wall clock' },
    { id: 'door', x: 918, y: 300, w: 42, h: 240, verb: 'Look', label: 'Front door' },
  ],
};

export const PIER = {
  name: 'pier',
  hotspots: [
    { id: 'ferry', x: 620, y: 150, w: 260, h: 140, verb: 'Look', label: 'The 12:04 ferry' },
    { id: 'sambalPier', x: 180, y: 420, w: 90, h: 60, verb: 'Pet', label: 'Sambal, dry at last' },
    { id: 'harbourBell', x: 60, y: 220, w: 70, h: 90, verb: 'Use', label: 'Harbour bell' },
  ],
};

export function hotspotAt(scene, x, y) {
  for (let i = scene.hotspots.length - 1; i >= 0; i--) {
    const h = scene.hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
