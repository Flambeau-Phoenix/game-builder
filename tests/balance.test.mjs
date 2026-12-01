import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTable, diagnose, autoFitHeroDamage, DEFAULT_BALANCE_PARAMS, buildCurves } from '../native/vendor/content/forge/balance.js';
import { ProgressionService, DEFAULT_PROGRESSION_CONFIG } from '../native/vendor/systems/progression/ProgressionService.js';
import { StatBalancer } from '../native/vendor/content/greek/StatBalancer.js';

test('computeTable returns rows', () => {
  const curves = buildCurves();
  const params = { ...DEFAULT_BALANCE_PARAMS };
  const rows = computeTable(curves, params);
  assert.ok(Array.isArray(rows));
  assert.ok(rows.length > 0);
  assert.ok(rows[0].level >= 1);
});

test('diagnose returns array', () => {
  const curves = buildCurves();
  const params = { ...DEFAULT_BALANCE_PARAMS };
  const rows = computeTable(curves, params);
  const d = diagnose(rows, curves, params);
  assert.ok(Array.isArray(d));
});

test('autoFitHeroDamage returns number', () => {
  const curves = buildCurves();
  const params = { ...DEFAULT_BALANCE_PARAMS };
  const v = autoFitHeroDamage(curves, params, 10);
  assert.equal(typeof v, 'number');
  assert.ok(v > 0);
});

test('ProgressionService statAt', () => {
  const svc = new ProgressionService(DEFAULT_PROGRESSION_CONFIG);
  const hp = svc.statAt('maxHp', 10);
  assert.ok(hp > 0);
  const bd = svc.statBreakdown('maxHp', 10);
  assert.equal(bd.statId, 'maxHp');
});

test('StatBalancer sampleCurves', () => {
  const s = StatBalancer.sampleCurves(5);
  assert.equal(s.length, 5);
  assert.ok(s[0].monsterHp > 0);
});
