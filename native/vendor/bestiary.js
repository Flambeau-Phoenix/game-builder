/**
 * Bestiary — combat profiles (BIO-*) and weighted spawn pools.
 */

export const COMBAT_ARCHETYPES = [
  'melee_rusher', 'ranged_kiter', 'heavy_tank', 'area_denial',
  'support_buffer', 'assassin_flanker', 'boss_multi_phase',
];

export function defineBestiary(input = {}) {
  const npcDisposition = input.npcDisposition ?? input.disposition ?? input.npc?.disposition;
  if (npcDisposition !== undefined && Number(npcDisposition) >= 0) {
    throw new Error(`Disposition violation: only hostile NPCs (disposition < 0) may attach a combat BIO-* profile.`);
  }
  return {
    bioId: input.bioId ?? input.id ?? null,
    npcId: input.npcId ?? null,
    combatArchetype: input.combatArchetype || 'melee_rusher',
    baseHp: Number(input.baseHp ?? 100),
    baseShield: Number(input.baseShield ?? 0),
    baseDps: Number(input.baseDps ?? 10),
    moveSpeed: Number(input.moveSpeed ?? 10),
    telegraphProfile: input.telegraphProfile || { windupMs: 500, activeMs: 200, recoveryMs: 400, fxId: 'FX-02' },
    weakpointMultiplier: Number(input.weakpointMultiplier ?? 1.5),
    lootTable: input.lootTable || [],
  };
}

export function attachBestiary(input = {}) {
  const bio = defineBestiary(input);
  // if an npc object passed, link
  if (input.npc && typeof input.npc === 'object') {
    input.npc.bestiaryId = bio.bioId;
  }
  return bio;
}

export function bestiaryAttach(input = {}) { return attachBestiary(input); }
export const defineBio = defineBestiary;
export const bioDefine = defineBestiary;

export function defineSpawnPool(input = {}) {
  return {
    poolId: input.poolId ?? input.id ?? null,
    biomeTags: input.biomeTags || [],
    entries: (input.entries || []).map((e) => ({
      bioId: e.bioId,
      threatCost: Number(e.threatCost ?? e.threat_cost ?? 1),
      weight: Number(e.weight ?? 1),
      minTier: Number(e.minTier ?? e.min_tier ?? 1),
      maxTier: Number(e.maxTier ?? e.max_tier ?? 99),
      maxConcurrent: Number(e.maxConcurrent ?? e.max_concurrent ?? 6),
      minWaveTier: Number(e.minWaveTier ?? e.minTier ?? 1),
      maxWaveTier: Number(e.maxWaveTier ?? e.maxTier ?? 99),
      maxConcurrentCount: Number(e.maxConcurrentCount ?? e.maxConcurrent ?? 6),
    })),
  };
}

export const spawnPoolDefine = defineSpawnPool;
export const createSpawnPool = defineSpawnPool;

export const cdb_bestiary_attach = attachBestiary;
export const cdb_spawn_pool_define = defineSpawnPool;
export default {
  COMBAT_ARCHETYPES,
  defineBestiary, attachBestiary, bestiaryAttach, defineBio, bioDefine,
  defineSpawnPool, spawnPoolDefine, createSpawnPool,
  cdb_bestiary_attach, cdb_spawn_pool_define,
};