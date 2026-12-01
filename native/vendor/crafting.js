/**
 * Crafting Hall — game-agnostic crafting system.
 * Material tiers, recipes, XP progression, discovery, success rolls, gathering.
 * Deterministic: Mulberry32 only, never Math.random.
 */
import { createMulberry32 } from './rng.js';

export const MATERIAL_TIERS = {
  common:    { id: 'common',    name: 'Common',    multiplier: 1.0,  xp: 1,  gatherWeight: 40 },
  uncommon:  { id: 'uncommon',  name: 'Uncommon',  multiplier: 1.5,  xp: 2,  gatherWeight: 25 },
  rare:      { id: 'rare',      name: 'Rare',      multiplier: 2.2,  xp: 4,  gatherWeight: 15 },
  epic:      { id: 'epic',      name: 'Epic',      multiplier: 3.5,  xp: 8,  gatherWeight: 8  },
  legendary: { id: 'legendary', name: 'Legendary', multiplier: 6.0,  xp: 16, gatherWeight: 2  },
};

export const DISCOVERY_METHODS = ['found', 'learned', 'fragment'];

export function tierInfo(tier) {
  const t = MATERIAL_TIERS[tier];
  if (!t) throw new Error(`Unknown material tier: ${tier}`);
  return t;
}

export function validateRecipe(recipe) {
  const errors = [];
  if (!recipe || typeof recipe !== 'object') { errors.push('recipe must be an object'); return { valid: false, errors }; }
  if (!recipe.id) errors.push('recipe.id required');
  if (!recipe.name) errors.push('recipe.name required');
  if (!Array.isArray(recipe.inputs) || recipe.inputs.length === 0) errors.push('recipe.inputs must be non-empty array');
  if (!Array.isArray(recipe.outputs) || recipe.outputs.length === 0) errors.push('recipe.outputs must be non-empty array');
  for (const i of recipe.inputs || []) {
    if (!i.materialId) errors.push('input.materialId required');
    if (!Number.isFinite(i.qty) || i.qty < 1) errors.push('input.qty must be >= 1');
  }
  for (const o of recipe.outputs || []) {
    if (!o.itemId) errors.push('output.itemId required');
    if (!Number.isFinite(o.qty) || o.qty < 1) errors.push('output.qty must be >= 1');
  }
  if (recipe.difficulty !== undefined && (!Number.isFinite(recipe.difficulty) || recipe.difficulty < 1)) errors.push('difficulty must be >= 1');
  if (recipe.discovery && !DISCOVERY_METHODS.includes(recipe.discovery)) errors.push(`discovery must be one of ${DISCOVERY_METHODS.join(',')}`);
  return { valid: errors.length === 0, errors };
}

export function xpForLevel(level) {
  const l = Math.max(1, Math.floor(level));
  return 100 * (l - 1) * (l - 1);
}

export function levelFromXp(xp) {
  const x = Math.max(0, xp);
  let level = 1;
  while (xpForLevel(level + 1) <= x) level += 1;
  return { level, xp, xpIntoLevel: x - xpForLevel(level), xpToNext: xpForLevel(level + 1) - xpForLevel(level) };
}

export function recipeUnlockLevel(recipe) {
  if (Number.isFinite(recipe.unlockLevel)) return Math.max(1, Math.floor(recipe.unlockLevel));
  return Math.max(1, Math.floor(recipe.difficulty ?? 1));
}

export function isRecipeUnlocked(recipe, skillLevel) {
  return skillLevel >= recipeUnlockLevel(recipe);
}

export function craftSuccessChance(skillLevel, difficulty) {
  const d = Math.max(1, difficulty ?? 1);
  const s = Math.max(1, skillLevel ?? 1);
  const raw = 0.5 + (s - d) * 0.1;
  return Math.min(0.95, Math.max(0.05, raw));
}

export function hasMaterials(materials, inputs) {
  const m = materials || {};
  return inputs.every((i) => (m[i.materialId] || 0) >= i.qty);
}

export function consumeMaterials(materials, inputs) {
  const m = { ...(materials || {}) };
  for (const i of inputs) m[i.materialId] = (m[i.materialId] || 0) - i.qty;
  for (const k of Object.keys(m)) if (m[k] <= 0) delete m[k];
  return m;
}

