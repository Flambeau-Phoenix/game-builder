export function defineLoc(input = {}) {
  const translations = input.translations || {};
  const enText = translations.en || translations['en-US'] || Object.values(translations)[0] || '';
  const tokens = Array.from(enText.matchAll(/\{([a-zA-Z0-9_]+)\}/g)).map((m) => m[1]);
  // de-dupe
  const unique = [...new Set(tokens)];
  return {
    locId: input.locId ?? input.id ?? null,
    key: input.key ?? '',
    tokens: unique,
    translations,
  };
}

function toEntries(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (input.entries) {
    if (Array.isArray(input.entries)) return input.entries;
    return Object.values(input.entries);
  }
  if (input.localization) {
    if (Array.isArray(input.localization)) return input.localization;
    return Object.values(input.localization);
  }
  if (input.locId) return [input];
  return [];
}

export function coverage(input = {}) {
  const requiredLocales = input.requiredLocales || ['en', 'zh-CN'];
  const entries = toEntries(input);
  const issues = [];
  for (const entry of entries) {
    for (const locale of requiredLocales) {
      const text = entry.translations?.[locale];
      if (text === undefined || text === null || text === '') {
        issues.push({ locId: entry.locId, locale, issue: 'MISSING_TRANSLATION' });
        continue;
      }
      for (const token of entry.tokens || []) {
        if (!String(text).includes(`{${token}}`)) {
          issues.push({ locId: entry.locId, locale, issue: `MISSING_INTERPOLATION_TOKEN:{${token}}` });
        }
      }
    }
  }
  return {
    totalKeys: entries.length,
    requiredLocales,
    valid: issues.length === 0,
    issues,
  };
}

export const locDefine = defineLoc;
export const locCoverage = coverage;
export const cdb_loc_define = defineLoc;
export const cdb_loc_coverage = coverage;

export default { defineLoc, locDefine, coverage, locCoverage, cdb_loc_define, cdb_loc_coverage };