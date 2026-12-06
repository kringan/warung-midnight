// Every line the game speaks. Grouped by story beat so the actions module can
// queue a whole exchange and the player reads it at typewriter speed.

export const INTRO = [
  ['Amba', 'Eleven thirty-eight. Rain since dusk. One customer left in the whole world, and he is drinking it slowly.'],
  ['Amba', 'Grandma says: lock the till, feed the cat, mind the kettle. In that order.'],
];

export const DANU_MEET = [
  ['Pak Danu', 'Evening, little shopkeeper. Is the kettle still awake?'],
  ['Amba', 'Always. What brings the pilot of the last ferry into my rain?'],
  ['Pak Danu', 'A disaster with four brass corners. My fare token is gone - dropped somewhere between my boat and this stool.'],
  ['Pak Danu', 'No token, no crossing. The harbour master is a kind man, but his stamp is a stamp.'],
  ['Amba', 'Then we have ninety minutes to find four brass corners. Sit. Warm up. Think.'],
];

export const DANU_KOPI = [
  ['Pak Danu', 'Ah... that smell. Hill coffee, rain outside, a stool that creaks exactly right.'],
  ['Pak Danu', 'You know, the token was new-minted. Shiny. Sambal batted it across the floor like a hockey puck.'],
  ['Amba', 'Sambal? The cat treats the floor like a savings bank.'],
];

export const DANU_STAMPED = [
  ['Pak Danu', 'Ink and brass. You just bought me a midnight.'],
  ['Pak Danu', 'When you finally take a day off, come to the pier. I will show you where the rain begins.'],
];

export const DANU_UNSTAMPED = [
  ['Pak Danu', 'Brass without ink is just a coin, child. The harbour master reads stamps, not hearts.'],
];

export const DANU_IDLE = [
  ['Pak Danu', 'Forty minutes. The boat rocks like it knows.'],
  ['Pak Danu', 'My grandfather piloted this same crossing. In fog, with a kerosene lamp and stubbornness.'],
  ['Pak Danu', 'That radio of yours plays the same three songs. I have counted.'],
];

export const CAT_LINES = {
  before: [
    ['Sambal', 'Mrrp. (The cat opens one eye, evaluates your soul, finds it middling.)'],
  ],
  fed: [
    ['Sambal', 'Prrrb. (The fish vanishes. A truce is signed.)'],
    ['Amba', 'Good, full stomach. Now - about the shiny thing you stole...'],
  ],
  digging: [
    ['Sambal', 'Scratch scratch. (Under the icebox, one proud paw unearths a brass corner.)'],
    ['Amba', 'Sambal! You furry little pawn shop!'],
  ],
  after: [
    ['Sambal', 'Mrow. (The cat permits this.)'],
  ],
};

export const FOUND_TICKET = [
  ['Amba', 'One brass ferry token, slightly cat-warmed. Now it needs the shop stamp, or it is only a coin with ambitions.'],
];

export const ENDING = [
  ['Pak Danu', 'Keep the compass. It points at whatever you should not be late for.'],
  ['Amba', 'Fly safe, pilot. The kettle stays awake.'],
  [' ', '12:04. The ferry noses out into the rain, and the harbour lights answer in the only language they know.'],
  ['Amba', 'Shift complete. Grandma would approve of the order: till, cat, kettle - and one ferry, as a bonus.'],
];

export const LOOKS = {
  window: [
    ['Amba', 'Rain on the glass, harbour lights smudged into gold coins. The ferry is a dark shape with one lit tooth.'],
  ],
  clock: [
    ['Amba', 'The wall clock loses two minutes a day and nobody minds. Out here, even time takes its time.'],
  ],
  icebox: [
    ['Amba', 'Grandma\'s icebox. Cold on the inside, forty years of gossip on the outside.'],
  ],
  door: [
    ['Amba', 'Locked at midnight. Grandma\'s rule, and the night keeps it for her.'],
  ],
  stoveCold: [
    ['Amba', 'The kettle waits on a cold burner. Somewhere in this room there are matches; drawers swallow things.'],
  ],
  drawer: [
    ['Amba', 'Drawer one: string, stamps of dead shops, and - yes - a matchbox.'],
  ],
  register: [
    ['Amba', 'The register drawer keeps the shop stamp and half a biscuit. Only one of those is legal tender.'],
  ],
  crate: [
    ['Amba', 'A soda crate, heavier than it looks. It would make a fine stepping stone for short arms and high shelves.'],
  ],
  radio: [
    ['Amba', 'Static, then a slow song from the coast. The rain keeps the beat.'],
  ],
};
