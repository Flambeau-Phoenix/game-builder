/**
 * Scaffold Archetype — generate starter content bundles.
 */

import { defineNpc } from './npc-disposition.js';
import { defineBestiary } from './bestiary.js';
import { defineItem } from './item-registry-extended.js';
import { defineQuest } from './quest-dag.js';
import { defineAchievement } from './achievements.js';
import { defineLoc } from './localization.js';
import { defineSaveSchema } from './save-schema.js';
import { defineEvent } from './telemetry.js';
import { defineSpawnPool } from './bestiary.js';

const ARCHETYPES = ['player_avatar', 'npc_cast_pack', 'item_tier_set', 'quest_hub_loop', 'full_starter_bundle', 'crafting_loop'];

export function scaffoldArchetype(input = {}) {
  const archetype = input.archetype || 'full_starter_bundle';
  const createdIds = [];
  const npcs = {};
  const bestiary = {};
  const spawnPools = {};
  const items = {};
  const stations = {};
  const recipes = {};
  const quests = {};
  const achievements = {};
  const localization = {};
  const saveSchemas = {};
  const telemetryEvents = {};
  const levels = {};

  const doNpcPack = () => {
    const chief = defineNpc({ npcId: 'NPC-01', name: 'Dockmaster Vance', faction: 'Breakers_Union', disposition: 80, roleTags: ['vendor', 'quest_giver', 'station_operator'], bestiaryId: null, vendorInventoryIds: ['ITM-01', 'ITM-02'], stationId: 'CRF-01', questIds: ['QST-01'], barkLocKeys: ['LOC-01'] });
    const informant = defineNpc({ npcId: 'NPC-02', name: 'Telemetry Buoy Kappa', faction: 'Neutral_Relay', disposition: 0, roleTags: ['neutral_beacon', 'map_reveal'], barkLocKeys: ['LOC-02'] });
    const drone = defineNpc({ npcId: 'NPC-03', name: 'Kessler Sentinel Drone', faction: 'Autonomous_Defense', disposition: -85, roleTags: ['hostile_patrol', 'salvage_hazard'], bestiaryId: 'BIO-01' });
    npcs['NPC-01'] = chief; npcs['NPC-02'] = informant; npcs['NPC-03'] = drone;
    bestiary['BIO-01'] = defineBestiary({ bioId: 'BIO-01', npcId: 'NPC-03', combatArchetype: 'ranged_kiter', baseHp: 240, baseShield: 80, baseDps: 28, moveSpeed: 14, telegraphProfile: { windupMs: 650, activeMs: 250, recoveryMs: 500, fxId: 'FX-02' }, weakpointMultiplier: 1.75, lootTable: [{ itemId: 'ITM-01', weight: 70, minQty: 2, maxQty: 5 }, { itemId: 'ITM-03', weight: 30, minQty: 1, maxQty: 1 }] });
    spawnPools['POOL-01'] = defineSpawnPool({ poolId: 'POOL-01', biomeTags: ['orbital_debris', 'reactor_hulk'], entries: [{ bioId: 'BIO-01', threatCost: 25, weight: 100, minTier: 1, maxConcurrent: 6 }] });
    createdIds.push('NPC-01', 'NPC-02', 'NPC-03', 'BIO-01', 'POOL-01');
  };

  const doItemSet = () => {
    const itemsArr = [
      { itemId: 'ITM-01', name: 'Titanium Hull Alloy', category: 'resource', rarity: 'common', tier: 1, maxStack: 99, baseValue: 25, stats: { massKg: 1.5 }, affixes: [], socketSlots: 0 },
      { itemId: 'ITM-02', name: 'High-Tensile Mag-Winch Mk.II', category: 'module_attachment', rarity: 'rare', tier: 2, maxStack: 1, baseValue: 220, stats: { snapTensionBonus: 180, reelSpeedBonus: 2.5, effectivePower: 145 }, affixes: ['reinforced_spool', 'thermal_shunt'], socketSlots: 2 },
      { itemId: 'ITM-03', name: 'Cryo-Radiator Purge Cell', category: 'consumable', rarity: 'uncommon', tier: 1, maxStack: 10, baseValue: 65, stats: { instantHeatClear: 60, effectivePower: 75 }, affixes: ['instant_vent'], socketSlots: 0 },
    ];
    for (const it of itemsArr) {
      items[it.itemId] = defineItem(it);
      createdIds.push(it.itemId);
    }
  };

  const doCraftingLoop = () => {
    stations['CRF-01'] = { stationId: 'CRF-01', name: 'Orbital Fabrication Berth', maxStationTier: 3, masteryAlpha: 0.08, catchUpBeta: 0.18, hardCapMultiplier: 3.2, tierMultipliers: [1.0, 1.35, 1.85] };
    recipes['RCP-01'] = { recipeId: 'RCP-01', name: 'Fabricate Mag-Winch Mk.II', stationId: 'CRF-01', requiredStationTier: 1, requiredPlayerTier: 1, craftTimeSec: 8, inputs: [{ id: 'ITM-01', qty: 4 }, { id: 'RES-01', qty: 80 }], outputItemId: 'ITM-02', outputQty: 1 };
    createdIds.push('CRF-01', 'RCP-01');
  };

  const doQuestLoop = () => {
    quests['QST-01'] = defineQuest({ questId: 'QST-01', title: 'First Reactor Extraction', giverNpcId: 'NPC-01', prerequisiteQuestIds: [], stages: [
      { stageId: 'STG-01', objectiveType: 'talk_to_npc', targetId: 'NPC-01', requiredCount: 1, nextStageIds: ['STG-02'], isTerminal: false },
      { stageId: 'STG-02', objectiveType: 'collect', targetId: 'ITM-01', requiredCount: 4, nextStageIds: ['STG-03'], isTerminal: false },
      { stageId: 'STG-03', objectiveType: 'craft', targetId: 'RCP-01', requiredCount: 1, nextStageIds: [], isTerminal: true },
    ], rewards: [{ id: 'RES-01', qty: 300 }, { id: 'ITM-03', qty: 2 }] });
    achievements['ACH-01'] = defineAchievement({ achievementId: 'ACH-01', title: 'Certified Breaker', triggerType: 'quest_complete', targetId: 'QST-01', targetValue: 1, rewardId: 'ITM-03' });
    localization['LOC-01'] = defineLoc({ locId: 'LOC-01', key: 'npc.vance.greeting', translations: { en: 'Welcome to the berth, {playerName}. Your current salvage quota is {quotaCredits} CR.', 'zh-CN': '欢迎来到停泊位，{playerName}。你当前的打捞配额为 {quotaCredits} 信用点。' } });
    saveSchemas['SAV-01'] = defineSaveSchema({ saveId: 'SAV-01', schemaVersion: 1, previousSaveId: null, fields: [{ key: 'credits', type: 'number', defaultValue: 100 }, { key: 'inventory', type: 'array', defaultValue: [] }, { key: 'completedQuests', type: 'array', defaultValue: [] }] });
    telemetryEvents['EVT-01'] = defineEvent({ eventId: 'EVT-01', eventName: 'salvage_core_extracted', category: 'economy', properties: [{ name: 'levelId', type: 'enum', allowedValues: ['LVL-01', 'LVL-02'] }, { name: 'creditsEarned', type: 'number' }] });
    levels['LVL-01'] = { levelId: 'LVL-01', name: 'Sector 7 Derelict Reactor Hulk', worldArchetype: 'hybrid_extraction_arena', residentNpcIds: ['NPC-01', 'NPC-02', 'NPC-03'], lootCacheItemIds: ['ITM-01', 'ITM-03'], encounters: [] };
    createdIds.push('QST-01', 'ACH-01', 'LOC-01', 'SAV-01', 'EVT-01', 'LVL-01');
  };

  const doPlayerAvatar = () => {
    // minimal entity
    createdIds.push('ENT-01');
  };

  if (archetype === 'player_avatar') doPlayerAvatar();
  else if (archetype === 'npc_cast_pack') doNpcPack();
  else if (archetype === 'item_tier_set') doItemSet();
  else if (archetype === 'quest_hub_loop') { doNpcPack(); doItemSet(); doCraftingLoop(); doQuestLoop(); }
  else if (archetype === 'crafting_loop') { doItemSet(); doCraftingLoop(); }
  else { // full_starter_bundle and default
    doNpcPack(); doItemSet(); doCraftingLoop(); doQuestLoop();
  }

  return {
    archetype,
    createdIds,
    npcs, bestiary, spawnPools, items, stations, recipes, quests, achievements, localization, saveSchemas, telemetryEvents, levels,
  };
}

export const cdb_scaffold_archetype = scaffoldArchetype;
export default { scaffoldArchetype, cdb_scaffold_archetype, ARCHETYPES };