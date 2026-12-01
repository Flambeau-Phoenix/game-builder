import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRecipe, attemptCraft, craftSuccessChance, gatherMaterials, levelFromXp, discoverRecipe, isDiscovered } from '../native/vendor/crafting.js';

test('validateRecipe requires fields', () => {
  const r = validateRecipe({});
  assert.equal(r.valid, false);
  assert.ok(r.errors.length > 0);
});

test('valid recipe passes', () => {
  const r = validateRecipe({ id: 'r1', name: 'Sword', inputs: [{ materialId: 'iron', qty: 2 }], outputs: [{ itemId: 'sword', qty: 1 }], difficulty: 2 });
  assert.equal(r.valid, true);
});

test('craft success deterministic', () => {
  const recipe = { id: 'r1', name: 'Sword', inputs: [{ materialId: 'iron', qty: 2 }], outputs: [{ itemId: 'sword', qty: 1 }], difficulty: 2 };
  const res = attemptCraft(recipe, { skillLevel: 5, materials: { iron: 5 }, seed: 42 });
  assert.equal(res.success, true);
  assert.equal(res.materials.iron, 3);
  assert.equal(res.outputs[0].itemId, 'sword');
});

test('craft insufficient materials', () => {
  const recipe = { id: 'r1', name: 'Sword', inputs: [{ materialId: 'iron', qty: 2 }], outputs: [{ itemId: 'sword', qty: 1 }], difficulty: 2 };
  const res = attemptCraft(recipe, { skillLevel: 5, materials: { iron: 1 }, seed: 42 });
  assert.equal(res.success, false);
  assert.equal(res.reason, 'insufficient materials');
});

test('craft locked recipe', () => {
  const recipe = { id: 'r1', name: 'Sword', inputs: [{ materialId: 'iron', qty: 1 }], outputs: [{ itemId: 'sword', qty: 1 }], difficulty: 5, unlockLevel: 5 };
  const res = attemptCraft(recipe, { skillLevel: 2, materials: { iron: 1 }, seed: 1 });
  assert.equal(res.success, false);
  assert.equal(res.reason, 'recipe locked');
});

test('craftSuccessChance bounds', () => {
  assert.equal(craftSuccessChance(1, 10), 0.05);
  assert.equal(craftSuccessChance(10, 1), 0.95);
});

test('levelFromXp', () => {
  const info = levelFromXp(0);
  assert.equal(info.level, 1);
});

test('gatherMaterials deterministic', () => {
  const a = gatherMaterials({ tier: 'common', count: 5, seed: 7 });
  const b = gatherMaterials({ tier: 'common', count: 5, seed: 7 });
  assert.deepEqual(a, b);
});

test('discoverRecipe fragments', () => {
  let state = { discovered: [], fragments: {} };
  state = discoverRecipe(state, 'r1', 'fragment');
  state = discoverRecipe(state, 'r1', 'fragment');
  state = discoverRecipe(state, 'r1', 'fragment');
  assert.equal(isDiscovered(state, 'r1'), true);
});
