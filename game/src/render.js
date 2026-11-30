// Rendering: biome ground with flecks, gather nodes, structures, creatures told
// apart by silhouette, the player with a swinging tool, night darkness cut by
// firelight, rain and fog. The camera keeps the danger in frame before it arrives.
import { BIOMES, ITEMS, WORLD } from './data.js';
import { isNight, sunHeight } from './world.js';

// Camera centred on the player, clamped to the vale.
export function cameraFor(state, view) {
  const p = state.player;
  return {
    x: Math.max(0, Math.min(WORLD.w - view.w, p.x - view.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - view.h, p.y - view.h / 2)),
  };
}

// Biome ground bands with deterministic flecks and a worn path along the vale.
function drawGround(ctx, cam, view) {
  for (const b of BIOMES) {
    const x0 = b.x0 * WORLD.w - cam.x;
    const x1 = b.x1 * WORLD.w - cam.x;
    if (x1 < 0 || x0 > view.w) continue;
    ctx.fillStyle = b.ground;
    ctx.fillRect(x0, 0, x1 - x0, view.h);
    ctx.fillStyle = b.fleck;
    for (let i = 0; i < 90; i += 1) {
      const fx = b.x0 * WORLD.w + ((i * 173.3 + b.x0 * 977) % ((b.x1 - b.x0) * WORLD.w));
      const fy = (i * 211.7 + b.x1 * 613) % WORLD.h;
      const sx = fx - cam.x;
      const sy = fy - cam.y;
      if (sx < -8 || sx > view.w + 8 || sy < -8 || sy > view.h + 8) continue;
      ctx.fillRect(sx, sy, 5, 3);
    }
    // Biome names live in the HUD clock panel and on the minimap, not painted
    // over the world where the panels would cover them.
  }
  // Marsh pools and the shore waterline.
  ctx.fillStyle = 'rgba(70,110,130,0.5)';
  for (let i = 0; i < 7; i += 1) {
    const px = WORLD.w * 0.48 + ((i * 331) % (WORLD.w * 0.16)) - cam.x;
    const py = ((i * 467) % WORLD.h) - cam.y;
    ctx.beginPath();
    ctx.ellipse(px, py, 70, 26, 0.3, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(80,130,160,0.55)';
  ctx.fillRect(WORLD.w * 0.80 - cam.x, 0, WORLD.w * 0.045, view.h);
}

// One gather node: trees rise, rocks squat, bushes dot with fruit; a shaken
// node wobbles and a depleted one shrinks to a stump.
function drawNode(ctx, n, cam) {
  const x = n.x - cam.x;
  const y = n.y - cam.y;
  const shake = n.shake > 0 ? Math.sin(n.shake * 18) * 2.5 * n.shake : 0;
  const dead = n.hitsLeft <= 0;
  ctx.save();
  ctx.translate(x + shake, y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, n.def.r * 0.55, n.def.r * 0.9, n.def.r * 0.32, 0, 0, 6.29);
  ctx.fill();
  if (dead) {
    ctx.fillStyle = n.def.trunk;
    ctx.fillRect(-5, -4, 10, 8);
    ctx.restore();
    return;
  }
  if (n.def.kind === 'pine' || n.def.kind === 'birch') {
    ctx.fillStyle = n.def.trunk;
    ctx.fillRect(-3, -2, 6, 14);
    ctx.fillStyle = n.def.color;
    ctx.beginPath();
    ctx.arc(0, -16, n.def.r, 0, 6.29);
    ctx.arc(-10, -6, n.def.r * 0.7, 0, 6.29);
    ctx.arc(10, -6, n.def.r * 0.7, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(-6, -20, n.def.r * 0.45, 0, 6.29);
    ctx.fill();
  } else if (n.def.kind === 'rock') {
    ctx.fillStyle = n.def.color;
    ctx.beginPath();
    ctx.moveTo(-n.def.r, 8); ctx.lineTo(-8, -12); ctx.lineTo(6, -16); ctx.lineTo(n.def.r, 6); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = n.def.trunk;
    ctx.beginPath();
    ctx.moveTo(-4, -12); ctx.lineTo(6, -16); ctx.lineTo(10, -4); ctx.lineTo(-2, -2); ctx.closePath();
    ctx.fill();
  } else if (n.def.kind === 'berry') {
    ctx.fillStyle = n.def.color;
    ctx.beginPath(); ctx.arc(0, -4, n.def.r, 0, 6.29); ctx.fill();
    ctx.fillStyle = n.def.trunk;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.cos(i * 2.4 + n.seed) * 9, -4 + Math.sin(i * 2.4 + n.seed) * 7, 3, 0, 6.29);
      ctx.fill();
    }
  } else if (n.def.kind === 'mushroom') {
    for (let i = 0; i < 4; i += 1) {
      const mx = Math.cos(i * 1.7 + n.seed) * 8;
      const my = Math.sin(i * 1.7 + n.seed) * 5;
      ctx.fillStyle = n.def.trunk;
      ctx.fillRect(mx - 2, my, 4, 6);
      ctx.fillStyle = n.def.color;
      ctx.beginPath(); ctx.arc(mx, my, 6, 3.14, 0); ctx.fill();
    }
  } else if (n.def.kind === 'reed') {
    ctx.strokeStyle = n.def.color;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 5, 8);
      ctx.quadraticCurveTo(i * 5 + 3, -8, i * 5 + (i % 2 ? 6 : -4), -18);
      ctx.stroke();
    }
    ctx.fillStyle = n.def.trunk;
    ctx.fillRect(-2, -20, 4, 8);
  } else if (n.def.kind === 'log') {
    ctx.fillStyle = n.def.color;
    ctx.fillRect(-n.def.r, -5, n.def.r * 2, 10);
    ctx.fillStyle = n.def.trunk;
    ctx.beginPath(); ctx.arc(n.def.r - 2, 0, 5, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = n.def.color;
    ctx.beginPath(); ctx.ellipse(0, 0, n.def.r, n.def.r * 0.6, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = n.def.trunk;
    ctx.beginPath(); ctx.arc(-4, -3, 4, 0, 6.29); ctx.arc(5, 1, 3, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

// One built structure: fire flickers, walls bristle, the shelter leans, the
// totem stands watch with its ward ring faintly drawn.
function drawStructure(ctx, s, cam, t) {
  const x = s.x - cam.x;
  const y = s.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, s.def.r * 0.5, s.def.r, s.def.r * 0.34, 0, 0, 6.29); ctx.fill();
  if (s.kind === 'campfire' || s.kind === 'kiln') {
    ctx.fillStyle = '#5c5e60';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(Math.cos(i * 1.05) * 11, Math.sin(i * 1.05) * 7, 4, 0, 6.29);
      ctx.fill();
    }
    const fl = 1 + Math.sin(t * 11 + s.x) * 0.16;
    ctx.fillStyle = '#e88a3a';
    ctx.beginPath(); ctx.ellipse(0, -4, 8 * fl, 13 * fl, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.beginPath(); ctx.ellipse(0, -2, 4.5 * fl, 7 * fl, 0, 0, 6.29); ctx.fill();
  } else if (s.kind === 'wall') {
    ctx.fillStyle = s.def.color;
    ctx.fillRect(-16, -6, 32, 12);
    ctx.strokeStyle = '#4d3823';
    ctx.lineWidth = 2;
    for (let i = -14; i <= 14; i += 7) {
      ctx.beginPath(); ctx.moveTo(i, 6); ctx.lineTo(i + 3, -12); ctx.stroke();
    }
  } else if (s.kind === 'shelter') {
    ctx.fillStyle = '#6b4f33';
    ctx.fillRect(-22, -2, 44, 14);
    ctx.fillStyle = '#8a6238';
    ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(0, -26); ctx.lineTo(26, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(-7, -8, 14, 18);
    ctx.fillStyle = '#c2a878';
    ctx.fillRect(-24, -4, 48, 3);
  } else if (s.kind === 'storage') {
    ctx.fillStyle = s.def.color;
    ctx.fillRect(-12, -10, 24, 20);
    ctx.strokeStyle = '#6b4f33';
    ctx.lineWidth = 2;
    ctx.strokeRect(-12, -10, 24, 20);
    ctx.beginPath(); ctx.moveTo(-12, -3); ctx.lineTo(12, -3); ctx.stroke();
  } else if (s.kind === 'torchpost' || s.kind === 'lantern') {
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(-2, -8, 4, 16);
    const fl = 1 + Math.sin(t * 9 + s.y) * 0.2;
    ctx.fillStyle = s.kind === 'lantern' ? '#f7e8a8' : '#e88a3a';
    ctx.beginPath(); ctx.ellipse(0, -12, 5 * fl, 7 * fl, 0, 0, 6.29); ctx.fill();
  } else if (s.kind === 'totem') {
    ctx.strokeStyle = 'rgba(216,207,178,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, s.def.ward, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#6b4f33';
    ctx.fillRect(-4, -18, 8, 26);
    ctx.fillStyle = s.def.color;
    ctx.beginPath(); ctx.arc(0, -22, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c94a3a';
    ctx.fillRect(-4, -24, 3, 3); ctx.fillRect(2, -24, 3, 3);
  } else if (s.kind === 'snare') {
    ctx.strokeStyle = s.def.color;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(16, -8); ctx.stroke();
  }
  ctx.restore();
}

// One creature, drawn by kind so a hare, a crab, a wolf and a wraith never
// read as the same blob; hostile eyes glow red in the dark.
function drawCreature(ctx, c, cam, t) {
  const x = c.x - cam.x;
  const y = c.y - cam.y;
  const r = c.def.r;
  const flash = c.flash > 0.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, r * 0.6, r * 0.9, r * 0.3, 0, 0, 6.29); ctx.fill();
  const body = flash ? '#ffffff' : c.def.color;
  const accent = flash ? '#ffffff' : c.def.accent;
  if (c.def.id === 'hare') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.7, 0, 0, 6.29); ctx.fill();
    ctx.fillRect(-7, -r - 8, 3.5, 11); ctx.fillRect(3, -r - 8, 3.5, 11);
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(r * 0.8, 0, 4, 0, 6.29); ctx.fill();
  } else if (c.def.id === 'crab') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.65, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(-r - 3, -3, 5, 0, 6.29); ctx.arc(r + 3, -3, 5, 0, 6.29); ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-2, -r - 3, 4, 4);
  } else if (c.def.id === 'deer') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.7, 0, 0, 6.29); ctx.fill();
    ctx.fillRect(r * 0.7, -r - 2, 5, 12);
    ctx.strokeStyle = accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r * 0.85, -r - 2); ctx.lineTo(r * 0.7, -r - 10); ctx.moveTo(r * 0.95, -r - 2); ctx.lineTo(r * 1.15, -r - 10); ctx.stroke();
  } else if (c.def.id === 'boar') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.75, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(r * 0.9, 2, 4, 0, 6.29); ctx.fill();
    ctx.fillRect(-r * 0.4, -r * 0.7, 5, 5);
  } else if (c.def.id === 'wolf') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * 0.65, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.9, -4); ctx.lineTo(r * 1.45, 0); ctx.lineTo(r * 0.9, 4); ctx.closePath(); ctx.fill();
    ctx.fillRect(-r * 0.5, -r * 0.8, 4, 6); ctx.fillRect(r * 0.3, -r * 0.8, 4, 6);
    ctx.fillStyle = accent;
    ctx.fillRect(r * 0.95, -3, 3, 3);
    ctx.strokeStyle = body; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-r * 1.1, 0); ctx.lineTo(-r * 1.5, -5); ctx.stroke();
  } else if (c.def.id === 'wraith') {
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-r, 8);
    ctx.quadraticCurveTo(-r, -r, 0, -r);
    ctx.quadraticCurveTo(r, -r, r, 8);
    ctx.lineTo(r * 0.5, 3); ctx.lineTo(0, 9); ctx.lineTo(-r * 0.5, 3);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.fillRect(-5, -6, 3, 4); ctx.fillRect(3, -6, 3, 4);
  } else if (c.def.id === 'toad') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.7, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(-6, -r * 0.6, 4, 0, 6.29); ctx.arc(6, -r * 0.6, 4, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#2c3a1e';
    ctx.fillRect(-5, -2, 10, 2);
  } else if (c.def.id === 'bat') {
    const flap = Math.sin(t * 16 + c.seed * 7) * 5;
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-r - 7, -4 - flap); ctx.lineTo(-r * 0.4, 3); ctx.closePath();
    ctx.moveTo(0, 0); ctx.lineTo(r + 7, -4 - flap); ctx.lineTo(r * 0.4, 3); ctx.closePath();
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 6.29); ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-3, -3, 2.5, 2.5); ctx.fillRect(1.5, -3, 2.5, 2.5);
  }
  if (c.hp < c.def.hp) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(-r, -r - 14, r * 2, 4);
    ctx.fillStyle = '#c94a3a';
    ctx.fillRect(-r, -r - 14, r * 2 * Math.max(0, c.hp / c.def.hp), 4);
  }
  ctx.restore();
}

