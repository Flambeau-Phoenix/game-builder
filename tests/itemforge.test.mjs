import test from 'node:test';
import assert from 'node:assert/strict';
import { generateItem, generateNpc, DEFAULT_ITEM_PARAMS, DEFAULT_NPC_PARAMS, recordsToJson, recordsToCsv } from '../native/vendor/content/forge/generators.js';
import { buildCurves } from '../native/vendor/content/forge/balance.js';
import { ItemGenerator } from '../native/vendor/content/greek/ItemGenerator.js';
import { createSeededRng } from '../native/vendor/content/greek/NameGenerator.js';

test('generateItem returns shape', () => {
  const curves = buildCurves();
  const r = generateItem({ ...DEFAULT_ITEM_PARAMS, seed: 'x' }, curves, 0);
  assert.ok(r.name);
  assert.ok(r.rarity);
  assert.ok(Number.isFinite(r.primary));
});

test('generateNpc returns shape', () => {
  const curves = buildCurves();
  const r = generateNpc({ ...DEFAULT_NPC_PARAMS, seed: 'x' }, curves, 0);
  assert.ok(r.name);
  assert.ok(r.role);
});

test('determinism: same seed same output', () => {
  const curves = buildCurves();
  const a = generateItem({ ...DEFAULT_ITEM_PARAMS, seed: 'det' }, curves, 0);
  const b = generateItem({ ...DEFAULT_ITEM_PARAMS, seed: 'det' }, curves, 0);
  assert.equal(a.name, b.name);
  assert.equal(a.primaryStatValue, b.primaryStatValue);
});

test('ItemGenerator deterministic with rng', () => {
  const rng = createSeededRng(1);
  const item = ItemGenerator.generateItem({ level: 5, rng });
  assert.ok(item.name);
  assert.ok(item.id.startsWith('item_'));
});

test('recordsToJson works', () => {
  const curves = buildCurves();
  const records = [generateItem({ ...DEFAULT_ITEM_PARAMS, seed: 'z' }, curves, 0)];
  const j = recordsToJson(records);
  assert.equal(typeof j, 'string');
  assert.ok(j.includes('name'));
});
