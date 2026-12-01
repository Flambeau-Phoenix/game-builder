/**
 * Scaffold export for base Three.js modules (not Rogue .re.ts).
 */
import { buildScaffoldExport } from './scaffold.js';
import { fingerprint } from './rng.js';
import { proveDeterminism } from './sim.js';

const DIRECTOR_FILE = 'CoreDirector.ts';
const BOOTSTRAP_FILE = 'bootstrap.ts';

export function lintComponentSource(filename, source) {
  const issues = [];
  if (filename.endsWith('.md')) return issues;

  if (/\bMath\.random\s*\(/.test(source)) {
    issues.push({
      level: 'error',
      message: `${filename}: Math.random() forbidden — use Mulberry32`,
    });
  }
  if (/from ['"]rogue-engine['"]/.test(source) || /@RE\.registerComponent/.test(source)) {
    issues.push({
      level: 'error',
      message: `${filename}: Rogue Engine APIs are not allowed in the Three.js scaffold`,
    });
  }
  if (filename !== 'README.md' && filename !== 'types.ts' && filename !== 'rng.ts') {
    if (!/from ['"]three['"]/.test(source) && filename !== 'LootEconomy.ts' && filename !== 'index.ts') {
      // LootEconomy + index are allowed without three
      if (filename !== 'LootEconomy.ts' && filename !== 'index.ts') {
        /* soft: many files import three */
      }
    }
  }
  if (filename === DIRECTOR_FILE && !source.includes('0x6d2b79f5')) {
    issues.push({ level: 'warn', message: `${filename}: expected Mulberry32 constant` });
  }
  if (filename === 'AssetPhysics.ts' && !source.includes('worldScale / 2') && !source.includes('0.5')) {
    issues.push({ level: 'warn', message: `${filename}: expected Rapier half-extent helper` });
  }
  return issues;
}

export function injectDirectorConfig(source, { seed, genreIndex, themeJson }) {
  let out = source;
  // Inject defaults into CoreDirectorOptions-style defaults in source comments / bootstrap callers
  out = out.replace(
    /options\.seed \?\? \d+/g,
    `options.seed ?? ${seed}`
  );
  // Theme default object replacement if present as DEFAULT_THEME literal block — keep theme JSON sidecar
  void genreIndex;
  void themeJson;
  return out;
}

export function injectBootstrapConfig(source, { seed, genreIndex }) {
  return source
    .replace(/seed: options\.seed \?\? \d+/g, `seed: options.seed ?? ${seed}`)
    .replace(
      /genreIndex: options\.genreIndex \?\? \d+/g,
      `genreIndex: options.genreIndex ?? ${genreIndex}`
    )
    .replace(
      /bootstrapScaffold\(\{\s*seed: \d+/g,
      `bootstrapScaffold({ seed: ${seed}`
    );
}

/**
 * @param {Record<string,string>} templateMap filename -> source
 */
export function buildWritableScaffold(templateMap, input = {}) {
  const meta = buildScaffoldExport(input);
  const genreIndex = input.genreIndex ?? 0;
  const files = {};
  const lintIssues = [];

  for (const [name, source] of Object.entries(templateMap)) {
    let body = source;
    if (name === DIRECTOR_FILE) {
      body = injectDirectorConfig(body, {
        seed: meta.seed,
        genreIndex,
        themeJson: JSON.stringify(meta.theme, null, 2),
      });
    }
    if (name === BOOTSTRAP_FILE) {
      body = injectBootstrapConfig(body, { seed: meta.seed, genreIndex });
    }
    files[name] = body;
    lintIssues.push(...lintComponentSource(name, body));
  }

  files['ThemeConfig.json'] = JSON.stringify(meta.theme, null, 2);
  if (meta.gameTuning) {
    files['GameTuning.json'] = JSON.stringify(meta.gameTuning, null, 2);
  }
  files['scaffold-meta.json'] = JSON.stringify(
    {
      target: 'three',
      genre: meta.genre,
      seed: meta.seed,
      outputSubfolder: meta.outputSubfolder,
      physics: meta.gameTuning?.enableRapier
        ? 'optional @dimforge/rapier3d-compat'
        : 'disabled in this export',
      peerDependencies: ['three'],
      optionalPeerDependencies: meta.gameTuning?.enableRapier
        ? ['@dimforge/rapier3d-compat']
        : [],
      gameTuning: meta.gameTuning ?? null,
    },
    null,
    2
  );

  const proof = proveDeterminism(`scaffold-${meta.seed}`);
  return {
    meta,
    files,
    lintIssues,
    fingerprint: fingerprint(meta.seed, 8),
    simFingerprint: proof.fingerprint,
    outputSubfolder: meta.outputSubfolder,
  };
}

export function filesToDownloadBlobParts(files) {
  return JSON.stringify(
    {
      format: 'mapbuilders-three-scaffold-v1',
      target: 'three',
      files,
    },
    null,
    2
  );
}
