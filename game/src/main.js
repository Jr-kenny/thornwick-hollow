// Thornwick Hollow: gather by day, craft and build before dark, and survive
// the thornwolves. This wires input, the simulation, creatures, crafting and
// rendering into one loop, with title, play, crafting and game-over screens.
import { ITEMS, RECIPES } from './data.js';
import { collectDrops, stepCreatures, swingAt } from './creatures.js';
import { craft, placeStructure } from './crafting.js';
import { HOTBAR, drawGameOver, drawHud, drawTitle } from './hud.js';
import { makeInput, takeActions } from './input.js';
import { drawWorld } from './render.js';
import { stageShot } from './shots.js';
import { playSound } from './audio.js';
import { eatItem, gatherFrom, makeState, movePlayer, nearestNode, stepBody, useSelected } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const view = { w: 1280, h: 800 };
canvas.width = view.w;
canvas.height = view.h;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);
let state = makeState(seed);
let screen = 'title';
if (shot) screen = stageShot(shot, state);

const input = makeInput(canvas);
let last = performance.now();
let wasNightSound = false;

// World coordinates of the mouse aim.
function aimWorld(cam) {
  return { x: input.mouseX + cam.x, y: input.mouseY + cam.y };
}

// Eat the best food in the bag (F key): cooked first, then raw.
function eatBest() {
  for (const id of ['roast', 'stew', 'soup', 'berry', 'mushroom', 'egg']) {
    if (eatItem(state, id, ITEMS[id])) { playSound('eat'); return; }
  }
  state.toast = 'Nothing to eat — gather berries or hunt';
  state.toastTimer = 1.6;
}

// One simulation step: body, movement, creatures, drops and the night sting.
function step(dt) {
  stepBody(state, dt);
  movePlayer(state, input, dt);
  stepCreatures(state, dt);
  collectDrops(state);
  const night = state.time > 0.80 || state.time < 0.08;
  if (night && !wasNightSound) playSound('night');
  if (!night && wasNightSound) playSound('dawn');
  wasNightSound = night;
  if (state.over) screen = 'over';
}

// Handle one frame of player actions.
function handleActions(cam) {
  const a = takeActions(input);
  if (screen === 'title') {
    if (a.clicked || a.gather || a.use || a.hotbar >= 0) screen = 'play';
    return;
  }
  if (screen === 'over') {
    if (a.restart || a.clicked) {
      state = makeState(seed + state.day * 131 + state.kills);
      screen = 'play';
    }
    return;
  }
  if (a.craftToggle) screen = screen === 'craft' ? 'play' : 'craft';
  if (a.hotbar >= 0 && HOTBAR[a.hotbar]) {
    const id = HOTBAR[a.hotbar];
    state.selected = id;
    if (ITEMS[id].eat) { if (eatItem(state, id, ITEMS[id])) playSound('eat'); }
    else if (id === 'bandage') useSelected(state);
  }
  if (a.eat) eatBest();
  if (a.use) useSelected(state);
  if (a.buildCycle) {
    screen = 'craft';
    state.toast = 'Pick a structure to build';
    state.toastTimer = 1.6;
  }
  const aim = aimWorld(cam);
  if (screen === 'craft' && a.clicked) {
    const hit = (state.craftRects || []).find((r) => input.mouseX >= r.x && input.mouseX <= r.x + r.w && input.mouseY >= r.y && input.mouseY <= r.y + r.h);
    if (hit) {
      if (craft(state, hit.recipe)) {
        playSound('craft');
        if (hit.recipe.place) screen = 'play';
      }
    }
    return;
  }
  if (a.gather) {
    const node = nearestNode(state);
    if (node) { gatherFrom(state, node); playSound('gather'); }
    else { state.toast = 'Nothing to gather here'; state.toastTimer = 1.2; }
  }
  if (a.clicked && screen === 'play') {
    if (state.buildKind) {
      if (placeStructure(state, aim.x, aim.y)) playSound('build');
    } else {
      const result = swingAt(state, aim.x, aim.y);
      if (result === 'kill') playSound('kill');
      else if (result === 'hit') playSound('hit');
      else {
        const node = nearestNode(state);
        if (node) { gatherFrom(state, node); playSound('gather'); }
      }
    }
  }
}

// The frame loop: step the world (unless a shot froze it), then draw.
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const cam = drawWorld(ctx, state, view);
  if (!shot) {
    if (screen === 'play') step(dt);
    handleActions(cam);
  }
  drawHud(ctx, state, view, screen === 'craft' ? 'craft' : 'play');
  if (screen === 'title' && !shot) drawTitle(ctx, view);
  if (screen === 'over') drawGameOver(ctx, state, view);
  status.textContent = `Day ${state.day}, health ${Math.ceil(state.player.hp)}, hunger ${Math.ceil(state.player.hunger)}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Keep RECIPES referenced for the dossier outline's sake: the panel reads it via crafting.
void RECIPES;
