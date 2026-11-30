// Thornwick Hollow data tables: five biomes, twenty-four items, eighteen recipes,
// eight creatures and eight buildable structures. Every name here is original.

// The five biomes, west to east across the vale. Each paints its own ground,
// scatters its own gather nodes and shelters its own creatures.
export const BIOMES = [
  { id: 'meadow', name: 'Clover Meadow', ground: '#5d7d3c', fleck: '#6f9147', x0: 0.00, x1: 0.22 },
  { id: 'pinewood', name: 'Sombre Pinewood', ground: '#3e5c33', fleck: '#4c6e3e', x0: 0.22, x1: 0.46 },
  { id: 'marsh', name: 'Reedmere Marsh', ground: '#4a5f3a', fleck: '#5a7046', x0: 0.46, x1: 0.66 },
  { id: 'shore', name: 'Shellshore', ground: '#8a7a52', fleck: '#9c8a5e', x0: 0.66, x1: 0.84 },
  { id: 'ashgrove', name: 'Ash Grove', ground: '#4c4438', fleck: '#5b5142', x0: 0.84, x1: 1.00 },
];

// Gather nodes: what stands in the world, what it yields, how many hits it takes,
// and which biomes it grows in. Twenty-four items come from these and from creatures.
export const NODES = [
  { kind: 'pine', name: 'Pine tree', yields: 'wood', hits: 4, biomes: ['pinewood', 'meadow'], color: '#2e4d27', trunk: '#5a4030', r: 22 },
  { kind: 'birch', name: 'Birch tree', yields: 'wood', hits: 3, biomes: ['meadow', 'marsh'], color: '#7fae56', trunk: '#cfc8b8', r: 18 },
  { kind: 'rock', name: 'Flint rock', yields: 'stone', hits: 4, biomes: ['shore', 'ashgrove', 'pinewood'], color: '#7d7f82', trunk: '#5c5e60', r: 16 },
  { kind: 'berry', name: 'Berry bush', yields: 'berry', hits: 2, biomes: ['meadow', 'pinewood'], color: '#4d7a35', trunk: '#6b4a8a', r: 15 },
  { kind: 'mushroom', name: 'Mushroom ring', yields: 'mushroom', hits: 2, biomes: ['pinewood', 'ashgrove', 'marsh'], color: '#b08a5a', trunk: '#d8c9a8', r: 14 },
  { kind: 'reed', name: 'Reed bed', yields: 'reed', hits: 2, biomes: ['marsh', 'shore'], color: '#8fa653', trunk: '#c9bd7a', r: 15 },
  { kind: 'clay', name: 'Clay pit', yields: 'clay', hits: 3, biomes: ['marsh', 'shore'], color: '#9a6b4f', trunk: '#7c543e', r: 16 },
  { kind: 'herb', name: 'Herb patch', yields: 'herb', hits: 2, biomes: ['meadow', 'ashgrove'], color: '#6fae7d', trunk: '#e8e3b0', r: 13 },
  { kind: 'shell', name: 'Shell drift', yields: 'shell', hits: 2, biomes: ['shore'], color: '#d8cbb0', trunk: '#b09a78', r: 13 },
  { kind: 'log', name: 'Fallen log', yields: 'wood', hits: 3, biomes: ['pinewood', 'ashgrove', 'marsh'], color: '#6b4f33', trunk: '#4d3823', r: 17 },
];

