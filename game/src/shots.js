// Staged states for the four screenshots. Each one fast-forwards the story to
// a real moment of play and freezes the weather clock so the frame is
// reproducible; the game's own renderer paints it, nothing is composited.

import { say } from './dialogue.js';

export function stageShot(state, dialogue, name) {
  state.shotMode = true;
  state.showShimmer = true;
  if (name === 'cover') stageCover(state, dialogue);
  else if (name === 'kettle') stageKettle(state, dialogue);
  else if (name === 'cat') stageCat(state, dialogue);
  else if (name === 'end') stageEnd(state, dialogue);
}

function stageCover(state, dialogue) {
  const f = state.flags;
  f.introDone = true;
  f.drawerOpen = true;
  f.stoveLit = true;
  f.kettleHot = true;
  state.inventory.push('matches', 'driedFish');
  f.kopiGiven = false;
  state.hover = 'stove';
  state.cursor = { x: 118, y: 420 };
  say(dialogue, [
    ['Pak Danu', 'My fare token is gone - dropped somewhere between my boat and this stool.'],
  ]);
  dialogue.shown = dialogue.text.length;
}

function stageKettle(state, dialogue) {
  const f = state.flags;
  f.introDone = true;
  f.drawerOpen = true;
  f.stoveLit = true;
  f.kettleHot = true;
  f.crateMoved = true;
  state.inventory.push('cup', 'coffeeTin');
  state.hover = 'stove';
  state.cursor = { x: 132, y: 400 };
  say(dialogue, [['Amba', 'Strike, hiss, catch. The kettle knows what happens next.']]);
  dialogue.shown = dialogue.text.length;
}

function stageCat(state, dialogue) {
  const f = state.flags;
  f.introDone = true;
  f.kopiGiven = true;
  f.catFed = true;
  state.inventory.push('kopi', 'driedFish');
  state.hover = 'cat';
  state.cursor = { x: 838, y: 410 };
  say(dialogue, [
    ['Sambal', 'Scratch scratch. (Under the icebox, one proud paw unearths a brass corner.)'],
  ]);
  dialogue.shown = dialogue.text.length;
}

function stageEnd(state, dialogue) {
  const f = state.flags;
  f.introDone = true;
  f.ticketGiven = true;
  f.catFollows = true;
  state.scene = 'pier';
  state.endingT = 0.4;
  state.hover = 'ferry';
  state.cursor = { x: 700, y: 240 };
  say(dialogue, [
    ['Amba', 'Shift complete. Grandma would approve of the order: till, cat, kettle - and one ferry, as a bonus.'],
  ]);
  dialogue.shown = dialogue.text.length;
}
