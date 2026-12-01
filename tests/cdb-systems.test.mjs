import test from 'node:test';
import assert from 'node:assert/strict';

import { classifyDisposition, defineNpc } from '../native/vendor/npc-disposition.js';
import { defineBestiary, defineSpawnPool, COMBAT_ARCHETYPES } from '../native/vendor/bestiary.js';
import { computeUpgradePath } from '../native/vendor/item-upgrade.js';
import { defineQuest, verifyQuestDag } from '../native/vendor/quest-dag.js';
import { defineAchievement } from '../native/vendor/achievements.js';
import { defineSaveSchema, migrateCheck } from '../native/vendor/save-schema.js';
import { defineLoc, coverage } from '../native/vendor/localization.js';
import { defineEvent, lintEvents } from '../native/vendor/telemetry.js';
import { composeEncounter } from '../native/vendor/encounter.js';
import { defineItem, queryItems } from '../native/vendor/item-registry-extended.js';
import { scaffoldArchetype } from '../native/vendor/scaffold-archetype.js';
import { defineRecipe, defineStationTier, simulateCraftingProgression } from '../native/vendor/crafting.js';

test('npc disposition classification', () => {
  const c = classifyDisposition(-80);
  assert.equal(c.isHostile, true);
  assert.equal(c.requiresBestiary, true);
  const n = defineNpc({ npcId: 'NPC-1', name: 'Drone', disposition: -80, faction: 'X', role: 'guard', dialogue: 'halt' });
  assert.equal(n.disposition, -80);
  assert.equal(n.faction, 'X');
  assert.equal(n.role, 'guard');
  assert.equal(n.dialogue, 'halt');
  assert.ok(n.disposition >= -100 && n.disposition <= 100);
});

test('bestiary attach requires hostile', () => {
  assert.throws(() => defineBestiary({ bioId: 'BIO-1', npcId: 'NPC-1', baseHp: 10, baseDps: 5, disposition: 10 }));
  const b = defineBestiary({ bioId: 'BIO-1', npcId: 'NPC-1', baseHp: 10, baseDps: 5, disposition: -10 });
  assert.equal(b.bioId, 'BIO-1');
  assert.ok(COMBAT_ARCHETYPES.includes('melee_rusher'));
  const pool = defineSpawnPool({ poolId: 'P-1', entries: [{ bioId: 'BIO-1', threatCost: 5, weight: 1 }] });
  assert.equal(pool.entries[0].threatCost, 5);
});

test('item upgrade path', () => {
  const item = { itemId: 'ITM-1', baseValue: 100, rarityMultiplier: 1.5, stats: { effectivePower: 120 }, currencyResId: 'RES-1' };
  const res = computeUpgradePath(item, { maxUpgradeLevel: 3 });
  assert.equal(res.steps.length, 3);
  assert.equal(res.steps[0].level, 1);
  assert.ok(Number.isFinite(res.steps[0].marginalEfficiency));
});

test('quest dag cycle detection', () => {
  const q = defineQuest({ questId: 'Q-1', title: 't', stages: [
    { stageId: 'S1', objectiveType: 'talk_to_npc', targetId: 'NPC-1', nextStageIds: ['S2'], isTerminal: false },
    { stageId: 'S2', objectiveType: 'collect', targetId: 'ITM-1', nextStageIds: ['S1'], isTerminal: false },
  ] });
  const v = verifyQuestDag({ quests: [q], npcs: { 'NPC-1': { disposition: 10 } } });
  assert.equal(v.valid, false);
  assert.ok(v.issues.some((i) => i.code === 'QUEST_DAG_CYCLE'));
});

test('quest hostile talk objective', () => {
  const q = defineQuest({ questId: 'Q-2', title: 't', stages: [
    { stageId: 'S1', objectiveType: 'talk_to_npc', targetId: 'NPC-Bad', nextStageIds: [], isTerminal: true },
  ] });
  const v = verifyQuestDag({ quests: [q], npcs: { 'NPC-Bad': { disposition: -5 } } });
  assert.ok(v.issues.some((i) => i.code === 'HOSTILE_TALK_OBJECTIVE'));
});

test('achievement define', () => {
  const a = defineAchievement({ achievementId: 'A-1', title: 't', triggerType: 'quest_complete', targetValue: 1, rewardId: 'ITM-1' });
  assert.equal(a.achievementId, 'A-1');
  assert.equal(a.targetValue, 1);
});

