const RARITY_MULT = {
  common: 1.0, uncommon: 1.25, rare: 1.6, epic: 2.1, legendary: 2.8, relic: 3.6,
};

export function defineItem(input = {}) {
  const mult = RARITY_MULT[input.rarity] ?? 1.0;
  return {
    itemId: input.itemId ?? input.id ?? null,
    name: input.name ?? '',
    category: input.category ?? 'item',
    rarity: input.rarity ?? 'common',
    rarityMultiplier: mult,
    tier: Number(input.tier ?? 1),
    maxStack: Number(input.maxStack ?? 1),
    baseValue: Number(input.baseValue ?? 10),
    currencyResId: input.currencyResId || 'RES-01',
    stats: input.stats || {},
    affixes: input.affixes || [],
    socketSlots: Number(input.socketSlots ?? 0),
    assetId: input.assetId || 'AST-03',
    itemLevel: input.itemLevel,
  };
}

function toItems(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (input.items) {
    if (Array.isArray(input.items)) return input.items;
    return Object.values(input.items);
  }
  if (input.registry) {
    if (Array.isArray(input.registry)) return input.registry;
    return Object.values(input.registry);
  }
  return [];
}

function toFilters(input, second) {
  if (second && typeof second === 'object') return { ...second };
  if (input && typeof input === 'object' && !Array.isArray(input) && !input.items) {
    const { items, registry, ...rest } = input;
    return rest;
  }
  return {};
}

export function queryItems(first, second) {
  const items = toItems(first && (Array.isArray(first) ? first : first));
  // if first is items array passed directly
  const list = Array.isArray(first) ? first : toItems(first);
  const filters = toFilters(first, second);
  const matches = list.filter((item) => {
    if (filters.category && item.category !== filters.category) return false;
    if (filters.rarity && item.rarity !== filters.rarity) return false;
    if (filters.minTier !== undefined && item.tier < filters.minTier) return false;
    if (filters.maxTier !== undefined && item.tier > filters.maxTier) return false;
    if (filters.nameContains && !String(item.name).toLowerCase().includes(String(filters.nameContains).toLowerCase())) return false;
    return true;
  });
  const arr = [...matches];
  arr.count = arr.length;
  arr.items = arr;
  return arr;
}

export const itemDefine = defineItem;
export const itemQuery = queryItems;
export const cdb_item_define = defineItem;
export const cdb_item_query = queryItems;

export default { defineItem, itemDefine, queryItems, itemQuery, cdb_item_define, cdb_item_query, RARITY_MULTIPLIERS: RARITY_MULT };