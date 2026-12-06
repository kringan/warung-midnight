// The one mutable game state: inventory, story flags, the wall clock and the
// beats the story has reached. Nothing else stores progress, so any module can
// ask the state what the world remembers (the cat does, and so does Pak Danu).

import { giveItem as pushItem, hasItem as keepsItem, removeItem as dropItem } from './inventory.js';

export const ITEMS = {
  matches: { label: 'Matchbox', hint: 'Strike, and the night gets smaller.' },
  cup: { label: 'Empty cup', hint: 'Chipped at the lip, honest everywhere else.' },
  coffeeTin: { label: 'Coffee tin', hint: 'Robusta from the hills, older than the cat.' },
  kopi: { label: 'Hot kopi', hint: 'Black, sweet, steaming. Warung law.' },
  driedFish: { label: 'Dried fish', hint: 'Sambal would commit crimes for this.' },
  brassTicket: { label: 'Brass ticket', hint: 'Cold, scratched, unmistakably a token.' },
  stampedTicket: { label: 'Stamped ticket', hint: 'WARUNG TERANG - FARE PAID, said in ink.' },
  stamp: { label: 'Shop stamp', hint: 'Reads FARE PAID. The most powerful object in the room.' },
};

export function createState() {
  return {
    scene: 'warung',            // 'warung' | 'pier' once the ferry leaves
    inventory: [],              // item ids from ITEMS, drawn left to right
    flags: {
      introDone: false,
      drawerOpen: false,
      registerOpen: false,
      crateMoved: false,
      stoveLit: false,
      kettleHot: false,
      kopiGiven: false,
      catFed: false,
      catFollows: false,
      ticketFound: false,
      ticketStamped: false,
      ticketGiven: false,
      radioOn: false,
      toldTokenStory: false,
      knowsFerryTime: false,
    },
    clockMinutes: 23 * 60 + 38, // the wall clock behind the counter
    beats: {},                  // one-shot dialogue beats, keyed by name
    hover: null,                // hotspot id under the cursor
    cursor: { x: 480, y: 300 },
    endingT: 0,                 // 0..1 fade into the pier scene
  };
}

export function giveItem(state, id) {
  if (!keepsItem(state.inventory, id)) pushItem(state.inventory, id);
}

export function takeItem(state, id) {
  dropItem(state.inventory, id);
}

export function hasItem(state, id) {
  return keepsItem(state.inventory, id);
}

export function advanceClock(state, minutes) {
  state.clockMinutes = Math.min(state.clockMinutes + minutes, 24 * 60 + 6);
}

export function beatOnce(state, name) {
  if (state.beats[name]) return false;
  state.beats[name] = true;
  return true;
}
