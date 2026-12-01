import test from 'node:test';
import assert from 'node:assert/strict';
import { lintComponentSource, buildWritableScaffold, injectDirectorConfig, injectBootstrapConfig } from '../native/vendor/scaffold-write.js';

test('lint catches Math.random', () => {
  const issues = lintComponentSource('Foo.ts', 'const x = Math.random();');
  assert.ok(issues.some(i => i.level === 'error' && /Math.random/.test(i.message)));
});

test('lint clean file', () => {
  const issues = lintComponentSource('Foo.ts', 'import * as THREE from "three";');
  assert.equal(issues.filter(i=>i.level==='error').length, 0);
});

test('buildWritableScaffold produces files', () => {
  const map = { 'types.ts': '// types', 'CoreDirector.ts': 'options.seed ?? 1', 'bootstrap.ts': 'seed: options.seed ?? 1\ngenreIndex: options.genreIndex ?? 0\nbootstrapScaffold({ seed: 1' };
  const res = buildWritableScaffold(map, { seed: 42, genreIndex: 1 });
  assert.ok(res.files['types.ts']);
  assert.ok(res.files['scaffold-meta.json']);
  assert.equal(res.meta.seed, 42);
});

test('injectDirectorConfig replaces seed', () => {
  const out = injectDirectorConfig('options.seed ?? 1', { seed: 99, genreIndex: 0, themeJson: '{}' });
  assert.ok(out.includes('options.seed ?? 99'));
});

test('injectBootstrapConfig replaces', () => {
  const src = 'seed: options.seed ?? 1\ngenreIndex: options.genreIndex ?? 0\nbootstrapScaffold({ seed: 1';
  const out = injectBootstrapConfig(src, { seed: 7, genreIndex: 2 });
  assert.ok(out.includes('seed: options.seed ?? 7') || out.includes('bootstrapScaffold({ seed: 7'));
});
