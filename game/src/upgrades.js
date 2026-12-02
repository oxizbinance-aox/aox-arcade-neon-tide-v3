// Wave-clear upgrades: three cards, one choice, branching tiers.
// The player picks with 1/2/3 or by clicking a card. Each card shows its
// current tier as pips and its next tier, so the choice is a plan, not
// a gamble. Tiers apply to the player object directly.

import { UPGRADES } from './config.js';
import { makeRng } from './utils.js';

export function createUpgrades(rngSeed) {
  const rng = makeRng(rngSeed);
  const tiers = {};
  for (const u of UPGRADES) tiers[u.id] = 0;

  return {
    tiers,
    offered: [],

    tierOf(id) {
      return tiers[id] || 0;
    },

    maxed(id) {
      const def = UPGRADES.find((u) => u.id === id);
      return (tiers[id] || 0) >= def.maxTier;
    },

    // Offer three distinct upgrades that are not yet maxed.
    rollOffer() {
      const available = UPGRADES.filter((u) => !this.maxed(u.id));
      const pool = [...available];
      const offered = [];
      while (offered.length < 3 && pool.length > 0) {
        const i = Math.floor(rng() * pool.length);
        offered.push(pool.splice(i, 1)[0]);
      }
      // If everything is maxed, offer the three first anyway (re-pick = +score).
      while (offered.length < 3) offered.push(UPGRADES[offered.length % UPGRADES.length]);
      this.offered = offered;
      return offered;
    },

    apply(id, player) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return false;
      if (this.maxed(id)) return false;
      tiers[id] = (tiers[id] || 0) + 1;
      if (id === 'fan') player.fanTier = tiers[id];
      if (id === 'aegis') player.shield = true;
      if (id === 'magnet') player.magnetTier = tiers[id];
      if (id === 'keel') player.speedTier = tiers[id];
      if (id === 'fuse') player.fuseTier = tiers[id];
      return true;
    },

    reset() {
      for (const u of UPGRADES) tiers[u.id] = 0;
      this.offered = [];
    },

    drawCardIcon(ctx, icon, cx, cy, size) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = '#3df3ff';
      ctx.fillStyle = '#3df3ff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (icon === 'fan') {
        for (const a of [-0.5, 0, 0.5]) {
          ctx.beginPath();
          ctx.moveTo(0, size * 0.5);
          ctx.lineTo(Math.sin(a) * size * 0.55, -Math.cos(a) * size * 0.55);
          ctx.stroke();
        }
      } else if (icon === 'shield') {
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (icon === 'magnet') {
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-size * 0.4, -size * 0.4, size * 0.8, size * 0.8);
        ctx.fillStyle = '#171233';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (icon === 'keel') {
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.6);
        ctx.lineTo(size * 0.45, size * 0.4);
        ctx.lineTo(-size * 0.45, size * 0.4);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, size * 0.55);
        ctx.lineTo(0, -size * 0.6);
        ctx.stroke();
      } else {
        // fuse: a burning wick.
        ctx.beginPath();
        ctx.arc(0, size * 0.15, size * 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.2);
        ctx.quadraticCurveTo(size * 0.3, -size * 0.5, 0, -size * 0.7);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}
