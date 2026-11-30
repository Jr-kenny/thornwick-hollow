// The HUD in the same art as the world: bark-and-parchment panels, health,
// hunger and warmth bars, a day clock, a hotbar inventory, quests, the crafting
// panel, a vale minimap, and the title and game-over screens.
import { BIOMES, ITEMS, WORLD } from './data.js';
import { recipeRows } from './crafting.js';
import { isNight } from './world.js';

// Items shown on the hotbar, in order; number keys eat or use them.
export const HOTBAR = ['berry', 'mushroom', 'stew', 'roast', 'soup', 'bandage', 'axe', 'spear'];

// A parchment panel with a bark border.
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,20,14,0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(232,211,168,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
}

// One labelled survival bar.
function bar(ctx, x, y, w, label, value, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, (w - 2) * Math.max(0, Math.min(100, value)) / 100, 14);
  ctx.fillStyle = '#f3ead2';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${label} ${Math.ceil(value)}`, x + 6, y + 12.5);
}

// Health, hunger, warmth and stamina, with the day clock beside them.
function drawBars(ctx, state) {
  const p = state.player;
  panel(ctx, 12, 12, 252, 108);
  bar(ctx, 22, 22, 232, 'HEALTH', p.hp, '#c94a3a');
  bar(ctx, 22, 44, 232, 'HUNGER', p.hunger, '#e8a83a');
  bar(ctx, 22, 66, 232, 'WARMTH', p.warmth, '#5a9ac9');
  bar(ctx, 22, 88, 232, 'STAMINA', p.stamina, '#7dbb8a');
  const mins = Math.floor(state.time * 24 * 60);
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  panel(ctx, 272, 12, 212, 52);
  ctx.fillStyle = '#f3ead2';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY ${state.day} · ${hh}:${mm}`, 284, 36);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = isNight(state) ? '#b8c9e8' : '#f7d88a';
  const biome = BIOMES.find((b) => state.player.x / WORLD.w >= b.x0 && state.player.x / WORLD.w < b.x1) || BIOMES[0];
  ctx.fillText(isNight(state) ? `Night · ${biome.name}` : state.weather === 'rain' ? `Rain · ${biome.name}` : state.time > 0.68 ? `Dusk · ${biome.name}` : biome.name, 284, 54);
}

// The hotbar inventory along the bottom, with counts and the selected slot lit.
function drawHotbar(ctx, state, view) {
  const slot = 52;
  const total = HOTBAR.length * slot + (HOTBAR.length - 1) * 6;
  const x0 = (view.w - total) / 2;
  const y0 = view.h - slot - 14;
  panel(ctx, x0 - 8, y0 - 8, total + 16, slot + 16);
  HOTBAR.forEach((id, i) => {
    const x = x0 + i * (slot + 6);
    const count = state.bag[id] || 0;
    ctx.fillStyle = count > 0 ? 'rgba(62,48,30,0.95)' : 'rgba(30,26,20,0.7)';
    ctx.fillRect(x, y0, slot, slot);
    ctx.strokeStyle = state.selected === id ? '#f7d88a' : '#6b4f33';
    ctx.lineWidth = state.selected === id ? 3 : 1.5;
    ctx.strokeRect(x, y0, slot, slot);
    ctx.fillStyle = ITEMS[id].color;
    ctx.beginPath(); ctx.arc(x + slot / 2, y0 + 20, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#141810';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].glyph, x + slot / 2, y0 + 24.5);
    ctx.fillStyle = '#f3ead2';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(`${i + 1} · ${count}`, x + slot / 2, y0 + 44);
  });
  // Resource counts above the hotbar.
  const resources = ['wood', 'stone', 'flint', 'reed', 'clay', 'herb', 'shell', 'meat', 'hide', 'bone', 'feather', 'rope', 'plank', 'fish', 'egg'];
  const text = resources.map((id) => `${ITEMS[id].name} ${state.bag[id] || 0}`).join('   ');
  ctx.font = 'bold 12.5px system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  panel(ctx, (view.w - tw) / 2 - 10, y0 - 38, tw + 20, 24);
  ctx.fillStyle = '#f3ead2';
  ctx.textAlign = 'center';
  ctx.fillText(text, view.w / 2, y0 - 21);
}

// The quest list: the vale's own tutorial, checked off as you live it.
function drawQuests(ctx, state, view) {
  const w = 252;
  const x = view.w - w - 12;
  panel(ctx, x, 12, w, 34 + state.quests.length * 21);
  ctx.fillStyle = '#f7d88a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SURVIVE THE VALE', x + 12, 34);
  state.quests.forEach((q, i) => {
    ctx.fillStyle = q.done ? '#7dbb8a' : '#e8dfc8';
    ctx.font = '12.5px system-ui, sans-serif';
    ctx.fillText(`${q.done ? '✓' : '○'} ${q.text}`, x + 12, 56 + i * 21);
  });
}