export function attemptCraft(recipe, opts = {}) {
  const v = validateRecipe(recipe);
  if (!v.valid) return { success: false, reason: 'invalid recipe', errors: v.errors };
  const skillLevel = opts.skillLevel ?? 1;
  if (!isRecipeUnlocked(recipe, skillLevel)) {
    return { success: false, reason: 'recipe locked', unlockLevel: recipeUnlockLevel(recipe) };
  }
  const materials = opts.materials || {};
  if (!hasMaterials(materials, recipe.inputs)) {
    return { success: false, reason: 'insufficient materials' };
  }
  const rng = createMulberry32(opts.seed ?? 1);
  const chance = craftSuccessChance(skillLevel, recipe.difficulty ?? 1);
  const roll = rng.nextFloat();
  const success = roll < chance;
  const remaining = consumeMaterials(materials, recipe.inputs);
  let outputs = [];
  let xpGained = 0;
  if (success) {
    outputs = recipe.outputs.map((o) => ({ ...o }));
    xpGained = recipe.xpReward ?? (recipe.difficulty ?? 1) * 10;
    // apply material tier multipliers to xp
    for (const i of recipe.inputs) {
      const t = MATERIAL_TIERS[i.tier];
      if (t) xpGained += t.xp;
    }
  } else {
    xpGained = Math.floor((recipe.xpReward ?? (recipe.difficulty ?? 1) * 10) * 0.25);
  }
  return {
    success,
    roll: Number(roll.toFixed(6)),
    chance: Number(chance.toFixed(4)),
    outputs,
    xpGained,
    materials: remaining,
    recipeId: recipe.id,
  };
}

export function gatherMaterials(opts = {}) {
  const tier = opts.tier || 'common';
  tierInfo(tier);
  const count = Math.max(1, Math.floor(opts.count ?? 1));
  const skillLevel = Math.max(1, opts.skillLevel ?? 1);
  const rng = createMulberry32(opts.seed ?? 1);
  const out = {};
  for (let i = 0; i < count; i++) {
    // roll tier based on gatherWeight, biased by skill
    const roll = rng.nextFloat();
    let chosen = tier;
    // simple: gather requested tier mostly
    if (roll < 0.15 && skillLevel >= 3) {
      // chance to upgrade
      const tiers = Object.keys(MATERIAL_TIERS);
      const idx = Math.min(tiers.length - 1, tiers.indexOf(tier) + 1);
      chosen = tiers[idx];
    }
    const qty = 1 + rng.nextInt(0, Math.min(3, skillLevel));
    out[chosen] = (out[chosen] || 0) + qty;
  }
  return out;
}

export function discoverRecipe(state, recipeId, method = 'found') {
  const s = { discovered: [], fragments: {}, ...state };
  if (!s.discovered.includes(recipeId)) {
    if (method === 'fragment') {
      s.fragments[recipeId] = (s.fragments[recipeId] || 0) + 1;
      const threshold = 3;
      if (s.fragments[recipeId] >= threshold && !s.discovered.includes(recipeId)) {
        s.discovered.push(recipeId);
      }
    } else {
      s.discovered.push(recipeId);
    }
  }
  return s;
}

export function isDiscovered(state, recipeId) {
  return !!(state && Array.isArray(state.discovered) && state.discovered.includes(recipeId));
}

export function filterRecipes(recipes, { tier, maxDifficulty, discoveredOnly, state } = {}) {
  let out = [...(recipes || [])];
  if (tier) out = out.filter((r) => r.tier === tier || (r.inputs || []).some((i) => i.tier === tier));
  if (Number.isFinite(maxDifficulty)) out = out.filter((r) => (r.difficulty ?? 1) <= maxDifficulty);
  if (discoveredOnly) out = out.filter((r) => isDiscovered(state, r.id));
  return out;
}

// --- Extended crafting systems (RCP-*, CRF-*) ---

export function defineRecipe(input = {}) {
  return {
    recipeId: input.recipeId ?? input.id ?? null,
    name: input.name ?? '',
    stationId: input.stationId ?? null,
    requiredStationTier: Number(input.requiredStationTier ?? 1),
    requiredPlayerTier: Number(input.requiredPlayerTier ?? 1),
    craftTimeSec: Number(input.craftTimeSec ?? 5),
    inputs: input.inputs || [],
    outputItemId: input.outputItemId ?? input.outputId ?? null,
    outputQty: Number(input.outputQty ?? 1),
  };
}

