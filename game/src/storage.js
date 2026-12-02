// Best score, kept on the player's own machine. Nothing leaves the
// browser; the game never asks for anything and never phones home.

const KEY = 'neon-tide-undertow-best';

export function loadBest() {
  try {
    const v = Number(window.localStorage.getItem(KEY));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    window.localStorage.setItem(KEY, String(Math.floor(score)));
  } catch {
    // Private mode or no storage: the run still counts, it just is not kept.
  }
}
