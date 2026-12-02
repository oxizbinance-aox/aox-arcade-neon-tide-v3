// Tide-cores: the pickups. Grabbing one grows the combo; grabbing one
// CLOSE to a live ember pays the risk bonus (x3) — the whole scoring
// system is "dive in, grab it under the ember's nose, get out".

import { distance } from './utils.js';
import { PALETTE, CORE } from './config.js';

export function createCores() {
  const list = [];

  return {
    list,

    spawn(x, y) {
      list.push({
        x, y,
        radius: CORE.radius,
        vx: (Math.random() - 0.5) * 24,
        vy: -14 - Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        bob: 0,
      });
    },

    spawnBurst(x, y, n) {
      for (let i = 0; i < n; i++) {
        this.spawn(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 40);
      }
    },

    clear() {
      list.length = 0;
    },

    update(dt, player, magnetTier, embers) {
      for (const c of list) {
        c.phase += dt * 3;
        c.bob = Math.sin(c.phase) * 3;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vx *= 0.98;
        c.vy *= 0.98;
        if (magnetTier > 0) {
          const d = distance(c.x, c.y, player.x, player.y);
          const pull = CORE.magnetRadius * magnetTier;
          if (d < pull && d > 1) {
            const strength = (1 - d / pull) * 320;
            c.x += ((player.x - c.x) / d) * strength * dt;
            c.y += ((player.y - c.y) / d) * strength * dt;
          }
        }
        if (c.x < 24) c.x = 24;
        if (c.x > 1256) c.x = 1256;
        if (c.y < 130) c.y = 130;
        if (c.y > 700) c.y = 700;
      }
    },

    // The nearest live ember to this core: the risk test lives here.
    nearestEmberDistance(core, embers) {
      let best = Infinity;
      for (const e of embers.list) {
        const d = distance(core.x, core.y, e.x, e.y);
        if (d < best) best = d;
      }
      return best;
    },

    draw(ctx, time) {
      for (const c of list) {
        const pulse = 1 + Math.sin(time * 4 + c.phase) * 0.12;
        ctx.save();
        ctx.translate(c.x, c.y + c.bob);
        ctx.rotate(Math.PI / 4 + Math.sin(time * 2 + c.phase) * 0.15);
        ctx.shadowColor = PALETTE.coreGlow;
        ctx.shadowBlur = 18;
        ctx.fillStyle = PALETTE.core;
        const s = 13 * pulse;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s, 0);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff7cc';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  };
}
