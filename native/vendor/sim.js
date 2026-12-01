/**
 * Headless determinism sim — glm53max-inspired fingerprint harness using suite RNG/loot.
 */
import { createMulberry32, fingerprint } from './rng.js';
import { rollLoot } from './loot.js';

export function hashString(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Run a tiny combat/loot sim. Same seedText ⇒ identical fingerprint.
 */
export function runHeadlessSim(config = {}) {
  const seedText = config.seedText ?? 'aetherfall-01';
  const waves = config.waves ?? 4;
  const seed = hashString(seedText);
  const rng = createMulberry32(seed);

  let kills = 0;
  let xp = 0;
  let gold = 0;
  const drops = [];

  for (let w = 1; w <= waves; w++) {
    const enemies = 3 + w;
    for (let e = 0; e < enemies; e++) {
      const hp = Math.round(40 + w * 12 * rng.nextRange(0.9, 1.1));
      const dmgTaken = Math.round(18 * rng.nextRange(0.85, 1.15));
      const hits = Math.ceil(hp / Math.max(1, dmgTaken));
      void hits;
      kills += 1;
      xp += Math.round(12 * w * rng.nextRange(0.9, 1.1));
      if (rng.nextFloat() < 0.35) {
        const item = rollLoot((seed + w * 1009 + e) >>> 0, w);
        gold += item.goldValue;
        drops.push(item.name);
      }
    }
  }

  const fp = [
    fingerprint(seed, 6),
    `k${kills}`,
    `x${xp}`,
    `g${gold}`,
    `d${drops.length}`,
    drops.slice(0, 3).join(','),
  ].join('|');

  return {
    seedText,
    seed,
    waves,
    kills,
    xp,
    gold,
    dropCount: drops.length,
    drops,
    fingerprint: fp,
  };
}

export function proveDeterminism(seedText = 'suite-proof') {
  const a = runHeadlessSim({ seedText, waves: 5 });
  const b = runHeadlessSim({ seedText, waves: 5 });
  return {
    matched: a.fingerprint === b.fingerprint,
    fingerprint: a.fingerprint,
    a,
    b,
  };
}
