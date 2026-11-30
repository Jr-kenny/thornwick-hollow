// World generation and the survival simulation: gather nodes scattered by biome,
// the player's health, hunger and warmth, the day-night clock and the weather.
import { BIOMES, CREATURES, DAY_SECONDS, NODES, PLAYER, WORLD } from './data.js';

// A small seeded random source so every run of the vale is the same vale.
export function makeRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Which biome a world x falls in.
export function biomeAt(x) {
  const f = x / WORLD.w;
  for (const b of BIOMES) if (f >= b.x0 && f < b.x1) return b;
  return BIOMES[BIOMES.length - 1];
}

// Scatter gather nodes through each biome, denser where the biome suits them.
export function scatterNodes(rand) {
  const nodes = [];
  for (const def of NODES) {
    const count = def.kind === 'pine' || def.kind === 'birch' ? 46 : 26;
    for (let i = 0; i < count; i += 1) {
      const biomeId = def.biomes[Math.floor(rand() * def.biomes.length)];
      const biome = BIOMES.find((b) => b.id === biomeId);
      const x = (biome.x0 + rand() * (biome.x1 - biome.x0)) * WORLD.w;
      const y = 60 + rand() * (WORLD.h - 120);
      nodes.push({ def, x, y, hitsLeft: def.hits, respawn: 0, shake: 0, seed: rand() * 10 });
    }
  }
  return nodes;
}

// Spawn the day's creatures in their biomes; night hunters arrive with the dark.
export function spawnCreatures(rand, night) {
  const list = [];
  for (const def of CREATURES) {
    if (def.night !== night && !(night && def.id === 'toad')) continue;
    const count = def.hostile ? 7 : 6;
    for (let i = 0; i < count; i += 1) {
      const biomeId = def.biomes[Math.floor(rand() * def.biomes.length)];
      const biome = BIOMES.find((b) => b.id === biomeId);
      list.push({
        def,
        x: (biome.x0 + rand() * (biome.x1 - biome.x0)) * WORLD.w,
        y: 80 + rand() * (WORLD.h - 160),
        hp: def.hp, vx: 0, vy: 0, wander: rand() * 6.28, flash: 0, spit: 0, seed: rand() * 10,
      });
    }
  }
  return list;
}

// A fresh survival state: dawn of day one, empty hands, a full belly.
export function makeState(seed) {
  const rand = makeRandom(seed);
  return {
    rand,
    nodes: scatterNodes(rand),
    creatures: spawnCreatures(rand, false),
    structures: [],
    drops: [],
    spits: [],
    player: {
      x: WORLD.w * 0.30, y: WORLD.h * 0.5, vx: 0, vy: 0, face: 1, swing: 0, swingDir: 0,
      hp: 100, hunger: 100, warmth: 100, stamina: 100, hurt: 0,
    },
    bag: {},
    selected: 'wood',
    time: 0.30, // fraction of the day; 0.30 is mid-morning
    day: 1,
    weather: 'clear',
    weatherTimer: 50,
    nightsSurvived: 0,
    wasNight: false,
    over: false,
    kills: 0,
    gathered: 0,
    crafted: 0,
    built: 0,
    toast: '',
    toastTimer: 0,
    quests: [
      { id: 'gather', text: 'Gather 6 wood and 3 stone', done: false },
      { id: 'fire', text: 'Build a campfire before dark', done: false },
      { id: 'spear', text: 'Craft a bone spear', done: false },
      { id: 'night', text: 'Survive the first night', done: false },
      { id: 'shelter', text: 'Raise a lean-to shelter', done: false },
    ],
  };
}

// True when the sun is down: the last fifth and first eighth of the day.
export function isNight(state) {
  return state.time > 0.80 || state.time < 0.08;
}

// Sun height 0..1 for tinting: 0 at midnight, 1 at noon.
export function sunHeight(state) {
  return Math.max(0, Math.sin((state.time - 0.08) / 0.72 * Math.PI));
}

// Advance the clock, the weather and the player's body by dt seconds.
export function stepBody(state, dt) {
  state.time += dt / DAY_SECONDS;
  if (state.time >= 1) {
    state.time -= 1;
    state.day += 1;
  }
  const night = isNight(state);
  if (night && !state.wasNight) {
    state.creatures.push(...spawnCreatures(state.rand, true));
    state.toast = 'Night falls. The thornwolves are out.';
    state.toastTimer = 4;
  }
  if (!night && state.wasNight) {
    state.nightsSurvived += 1;
    state.creatures = state.creatures.filter((c) => !c.def.night);
    state.toast = `Dawn of day ${state.day}. You survived the night.`;
    state.toastTimer = 4;
    const q = state.quests.find((x) => x.id === 'night');
    if (q) q.done = true;
  }
  state.wasNight = night;

  state.weatherTimer -= dt;
  if (state.weatherTimer <= 0) {
    const r = state.rand();
    state.weather = r < 0.55 ? 'clear' : r < 0.82 ? 'rain' : 'fog';
    state.weatherTimer = 45 + state.rand() * 60;
    if (state.weather === 'rain') { state.toast = 'Rain sweeps the vale. Keep warm.'; state.toastTimer = 3; }
  }

  const p = state.player;
  p.hunger = Math.max(0, p.hunger - dt * 0.55);
  const nearFire = state.structures.some((s) => (s.def.light > 0) && Math.hypot(s.x - p.x, s.y - p.y) < s.def.light);
  const nearShelter = state.structures.some((s) => s.kind === 'shelter' && Math.hypot(s.x - p.x, s.y - p.y) < 46);
  let warmthDelta = 0;
  if (night) warmthDelta -= 1.5;
  if (state.weather === 'rain') warmthDelta -= 1.6;
  if (nearFire) warmthDelta += 7;
  if (nearShelter) warmthDelta += 3;
  if (!night && state.weather === 'clear') warmthDelta += 2.2;
  p.warmth = Math.min(100, Math.max(0, p.warmth + warmthDelta * dt));
  if (p.hunger <= 0) p.hp -= dt * 1.1;
  if (p.warmth <= 0) p.hp -= dt * 0.9;
  if (p.hunger > 55 && p.warmth > 40 && p.hp > 0) p.hp = Math.min(100, p.hp + dt * 0.7);
  p.hurt = Math.max(0, p.hurt - dt * 3);
  p.swing = Math.max(0, p.swing - dt * 5);
  if (p.hp <= 0 && !state.over) {
    state.hp = 0;
    state.over = true;
  }
  state.toastTimer = Math.max(0, state.toastTimer - dt);

  for (const n of state.nodes) {
    n.shake = Math.max(0, n.shake - dt * 6);
    if (n.hitsLeft <= 0) {
      n.respawn -= dt;
      if (n.respawn <= 0) n.hitsLeft = n.def.hits;
    }
  }
  for (const d of state.drops) d.bob += dt * 4;
  return nearFire;
}

