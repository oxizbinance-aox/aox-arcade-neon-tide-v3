// Particles, shockwave rings and floating score text.
// Pure visual feedback: explosions, ember sparks, dive bubbles, surge
// trails and the "+300" popups that make scoring readable at a glance.

import { clamp } from './utils.js';

export function createParticles() {
  const sparks = [];
  const rings = [];
  const texts = [];
  const bubbles = [];

  return {
    sparks,
    rings,
    texts,
    bubbles,

    burst(x, y, color, count, speed) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.3 + Math.random() * 0.7);
        sparks.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          life: 0.5 + Math.random() * 0.4,
          age: 0,
          size: 2 + Math.random() * 3,
          color,
        });
      }
    },

    ring(x, y, color, maxRadius) {
      rings.push({ x, y, age: 0, life: 0.55, color, maxRadius });
    },

    popup(x, y, text, color, big) {
      texts.push({ x, y, text, color, age: 0, life: big ? 1.2 : 0.9, big: !!big });
    },

    bubble(x, y) {
      bubbles.push({
        x: x + (Math.random() - 0.5) * 20,
        y,
        vy: -(40 + Math.random() * 60),
        radius: 1.5 + Math.random() * 3,
        age: 0,
        life: 1.6 + Math.random(),
      });
    },

    update(dt) {
      for (const s of sparks) {
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.96;
        s.vy *= 0.96;
      }
      for (const r of rings) r.age += dt;
      for (const t of texts) {
        t.age += dt;
        t.y -= 42 * dt;
      }
      for (const b of bubbles) {
        b.age += dt;
        b.y += b.vy * dt;
        b.x += Math.sin(b.age * 6) * 12 * dt;
      }
      this.sparks = sparks.filter((s) => s.age < s.life);
      this.rings = rings.filter((r) => r.age < r.life);
      this.texts = texts.filter((t) => t.age < t.life);
      this.bubbles = bubbles.filter((b) => b.age < b.life);
    },

    draw(ctx) {
      for (const b of this.bubbles) {
        const a = clamp(1 - b.age / b.life, 0, 1) * 0.5;
        ctx.strokeStyle = `rgba(180, 230, 255, ${a})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const s of this.sparks) {
        const a = clamp(1 - s.age / s.life, 0, 1);
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const r of this.rings) {
        const t = r.age / r.life;
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.lineWidth = 3 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.maxRadius * t + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const t of this.texts) {
        const a = clamp(1 - t.age / t.life, 0, 1);
        ctx.globalAlpha = a;
        ctx.fillStyle = t.color;
        ctx.font = t.big ? 'bold 30px system-ui, sans-serif' : 'bold 21px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;
    },
  };
}
