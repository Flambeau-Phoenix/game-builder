/**
 * Item Upgrade Path — compute stat growth + cost across +1..+N tiers.
 */

function normalize(first, second = {}) {
  let opts = { ...(second || {}) };
  let item = null;
  if (first && typeof first === 'object') {
    if (first.item) {
      item = first.item;
      opts = { ...first, ...second };
      delete opts.item;
    } else if (first.baseValue !== undefined || first.stats !== undefined || first.rarity !== undefined || first.itemId !== undefined) {
      item = first;
    } else {
      opts = { ...first, ...second };
      item = first.item || null;
    }
  } else if (typeof first === 'string') {
    opts.itemId = opts.itemId || first;
  }
  if (!item && opts.item) item = opts.item;
  return { item, opts };
}

export function computeUpgradePath(first, second = {}) {
  const { item, opts } = normalize(first, second);
  const itemId = opts.itemId || item?.itemId || item?.id || 'item';
  const maxLevel = Number(opts.maxUpgradeLevel ?? opts.maxLevel ?? 10);
  const g = Number(opts.statGrowthPerLevel ?? opts.g ?? 0.12);
  const p = Number(opts.statGrowthExponent ?? opts.p ?? 1.05);
  const baseCost = Number(opts.baseUpgradeCost ?? opts.baseCost ?? Math.max(20, (item?.baseValue ?? 10) * 0.5));
  const costFactor = Number(opts.costGrowthFactor ?? opts.costFactor ?? opts.c ?? 1.32);
  const basePower = Number(opts.basePower ?? item?.stats?.effectivePower ?? (item?.baseValue ?? 10) * (item?.rarityMultiplier ?? 1));

  const steps = [];
  let cumulativeCost = 0;
  let prevPower = basePower;
  let initialEfficiency = null;
  const costWallWarnings = [];

  for (let lvl = 1; lvl <= maxLevel; lvl++) {
    const stepCost = Math.round(baseCost * Math.pow(costFactor, lvl - 1));
    cumulativeCost += stepCost;
    const power = Number((basePower * Math.pow(1 + g * lvl, p)).toFixed(2));
    const deltaPower = Number((power - prevPower).toFixed(2));
    const marginalEfficiency = stepCost > 0 ? Number((deltaPower / stepCost).toFixed(4)) : 0;
    if (lvl === 1) initialEfficiency = marginalEfficiency;

    const isCostWall = initialEfficiency !== null && initialEfficiency > 0 && marginalEfficiency < initialEfficiency * 0.25;
    if (isCostWall) {
      costWallWarnings.push(`Level +${lvl} marginal efficiency (${marginalEfficiency}) drops below 25% of +1 efficiency (${initialEfficiency}).`);
    }
    steps.push({ level: lvl, stepCost, cumulativeCost, power, deltaPower, marginalEfficiency, isCostWall });
    prevPower = power;
  }

  return {
    itemId,
    costResId: opts.costResId || item?.currencyResId || 'RES-01',
    maxUpgradeLevel: maxLevel,
    steps,
    costWallWarnings,
  };
}

export const itemUpgradePath = computeUpgradePath;
export const upgradePath = computeUpgradePath;
export const cdb_item_upgrade_path = computeUpgradePath;

export default { computeUpgradePath, itemUpgradePath, upgradePath, cdb_item_upgrade_path };