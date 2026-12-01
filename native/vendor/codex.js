/**
 * Codex — in-game encyclopedia/reference. Game-agnostic.
 */
export const ENTRY_TYPES = [
  'item', 'npc', 'location', 'lore', 'quest', 'achievement',
  'faction', 'ability', 'recipe',
];

export function createCodex(entries = []) {
  return { entries: entries.map((e) => normalizeEntry(e)), version: 1 };
}

function normalizeEntry(e) {
  const entry = {
    id: e.id,
    type: ENTRY_TYPES.includes(e.type) ? e.type : 'lore',
    title: e.title || e.id,
    body: e.body || '',
    tags: Array.isArray(e.tags) ? [...e.tags] : [],
    refs: Array.isArray(e.refs) ? [...new Set(e.refs)] : [],
    unlocked: e.unlocked !== false,
    meta: e.meta && typeof e.meta === 'object' ? { ...e.meta } : {},
  };
  return entry;
}

export function addEntry(codex, entry) {
  const c = createCodex(codex?.entries || []);
  if (!entry || !entry.id) return { codex: c, added: false, reason: 'id required' };
  if (c.entries.some((e) => e.id === entry.id)) {
    // update
    c.entries = c.entries.map((e) => (e.id === entry.id ? normalizeEntry({ ...e, ...entry }) : e));
    return { codex: c, added: true, updated: true };
  }
  c.entries.push(normalizeEntry(entry));
  return { codex: c, added: true, updated: false };
}

export function getEntry(codex, id) {
  return (codex?.entries || []).find((e) => e.id === id) || null;
}

export function unlockEntry(codex, id) {
  const c = createCodex(codex?.entries || []);
  const e = c.entries.find((x) => x.id === id);
  if (!e) return { codex: c, unlocked: false, reason: 'not found' };
  e.unlocked = true;
  return { codex: c, unlocked: true };
}

export function lockEntry(codex, id) {
  const c = createCodex(codex?.entries || []);
  const e = c.entries.find((x) => x.id === id);
  if (!e) return { codex: c, locked: false, reason: 'not found' };
  e.unlocked = false;
  return { codex: c, locked: true };
}

export function searchEntries(codex, opts = {}) {
  const q = (opts.query || '').toLowerCase();
  const type = opts.type;
  const tag = opts.tag;
  const unlockedOnly = opts.unlockedOnly !== false;
  return (codex?.entries || []).filter((e) => {
    if (unlockedOnly && !e.unlocked) return false;
    if (type && e.type !== type) return false;
    if (tag && !e.tags.includes(tag)) return false;
    if (q) {
      const hay = `${e.id} ${e.title} ${e.body} ${e.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function crossRef(codex, fromId, toId) {
  const c = createCodex(codex?.entries || []);
  const from = c.entries.find((e) => e.id === fromId);
  const to = c.entries.find((e) => e.id === toId);
  if (!from || !to) return { codex: c, linked: false, reason: 'entry not found' };
  if (!from.refs.includes(toId)) from.refs.push(toId);
  if (!to.refs.includes(fromId)) to.refs.push(fromId);
  return { codex: c, linked: true };
}

export function removeEntry(codex, id) {
  const c = createCodex((codex?.entries || []).filter((e) => e.id !== id));
  return c;
}

export function serializeCodex(codex) {
  return JSON.stringify(createCodex(codex?.entries || []));
}

export function deserializeCodex(json) {
  try {
    const obj = typeof json === 'string' ? JSON.parse(json) : json;
    return createCodex(obj?.entries || []);
  } catch (e) {
    throw new Error('invalid codex json: ' + e.message);
  }
}

export function fromItem(item) {
  return {
    id: `item:${item.id || item.name}`,
    type: 'item',
    title: item.name || item.id,
    body: item.lore || '',
    tags: [item.rarity, item.slot].filter(Boolean),
    unlocked: true,
    meta: { ...item },
  };
}

export function fromRecipe(recipe) {
  return {
    id: `recipe:${recipe.id}`,
    type: 'recipe',
    title: recipe.name || recipe.id,
    body: recipe.description || '',
    tags: ['recipe', recipe.tier].filter(Boolean),
    unlocked: false,
    meta: { ...recipe },
  };
}

export function stats(codex) {
  const entries = codex?.entries || [];
  const byType = {};
  for (const e of entries) byType[e.type] = (byType[e.type] || 0) + 1;
  return { total: entries.length, unlocked: entries.filter((e) => e.unlocked).length, byType };
}
