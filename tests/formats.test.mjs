import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toJson,
  toTs,
  toCsv,
  toTsv,
  toSql,
  toYaml,
  toMarkdownTable,
  toJsonSchema,
  convert,
  inferColumns,
  flattenRecord,
} from '../native/vendor/formats.js';

const records = [
  { id: 1, name: 'Sword', stats: { atk: 5, def: 2 }, tags: ['weapon'] },
  { id: 2, name: 'Shield', stats: { atk: 0, def: 8 }, tags: ['armor'] },
];

test('inferColumns detects keys', () => {
  const cols = inferColumns(records);
  assert.deepEqual(cols, ['id', 'name', 'stats.atk', 'stats.def', 'tags']);
});

test('flattenRecord flattens nested', () => {
  const f = flattenRecord(records[0]);
  assert.equal(f['stats.atk'], 5);
  assert.equal(f.name, 'Sword');
});

test('toJson roundtrips', () => {
  const j = toJson(records);
  const parsed = JSON.parse(j);
  assert.deepEqual(parsed, records);
});

test('toJson with schema wraps', () => {
  const j = toJson(records, true);
  const parsed = JSON.parse(j);
  assert.ok(parsed.schema);
  assert.deepEqual(parsed.data, records);
});

test('toTs contains interface and data', () => {
  const ts = toTs(records, 'Item', 'items');
  assert.ok(ts.includes('export interface Item'));
  assert.ok(ts.includes('export const items'));
  assert.ok(ts.includes('Sword'));
});

test('toCsv escaping and headers', () => {
  const csv = toCsv([{ name: 'a,b', note: 'has "quote"' }]);
  assert.ok(csv.startsWith('name,note'));
  assert.ok(csv.includes('"a,b"'));
  assert.ok(csv.includes('has ""quote""'));
});

test('toTsv works', () => {
  const tsv = toTsv(records);
  assert.ok(tsv.includes('\t'));
  assert.ok(tsv.includes('Sword'));
});

test('toSql produces inserts', () => {
  const sql = toSql(records, 'items');
  assert.ok(sql.includes('INSERT INTO items'));
  assert.ok(sql.includes("'Sword'"));
});

test('toYaml produces yaml', () => {
  const y = toYaml(records);
  assert.ok(y.includes('name: "Sword"'));
  assert.ok(y.includes('atk: 5'));
});

test('toMarkdownTable produces table', () => {
  const md = toMarkdownTable(records);
  assert.ok(md.includes('| id | name |'));
  assert.ok(md.includes('| --- |'));
  assert.ok(md.includes('Sword'));
});

test('toJsonSchema generates schema', () => {
  const schema = toJsonSchema(records, 'Items');
  assert.equal(schema.title, 'Items');
  assert.equal(schema.type, 'array');
  assert.ok(schema.items.properties.name);
  assert.ok(schema.items.properties.stats);
});

test('convert unified', () => {
  const csv = convert(records, 'csv');
  assert.ok(csv.includes('Sword'));
  const ts = convert(records, 'typescript', { typeName: 'Item', exportName: 'items' });
  assert.ok(ts.includes('export interface Item'));
  const js = convert(records, 'json-schema', { title: 'X' });
  assert.ok(JSON.parse(js).title === 'X');
});

test('determinism', () => {
  const a = convert(records, 'csv');
  const b = convert(records, 'csv');
  assert.equal(a, b);
});

test('edge cases empty', () => {
  assert.equal(toCsv([]), '');
  assert.equal(toMarkdownTable([]), '');
  assert.equal(toSql([]), '');
  assert.equal(toYaml([]), '[]');
  const j = toJson([]);
  assert.equal(JSON.parse(j).length, 0);
  const s = toJsonSchema([]);
  assert.equal(s.type, 'array');
});

test('flattenRecord prefix', () => {
  const f = flattenRecord({ a: { b: 1 } }, 'root');
  assert.equal(f['root.a.b'], 1);
});
