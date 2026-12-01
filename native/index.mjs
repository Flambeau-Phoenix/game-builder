import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VENDOR = path.join(here, 'vendor');

const { buildCurves, computeTable, diagnose, autoFitHeroDamage, DEFAULT_BALANCE_PARAMS } = await import('./vendor/content/forge/balance.js');
const forgeGen = await import('./vendor/content/forge/generators.js');
const forgeNaming = await import('./vendor/content/forge/naming.js');
const forgeRng = await import('./vendor/content/forge/rng.js');
const { createSeededRng, NameGenerator } = await import('./vendor/content/greek/NameGenerator.js');
const { ItemGenerator } = await import('./vendor/content/greek/ItemGenerator.js');
const { StatBalancer } = await import('./vendor/content/greek/StatBalancer.js');
const { createGameState, applyAction } = await import('./vendor/systems/action-door.js');
const { ProgressionService, DEFAULT_PROGRESSION_CONFIG, validateProgressionConfig } = await import('./vendor/systems/progression/ProgressionService.js');
const { THREE_SCAFFOLD_FILES } = await import('./vendor/scaffold.js');
const { buildWritableScaffold, lintComponentSource, injectDirectorConfig, injectBootstrapConfig } = await import('./vendor/scaffold-write.js');
const craftingMod = await import('./vendor/crafting.js');
const codexMod = await import('./vendor/codex.js');
const formatsMod = await import('./vendor/formats.js');
const npcDispMod = await import('./vendor/npc-disposition.js');
const bestiaryMod = await import('./vendor/bestiary.js');
const itemUpgradeMod = await import('./vendor/item-upgrade.js');
const questDagMod = await import('./vendor/quest-dag.js');
const achievementsMod = await import('./vendor/achievements.js');
const saveSchemaMod = await import('./vendor/save-schema.js');
const localizationMod = await import('./vendor/localization.js');
const telemetryMod = await import('./vendor/telemetry.js');
const encounterMod = await import('./vendor/encounter.js');
const itemRegMod = await import('./vendor/item-registry-extended.js');
const scaffoldArchMod = await import('./vendor/scaffold-archetype.js');

function templateMap() {
  const map = {};
  for (const name of THREE_SCAFFOLD_FILES) {
    const p = path.join(VENDOR, name);
    if (fs.existsSync(p)) map[name] = fs.readFileSync(p, 'utf8');
  }
  return map;
}

function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function requireProject(context) {
  if (!context.project?.folder) throw new Error('No project folder - open a project first.');
  return context.project.folder;
}

function defaultSeed(configuration, fallback = 1337420) {
  const n = Number(configuration?.defaultSeed);
  return Number.isFinite(n) ? Math.floor(n) : fallback;
}