// The player: a hooded forager with a pack, a swinging tool arc, and a hurt flash.
function drawPlayer(ctx, state, cam) {
  const p = state.player;
  const x = p.x - cam.x;
  const y = p.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(0, 11, 13, 5, 0, 0, 6.29); ctx.fill();
  if (p.swing > 0) {
    ctx.strokeStyle = 'rgba(255,240,200,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const a = p.swingDir;
    ctx.arc(0, 0, 30, a - 0.7 + (1 - p.swing) * 1.2, a + 0.5 + (1 - p.swing) * 1.2);
    ctx.stroke();
  }
  const bob = p.moving ? Math.sin(performance.now() / 90) * 1.5 : 0;
  ctx.fillStyle = p.hurt > 0.4 ? '#e88a7a' : '#7a5a3a';
  ctx.fillRect(-6, 2 + bob, 5, 10);
  ctx.fillRect(2, 2 - bob, 5, 10);
  ctx.fillStyle = p.hurt > 0.4 ? '#f0a08a' : '#4a6b4f';
  ctx.beginPath(); ctx.ellipse(0, -4, 10, 12, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#c98a4a';
  ctx.fillRect(-p.face * 12 - 3, -10, 6, 12);
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -17, 7, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3a5a3f';
  ctx.beginPath(); ctx.arc(0, -19, 8, 3.14, 0); ctx.fill();
  ctx.fillRect(-8, -20, 16, 3);
  if ((state.bag.spear || 0) > 0) {
    ctx.strokeStyle = '#d8cfb2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.face * 8, -8);
    ctx.lineTo(p.face * 26, -20);
    ctx.stroke();
  }
  ctx.restore();
}

// Night darkness with firelight cut out, plus rain streaks and fog banks.
function drawDarknessAndWeather(ctx, state, cam, view, t) {
  const sun = sunHeight(state);
  const dark = 0.82 * (1 - sun);
  if (dark > 0.03) {
    // Darkness lives on its own layer so firelight can be cut out of it
    // without erasing the world underneath.
    if (!drawDarknessAndWeather.layer) drawDarknessAndWeather.layer = document.createElement('canvas');
    const layer = drawDarknessAndWeather.layer;
    if (layer.width !== view.w || layer.height !== view.h) { layer.width = view.w; layer.height = view.h; }
    const lc = layer.getContext('2d');
    lc.clearRect(0, 0, view.w, view.h);
    lc.fillStyle = `rgba(8,10,26,${dark.toFixed(3)})`;
    lc.fillRect(0, 0, view.w, view.h);
    lc.globalCompositeOperation = 'destination-out';
    const p = state.player;
    const lights = [{ x: p.x, y: p.y, r: 105 }];
    for (const s of state.structures) if (s.def.light > 0) lights.push({ x: s.x, y: s.y, r: s.def.light * (1 + Math.sin(t * 7 + s.x) * 0.05) });
    for (const L of lights) {
      const gx = L.x - cam.x;
      const gy = L.y - cam.y;
      const grad = lc.createRadialGradient(gx, gy, 8, gx, gy, L.r);
      grad.addColorStop(0, 'rgba(0,0,0,0.95)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = grad;
      lc.beginPath(); lc.arc(gx, gy, L.r, 0, 6.29); lc.fill();
    }
    lc.globalCompositeOperation = 'source-over';
    ctx.drawImage(layer, 0, 0);
    // Warm tint inside the light.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of state.structures) {
      if (s.def.light <= 0) continue;
      const gx = s.x - cam.x;
      const gy = s.y - cam.y;
      const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, s.def.light * 0.7);
      grad.addColorStop(0, 'rgba(232,138,58,0.20)');
      grad.addColorStop(1, 'rgba(232,138,58,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(gx, gy, s.def.light * 0.7, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(170,200,230,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 90; i += 1) {
      const rx = ((i * 97.3 + t * 420) % (view.w + 40)) - 20;
      const ry = ((i * 61.7 + t * 640) % (view.h + 30)) - 15;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + 11);
    }
    ctx.stroke();
  }
  if (state.weather === 'fog') {
    ctx.fillStyle = 'rgba(210,220,215,0.16)';
    for (let i = 0; i < 5; i += 1) {
      const fx = ((i * 389 + t * 22) % (view.w + 300)) - 150;
      ctx.beginPath();
      ctx.ellipse(fx, 90 + i * 150, 190, 44, 0, 0, 6.29);
      ctx.fill();
    }
  }
}

