// Synthesised sound effects: one WebAudio context, no audio files.
// Every effect is a short oscillator blip so the game ships zero assets
// and never touches the network. M toggles mute; the context is created
// lazily on the first user gesture so autoplay rules never block the game.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freqFrom, freqTo, duration, type, volume) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playShoot() {
  blip(880, 320, 0.07, 'square', 0.045);
}

export function playEmberPop() {
  blip(300, 60, 0.18, 'sawtooth', 0.09);
}

export function playCoreGrab(risk) {
  blip(risk ? 1320 : 990, risk ? 1980 : 1480, 0.12, 'sine', 0.09);
}

export function playHurt() {
  blip(220, 40, 0.35, 'sawtooth', 0.14);
}

export function playSurge() {
  blip(440, 1760, 0.4, 'triangle', 0.1);
}

export function playWaveClear() {
  blip(523, 523, 0.1, 'sine', 0.08);
  setTimeout(() => blip(659, 659, 0.1, 'sine', 0.08), 90);
  setTimeout(() => blip(784, 784, 0.16, 'sine', 0.08), 180);
}

export function playGameOver() {
  blip(392, 98, 0.7, 'triangle', 0.12);
}

export function playDive() {
  blip(500, 180, 0.25, 'sine', 0.06);
}

export function playUpgrade() {
  blip(660, 990, 0.14, 'triangle', 0.09);
}
