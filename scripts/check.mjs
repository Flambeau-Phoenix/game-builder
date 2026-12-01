import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd());
const errors = [];
const warnings = [];

function exists(rel) { return fs.existsSync(path.join(root, rel)); }
function readJson(rel) {
  try { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')); }
  catch (e) { errors.push(`Invalid JSON: ${rel} (${e.message})`); return null; }
}

// manifest
const manifestPath = '.ohmygame-plugin/plugin.json';
if (!exists(manifestPath)) errors.push('Missing manifest');
else {
  const m = readJson(manifestPath);
  if (m) {
    if (!m.id) errors.push('manifest.id missing');
    if (!m.version) errors.push('manifest.version missing');
    if (!m.engines?.['ohmygame-api']) warnings.push('engines missing');
    // referenced files
    const icon = m.icon?.replace(/^\.\//, '');
    if (icon && !exists(icon)) errors.push(`icon missing: ${icon}`);
    if (m.entrypoints?.native) {
      const p = m.entrypoints.native.replace(/^\.\//, '');
      if (!exists(p)) errors.push(`native entry missing: ${p}`);
    }
    // tools
    for (const t of m.contributes?.tools || []) {
      const inp = t.input?.replace(/^\.\//, '');
      if (inp && !exists(inp)) errors.push(`tool input missing: ${inp}`);
    }
    // panels
    for (const p of m.contributes?.panels || []) {
      const e = p.entry?.replace(/^\.\//, '');
      if (e && !exists(e)) errors.push(`panel entry missing: ${e}`);
      const ic = p.icon?.replace(/^\.\//, '');
      if (ic && !exists(ic)) errors.push(`panel icon missing: ${ic}`);
    }
    // skills path
    const skills = m.contributes?.skills;
    if (typeof skills === 'string') {
      const dir = skills.replace(/^\.\//, '').replace(/\/$/, '');
      if (!exists(dir)) errors.push(`skills dir missing: ${dir}`);
    }
  }
}

// package.json
if (!exists('package.json')) errors.push('Missing package.json');
else readJson('package.json');

// skills frontmatter
function walkSkills(dir) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return;
  for (const name of fs.readdirSync(full)) {
    const skillDir = path.join(full, name);
    if (!fs.statSync(skillDir).isDirectory()) continue;
    const skillFile = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillFile)) { warnings.push(`No SKILL.md in ${dir}/${name}`); continue; }
    const content = fs.readFileSync(skillFile, 'utf8');
    const m = content.match(/^---\n([\s\S]*?)\n---/);
    if (!m) { errors.push(`Missing frontmatter: ${dir}/${name}/SKILL.md`); continue; }
    const fm = m[1];
    if (!/^name:/m.test(fm)) errors.push(`Missing name in ${dir}/${name}/SKILL.md`);
    if (!/^description:/m.test(fm)) errors.push(`Missing description in ${dir}/${name}/SKILL.md`);
  }
}
walkSkills('skills');

// locales keys match
const en = exists('locales/en.json') ? readJson('locales/en.json') : null;
const zh = exists('locales/zh-CN.json') ? readJson('locales/zh-CN.json') : null;
if (en && zh) {
  const enKeys = Object.keys(en).sort();
  const zhKeys = Object.keys(zh).sort();
  if (JSON.stringify(enKeys) !== JSON.stringify(zhKeys)) {
    errors.push('Locale keys mismatch between en.json and zh-CN.json');
  }
}

// templates exist
if (!exists('templates/design-packet/00_MASTER_INDEX.md')) warnings.push('design packet templates missing');

if (errors.length) {
  console.error('CHECK FAILED');
  for (const e of errors) console.error('ERROR:', e);
  for (const w of warnings) console.warn('WARN:', w);
  process.exit(1);
}
console.log('CHECK PASSED');
for (const w of warnings) console.warn('WARN:', w);
process.exit(0);