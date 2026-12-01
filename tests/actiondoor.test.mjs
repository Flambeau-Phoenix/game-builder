import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameState, applyAction } from '../native/vendor/systems/action-door.js';

test('combat.resolve reduces hp and grants xp', () => {
  const s = createGameState(1);
  const n = applyAction(s, { type: 'combat.resolve', damage: 10 });
  assert.ok(n.hp <= s.hp);
  assert.ok(n.xp >= s.xp);
  assert.ok(n.log.length > 0);
});

test('session.reset returns fresh state', () => {
  const s = createGameState(1);
  const n = applyAction(s, { type: 'session.reset', seed: 2 });
  assert.equal(n.level, 1);
  assert.equal(n.xp, 0);
});

test('inventory.pickup adds item', () => {
  const s = createGameState(1);
  const n = applyAction(s, { type: 'inventory.pickup', item: { id: 'x', name: 'X' } });
  assert.equal(n.inventory.length, 1);
});

test('quest.accept sets active quest', () => {
  const s = createGameState(1);
  const n = applyAction(s, { type: 'quest.accept', id: 'q2', title: 'Q2', target: 2 });
  assert.equal(n.quests.active.id, 'q2');
});

test('determinism: same seed same fingerprint', () => {
  const a = applyAction(createGameState(5), { type: 'combat.resolve' });
  const b = applyAction(createGameState(5), { type: 'combat.resolve' });
  assert.deepEqual(a.gold, b.gold);
  assert.deepEqual(a.xp, b.xp);
});
