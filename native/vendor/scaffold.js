import { GENRES } from './events.js';
import { DEFAULT_THEME, parseThemeConfig } from './theme.js';

/** Base Three.js scaffold pack (framework-agnostic). */
export const THREE_SCAFFOLD_FILES = [
  'types.ts',
  'rng.ts',
  'CoreDirector.ts',
  'Entity.ts',
  'CombatWaves.ts',
  'ProgressionLoot.ts',
  'SurvivalRacing.ts',
  'LootEconomy.ts',
  'AssetPhysics.ts',
  'bootstrap.ts',
  'index.ts',
  'README.md',
];

/** @deprecated Rogue-era filenames kept for reference only */
export const ROGUE_COMPONENT_FILES = THREE_SCAFFOLD_FILES;

export function buildScaffoldExport(input = {}) {
  const genre =
    input.genre ??
    GENRES[Math.max(0, Math.min(GENRES.length - 1, input.genreIndex ?? 0))] ??
    'ActionRPG';
  const theme = input.themeJson ? parseThemeConfig(input.themeJson) : { ...DEFAULT_THEME };

  return {
    genre,
    seed: input.seed ?? 1337420,
    theme,
    target: 'three',
    outputSubfolder: input.outputSubfolder ?? 'src/game/scaffold',
    gameTuning: input.gameTuning ?? null,
    components: THREE_SCAFFOLD_FILES,
    notes: [
      'Plain Three.js modules — no Rogue Engine / engine-specific runtime',
      'Optional physics: @dimforge/rapier3d-compat (see AssetPhysics.ts)',
      'Mulberry32 only — bootstrapScaffold({ seed }) must match export seed',
      'GameTuning.json carries walk/sprint/jump/arena values for your Three.js boot',
      `peer deps: three, optionally @dimforge/rapier3d-compat`,
      `Active genre preset: ${genre}`,
    ],
  };
}

export function scaffoldExportToJson(exp) {
  return JSON.stringify(exp, null, 2);
}