// Move the player with collision against solid structures and the world edge.
export function movePlayer(state, input, dt) {
  const p = state.player;
  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  const sprinting = input.sprint && p.stamina > 2 && (dx || dy);
  const speed = sprinting ? PLAYER.sprint : PLAYER.speed;
  if (sprinting) p.stamina = Math.max(0, p.stamina - dt * 22);
  else p.stamina = Math.min(100, p.stamina + dt * 16);
  if (dx) p.face = dx > 0 ? 1 : -1;
  let nx = p.x + (dx / len) * speed * dt;
  let ny = p.y + (dy / len) * speed * dt;
  nx = Math.max(20, Math.min(WORLD.w - 20, nx));
  ny = Math.max(20, Math.min(WORLD.h - 20, ny));
  for (const s of state.structures) {
    if (!s.def.solid) continue;
    const d = Math.hypot(nx - s.x, ny - s.y);
    const min = s.def.r + PLAYER.r - 4;
    if (d < min && d > 0.01) {
      nx = s.x + ((nx - s.x) / d) * min;
      ny = s.y + ((ny - s.y) / d) * min;
    }
  }
  p.x = nx;
  p.y = ny;
  p.moving = Boolean(dx || dy);
}

// The nearest live gather node within reach, or null.
export function nearestNode(state) {
  const p = state.player;
  let best = null;
  let bestD = PLAYER.reach + 18;
  for (const n of state.nodes) {
    if (n.hitsLeft <= 0) continue;
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

// Strike the nearest node: the axe fells in fewer hits, and a felled tree
// sometimes drops flint or a feather besides its main yield.
export function gatherFrom(state, node) {
  const hasAxe = (state.bag.axe || 0) > 0;
  node.hitsLeft -= hasAxe ? 2 : 1;
  node.shake = 1;
  state.player.swing = 1;
  state.player.swingDir = Math.atan2(node.y - state.player.y, node.x - state.player.x);
  const item = node.def.yields;
  if (node.hitsLeft <= 0) {
    node.respawn = 55;
    addItem(state, item, 2);
    if (node.def.kind === 'rock' && state.rand() < 0.5) addItem(state, 'flint', 1);
    if ((node.def.kind === 'pine' || node.def.kind === 'birch') && state.rand() < 0.3) addItem(state, 'feather', 1);
    if (node.def.kind === 'berry' && state.rand() < 0.25) addItem(state, 'egg', 1);
    state.toast = `Gathered ${item} ×2`;
  } else {
    addItem(state, item, 1);
    state.toast = `Gathered ${item}`;
  }
  state.toastTimer = 1.6;
  state.gathered += 1;
  const q = state.quests.find((x) => x.id === 'gather');
  if (q && (state.bag.wood || 0) >= 6 && (state.bag.stone || 0) >= 3) q.done = true;
}

// Add items to the bag and pick up any drop the player walks over.
export function addItem(state, item, count) {
  state.bag[item] = (state.bag[item] || 0) + count;
}

// Eat or use the selected item: food fills hunger, cooked food also heals,
// a bandage heals, and a rod fishes the shore and marsh pools.
export function useSelected(state) {
  const id = state.selected;
  const p = state.player;
  if ((state.bag[id] || 0) <= 0) return;
  if (id === 'bandage') {
    state.bag[id] -= 1;
    p.hp = Math.min(100, p.hp + 30);
    state.toast = 'Bandaged. +30 health';
    state.toastTimer = 1.8;
    return;
  }
  if (id === 'rod') {
    const biome = biomeAt(p.x).id;
    if (biome === 'shore' || biome === 'marsh') {
      addItem(state, 'fish', 1);
      state.toast = 'Caught a fish';
    } else {
      state.toast = 'Fish bite at the shore and marsh';
    }
    state.toastTimer = 1.8;
    return;
  }
  state.toastTimer = 1.8;
}

// Eat one of an item by id (hotbar number keys call this).
export function eatItem(state, id, def) {
  if (!def || !def.eat || (state.bag[id] || 0) <= 0) return false;
  state.bag[id] -= 1;
  const p = state.player;
  p.hunger = Math.min(100, p.hunger + def.eat);
  if (def.heal) p.hp = Math.min(100, p.hp + def.heal);
  state.toast = `Ate ${def.name.toLowerCase()}`;
  state.toastTimer = 1.6;
  return true;
}
