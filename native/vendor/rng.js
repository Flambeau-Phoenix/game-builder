/** Mulberry32 PRNG — suite-wide deterministic source (no Math.random). */

export function createMulberry32(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x6d2b79f5;

  const nextFloat = () => {
    let t = (state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    seed: seed >>> 0,
    nextFloat,
    nextRange: (min, max) => min + nextFloat() * (max - min),
    nextInt: (minInclusive, maxInclusive) =>
      Math.floor(minInclusive + nextFloat() * (maxInclusive - minInclusive + 1)),
  };
}

export function fingerprint(seed, draws) {
  const rng = createMulberry32(seed);
  const parts = [];
  for (let i = 0; i < draws; i++) parts.push(rng.nextFloat().toFixed(6));
  return parts.join('|');
}
