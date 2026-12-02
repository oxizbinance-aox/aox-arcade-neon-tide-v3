// Player bolts: thick glowing tracers, fired in a fan.
// One file owns their flight, their drawing and their removal.

import { PALETTE, PLAYER } from './config.js';

export function createBullets() {
  const list = [];

  return {
    list,

    fire(player) {
      const n = player.fanCount;
      const spread = 0.16;
      for (let i = 0; i < n; i++) {
        const offset = n === 1 ? 0 : (i - (n - 1) / 2) * spread;
        const a = player.angle - Math.PI / 2 + offset;
        list.push({
          x: player.x + Math.cos(a) * 30,
          y: player.y + Math.sin(a) * 30,
          vx: Math.cos(a) * PLAYER.boltSpeed,
          vy: Math.sin(a) * PLAYER.boltSpeed,
          radius: 7,
          life: 0.9,
        });
      }
    },

    clear() {
      list.length = 0;
    },

    update(dt) {
      for (const b of list) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        if (b.life <= 0 || b.x < -20 || b.x > 1300 || b.y < 100 || b.y > 740) {
          list.splice(i, 1);
        }
      }
    },

    draw(ctx) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const b of list) {
        const tx = b.x - (b.vx / PLAYER.boltSpeed) * 26;
        const ty = b.y - (b.vy / PLAYER.boltSpeed) * 26;
        ctx.strokeStyle = PALETTE.boltGlow;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.strokeStyle = PALETTE.bolt;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}