export function activate(context) {
  // ITEM FORGE
  async function item_forge(input = {}, call = {}) {
    const op = input.op ?? input.kind ?? 'item';
    const seed = input.seed !== undefined ? String(input.seed) : 'styx-1204';
    const count = Math.max(1, Math.min(20, num(input.count, 1)));
    const format = String(input.format ?? 'json').toLowerCase();
    if (op === 'item' || op === 'npc') {
      const curves = buildCurves(input.curveOverrides);
      const gen = op === 'item' ? forgeGen.generateItem : forgeGen.generateNpc;
      const base = op === 'item' ? forgeGen.DEFAULT_ITEM_PARAMS : forgeGen.DEFAULT_NPC_PARAMS;
      const records = [];
      for (let i = 0; i < count; i++) {
        records.push(gen({ ...base, ...input.params, seed }, curves, num(input.index, 0) + i));
      }
      const typeName = op === 'item' ? 'Item' : 'Npc';
      const exportName = op === 'item' ? 'items' : 'npcs';
      const opts = { typeName, exportName, tableName: exportName, title: typeName };
      const output = formatsMod.convert(records, format, opts);
      const result = { op, count: records.length, format, records, output };
      if (format === 'json') result.json = formatsMod.toJson(records);
      else if (format === 'csv') result.csv = formatsMod.toCsv(records);
      else if (format === 'tsv') result.tsv = formatsMod.toTsv(records);
      else if (format === 'markdown' || format === 'md') {
        const toMd = op === 'item' ? forgeGen.itemToMarkdown : forgeGen.npcToMarkdown;
        result.markdown = records.map(toMd).join('\n\n---\n\n');
      }
      else if (format === 'typescript' || format === 'ts') result.typescript = result.ts = formatsMod.toTs(records, typeName, exportName);
      else if (format === 'yaml' || format === 'yml') result.yaml = formatsMod.toYaml(records);
      else if (format === 'sql') result.sql = formatsMod.toSql(records, opts.tableName);
      else if (format === 'json-schema' || format === 'jsonschema' || format === 'schema') result.jsonSchema = result.schema = formatsMod.convert(records, 'json-schema', opts);
      return result;
    }
    if (op === 'name') {
      const rng = forgeRng.makeRng(seed);
      const culture = forgeNaming.resolveCulture(input.culture ?? 'mixed', rng);
      const naming = input.naming ?? 'npc';
      const names = [];
      for (let i = 0; i < count; i++) {
        if (naming === 'item') {
          names.push(forgeNaming.makeItemName({ culture, slot: input.slot ?? 'weapon', rarity: input.rarity ?? 'Rare', suffixChance: num(input.suffixChance, 0.6), useRootNoun: input.useRootNoun !== false, rng }));
        } else if (naming === 'place') names.push(forgeNaming.makePlaceName(culture, rng));
        else {
          const { name, epithet } = forgeNaming.makeNpcName({ culture, presentation: input.presentation ?? 'any', syllables: num(input.syllables, 2), epithetChance: num(input.epithetChance, 0.55), useFamily: input.useFamily !== false, rng });
          names.push(epithet ? `${name}, ${epithet}` : name);
        }
      }
      return { op, naming, culture: culture.id, names };
    }
    if (op === 'balance') {
      const curves = buildCurves(input.curveOverrides);
      const params = { ...DEFAULT_BALANCE_PARAMS, ...(input.params ?? {}) };
      const rows = computeTable(curves, params);
      const diagnostics = diagnose(rows, curves, params);
      const out = { op, rows, diagnostics };
      if (input.autoFit) out.suggestedHeroDamageFactor = autoFitHeroDamage(curves, params, num(input.autoFitLevel, 10));
      return out;
    }
    if (op === 'gear') {
      const rng = createSeededRng(num(seed, 1) || 1);
      const item = ItemGenerator.generateItem({ level: num(input.level, 1), slot: input.slot, rarity: input.rarity, rng });
      return {
        op,
        item,
        heroNames: [NameGenerator.generateHeroName(rng), NameGenerator.generateHeroName(rng)],
        town: NameGenerator.generateTownName(rng),
        curves: StatBalancer.sampleCurves(num(input.maxLevel, 10)),
      };
    }
    throw new Error(`Unknown item_forge op: ${op} (item|npc|name|balance|gear)`);
  }

  // fix gear to use NameGenerator
  // redefine item_forge gear branch by monkey? Instead handle below via separate? We'll patch function above is already defined; but gear branch incomplete. Let's instead make item_forge async wrapper? We'll just rewrite gear branch inline not possible. Instead implement gear separately and call.
  // We'll replace item_forge entirely? Too long. Instead, adjust: use dynamic import NameGenerator in gear branch at runtime.
  // The above gear branch returns incomplete; patch by overriding? We'll restructure: move item_forge definition after imports of NameGenerator? Already imported ItemGenerator only. Need NameGenerator. Let's import it.
  // (handled below by editing)

  // CRAFTING
  async function crafting(input = {}) {
    const op = input.op ?? 'validate';
    const format = input.format ? String(input.format).toLowerCase() : null;
    if (op === 'validate') {
      const r = craftingMod.validateRecipe(input.recipe);
      if (format && input.recipe) {
        r.output = formatsMod.convert([input.recipe], format, { typeName: 'Recipe', exportName: 'recipes', tableName: 'recipes', title: 'Recipe' });
      }
      return r;
    }
    if (op === 'craft') {
      return craftingMod.attemptCraft(input.recipe, {
        skillLevel: num(input.skillLevel, 1),
        materials: input.materials || {},
        seed: input.seed,
      });
    }
    if (op === 'gather') {
      return { materials: craftingMod.gatherMaterials({ tier: input.tier, skillLevel: num(input.skillLevel, 1), count: num(input.count, 1), seed: input.seed }) };
    }
    if (op === 'xp') {
      const xp = num(input.xp, 0);
      return { levelInfo: craftingMod.levelFromXp(xp), xpForNext: craftingMod.xpForLevel(num(input.level, 1) + 1) };
    }
    if (op === 'discover') {
      const state = input.state || { discovered: [], fragments: {} };
      const next = craftingMod.discoverRecipe(state, input.recipeId, input.method || 'found');
      return { state: next, discovered: craftingMod.isDiscovered(next, input.recipeId) };
    }
    if (op === 'filter') {
      const recipes = craftingMod.filterRecipes(input.recipes || [], { tier: input.tier, maxDifficulty: num(input.maxDifficulty, undefined), discoveredOnly: !!input.discoveredOnly, state: input.state });
      const r = { recipes };
      if (format) r.output = formatsMod.convert(recipes, format, { typeName: 'Recipe', exportName: 'recipes', tableName: 'recipes', title: 'Recipes' });
      return r;
    }
    if (op === 'export') {
      const recipes = input.recipes || [];
      const r = { recipes };
      if (format) r.output = formatsMod.convert(recipes, format, { typeName: 'Recipe', exportName: 'recipes', tableName: 'recipes', title: 'Recipes' });
      return r;
    }
    if (op === 'chance') {
      return { chance: craftingMod.craftSuccessChance(num(input.skillLevel, 1), num(input.difficulty, 1)) };
    }
    throw new Error(`Unknown crafting op: ${op}`);
  }

  // CODEX
  async function codex(input = {}) {
    const op = input.op ?? 'list';
    const format = input.format ? String(input.format).toLowerCase() : null;
    const c = input.codex ? codexMod.deserializeCodex(input.codex) : codexMod.createCodex(input.entries || []);
    if (op === 'add') {
      const r = codexMod.addEntry(c, input.entry);
      return { ...r, codex: codexMod.serializeCodex(r.codex) };
    }
    if (op === 'get') {
      return { entry: codexMod.getEntry(c, input.id) };
    }
    if (op === 'search') {
      const entries = codexMod.searchEntries(c, { query: input.query, type: input.type, tag: input.tag, unlockedOnly: input.unlockedOnly });
      const r = { entries };
      if (format) r.output = formatsMod.convert(entries, format, { typeName: 'CodexEntry', exportName: 'entries', tableName: 'codex_entries', title: 'CodexEntry' });
      return r;
    }
    if (op === 'list') {
      const r = { entries: c.entries };
      if (format) r.output = formatsMod.convert(c.entries, format, { typeName: 'CodexEntry', exportName: 'entries', tableName: 'codex_entries', title: 'CodexEntry' });
      return r;
    }
    if (op === 'export') {
      const entries = c.entries;
      const r = { entries };
      if (format) r.output = formatsMod.convert(entries, format, { typeName: 'CodexEntry', exportName: 'entries', tableName: 'codex_entries', title: 'CodexEntry' });
      return r;
    }
    if (op === 'unlock') {
      const r = codexMod.unlockEntry(c, input.id);
      return { ...r, codex: codexMod.serializeCodex(r.codex) };
    }
    if (op === 'lock') {
      const r = codexMod.lockEntry(c, input.id);
      return { ...r, codex: codexMod.serializeCodex(r.codex) };
    }
    if (op === 'ref') {
      const r = codexMod.crossRef(c, input.from, input.to);
      return { ...r, codex: codexMod.serializeCodex(r.codex) };
    }
    if (op === 'remove') {
      const next = codexMod.removeEntry(c, input.id);
      return { codex: codexMod.serializeCodex(next) };
    }
    if (op === 'stats') {
      return { stats: codexMod.stats(c) };
    }
    if (op === 'serialize') {
      return { codex: codexMod.serializeCodex(c) };
    }
    if (op === 'deserialize') {
      const next = codexMod.deserializeCodex(input.codex || input.json);
      return { entries: next.entries };
    }
    if (op === 'fromItem') {
      return { entry: codexMod.fromItem(input.item) };
    }
    if (op === 'fromRecipe') {
      return { entry: codexMod.fromRecipe(input.recipe) };
    }
    throw new Error(`Unknown codex op: ${op}`);
  }

  // BALANCE TABLE
  async function balance_table(input = {}) {
    const curves = buildCurves(input.curveOverrides);
    const params = { ...DEFAULT_BALANCE_PARAMS, ...(input.params ?? {}) };
    const rows = computeTable(curves, params);
    const diagnostics = diagnose(rows, curves, params);
    const format = String(input.format ?? 'json').toLowerCase();
    const out = { rows, diagnostics, format };
    if (input.autoFit) out.suggestedHeroDamageFactor = autoFitHeroDamage(curves, params, num(input.autoFitLevel, 10));
    const opts = { typeName: 'BalanceRow', exportName: 'balance_table', tableName: 'balance_table', title: 'BalanceTable', columns: input.columns };
    out.output = formatsMod.convert(rows, format === 'json' ? 'json' : format, opts);
    if (format === 'csv') out.csv = formatsMod.toCsv(rows, input.columns);
    else if (format === 'tsv') out.tsv = formatsMod.toTsv(rows, input.columns);
    else if (format === 'markdown' || format === 'md') out.markdown = formatsMod.toMarkdownTable(rows, input.columns);
    else if (format === 'typescript' || format === 'ts') out.typescript = out.ts = formatsMod.toTs(rows, 'BalanceRow', 'balance_table');
    else if (format === 'json') out.json = formatsMod.toJson(rows);
    return out;
  }

  // BALANCE MODEL
  async function balance_model(input = {}) {
    const op = input.op ?? input.fn ?? 'describe';
    const config = input.config ?? DEFAULT_PROGRESSION_CONFIG;
    validateProgressionConfig(config);
    const svc = new ProgressionService(config);
    const level = num(input.level, 1);
    const fn = op;
    const fns = {
      totalXpForLevel: () => svc.totalXpForLevel(level),
      xpToNext: () => svc.xpToNext(level),
      levelFromXp: () => svc.levelFromXp(num(input.totalXp, 0)),
      statAt: () => svc.statAt(input.statId ?? 'maxHp', level),
      enemyStat: () => svc.enemyStat(input.tier ?? 'grunt', input.kind ?? 'hp', level),
      goldReward: () => svc.goldReward(level, input.rarity ?? 'common'),
      statBreakdown: () => svc.statBreakdown(input.statId ?? 'maxHp', level),
      describe: () => svc.describe(),
      softCap: () => null,
    };
    if (fn === 'statBalancer') {
      // StatBalancer helpers
      return {
        monsterHp: StatBalancer.getMonsterHP(level),
        monsterDamage: StatBalancer.getMonsterDamage(level),
        xpRequired: StatBalancer.getXpRequired(level),
        heroHp: StatBalancer.getHeroBaseHP(level),
        heroAttack: StatBalancer.getHeroBaseAttack(level),
        heroArmor: StatBalancer.getHeroBaseArmor(level),
        sampleCurves: StatBalancer.sampleCurves(num(input.maxLevel, 10)),
      };
    }
    if (!fns[fn]) throw new Error(`Unknown balance_model op: ${fn}`);
    return { op: fn, value: fns[fn]() };
  }

  // ACTION DOOR
  async function action_door(input = {}) {
    const type = input.type || 'combat.resolve';
    const seed = num(input.seed, 1337420);
    const state = input.state ? input.state : createGameState(seed);
    const next = applyAction(state, {
      type,
      damage: num(input.damage, 20),
      item: input.item ?? { id: 'ash_shard', name: 'Ash Shard' },
      id: input.questId ?? 'q_custom',
      title: input.questTitle ?? 'Custom contract',
      target: num(input.target, 3),
      seed,
    });
    return { action: type, state: next };
  }

  // SCAFFOLD
  async function scaffold(input = {}, call = {}) {
    if ((input.action ?? 'list') === 'list') {
      return { files: THREE_SCAFFOLD_FILES, count: THREE_SCAFFOLD_FILES.length, notes: 'Plain modules - game-agnostic structure.' };
    }
    const seed = input.seed !== undefined ? num(input.seed, defaultSeed(call.configuration)) : defaultSeed(call.configuration);
    const genreIndex = input.genreIndex !== undefined ? Math.max(0, Math.min(5, num(input.genreIndex, 0))) : 0;
    const outRel = (input.out && String(input.out)) || 'game-builder/scaffold';
    const folder = requireProject(context);
    call.progress?.(`Building scaffold (seed ${seed}, genre ${genreIndex}).`);
    const result = buildWritableScaffold(templateMap(), {
      seed,
      genreIndex,
      outputSubfolder: outRel,
      gameTuning: {
        enableRapier: input.enableRapier !== false,
        enableWaves: input.enableWaves !== false,
        enableLoot: input.enableLoot !== false,
        outputSubfolder: outRel,
      },
    });
    const errors = result.lintIssues.filter((i) => i.level === 'error');
    if (errors.length) throw new Error(`Scaffold lint failed: ${errors.map((e) => e.message).join('; ')}`);
    const outDir = path.join(folder, outRel);
    fs.mkdirSync(outDir, { recursive: true });
    const written = [];
    for (const [name, body] of Object.entries(result.files)) {
      fs.writeFileSync(path.join(outDir, name), body);
      written.push(name);
    }
    return { outDir: outRel, written, meta: result.meta, fingerprint: result.fingerprint };
  }

  // EXPORT DATA / CONVERT
  async function export_data(input = {}) {
    let data = input.data ?? input.records ?? input.value ?? input.json ?? input.entries ?? input.rows;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { /* keep string */ }
    }
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      if (Array.isArray(data.records)) data = data.records;
      else if (Array.isArray(data.data)) data = data.data;
      else if (Array.isArray(data.entries)) data = data.entries;
      else if (Array.isArray(data.rows)) data = data.rows;
      else if (Array.isArray(data.items)) data = data.items;
    }
    const format = String(input.format ?? input.to ?? input.outputFormat ?? 'json').toLowerCase();
    const opts = {
      columns: input.columns,
      typeName: input.typeName || input.type,
      exportName: input.exportName || input.name,
      tableName: input.tableName || input.table,
      title: input.title,
      schema: input.schema,
    };
    const output = formatsMod.convert(data, format, opts);
    return {
      format,
      output,
      result: output,
      converted: output,
      text: output,
      value: output,
      records: Array.isArray(data) ? data : (data === null || data === undefined ? [] : [data]),
    };
  }
  const convert = export_data;

  // --- New cdb_* systems ---

  async function cdbNpcDefine(input = {}) {
    const rec = npcDispMod.defineNpc ? npcDispMod.defineNpc(input) : npcDispMod.default.defineNpc(input);
    return { text: `Defined NPC ${input.npcId} (disposition ${rec.disposition}).`, data: rec, npc: rec };
  }
  async function cdbBestiaryAttach(input = {}) {
    const rec = bestiaryMod.attachBestiary ? bestiaryMod.attachBestiary(input) : bestiaryMod.default.attachBestiary(input);
    if (input.npc && typeof input.npc === 'object') input.npc.bestiaryId = rec.bioId;
    return { text: `Attached ${rec.bioId} to ${input.npcId}.`, data: rec, bestiary: rec };
  }
  async function cdbSpawnPoolDefine(input = {}) {
    const rec = bestiaryMod.defineSpawnPool ? bestiaryMod.defineSpawnPool(input) : bestiaryMod.default.defineSpawnPool(input);
    return { text: `Defined spawn pool ${rec.poolId}.`, data: rec, spawnPool: rec };
  }
  async function cdbItemDefine(input = {}) {
    const rec = itemRegMod.defineItem ? itemRegMod.defineItem(input) : itemRegMod.default.defineItem(input);
    return { text: `Defined item ${rec.itemId}.`, data: rec, item: rec };
  }
  async function cdbItemQuery(input = {}) {
    const items = input.items || input.registry || [];
    const filters = { ...input };
    delete filters.items; delete filters.registry;
    const res = itemRegMod.queryItems ? itemRegMod.queryItems(items, filters) : itemRegMod.default.queryItems(items, filters);
    return { text: `Matched ${res.length ?? res.count} items.`, data: { items: Array.isArray(res) ? res : res.items, count: Array.isArray(res) ? res.length : res.count }, items: Array.isArray(res) ? res : res.items };
  }
  async function cdbItemUpgradePath(input = {}) {
    const res = itemUpgradeMod.computeUpgradePath ? itemUpgradeMod.computeUpgradePath(input) : itemUpgradeMod.default.computeUpgradePath(input);
    return { text: `Computed upgrade path for ${res.itemId}.`, data: res, upgradePath: res };
  }
  async function cdbRecipeDefine(input = {}) {
    const rec = craftingMod.defineRecipe ? craftingMod.defineRecipe(input) : null;
    return { text: `Defined recipe ${input.recipeId}.`, data: rec, recipe: rec };
  }
  async function cdbStationTierDefine(input = {}) {
    const rec = craftingMod.defineStationTier ? craftingMod.defineStationTier(input) : craftingMod.stationTierDefine ? craftingMod.stationTierDefine(input) : null;
    return { text: `Defined station ${input.stationId}.`, data: rec, station: rec };
  }
  async function cdbCraftingProgressionSimulate(input = {}) {
    const res = craftingMod.simulateCraftingProgression ? craftingMod.simulateCraftingProgression(input) : craftingMod.craftingProgressionSimulate ? craftingMod.craftingProgressionSimulate(input) : { simulations: [], deadTierWarnings: [] };
    return { text: `Simulated ${res.simulations.length} crafting progression curves (${res.deadTierWarnings.length} dead-tier warnings).`, data: res };
  }
  async function cdbQuestDefine(input = {}) {
    const rec = questDagMod.defineQuest ? questDagMod.defineQuest(input) : questDagMod.default.defineQuest(input);
    return { text: `Defined quest ${rec.questId}.`, data: rec, quest: rec };
  }
  async function cdbQuestVerifyExport(input = {}) {
    const res = questDagMod.verifyQuestDag ? questDagMod.verifyQuestDag(input) : questDagMod.default.verifyQuestDag(input);
    return { text: `Verified ${res.quests?.length ?? 0} quest DAGs (${res.issues?.length ?? 0} issues).`, data: res };
  }
  async function cdbAchievementDefine(input = {}) {
    const rec = achievementsMod.defineAchievement ? achievementsMod.defineAchievement(input) : achievementsMod.default.defineAchievement(input);
    return { text: `Defined achievement ${rec.achievementId}.`, data: rec, achievement: rec };
  }
  async function cdbSaveSchemaDefine(input = {}) {
    const rec = saveSchemaMod.defineSaveSchema ? saveSchemaMod.defineSaveSchema(input) : saveSchemaMod.default.defineSaveSchema(input);
    return { text: `Defined save schema ${rec.saveId}.`, data: rec, saveSchema: rec };
  }
  async function cdbSaveMigrateCheck(input = {}) {
    const res = saveSchemaMod.migrateCheck ? saveSchemaMod.migrateCheck(input) : saveSchemaMod.default.migrateCheck(input);
    return { text: `Verified save migration (${res.trace?.length ?? 0} versions).`, data: res };
  }
  async function cdbLocDefine(input = {}) {
    const rec = localizationMod.defineLoc ? localizationMod.defineLoc(input) : localizationMod.default.defineLoc(input);
    return { text: `Defined localization key ${rec.locId}.`, data: rec, localization: rec };
  }
  async function cdbLocCoverage(input = {}) {
    const res = localizationMod.coverage ? localizationMod.coverage(input) : localizationMod.default.coverage(input);
    return { text: `Audited ${res.totalKeys} localization keys (${res.issues?.length ?? 0} issues).`, data: res };
  }
  async function cdbEventDefine(input = {}) {
    const rec = telemetryMod.defineEvent ? telemetryMod.defineEvent(input) : telemetryMod.default.defineEvent(input);
    return { text: `Defined telemetry event ${rec.eventId}.`, data: rec, event: rec };
  }
  async function cdbEventLint(input = {}) {
    const res = telemetryMod.lintEvents ? telemetryMod.lintEvents(input) : telemetryMod.default.lintEvents(input);
    return { text: `Linted ${res.events ?? 0} telemetry events (${res.warnings?.length ?? 0} warnings).`, data: res };
  }
  async function cdbEncounterCompose(input = {}) {
    const res = encounterMod.composeEncounter ? encounterMod.composeEncounter(input) : encounterMod.default.composeEncounter(input);
    return { text: `Composed ${res.waves?.length ?? 0} encounter waves.`, data: res };
  }
  async function cdbScaffoldArchetype(input = {}) {
    const res = scaffoldArchMod.scaffoldArchetype ? scaffoldArchMod.scaffoldArchetype(input) : scaffoldArchMod.default.scaffoldArchetype(input);
    return { text: `Scaffolded '${res.archetype}' (${res.createdIds?.length ?? 0} records).`, data: res };
  }

  // register

  context.registerTool('item_forge', item_forge);
  context.registerTool('crafting', crafting);
  context.registerTool('codex', codex);
  context.registerTool('balance_table', balance_table);
  context.registerTool('balance_model', balance_model);
  context.registerTool('action_door', action_door);
  context.registerTool('scaffold', scaffold);
  context.registerTool('export_data', export_data);
  context.registerTool('convert', convert);

  // new tools
  context.registerTool('cdb_npc_define', cdbNpcDefine);
  context.registerTool('cdb_bestiary_attach', cdbBestiaryAttach);
  context.registerTool('cdb_spawn_pool_define', cdbSpawnPoolDefine);
  context.registerTool('cdb_item_define', cdbItemDefine);
  context.registerTool('cdb_item_query', cdbItemQuery);
  context.registerTool('cdb_item_upgrade_path', cdbItemUpgradePath);
  context.registerTool('cdb_recipe_define', cdbRecipeDefine);
  context.registerTool('cdb_station_tier_define', cdbStationTierDefine);
  context.registerTool('cdb_crafting_simulate', cdbCraftingProgressionSimulate);
  context.registerTool('cdb_quest_define', cdbQuestDefine);
  context.registerTool('cdb_quest_verify_export', cdbQuestVerifyExport);
  context.registerTool('cdb_achievement_define', cdbAchievementDefine);
  context.registerTool('cdb_save_schema_define', cdbSaveSchemaDefine);
  context.registerTool('cdb_save_migrate_check', cdbSaveMigrateCheck);
  context.registerTool('cdb_loc_define', cdbLocDefine);
  context.registerTool('cdb_loc_coverage', cdbLocCoverage);
  context.registerTool('cdb_event_define', cdbEventDefine);
  context.registerTool('cdb_event_lint', cdbEventLint);
  context.registerTool('cdb_encounter_compose', cdbEncounterCompose);
  context.registerTool('cdb_scaffold_archetype', cdbScaffoldArchetype);

  const pointer = (tool) => async () => ({ text: `Use the ${tool} tool for this.` });
  context.registerCommand('itemForgeRun', pointer('item_forge'));
  context.registerCommand('craftingRun', pointer('crafting'));
  context.registerCommand('codexRun', pointer('codex'));
  context.registerCommand('balanceTableRun', pointer('balance_table'));
  context.registerCommand('balanceModelRun', pointer('balance_model'));
  context.registerCommand('actionDoorRun', pointer('action_door'));
  context.registerCommand('scaffoldWrite', pointer('scaffold'));
  context.registerCommand('exportDataRun', pointer('export_data'));
  context.registerCommand('convertRun', pointer('convert'));

  // new commands
  for (const name of [
    'cdb_npc_define','cdb_bestiary_attach','cdb_spawn_pool_define','cdb_item_define','cdb_item_query',
    'cdb_item_upgrade_path','cdb_recipe_define','cdb_station_tier_define','cdb_crafting_simulate',
    'cdb_quest_define','cdb_quest_verify_export','cdb_achievement_define','cdb_save_schema_define',
    'cdb_save_migrate_check','cdb_loc_define','cdb_loc_coverage','cdb_event_define','cdb_event_lint',
    'cdb_encounter_compose','cdb_scaffold_archetype',
  ]) {
    context.registerCommand(name + 'Run', pointer(name));
  }
}