// Draw the whole world frame.
export function drawWorld(ctx, state, view) {
  const cam = cameraFor(state, view);
  const t = performance.now() / 1000;
  drawGround(ctx, cam, view);
  const sorted = [];
  for (const n of state.nodes) sorted.push({ y: n.y, draw: () => drawNode(ctx, n, cam) });
  for (const s of state.structures) sorted.push({ y: s.y, draw: () => drawStructure(ctx, s, cam, t) });
  for (const c of state.creatures) sorted.push({ y: c.y, draw: () => drawCreature(ctx, c, cam, t) });
  sorted.push({ y: state.player.y, draw: () => drawPlayer(ctx, state, cam) });
  sorted.sort((a, b) => a.y - b.y);
  for (const item of sorted) item.draw();
  for (const d of state.drops) {
    const x = d.x - cam.x;
    const y = d.y - cam.y + Math.sin(d.bob) * 2;
    ctx.fillStyle = ITEMS[d.item].color;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#141810';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[d.item].glyph, x, y + 3.5);
  }
  ctx.fillStyle = '#b8d84a';
  for (const sp of state.spits) {
    ctx.beginPath(); ctx.arc(sp.x - cam.x, sp.y - cam.y, 4, 0, 6.29); ctx.fill();
  }
  if (state.buildKind) {
    ctx.strokeStyle = 'rgba(255,240,190,0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(state.player.x - cam.x, state.player.y - cam.y, 130, 0, 6.29);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawDarknessAndWeather(ctx, state, cam, view, t);
  return cam;
}
