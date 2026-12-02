// The wave director: what each wave contains, when a storm hits, and
// what comes next. The forecast is always visible so the player can
// plan: "NEXT: WAVE 6 — EMBER STORM" is a promise, not a surprise.

import { WAVES } from './config.js';

export function isStormWave(wave) {
  return wave % WAVES.stormEvery === 0;
}

export function waveLabel(wave) {
  return isStormWave(wave) ? `WAVE ${wave} — EMBER STORM` : `WAVE ${wave}`;
}

export function forecastLabel(wave) {
  const next = wave + 1;
  if (isStormWave(next)) return `NEXT: WAVE ${next} — EMBER STORM`;
  const hunters = next >= 2 ? ' · HUNTERS' : '';
  const darters = next >= 4 ? ' · DARTERS' : '';
  return `NEXT: WAVE ${next}${hunters}${darters}`;
}

export function waveComposition(wave) {
  const storm = isStormWave(wave);
  const count = Math.round((WAVES.baseCount + wave * WAVES.perWave) * (storm ? WAVES.stormMultiplier : 1));
  return {
    wave,
    storm,
    count,
    hunters: wave >= 2 ? Math.min(2 + wave, Math.floor(count * 0.3)) : 0,
    darters: wave >= 4 ? Math.min(1 + Math.floor(wave / 2), Math.floor(count * 0.16)) : 0,
  };
}

export function clearBonus(wave) {
  return WAVES.clearBonusPerWave * wave;
}