// A small vale minimap: biome bands, the player, the camp and night hunters.
function drawMinimap(ctx, state, view) {
  const w = 180;
  const h = 132;
  const x = view.w - w - 12;
  const y = view.h - h - 12;
  panel(ctx, x, y, w, h);
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(x + 6 + b.x0 * (w - 12), y + 6, (b.x1 - b.x0) * (w - 12), h - 12);
  }
  ctx.fillStyle = '#f7c948';
  for (const s of state.structures) {
    ctx.fillRect(x + 6 + (s.x / WORLD.w) * (w - 12) - 2, y + 6 + (s.y / WORLD.h) * (h - 12) - 2, 4, 4);
  }
  ctx.fillStyle = '#c94a3a';
  for (const c of state.creatures) {
    if (!c.def.hostile) continue;
    ctx.beginPath();
    ctx.arc(x + 6 + (c.x / WORLD.w) * (w - 12), y + 6 + (c.y / WORLD.h) * (h - 12), 2.4, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + 6 + (state.player.x / WORLD.w) * (w - 12), y + 6 + (state.player.y / WORLD.h) * (h - 12), 3.4, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#141810';
  ctx.stroke();
}

// The crafting panel: eighteen recipes with live costs; click one to craft it.
export function drawCrafting(ctx, state, view) {
  const w = 430;
  const h = Math.min(view.h - 60, 560);
  const x = (view.w - w) / 2;
  const y = (view.h - h) / 2;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#f7d88a';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CRAFT & BUILD', x + 18, y + 32);
  ctx.fillStyle = '#cbbd9a';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Click a recipe to make it. Cooking needs a campfire nearby. C closes.', x + 18, y + 52);
  const rows = recipeRows(state);
  const rowH = (h - 70) / rows.length;
  state.craftRects = rows.map((row, i) => {
    const ry = y + 62 + i * rowH;
    ctx.fillStyle = row.affordable ? 'rgba(90,70,40,0.9)' : 'rgba(35,30,22,0.75)';
    ctx.fillRect(x + 12, ry, w - 24, rowH - 4);
    ctx.strokeStyle = row.affordable ? '#c98a4a' : '#4d4030';
    ctx.strokeRect(x + 12, ry, w - 24, rowH - 4);
    ctx.fillStyle = row.affordable ? '#f3ead2' : '#9a8d72';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(row.recipe.name, x + 22, ry + rowH / 2 + 1);
    ctx.font = '11.5px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(row.costText, x + w - 22, ry + rowH / 2 + 1);
    ctx.textAlign = 'left';
    return { x: x + 12, y: ry, w: w - 24, h: rowH - 4, recipe: row.recipe };
  });
}

// The whole HUD for a frame.
export function drawHud(ctx, state, view, screen) {
  drawBars(ctx, state);
  drawQuests(ctx, state, view);
  drawMinimap(ctx, state, view);
  drawHotbar(ctx, state, view);
  ctx.fillStyle = 'rgba(243,234,210,0.85)';
  ctx.font = '12.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · Shift sprint · E gather · Click swing · F eat · C craft · B build', 14, view.h - 14);
  if (state.toastTimer > 0 && state.toast) {
    ctx.font = 'bold 16px system-ui, sans-serif';
    const tw = ctx.measureText(state.toast).width;
    panel(ctx, (view.w - tw) / 2 - 14, 76, tw + 28, 32);
    ctx.fillStyle = '#f7d88a';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, view.w / 2, 97);
  }
  if (screen === 'craft') drawCrafting(ctx, state, view);
}

// The title screen over the living vale.
export function drawTitle(ctx, view) {
  ctx.fillStyle = 'rgba(10,12,8,0.55)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7d88a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('THORNWICK HOLLOW', view.w / 2, view.h * 0.34);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Gather by day. Build before dark. Survive the thornwolves.', view.w / 2, view.h * 0.34 + 40);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#d8cbb0';
  ctx.fillText('5 biomes · 24 items · 18 recipes · 8 creatures · weather, hunger and cold', view.w / 2, view.h * 0.34 + 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Click or press any key to begin', view.w / 2, view.h * 0.34 + 120);
}

// The game-over screen: how long the vale let you live.
export function drawGameOver(ctx, state, view) {
  ctx.fillStyle = 'rgba(12,8,8,0.68)';
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e88a7a';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('THE VALE KEEPS YOU', view.w / 2, view.h * 0.36);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`You survived ${state.nightsSurvived} night${state.nightsSurvived === 1 ? '' : 's'} · gathered ${state.gathered} · crafted ${state.crafted} · built ${state.built} · felled ${state.kills}`, view.w / 2, view.h * 0.36 + 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Press R to try the vale again', view.w / 2, view.h * 0.36 + 86);
}
