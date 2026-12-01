import { createMulberry32 } from './rng.js';

const RARITIES = [
  { id: 'common', weight: 50, mult: 1 },
  { id: 'uncommon', weight: 28, mult: 1.35 },
  { id: 'rare', weight: 14, mult: 1.8 },
  { id: 'epic', weight: 6, mult: 2.5 },
  { id: 'legendary', weight: 2, mult: 3.6 },
];

const PREFIXES = ['Vanguard', 'Chrono', 'Voidforged', 'Aegis', 'Ember', 'Neon'];
const SUFFIXES = ['of Pulse', 'of Drift', 'of the Veil', 'of Ash', 'of Stars'];
const BASES = [
  { name: 'Blade', slot: 'Weapon' },
  { name: 'Blaster', slot: 'Weapon' },
  { name: 'Aegis', slot: 'Armor' },
  { name: 'Core', slot: 'Relic' },
];

function pickWeighted(rng) {
  const total = RARITIES.reduce((s, r) => s + r.weight, 0);
  let roll = rng.nextFloat() * total;
  for (const r of RARITIES) {
    roll -= r.weight;
    if (roll <= 0) return r;
  }
  return RARITIES[0];
}

export function rollLoot(seed, zoneLevel = 1) {
  const rng = createMulberry32(seed);
  const rarity = pickWeighted(rng);
  const base = BASES[rng.nextInt(0, BASES.length - 1)];
  const prefix = PREFIXES[rng.nextInt(0, PREFIXES.length - 1)];
  const suffix = SUFFIXES[rng.nextInt(0, SUFFIXES.length - 1)];
  const affixCount = rarity.id === 'common' ? 0 : rarity.id === 'legendary' ? 2 : 1;
  const affixes = [];
  for (let i = 0; i < affixCount; i++) affixes.push(i === 0 ? prefix : suffix);

  const bonusDamage = Math.round(
    8 * rarity.mult * (1 + 0.12 * zoneLevel) * rng.nextRange(0.85, 1.15)
  );
  const bonusHp = Math.round(
    15 * rarity.mult * (1 + 0.1 * zoneLevel) * rng.nextRange(0.85, 1.15)
  );
  const goldValue = Math.floor(20 * Math.pow(rarity.mult, 1.4) * (1 + 0.15 * zoneLevel));

  return {
    uid: `loot_${seed.toString(16)}_${rng.nextInt(1000, 9999)}`,
    name: affixes.length ? `${prefix} ${base.name} ${suffix}` : `${base.name}`,
    rarity: rarity.id,
    slot: base.slot,
    bonusDamage,
    bonusHp,
    goldValue,
    affixes,
  };
}
