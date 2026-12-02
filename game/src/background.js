// The midnight lagoon: everything behind the action.
// Parallax moon + drifting clouds, two reef silhouettes, foreground
// seaweed, ambient fish schools, plankton motes and rain. The scene is
// drawn in layers so the playfield always feels deep, never flat — and
// so a screenshot reads as a place, not a grid.

import { PALETTE, VIEW } from './config.js';
import { makeRng, clamp } from './utils.js';

export function createBackground(rngSeed) {
  const rng = makeRng(rngSeed);
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    clouds.push({
      x: rng() * VIEW.width,
      y: 30 + rng() * 150,
      w: 120 + rng() * 180,
      speed: 6 + rng() * 10,
    });
  }
  const fish = [];
  for (let i = 0; i < 5; i++) {
    fish.push({
      x: rng() * VIEW.width,
      y: 180 + rng() * 420,
      speed: 18 + rng() * 26,
      size: 7 + rng() * 6,
      dir: rng() > 0.5 ? 1 : -1,
    });
  }
  const motes = [];
  for (let i = 0; i < 70; i++) {
    motes.push({
      x: rng() * VIEW.width,
      y: rng() * VIEW.height,
      r: 0.8 + rng() * 1.8,
      speed: 4 + rng() * 10,
      phase: rng() * Math.PI * 2,
    });
  }
  const weeds = [];
  for (let i = 0; i < 9; i++) {
    weeds.push({
      x: 40 + i * 140 + rng() * 60,
      h: 46 + rng() * 60,
      sway: rng() * Math.PI * 2,
    });
  }
  const rain = [];
  for (let i = 0; i < 90; i++) {
    rain.push({ x: rng() * VIEW.width, y: rng() * VIEW.height, len: 14 + rng() * 18, speed: 520 + rng() * 260 });
  }

  return {
    draw(ctx, time, dt, mode) {
      // mode: 'title' | 'play' | 'storm' | 'over' — storm darkens + rains.
      const storm = mode === 'storm';
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
      if (storm) {
        grad.addColorStop(0, '#0a0626');
        grad.addColorStop(0.6, '#120b3d');
        grad.addColorStop(1, '#05030f');
      } else {
        grad.addColorStop(0, PALETTE.deepTop);
        grad.addColorStop(0.55, PALETTE.deepMid);
        grad.addColorStop(1, PALETTE.deepBottom);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);

      // Moon + glow, upper left of centre: clear of the score, the lives
      // and the wave/forecast column on the right.
      ctx.save();
      ctx.shadowColor = PALETTE.moonGlow;
      ctx.shadowBlur = 60;
      ctx.fillStyle = PALETTE.moon;
      ctx.beginPath();
      ctx.arc(330, 92, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(20, 18, 56, 0.35)';
      ctx.beginPath();
      ctx.arc(316, 82, 10, 0, Math.PI * 2);
      ctx.arc(344, 104, 7, 0, Math.PI * 2);
      ctx.fill();

      // Clouds drift slowly.
      ctx.fillStyle = storm ? 'rgba(10, 8, 38, 0.85)' : 'rgba(120, 110, 220, 0.16)';
      for (const c of clouds) {
        c.x += c.speed * dt;
        if (c.x - c.w > VIEW.width) c.x = -c.w;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w / 2, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Far reef silhouette.
      ctx.fillStyle = storm ? '#0a0724' : '#17124a';
      ctx.beginPath();
      ctx.moveTo(0, 720);
      ctx.lineTo(0, 640);
      for (let x = 0; x <= 1280; x += 160) {
        ctx.quadraticCurveTo(x + 80, 600 - ((x / 160) % 2) * 26, x + 160, 640);
      }
      ctx.lineTo(1280, 720);
      ctx.closePath();
      ctx.fill();

      // Ambient fish schools.
      ctx.fillStyle = 'rgba(157, 184, 214, 0.28)';
      for (const f of fish) {
        f.x += f.speed * f.dir * dt;
        if (f.x > 1320) f.x = -40;
        if (f.x < -40) f.x = 1320;
        const wiggle = Math.sin(time * 3 + f.x * 0.02) * 2;
        ctx.beginPath();
        ctx.moveTo(f.x + f.dir * f.size, f.y + wiggle);
        ctx.lineTo(f.x - f.dir * f.size, f.y - f.size * 0.6 + wiggle);
        ctx.lineTo(f.x - f.dir * f.size, f.y + f.size * 0.6 + wiggle);
        ctx.closePath();
        ctx.fill();
      }

      // Plankton motes.
      for (const m of motes) {
        m.y -= m.speed * dt;
        if (m.y < -4) m.y = 724;
        const tw = 0.25 + 0.25 * Math.sin(time * 2 + m.phase);
        ctx.fillStyle = `rgba(190, 220, 255, ${tw})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Foreground seaweed silhouettes.
      ctx.strokeStyle = '#0a1430';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (const w of weeds) {
        const sway = Math.sin(time * 0.8 + w.sway) * 12;
        ctx.beginPath();
        ctx.moveTo(w.x, 722);
        ctx.quadraticCurveTo(w.x + sway, 722 - w.h * 0.6, w.x + sway * 1.6, 722 - w.h);
        ctx.stroke();
      }

      // Storm rain.
      if (storm) {
        ctx.strokeStyle = 'rgba(180, 200, 255, 0.35)';
        ctx.lineWidth = 2;
        for (const r of rain) {
          r.y += r.speed * dt;
          r.x -= r.speed * 0.18 * dt;
          if (r.y > 730) {
            r.y = -20;
            r.x = Math.random() * 1400;
          }
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - 4, r.y + r.len);
          ctx.stroke();
        }
      }
    },

    // A lightning flash: drawn by the caller when the storm clock fires.
    drawLightning(ctx, alpha) {
      ctx.fillStyle = `rgba(220, 230, 255, ${clamp(alpha, 0, 0.28)})`;
      ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    },
  };
}