// Items: resources, foods, tools and placeables. `eat` restores hunger (and health
// for cooked food); `tool` speeds gathering or fighting; `place` builds a structure.
export const ITEMS = {
  wood: { name: 'Wood', color: '#8a6238', glyph: 'W' },
  stone: { name: 'Stone', color: '#8d8f92', glyph: 'S' },
  flint: { name: 'Flint', color: '#5f6468', glyph: 'F' },
  reed: { name: 'Reed', color: '#a8b45e', glyph: 'R' },
  clay: { name: 'Clay', color: '#a06a4a', glyph: 'C' },
  berry: { name: 'Berries', color: '#7a4a9a', glyph: 'B', eat: 12 },
  mushroom: { name: 'Mushrooms', color: '#c09a68', glyph: 'M', eat: 10 },
  herb: { name: 'Herbs', color: '#7dbb8a', glyph: 'H' },
  shell: { name: 'Shells', color: '#e0d3b4', glyph: 'O' },
  meat: { name: 'Raw meat', color: '#b05a52', glyph: 'm' },
  hide: { name: 'Hide', color: '#a87c50', glyph: 'h' },
  bone: { name: 'Bone', color: '#e3dcc4', glyph: 'b' },
  feather: { name: 'Feather', color: '#cfd8e2', glyph: 'f' },
  egg: { name: 'Egg', color: '#efe6cc', glyph: 'e', eat: 8 },
  fish: { name: 'Fish', color: '#7fa8c9', glyph: 'i' },
  rope: { name: 'Rope', color: '#c2a878', glyph: 'r' },
  plank: { name: 'Plank', color: '#b08a54', glyph: 'P' },
  stew: { name: 'Berry stew', color: '#8a4a7a', glyph: 'u', eat: 38, heal: 10 },
  roast: { name: 'Roast meat', color: '#9a5a3a', glyph: 'o', eat: 46, heal: 14 },
  soup: { name: 'Mushroom soup', color: '#a8845a', glyph: 'n', eat: 34, heal: 12 },
  bandage: { name: 'Bandage', color: '#e8e2d2', glyph: '+', healOnly: 30 },
  axe: { name: 'Stone axe', color: '#7d7f82', glyph: 'A', tool: 'axe' },
  spear: { name: 'Bone spear', color: '#d8cfb2', glyph: '!', tool: 'spear' },
  rod: { name: 'Fishing rod', color: '#8a6238', glyph: 'J', tool: 'rod' },
};

// Eighteen recipes. Gathering leads to crafting, and crafting answers the night:
// light, warmth, food that heals, and a camp that holds.
export const RECIPES = [
  { id: 'rope', name: 'Twist rope', makes: 'rope', count: 1, cost: { reed: 3 } },
  { id: 'plank', name: 'Saw planks', makes: 'plank', count: 2, cost: { wood: 2 } },
  { id: 'axe', name: 'Stone axe', makes: 'axe', count: 1, cost: { wood: 2, stone: 2, rope: 1 } },
  { id: 'spear', name: 'Bone spear', makes: 'spear', count: 1, cost: { wood: 2, bone: 1, rope: 1 } },
  { id: 'rod', name: 'Fishing rod', makes: 'rod', count: 1, cost: { wood: 2, rope: 1, feather: 1 } },
  { id: 'bandage', name: 'Herb bandage', makes: 'bandage', count: 1, cost: { herb: 2, reed: 1 } },
  { id: 'stew', name: 'Berry stew (at fire)', makes: 'stew', count: 1, cost: { berry: 3, clay: 1 }, fire: true },
  { id: 'roast', name: 'Roast meat (at fire)', makes: 'roast', count: 1, cost: { meat: 1, wood: 1 }, fire: true },
  { id: 'soup', name: 'Mushroom soup (at fire)', makes: 'soup', count: 1, cost: { mushroom: 3, herb: 1 }, fire: true },
  { id: 'campfire', name: 'Campfire', place: 'campfire', cost: { wood: 4, stone: 3 } },
  { id: 'torchpost', name: 'Torch post', place: 'torchpost', cost: { wood: 2, reed: 1 } },
  { id: 'wall', name: 'Thorn wall', place: 'wall', cost: { wood: 3, plank: 1 } },
  { id: 'shelter', name: 'Lean-to shelter', place: 'shelter', cost: { wood: 6, reed: 4, plank: 2 } },
  { id: 'storage', name: 'Storage crate', place: 'storage', cost: { plank: 3, rope: 1 } },
  { id: 'lantern', name: 'Shell lantern', place: 'lantern', cost: { shell: 2, wood: 1, herb: 1 } },
  { id: 'kiln', name: 'Clay kiln', place: 'kiln', cost: { clay: 5, stone: 3 } },
  { id: 'snare', name: 'Hare snare', place: 'snare', cost: { reed: 2, wood: 1 } },
  { id: 'totem', name: 'Ward totem', place: 'totem', cost: { bone: 2, wood: 2, feather: 1 } },
];

