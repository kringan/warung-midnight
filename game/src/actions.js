// The story's brain: every click lands here and becomes either a line, an
// item, a flag or the ending. The rule of the house: puzzle steps follow the
// conversation, and the NPC remembers what you did with his night.

import { giveItem, takeItem, hasItem, advanceClock, beatOnce } from './state.js';
import { say, active } from './dialogue.js';
import { DANU_MEET, DANU_KOPI, DANU_STAMPED, DANU_UNSTAMPED, DANU_IDLE, CAT_LINES, FOUND_TICKET, LOOKS } from './data/dialogue.js';

export function resolveClick(state, dialogue, hotspot) {
  if (!hotspot) return;
  if (active(dialogue)) return; // the dialogue eats clicks while it speaks
  const verb = hotspot.verb;
  const id = hotspot.id;
  if (state.scene === 'pier') return resolvePier(state, dialogue, id);
  if (id === 'danu') return talkToDanu(state, dialogue);
  if (id === 'cat') return petCat(state, dialogue);
  if (verb === 'Look') return looks(state, dialogue, id);
  if (verb === 'Open') return openSomething(state, dialogue, id);
  if (verb === 'Take') return takeSomething(state, dialogue, id);
  if (verb === 'Use') return useSomething(state, dialogue, id);
  if (verb === 'Push') return pushCrate(state, dialogue);
  if (verb === 'Reach') return reachShelf(state, dialogue);
}

// ---------------------------------------------------------------- people

function talkToDanu(state, dialogue) {
  const f = state.flags;
  if (!f.introDone) {
    f.introDone = true;
    say(dialogue, DANU_MEET);
    advanceClock(state, 2);
    return;
  }
  if (f.ticketGiven) return; // the pier scene took over
  if (hasItem(state, 'stampedTicket')) {
    // the payoff: hand over the stamped brass token
    takeItem(state, 'stampedTicket');
    f.ticketStamped = true;
    f.ticketGiven = true;
    say(dialogue, DANU_STAMPED);
    advanceClock(state, 6);
    state.pendingEnding = true;
    return;
  }
  if (hasItem(state, 'brassTicket')) {
    say(dialogue, DANU_UNSTAMPED);
    return;
  }
  if (hasItem(state, 'kopi')) {
    // handing the cup over is its own verb: the pilot warms up and remembers
    takeItem(state, 'kopi');
    f.kopiGiven = true;
    advanceClock(state, 2);
    say(dialogue, DANU_KOPI);
    return;
  }
  if (f.kopiGiven && !f.toldTokenStory) {
    f.toldTokenStory = true;
    say(dialogue, DANU_KOPI);
    return;
  }
  // idle chatter cycles, because a pilot stuck on land repeats himself
  const pick = Math.floor(state.idleIndex ?? 0) % DANU_IDLE.length;
  state.idleIndex = (state.idleIndex ?? 0) + 1;
  say(dialogue, [DANU_IDLE[pick]]);
  if (beatOnce(state, 'ferryTime')) {
    f.knowsFerryTime = true;
    state.beats.ferryTime = false; // idle lines repeat, this note stays
    say(dialogue, [['Amba', '(Midnight sharp, then. The clock has sixty-two minutes to earn its keep.)']]);
  }
}

function petCat(state, dialogue) {
  const f = state.flags;
  if (!f.catFed && hasItem(state, 'driedFish')) {
    // the fish you carry does the talking; the truce is signed at once
    f.catFed = true;
    takeItem(state, 'driedFish');
    audio_meowHook(state);
    say(dialogue, CAT_LINES.fed);
    advanceClock(state, 2);
    return;
  }
  if (f.catFed && !f.ticketFound) {
    say(dialogue, CAT_LINES.digging);
    f.ticketFound = true;
    giveItem(state, 'brassTicket');
    advanceClock(state, 3);
    return;
  }
  if (f.ticketFound) {
    say(dialogue, CAT_LINES.after);
    f.catFollows = true;
    return;
  }
  if (!f.kopiGiven) {
    say(dialogue, CAT_LINES.before);
    if (beatOnce(state, 'catHint')) {
      say(dialogue, [['Amba', 'He only respects two currencies: dried fish and secrets. The jar is right there.']]);
    }
    return;
  }
  say(dialogue, CAT_LINES.before);
}

function audio_meowHook(state) {
  // the boot loop watches this counter and asks the audio engine for a purr
  state.purrCount = (state.purrCount ?? 0) + 1;
}

// ------------------------------------------------------------------ looks

function looks(state, dialogue, id) {
  const f = state.flags;
  if (id === 'stove' || id === 'window' || id === 'clock' || id === 'icebox' || id === 'door') {
    if (id === 'stove' && !f.stoveLit) return say(dialogue, LOOKS.stoveCold);
    return say(dialogue, LOOKS[id] ?? [['Amba', 'Rain, rust, routine. The warung triangle.']]);
  }
  say(dialogue, [['Amba', 'Nothing there but night and the smell of rain.']]);
}

