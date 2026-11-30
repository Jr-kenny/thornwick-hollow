// Crafting and building: recipes turn gathered stock into food, tools and a camp.
// Cooked food needs a lit fire nearby; structures go down where the player aims.
import { ITEMS, RECIPES, STRUCTURES } from './data.js';
import { addItem } from './world.js';

// True when the bag holds every cost of a recipe.
export function canAfford(state, recipe) {
  for (const [item, count] of Object.entries(recipe.cost)) {
    if ((state.bag[item] || 0) < count) return false;
  }
  return true;
}

// True when a lit fire (campfire or kiln) is close enough to cook at.
export function nearFire(state) {
  const p = state.player;
  return state.structures.some((s) => (s.kind === 'campfire' || s.kind === 'kiln') && Math.hypot(s.x - p.x, s.y - p.y) < 70);
}

// Craft one recipe: pay the costs, then add the item or arm the builder.
export function craft(state, recipe) {
  if (!canAfford(state, recipe)) {
    state.toast = 'Not enough materials';
    state.toastTimer = 1.6;
    return false;
  }
  if (recipe.fire && !nearFire(state)) {
    state.toast = 'Cooking needs a campfire nearby';
    state.toastTimer = 1.8;
    return false;
  }
  for (const [item, count] of Object.entries(recipe.cost)) state.bag[item] -= count;
  state.crafted += 1;
  if (recipe.place) {
    state.buildKind = recipe.place;
    state.toast = `Placing ${STRUCTURES[recipe.place].name} — click to build`;
    state.toastTimer = 2.4;
    return true;
  }
  addItem(state, recipe.makes, recipe.count || 1);
  state.toast = `Crafted ${ITEMS[recipe.makes].name}`;
  state.toastTimer = 1.8;
  if (recipe.id === 'spear') {
    const q = state.quests.find((x) => x.id === 'spear');
    if (q) q.done = true;
  }
  return true;
}

// Place the armed structure at the aim point if the ground is clear.
export function placeStructure(state, x, y) {
  const kind = state.buildKind;
  if (!kind) return false;
  const def = STRUCTURES[kind];
  const p = state.player;
  if (Math.hypot(x - p.x, y - p.y) > 130) {
    state.toast = 'Too far to build there';
    state.toastTimer = 1.4;
    return false;
  }
  for (const s of state.structures) {
    if (Math.hypot(x - s.x, y - s.y) < s.def.r + def.r) {
      state.toast = 'Something stands there';
      state.toastTimer = 1.4;
      return false;
    }
  }
  state.structures.push({ kind, def, x, y, hp: def.hp, born: state.day * 1000 + state.time });
  state.buildKind = null;
  state.built += 1;
  state.toast = `${def.name} built`;
  state.toastTimer = 1.8;
  if (kind === 'campfire') {
    const q = state.quests.find((x2) => x2.id === 'fire');
    if (q) q.done = true;
  }
  if (kind === 'shelter') {
    const q = state.quests.find((x2) => x2.id === 'shelter');
    if (q) q.done = true;
  }
  return true;
}

// The recipe list with affordability, for the crafting panel.
export function recipeRows(state) {
  return RECIPES.map((recipe) => ({
    recipe,
    affordable: canAfford(state, recipe) && (!recipe.fire || nearFire(state)),
    costText: Object.entries(recipe.cost).map(([item, count]) => `${ITEMS[item].name} ${state.bag[item] || 0}/${count}`).join(' · '),
  }));
}
