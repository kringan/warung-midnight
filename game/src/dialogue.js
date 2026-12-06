// The speech bar: a queue of [who, text] lines, one visible at a time, typed
// on at a fixed rate and advanced by click. The bar sits over the scene's
// lower-left so the room stays visible behind it.

const CHARS_PER_SECOND = 46;

export function createDialogue() {
  return {
    queue: [],
    who: '',
    text: '',
    shown: 0,
    done: true,
  };
}

export function say(dialogue, lines) {
  for (const line of lines) dialogue.queue.push(line);
  if (dialogue.done) nextLine(dialogue);
}

function nextLine(dialogue) {
  const line = dialogue.queue.shift();
  if (!line) {
    dialogue.done = true;
    dialogue.who = '';
    dialogue.text = '';
    dialogue.shown = 0;
    return;
  }
  dialogue.done = false;
  dialogue.who = line[0];
  dialogue.text = line[1];
  dialogue.shown = 0;
}

export function updateDialogue(dialogue, dt) {
  if (dialogue.done) return false;
  const before = dialogue.shown;
  dialogue.shown = Math.min(dialogue.text.length, dialogue.shown + CHARS_PER_SECOND * dt);
  return dialogue.shown !== before;
}

// Click behaviour: finish the typing first, then move on. Returns true when a
// click consumed it, false when the click belongs to the room.
export function clickDialogue(dialogue) {
  if (dialogue.done) return false;
  if (dialogue.shown < dialogue.text.length) {
    dialogue.shown = dialogue.text.length;
    return true;
  }
  nextLine(dialogue);
  return true;
}

export function active(dialogue) {
  return !dialogue.done;
}
