import test from 'node:test';
import assert from 'node:assert/strict';
import { createCodex, addEntry, getEntry, searchEntries, crossRef, unlockEntry, serializeCodex, deserializeCodex, fromItem, stats } from '../native/vendor/codex.js';

test('add and get entry', () => {
  let c = createCodex();
  const r = addEntry(c, { id: 'i1', type: 'item', title: 'Sword', body: 'A blade', tags: ['weapon'] });
  assert.equal(r.added, true);
  c = r.codex;
  assert.equal(getEntry(c, 'i1').title, 'Sword');
});

test('search by type and query', () => {
  let c = createCodex();
  c = addEntry(c, { id: 'i1', type: 'item', title: 'Sword' }).codex;
  c = addEntry(c, { id: 'n1', type: 'npc', title: 'Blacksmith' }).codex;
  const items = searchEntries(c, { type: 'item' });
  assert.equal(items.length, 1);
  const q = searchEntries(c, { query: 'black' });
  assert.equal(q.length, 1);
});

test('crossRef bidirectional', () => {
  let c = createCodex();
  c = addEntry(c, { id: 'a', type: 'lore', title: 'A' }).codex;
  c = addEntry(c, { id: 'b', type: 'lore', title: 'B' }).codex;
  const r = crossRef(c, 'a', 'b');
  assert.equal(r.linked, true);
  const a = getEntry(r.codex, 'a');
  assert.ok(a.refs.includes('b'));
});

test('unlock/lock', () => {
  let c = createCodex();
  c = addEntry(c, { id: 'x', type: 'item', title: 'X', unlocked: false }).codex;
  let r = unlockEntry(c, 'x');
  assert.equal(r.unlocked, true);
  c = r.codex;
  assert.equal(getEntry(c, 'x').unlocked, true);
});

test('serialize roundtrip', () => {
  let c = createCodex();
  c = addEntry(c, { id: 'i1', type: 'item', title: 'Sword' }).codex;
  const s = serializeCodex(c);
  const c2 = deserializeCodex(s);
  assert.equal(c2.entries.length, 1);
});

test('fromItem', () => {
  const e = fromItem({ id: 'w1', name: 'Blade', rarity: 'Rare', slot: 'weapon', lore: 'sharp' });
  assert.equal(e.type, 'item');
  assert.equal(e.title, 'Blade');
});

test('stats', () => {
  let c = createCodex();
  c = addEntry(c, { id: 'i1', type: 'item', title: 'Sword' }).codex;
  const st = stats(c);
  assert.equal(st.total, 1);
  assert.equal(st.unlocked, 1);
});