export const recipeDefine = defineRecipe;
export const cdb_recipe_define = defineRecipe;

export function defineStationTier(input = {}) {
  return {
    stationId: input.stationId ?? input.id ?? null,
    name: input.name ?? '',
    maxStationTier: Number(input.maxStationTier ?? 3),
    masteryAlpha: Number(input.masteryAlpha ?? 0.08),
    catchUpBeta: Number(input.catchUpBeta ?? 0.18),
    hardCapMultiplier: Number(input.hardCapMultiplier ?? 3.2),
    tierMultipliers: input.tierMultipliers || [1.0, 1.35, 1.85],
  };
}

export const stationTierDefine = defineStationTier;
export const stationDefine = defineStationTier;
export const cdb_station_tier_define = defineStationTier;

export function simulateCraftingProgression(input = {}) {
  // input: { recipes, stations, items, maxPlayerTier, ambientLootPowerPerTier, stationId }
  const recipesObj = input.recipes;
  const recipes = Array.isArray(recipesObj) ? recipesObj : (recipesObj ? Object.values(recipesObj) : []);
  const stationsObj = input.stations;
  const stations = (stationsObj && !Array.isArray(stationsObj)) ? stationsObj : (Array.isArray(stationsObj) ? Object.fromEntries(stationsObj.map((s) => [s.stationId ?? s.id, s])) : {});
  const itemsObj = input.items;
  const items = (itemsObj && !Array.isArray(itemsObj)) ? itemsObj : (Array.isArray(itemsObj) ? Object.fromEntries(itemsObj.map((it) => [it.itemId ?? it.id, it])) : {});

  const maxPlayerTier = Number(input.maxPlayerTier ?? 5);
  const ambientLootPowerPerTier = Number(input.ambientLootPowerPerTier ?? 95);
  const filterStationId = input.stationId;

  const simulations = [];
  const deadTierWarnings = [];

  for (const recipe of recipes) {
    if (filterStationId && recipe.stationId !== filterStationId) continue;
    const station = stations[recipe.stationId];
    const outItem = items[recipe.outputItemId ?? recipe.outputId];
    if (!station || !outItem) continue;

    const baseValue = Number(outItem.stats?.effectivePower ?? outItem.baseValue * (outItem.rarityMultiplier ?? 1));
    const hardCap = Number((baseValue * station.hardCapMultiplier).toFixed(2));
    const curve = [];

    for (let playerTier = 1; playerTier <= maxPlayerTier; playerTier++) {
      const stationTier = Math.min(station.maxStationTier, Math.max(recipe.requiredStationTier ?? 1, Math.ceil(playerTier / 2)));
      const masteryLevel = playerTier * 2;
      const stationMult = (station.tierMultipliers || [1])[stationTier - 1] || 1.0;
      const playerTierMult = 1 + (playerTier - 1) * 0.15;
      const catchUpBonus = Math.max(0, (playerTier - stationTier) * station.catchUpBeta * baseValue);
      const rawOutput = baseValue * (1 + station.masteryAlpha * masteryLevel) * stationMult * playerTierMult + catchUpBonus;
      const effectiveOutput = Number(Math.min(hardCap, rawOutput).toFixed(2));
      const ambientDropPower = Number((ambientLootPowerPerTier * playerTier).toFixed(2));
      const isDeadTier = playerTier >= (recipe.requiredPlayerTier ?? 1) && effectiveOutput < ambientDropPower * 0.9;
      if (isDeadTier) {
        deadTierWarnings.push(`${recipe.recipeId ?? recipe.id} (${recipe.name}) is outclassed at Player Tier ${playerTier}: crafted=${effectiveOutput} vs ambient=${ambientDropPower}.`);
      }
      curve.push({ playerTier, stationTier, masteryLevel, catchUpBonus: Number(catchUpBonus.toFixed(2)), effectiveOutput, hardCap, ambientDropPower, isDeadTier });
    }

    simulations.push({ recipeId: recipe.recipeId ?? recipe.id, outputItemId: recipe.outputItemId ?? recipe.outputId, stationId: recipe.stationId, curve });
  }

  return { simulations, deadTierWarnings };
}

export const craftingProgressionSimulate = simulateCraftingProgression;
export const cdb_crafting_simulate = simulateCraftingProgression;
