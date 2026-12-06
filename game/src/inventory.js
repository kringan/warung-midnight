// The inventory strip's own bookkeeping: order of pickup is order of display,
// two helper verbs, and nothing else touches the array directly.

export function giveItem(inventory, id) {
  inventory.push(id);
}

export function hasItem(inventory, id) {
  return inventory.includes(id);
}

export function removeItem(inventory, id) {
  const at = inventory.indexOf(id);
  if (at !== -1) inventory.splice(at, 1);
}