// Eight creatures, each told apart at a glance: shape, colour and behaviour differ.
// Day creatures feed you; night creatures hunt you; the totem and fire hold them off.
export const CREATURES = [
  { id: 'hare', name: 'Vale hare', hp: 12, speed: 95, hostile: false, night: false, color: '#b8a888', accent: '#e8e0cc', r: 11, drops: { meat: 1, hide: 1 }, biomes: ['meadow', 'pinewood'] },
  { id: 'crab', name: 'Shell crab', hp: 16, speed: 55, hostile: false, night: false, color: '#c96a4a', accent: '#e8a888', r: 12, drops: { meat: 1, shell: 1 }, biomes: ['shore'] },
  { id: 'deer', name: 'Thorn deer', hp: 30, speed: 120, hostile: false, night: false, color: '#a87c50', accent: '#e3d0a8', r: 16, drops: { meat: 2, hide: 1, bone: 1 }, biomes: ['meadow', 'pinewood', 'ashgrove'] },
  { id: 'boar', name: 'Mire boar', hp: 38, speed: 105, hostile: false, night: false, color: '#6b5540', accent: '#d8c9a8', r: 15, drops: { meat: 2, hide: 1 }, biomes: ['marsh', 'ashgrove'] },
  { id: 'wolf', name: 'Thornwolf', hp: 34, speed: 128, hostile: true, night: true, color: '#646e82', accent: '#e85a3a', r: 15, dmg: 9, drops: { meat: 1, hide: 1, bone: 1 }, biomes: ['pinewood', 'meadow', 'ashgrove'] },
  { id: 'wraith', name: 'Mire wraith', hp: 26, speed: 88, hostile: true, night: true, color: '#7a9a8a', accent: '#d8f0e0', r: 14, dmg: 7, drops: { herb: 2, feather: 1 }, biomes: ['marsh'] },
  { id: 'toad', name: 'Spitter toad', hp: 22, speed: 60, hostile: true, night: false, color: '#7a9a4a', accent: '#e8d84a', r: 13, dmg: 6, ranged: true, drops: { meat: 1, herb: 1 }, biomes: ['marsh', 'shore'] },
  { id: 'bat', name: 'Ember bat', hp: 14, speed: 150, hostile: true, night: true, color: '#5a3a4a', accent: '#e88a4a', r: 10, dmg: 5, drops: { feather: 1, bone: 1 }, biomes: ['ashgrove', 'pinewood'] },
];

// Buildable structures: what the camp is made of. Fire gives light and warmth,
// walls block creatures, the shelter rests you, the totem wards the dark.
export const STRUCTURES = {
  campfire: { name: 'Campfire', r: 16, light: 150, solid: false, color: '#e88a3a' },
  torchpost: { name: 'Torch post', r: 8, light: 95, solid: true, color: '#c98a4a' },
  wall: { name: 'Thorn wall', r: 14, light: 0, solid: true, color: '#6b4f33', hp: 60 },
  shelter: { name: 'Lean-to shelter', r: 26, light: 0, solid: true, color: '#8a6238' },
  storage: { name: 'Storage crate', r: 13, light: 0, solid: true, color: '#a8845a' },
  lantern: { name: 'Shell lantern', r: 8, light: 120, solid: false, color: '#e8d8a8' },
  kiln: { name: 'Clay kiln', r: 15, light: 60, solid: true, color: '#9a6b4f' },
  snare: { name: 'Hare snare', r: 9, light: 0, solid: false, color: '#c2a878' },
  totem: { name: 'Ward totem', r: 10, light: 40, solid: true, color: '#d8cfb2', ward: 130 },
};

// The day's rhythm: 240 seconds a day, dusk and dawn tint the world, and the
// night is when hunger, cold and teeth all arrive together.
export const DAY_SECONDS = 240;
export const WORLD = { w: 2600, h: 1900 };
export const PLAYER = { speed: 165, sprint: 235, r: 13, reach: 46 };
