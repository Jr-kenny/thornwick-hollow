// Creature behaviour: day creatures graze and flee, night hunters close in,
// spitter toads keep their distance and spit, and fire and totems hold the dark off.
import { PLAYER, WORLD } from './data.js';
import { addItem, isNight } from './world.js';

// True when a creature is inside a ward totem's ring or close to a strong light.
function warded(state, c) {
  for (const s of state.structures) {
    const d = Math.hypot(s.x - c.x, s.y - c.y);
    if (s.def.ward && d < s.def.ward) return true;
    if (s.def.light >= 120 && d < s.def.light * 0.55) return true;
  }
  return false;
}

// Step every creature: wander, flee the player, hunt the player, or spit.
export function stepCreatures(state, dt) {
  const p = state.player;
  const night = isNight(state);
  for (const c of state.creatures) {
    c.flash = Math.max(0, c.flash - dt * 5);
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const dist = Math.hypot(dx, dy) || 1;
    let mx = 0;
    let my = 0;
    let speed = c.def.speed * 0.45;
    c.wander += dt * (0.6 + (c.seed % 1));
    if (c.def.hostile && (night || c.def.id === 'toad')) {
      if (warded(state, c)) {
        mx = -dx / dist; my = -dy / dist; speed = c.def.speed;
      } else if (c.def.ranged) {
        if (dist > 190) { mx = dx / dist; my = dy / dist; speed = c.def.speed; }
        else if (dist < 120) { mx = -dx / dist; my = -dy / dist; speed = c.def.speed; }
        c.spit -= dt;
        if (dist < 230 && c.spit <= 0) {
          c.spit = 1.6;
          state.spits.push({ x: c.x, y: c.y, vx: (dx / dist) * 260, vy: (dy / dist) * 260, life: 1.4 });
        }
      } else if (dist < 340) {
        mx = dx / dist; my = dy / dist; speed = c.def.speed;
        if (dist < c.def.r + PLAYER.r + 4) {
          p.hp -= c.def.dmg * dt * 1.5;
          p.hurt = 1;
        }
      } else {
        mx = Math.cos(c.wander); my = Math.sin(c.wander);
      }
    } else if (!c.def.hostile && dist < 110) {
      mx = -dx / dist; my = -dy / dist; speed = c.def.speed;
    } else if (c.def.id === 'boar' && dist < 70) {
      mx = dx / dist; my = dy / dist; speed = c.def.speed * 1.15;
      if (dist < c.def.r + PLAYER.r + 4) { p.hp -= 5 * dt * 2; p.hurt = 1; }
    } else {
      mx = Math.cos(c.wander); my = Math.sin(c.wander);
    }
    c.x = Math.max(16, Math.min(WORLD.w - 16, c.x + mx * speed * dt));
    c.y = Math.max(16, Math.min(WORLD.h - 16, c.y + my * speed * dt));
    for (const s of state.structures) {
      if (!s.def.solid) continue;
      const d = Math.hypot(c.x - s.x, c.y - s.y);
      const min = s.def.r + c.def.r - 3;
      if (d < min && d > 0.01) {
        c.x = s.x + ((c.x - s.x) / d) * min;
        c.y = s.y + ((c.y - s.y) / d) * min;
        if (s.def.hp && c.def.hostile) s.hp = (s.hp ?? s.def.hp) - dt * 6;
      }
    }
  }
  state.structures = state.structures.filter((s) => (s.hp ?? 1) > 0);
  // Spit projectiles travel and sting.
  for (const sp of state.spits) {
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.life -= dt;
    if (Math.hypot(sp.x - p.x, sp.y - p.y) < PLAYER.r + 5) {
      p.hp -= 6;
      p.hurt = 1;
      sp.life = 0;
    }
  }
  state.spits = state.spits.filter((sp) => sp.life > 0);
  // Snares quietly catch hares that blunder in.
  for (const s of state.structures) {
    if (s.kind !== 'snare') continue;
    const prey = state.creatures.find((c) => c.def.id === 'hare' && Math.hypot(c.x - s.x, c.y - s.y) < 20);
    if (prey) {
      state.creatures = state.creatures.filter((c) => c !== prey);
      addItem(state, 'meat', 1);
      addItem(state, 'hide', 1);
      state.toast = 'A snare caught a hare';
      state.toastTimer = 2;
    }
  }
}

// Swing at the aim point: the spear reaches further and hits harder than bare hands.
// A killed creature drops its meat, hide and bone where it fell.
export function swingAt(state, aimX, aimY) {
  const p = state.player;
  const hasSpear = (state.bag.spear || 0) > 0;
  const hasAxe = (state.bag.axe || 0) > 0;
  const reach = hasSpear ? 62 : 44;
  const damage = hasSpear ? 16 : hasAxe ? 11 : 6;
  p.swing = 1;
  p.swingDir = Math.atan2(aimY - p.y, aimX - p.x);
  p.face = aimX >= p.x ? 1 : -1;
  let hit = null;
  let bestD = reach + 16;
  for (const c of state.creatures) {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < bestD) { bestD = d; hit = c; }
  }
  if (!hit) return null;
  hit.hp -= damage;
  hit.flash = 1;
  const kb = 26;
  const d = Math.hypot(hit.x - p.x, hit.y - p.y) || 1;
  hit.x += ((hit.x - p.x) / d) * kb;
  hit.y += ((hit.y - p.y) / d) * kb;
  if (hit.hp <= 0) {
    state.creatures = state.creatures.filter((c) => c !== hit);
    for (const [item, count] of Object.entries(hit.def.drops)) {
      state.drops.push({ item, count, x: hit.x + (state.rand() - 0.5) * 18, y: hit.y + (state.rand() - 0.5) * 18, bob: state.rand() * 6 });
    }
    state.kills += 1;
    state.toast = `${hit.def.name} down`;
    state.toastTimer = 1.8;
    return 'kill';
  }
  return 'hit';
}

// Pick up drops the player walks over.
export function collectDrops(state) {
  const p = state.player;
  const keep = [];
  for (const d of state.drops) {
    if (Math.hypot(d.x - p.x, d.y - p.y) < 26) {
      addItem(state, d.item, d.count);
      state.toast = `Picked up ${d.item}`;
      state.toastTimer = 1.4;
    } else keep.push(d);
  }
  state.drops = keep;
}