test('save schema migrate', () => {
  const s1 = defineSaveSchema({ saveId: 'S-1', schemaVersion: 1, fields: [{ key: 'credits', type: 'number', defaultValue: 100 }] });
  const s2 = defineSaveSchema({ saveId: 'S-2', schemaVersion: 2, previousSaveId: 'S-1', fields: [{ key: 'salvageCredits', type: 'number', defaultValue: 100, renamedFrom: 'credits' }] });
  const res = migrateCheck({ schemas: [s1, s2], samplePayload: { credits: 250 } });
  assert.equal(res.finalPayload.salvageCredits, 250);
  assert.equal(res.trace.length, 2);
});

test('localization coverage', () => {
  const e = defineLoc({ locId: 'L-1', key: 'k', translations: { en: 'Hello {name}', 'zh-CN': '你好 {name}' } });
  assert.deepEqual(e.tokens, ['name']);
  const cov = coverage({ entries: [e], requiredLocales: ['en', 'zh-CN'] });
  assert.equal(cov.valid, true);
  const missing = defineLoc({ locId: 'L-2', key: 'k2', translations: { en: 'Hi {x}' } });
  const cov2 = coverage({ entries: [missing], requiredLocales: ['en', 'zh-CN'] });
  assert.equal(cov2.valid, false);
});

test('telemetry lint', () => {
  const e = defineEvent({ eventId: 'E-1', eventName: 'ev', category: 'economy', properties: [{ name: 'email', type: 'string' }, { name: 'levelId', type: 'enum', allowedValues: ['L1'] }] });
  const lint = lintEvents({ events: [e] });
  assert.equal(lint.valid, false);
  assert.ok(lint.warnings.some((w) => w.code === 'PII_FIELD_FORBIDDEN'));
  const e2 = defineEvent({ eventId: 'E-2', eventName: 'ev2', category: 'economy', properties: [{ name: 'levelId', type: 'string' }] });
  const lint2 = lintEvents({ events: [e2] });
  assert.ok(lint2.warnings.some((w) => w.code === 'UNBOUNDED_STRING_CARDINALITY'));
});

test('encounter compose', () => {
  const pool = { poolId: 'P-1', entries: [{ bioId: 'BIO-1', threatCost: 10, maxConcurrent: 3 }] };
  const bestiary = { 'BIO-1': { bioId: 'BIO-1', npcId: 'NPC-1', baseHp: 50, baseShield: 10, baseDps: 5 } };
  const res = composeEncounter({ pool, bestiary, threatBudget: 30, waveCount: 2, expectedPlayerDps: 20 });
  assert.equal(res.waves.length, 2);
  assert.ok(res.waves[0].spawns.length > 0);
});

test('item registry extended', () => {
  const item = defineItem({ itemId: 'ITM-1', name: 'Sword', category: 'weapon', rarity: 'rare', tier: 2 });
  assert.equal(item.rarityMultiplier, 1.6);
  const items = [item, defineItem({ itemId: 'ITM-2', name: 'Potion', category: 'consumable', rarity: 'common', tier: 1 })];
  const q = queryItems(items, { category: 'weapon' });
  assert.equal(q.length, 1);
  assert.equal(q.count, 1);
});

test('scaffold archetype', () => {
  const res = scaffoldArchetype({ archetype: 'npc_cast_pack' });
  assert.ok(res.createdIds.includes('NPC-01'));
  assert.ok(res.npcs['NPC-03'].disposition < 0);
  const full = scaffoldArchetype({ archetype: 'full_starter_bundle' });
  assert.ok(full.createdIds.length > 0);
  assert.ok(full.quests['QST-01']);
});

test('crafting extended', () => {
  const recipe = defineRecipe({ recipeId: 'R-1', name: 'r', stationId: 'S-1', inputs: [{ id: 'ITM-1', qty: 1 }], outputItemId: 'ITM-2' });
  assert.equal(recipe.recipeId, 'R-1');
  const station = defineStationTier({ stationId: 'S-1', name: 's', tierMultipliers: [1, 1.3] });
  assert.equal(station.stationId, 'S-1');
  const sim = simulateCraftingProgression({ recipes: [recipe], stations: { 'S-1': station }, items: { 'ITM-2': { itemId: 'ITM-2', baseValue: 10, rarityMultiplier: 1, stats: { effectivePower: 50 } } }, maxPlayerTier: 3 });
  assert.ok(Array.isArray(sim.simulations));
});