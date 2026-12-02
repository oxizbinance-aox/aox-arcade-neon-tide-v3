// The lantern skiff: the player.
// Moves with arrows/WASD or by easing toward the mouse; fires a fan of
// glowing bolts while Space or the mouse is held; dives into the undertow
// on S / Down / right mouse for double score at double danger; surges on
// Shift when the meter is full. Drawn as a chunky glowing hull + sail so
// it reads at contact-sheet size.

import { clamp, distance } from './utils.js';
import { PALETTE, PLAYER, DIVE, SURGE } from './config.js';
import { playShoot, playDive } from './audio.js';

export function createPlayer() {
  return {
    x: 640,
    y: 520,
    vx: 0,
    vy: 0,
    radius: PLAYER.radius,
    angle: 0,
    lives: PLAYER.lives,
    invuln: 0,
    fireTimer: 0,
    boltsFired: 0,
    diving: false,
    wasDiving: false,
    surgeTimer: 0,
    surgeReady: false,
    shield: false,
    speedTier: 0,
    fanTier: 0,
    magnetTier: 0,
    fuseTier: 0,
    trail: [],

    reset() {
      this.x = 640;
      this.y = 520;
      this.vx = 0;
      this.vy = 0;
      this.angle = 0;
      this.lives = PLAYER.lives;
      this.invuln = 0;
      this.fireTimer = 0;
      this.diving = false;
      this.surgeTimer = 0;
      this.surgeReady = false;
      this.shield = false;
      this.speedTier = 0;
      this.fanTier = 0;
      this.magnetTier = 0;
      this.fuseTier = 0;
      this.trail = [];
    },

    get maxSpeed() {
      const surge = this.surgeTimer > 0 ? SURGE.speedMultiplier : 1;
      return PLAYER.maxSpeed * (1 + this.speedTier * 0.12) * surge;
    },

    get fanCount() {
      return 1 + this.fanTier * 2;
    },

    get fireInterval() {
      return this.surgeTimer > 0
        ? PLAYER.fireInterval / SURGE.fireRateMultiplier
        : PLAYER.fireInterval;
    },

    update(dt, input, fireBolts, spawnBubble) {
      const wantDive =
        input.isDown('KeyS') || input.isDown('ArrowDown') || input.mouse.rightDown;
      this.diving = wantDive && this.y > 240;
      if (this.diving && !this.wasDiving) playDive();
      this.wasDiving = this.diving;

      let ax = 0;
      let ay = 0;
      if (input.isDown('ArrowLeft') || input.isDown('KeyA')) ax -= 1;
      if (input.isDown('ArrowRight') || input.isDown('KeyD')) ax += 1;
      if (input.isDown('ArrowUp') || input.isDown('KeyW')) ay -= 1;
      if (input.isDown('ArrowDown') || input.isDown('KeyS')) ay += 1;

      if (ax === 0 && ay === 0 && input.mouse.active && !input.anyMoveKey()) {
        // Mouse steering: ease toward the cursor, same frame, no laggy tween.
        const d = distance(this.x, this.y, input.mouse.x, input.mouse.y);
        if (d > 12) {
          const pull = clamp(d / 90, 0.15, 1);
          this.vx += ((input.mouse.x - this.x) / d) * PLAYER.accel * pull * dt;
          this.vy += ((input.mouse.y - this.y) / d) * PLAYER.accel * pull * dt;
        }
      } else if (ax !== 0 || ay !== 0) {
        const len = Math.hypot(ax, ay);
        this.vx += (ax / len) * PLAYER.accel * dt;
        this.vy += (ay / len) * PLAYER.accel * dt;
      }

      const speed = Math.hypot(this.vx, this.vy);
      const cap = this.maxSpeed * (this.diving ? PLAYER.diveSpeedBonus : 1);
      if (speed > cap) {
        this.vx = (this.vx / speed) * cap;
        this.vy = (this.vy / speed) * cap;
      }
      this.vx *= Math.pow(PLAYER.drag, dt * 60);
      this.vy *= Math.pow(PLAYER.drag, dt * 60);
      this.x = clamp(this.x + this.vx * dt, 36, 1244);
      this.y = clamp(this.y + this.vy * dt, 120, 684);
      // Aim: the mouse aims the lantern when it has moved recently
      // (twin-stick feel — steer with keys, shoot where you point);
      // otherwise the skiff fires along its course.
      const mouseFresh = input.mouse.active && performance.now() - input.mouse.movedAt < 1500;
      if (mouseFresh) {
        const md = distance(this.x, this.y, input.mouse.x, input.mouse.y);
        if (md > 24) {
          this.angle = Math.atan2(input.mouse.x - this.x, -(input.mouse.y - this.y));
        }
      } else if (speed > 40) {
        this.angle = Math.atan2(this.vy, this.vx) + Math.PI / 2;
      }

      if (this.invuln > 0) this.invuln -= dt;
      if (this.surgeTimer > 0) this.surgeTimer -= dt;

      this.trail.push({ x: this.x, y: this.y + 16, age: 0 });
      if (this.trail.length > 26) this.trail.shift();
      for (const t of this.trail) t.age += dt;

      if (this.diving && Math.random() < 0.5) spawnBubble(this.x, this.y + 18);

      this.fireTimer -= dt;
      const firing = input.isDown('Space') || input.mouse.down;
      if (firing && this.fireTimer <= 0) {
        this.fireTimer = this.fireInterval;
        fireBolts(this);
        this.boltsFired++;
        playShoot();
      }
    },

    draw(ctx, time) {
      // Wake trail.
      for (let i = 0; i < this.trail.length; i++) {
        const t = this.trail[i];
        const a = (i / this.trail.length) * 0.35;
        ctx.fillStyle = `rgba(61, 243, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 3 + (i / this.trail.length) * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      const blink = this.invuln > 0 && Math.floor(time * 14) % 2 === 0;
      if (blink) return;

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);

      // Glow.
      ctx.shadowColor = PALETTE.playerGlow;
      ctx.shadowBlur = 26;

      // Sail: a tall glowing triangle.
      const sailFlicker = 1 + Math.sin(time * 5) * 0.04;
      ctx.fillStyle = PALETTE.player;
      ctx.beginPath();
      ctx.moveTo(0, -34 * sailFlicker);
      ctx.lineTo(15, 8);
      ctx.lineTo(-15, 8);
      ctx.closePath();
      ctx.fill();

      // Hull: a wide chunky crescent.
      ctx.fillStyle = '#0e7490';
      ctx.beginPath();
      ctx.moveTo(-22, 6);
      ctx.quadraticCurveTo(0, 26, 22, 6);
      ctx.quadraticCurveTo(0, 14, -22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.player;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Lantern: the bright heart of the skiff.
      ctx.shadowBlur = 30;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.core;
      ctx.beginPath();
      ctx.arc(0, -6, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Aegis shield ring.
      if (this.shield) {
        ctx.strokeStyle = 'rgba(125, 255, 94, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 36 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Surge aura.
      if (this.surgeTimer > 0) {
        ctx.strokeStyle = 'rgba(125, 255, 94, 0.75)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 44 + Math.sin(time * 10) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  };
}