// ------------------------------------------------------------------ opens

function openSomething(state, dialogue, id) {
  const f = state.flags;
  if (id === 'drawer' && !f.drawerOpen) {
    f.drawerOpen = true;
    giveItem(state, 'matches');
    say(dialogue, LOOKS.drawer);
    advanceClock(state, 1);
    return;
  }
  if (id === 'drawer') {
    say(dialogue, [['Amba', 'Already emptied of everything interesting. Which here means: matches.']]);
    return;
  }
  if (id === 'register' && !f.registerOpen) {
    f.registerOpen = true;
    giveItem(state, 'stamp');
    say(dialogue, LOOKS.register);
    advanceClock(state, 1);
    return;
  }
  if (id === 'register' && hasItem(state, 'brassTicket')) {
    // the stamp lives at the register, so the register is where brass gets inked
    takeItem(state, 'brassTicket');
    giveItem(state, 'stampedTicket');
    f.ticketStamped = true;
    advanceClock(state, 2);
    say(dialogue, [['Amba', 'One firm knock of the stamp: WARUNG TERANG, FARE PAID. Brass with a past now.']]);
    return;
  }
  if (id === 'register') {
    say(dialogue, [['Amba', 'The stamp is in my pocket now. Grandma would call that initiative.']]);
    return;
  }
}

// ------------------------------------------------------------------ takes

function takeSomething(state, dialogue, id) {
  if (id === 'cupShelf' && !hasItem(state, 'cup') && !state.flags.kopiGiven) {
    giveItem(state, 'cup');
    say(dialogue, [['Amba', 'One cup, chipped exactly where grandpa used to chip it.']]);
    return;
  }
  if (id === 'fishJar' && !hasItem(state, 'driedFish')) {
    giveItem(state, 'driedFish');
    say(dialogue, [['Amba', 'Three dried fish for customers, four for the cat. Grandma\'s arithmetic.']]);
    return;
  }
  say(dialogue, [['Amba', 'I have what I need from there.']]);
}

// ------------------------------------------------------------------- uses

function useSomething(state, dialogue, id) {
  const f = state.flags;
  if (id === 'stove' && !f.stoveLit) {
    if (!hasItem(state, 'matches')) {
      say(dialogue, [['Amba', 'Cold burner, and matches hide in drawers like shy money.']]);
      return;
    }
    f.stoveLit = true;
    advanceClock(state, 2);
    say(dialogue, [['Amba', 'Strike, hiss, catch. The kettle knows what happens next.']]);
    state.kettleTimer = 4; // seconds of burning before the whistle
    return;
  }
  if (id === 'stove' && f.stoveLit && hasItem(state, 'cup') && f.kettleHot && !f.kopiGiven) {
    // brew: cup + kettle water + the tin from your pocket
    if (!hasItem(state, 'coffeeTin')) {
      say(dialogue, [['Amba', 'Hot water alone is an apology, not a kopi. The tin lives on the high shelf.']]);
      return;
    }
    takeItem(state, 'cup');
    giveItem(state, 'kopi');
    say(dialogue, [['Amba', 'Two spoons. He looks like a two-spoons pilot.']]);
    return;
  }
  if (id === 'radio') {
    f.radioOn = !f.radioOn;
    say(dialogue, LOOKS.radio);
    return;
  }
  say(dialogue, [['Amba', 'Not now. The kettle has priorities.']]);
}

function pushCrate(state, dialogue) {
  const f = state.flags;
  if (f.crateMoved) {
    say(dialogue, [['Amba', 'It is exactly where it needs to be: under the tin, under my reach.']]);
    return;
  }
  f.crateMoved = true;
  advanceClock(state, 1);
  say(dialogue, [['Amba', 'Heave. Now the top shelf is a shelf, not a rumour.']]);
}

function reachShelf(state, dialogue) {
  const f = state.flags;
  if (!f.crateMoved) {
    say(dialogue, [['Amba', 'The tin sits a full arm too high. Grandma put it there on purpose; I am sure of it.']]);
    return;
  }
  if (hasItem(state, 'coffeeTin')) {
    say(dialogue, [['Amba', 'Already pocketed. The shelf looks prouder empty.']]);
    return;
  }
  giveItem(state, 'coffeeTin');
  say(dialogue, [['Amba', 'One tin of hill coffee, dusty and honourable.']]);
}

// ------------------------------------------------------------------- pier

function resolvePier(state, dialogue, id) {
  if (id === 'ferry') {
    say(dialogue, [['Amba', 'Gone around the breakwater. The gold coins on the water are all that is left of him.']]);
  } else if (id === 'sambalPier') {
    say(dialogue, [['Sambal', 'Prrr. (Dry at last, and still owed one fish.)']]);
  } else if (id === 'harbourBell') {
    say(dialogue, [['Amba', '(One soft knock on the bell. For the crossing, and for grandma.)']]);
  }
}
