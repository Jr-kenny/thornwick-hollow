// The four screenshot scenes behind ?shot=1..4. Each stages the real game state —
// a built camp at dusk, gathering at noon, wolves in the rain at night, and the
// crafting panel — so every frame is the game itself, played by its own rules.
import { STRUCTURES, WORLD } from './data.js';
import { addItem, spawnCreatures } from './world.js';

// Push gather nodes away from the player so the staged frame reads clearly.
function clearGround(state, radius) {
  const p = state.player;
  for (const n of state.nodes) {
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d < radius && d > 0.01) {
      n.x = p.x + ((n.x - p.x) / d) * (radius + 40);
      n.y = p.y + ((n.y - p.y) / d) * (radius + 40);
    }
  }
}

// Put a structure into the world without paying for it (scene staging only).
function place(state, kind, x, y) {
  state.structures.push({ kind, def: STRUCTURES[kind], x, y, hp: STRUCTURES[kind].hp });
}

// A stocked bag so the hotbar and resource line read as a lived-in inventory.
function stockBag(state) {
  const stock = { wood: 14, stone: 9, flint: 3, reed: 8, clay: 4, berry: 6, mushroom: 5, herb: 4, shell: 3, meat: 2, hide: 2, bone: 2, feather: 2, rope: 2, plank: 4, stew: 1, roast: 1, soup: 1, bandage: 2, axe: 1, spear: 1, rod: 1, fish: 1, egg: 2 };
  for (const [item, count] of Object.entries(stock)) addItem(state, item, count);
}

// Move one creature of a kind beside the player for the frame.
function bring(state, id, dx, dy) {
  const c = state.creatures.find((x) => x.def.id === id);
  if (c) { c.x = state.player.x + dx; c.y = state.player.y + dy; }
  return c;
}

// Stage the named scene and return which screen to draw over it.
export function stageShot(name, state) {
  const p = state.player;
  stockBag(state);
  state.selected = 'spear';
  if (name === '2') {
    // Noon in the pinewood: axe mid-swing at a pine, a hare and a deer nearby.
    state.time = 0.42;
    state.day = 1;
    p.x = WORLD.w * 0.33; p.y = WORLD.h * 0.46;
    clearGround(state, 120);
    p.hp = 96; p.hunger = 82; p.warmth = 100;
    const pine = state.nodes.find((n) => n.def.kind === 'pine' && Math.hypot(n.x - p.x, n.y - p.y) < 500);
    if (pine) { pine.x = p.x + 34; pine.y = p.y - 10; pine.shake = 0.7; pine.hitsLeft = 2; }
    p.swing = 0.55;
    p.swingDir = -0.3;
    bring(state, 'hare', -90, 60);
    bring(state, 'deer', 150, -70);
    state.toast = 'Gathered wood';
    state.toastTimer = 2;
    return 'play';
  }
  if (name === '3') {
    // Deep night in the rain: lantern light, two thornwolves and a wraith closing in.
    state.time = 0.94;
    state.day = 2;
    state.weather = 'rain';
    p.x = WORLD.w * 0.55; p.y = WORLD.h * 0.52;
    clearGround(state, 130);
    state.creatures.push(...spawnCreatures(state.rand, true));
    p.hp = 71; p.hunger = 44; p.warmth = 58;
    place(state, 'lantern', p.x - 26, p.y + 18);
    place(state, 'campfire', p.x + 60, p.y + 40);
    bring(state, 'wolf', 102, -46);
    const wolf2 = state.creatures.filter((x) => x.def.id === 'wolf')[1];
    if (wolf2) { wolf2.x = p.x - 108; wolf2.y = p.y - 18; }
    bring(state, 'wraith', 44, -118);
    bring(state, 'bat', -52, -96);
    p.swing = 0.4;
    p.swingDir = -0.4;
    state.toast = 'Night falls. The thornwolves are out.';
    state.toastTimer = 3;
    return 'play';
  }
  if (name === '4') {
    // The crafting panel over the marsh at golden hour, kiln and snares built.
    state.time = 0.72;
    state.day = 3;
    p.x = WORLD.w * 0.56; p.y = WORLD.h * 0.48;
    p.hp = 88; p.hunger = 63; p.warmth = 84;
    place(state, 'campfire', p.x - 70, p.y + 30);
    place(state, 'kiln', p.x + 90, p.y + 20);
    place(state, 'snare', p.x - 120, p.y - 60);
    place(state, 'storage', p.x + 40, p.y - 70);
    bring(state, 'toad', 190, 80);
    bring(state, 'crab', -190, 90);
    return 'craft';
  }
  // Shot 1, the cover: dusk at a built camp — shelter, campfire, thorn walls,
  // storage and a ward totem, the player fed and armed, a thornwolf at the light's edge.
  state.time = 0.74;
  state.day = 2;
  p.x = WORLD.w * 0.34; p.y = WORLD.h * 0.5;
  clearGround(state, 210);
  state.creatures.push(...spawnCreatures(state.rand, true));
  p.hp = 84; p.hunger = 67; p.warmth = 76;
  place(state, 'campfire', p.x + 6, p.y + 34);
  place(state, 'shelter', p.x - 96, p.y - 40);
  place(state, 'storage', p.x + 96, p.y - 30);
  place(state, 'totem', p.x - 40, p.y + 66);
  place(state, 'torchpost', p.x + 130, p.y + 60);
  place(state, 'wall', p.x - 150, p.y + 30);
  place(state, 'wall', p.x + 170, p.y - 60);
  place(state, 'lantern', p.x - 130, p.y - 90);
  bring(state, 'wolf', 116, -34);
  bring(state, 'hare', -180, 110);
  bring(state, 'deer', 240, 120);
  for (const q of state.quests) q.done = q.id !== 'night';
  state.toast = 'Campfire built';
  state.toastTimer = 2;
  return 'play';
}
