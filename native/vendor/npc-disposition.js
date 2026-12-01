/**
 * NPC Disposition — game-agnostic NPC definition with -100..+100 disposition slider.
 * Includes classification bands and role/dialogue/faction support.
 */

export function clampDisposition(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(-100, Math.min(100, Math.round(n)));
}

export function classifyDisposition(disposition) {
  const d = Number(disposition);
  if (d <= -50) {
    return {
      band: 'nemesis_or_aggressive_hostile',
      isHostile: true,
      requiresBestiary: true,
      defaultAiState: 'sight_and_auditory_aggro',
      allowedHooks: ['bestiary', 'loot_table', 'boss_phase', 'combat_telegraph'],
    };
  }
  if (d < 0) {
    return {
      band: 'territorial_hostile',
      isHostile: true,
      requiresBestiary: true,
      defaultAiState: 'proximity_or_faction_aggro',
      allowedHooks: ['bestiary', 'loot_table', 'patrol_leash'],
    };
  }
  if (d === 0) {
    return {
      band: 'neutral_ambient',
      isHostile: false,
      requiresBestiary: false,
      defaultAiState: 'ambient_non_combatant',
      allowedHooks: ['inspect_bark', 'ambient_schedule', 'conditional_hack'],
    };
  }
  if (d < 50) {
    return {
      band: 'friendly_informant',
      isHostile: false,
      requiresBestiary: false,
      defaultAiState: 'friendly_greeting',
      allowedHooks: ['dialogue', 'rumor_reveal', 'faction_reputation'],
    };
  }
  return {
    band: 'allied_vendor_or_quest_giver',
    isHostile: false,
    requiresBestiary: false,
    defaultAiState: 'safe_hub_service_or_ally',
    allowedHooks: ['vendor_shop', 'crafting_station', 'quest_giver', 'companion_assist'],
  };
}

export function defineNpc(input = {}) {
  const disposition = clampDisposition(input.disposition ?? 0);
  const classification = classifyDisposition(disposition);
  return {
    npcId: input.npcId ?? input.id ?? null,
    entityId: input.entityId || 'ENT-01',
    name: input.name ?? '',
    faction: input.faction || 'Independent',
    role: input.role || null,
    dialogue: input.dialogue || null,
    disposition,
    dispositionBand: classification.band,
    isHostile: classification.isHostile,
    requiresBestiary: classification.requiresBestiary,
    defaultAiState: classification.defaultAiState,
    allowedHooks: classification.allowedHooks,
    roleTags: input.roleTags || (input.role ? [String(input.role).toLowerCase().replace(/\s+/g, '_')] : []),
    bestiaryId: input.bestiaryId || null,
    vendorInventoryIds: input.vendorInventoryIds || [],
    stationId: input.stationId || null,
    questIds: input.questIds || [],
    barkLocKeys: input.barkLocKeys || [],
  };
}

// aliases
export const createNpc = defineNpc;
export const npcDefine = defineNpc;
export const makeNpc = defineNpc;
export const buildNpc = defineNpc;

export const cdb_npc_define = defineNpc;
export default { clampDisposition, classifyDisposition, defineNpc, createNpc, npcDefine, makeNpc, buildNpc, cdb_npc_define };