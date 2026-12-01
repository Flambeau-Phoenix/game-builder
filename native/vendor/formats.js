/**
 * Format conversion utilities — make generated data usable in almost any game/engine.
 * Pure, deterministic helpers. No Math.random.
 */

function asRecords(records) {
  if (Array.isArray(records)) return records;
  if (records === null || records === undefined) return [];
  return [records];
}

export function flattenRecord(record, prefix = '') {
  const result = {};
  if (record === null || record === undefined) {
    if (prefix) result[prefix] = record;
    return result;
  }
  if (typeof record !== 'object' || Array.isArray(record)) {
    result[prefix || 'value'] = record;
    return result;
  }
  const entries = Object.entries(record);
  if (entries.length === 0) {
    if (prefix) result[prefix] = {};
    return result;
  }
  for (const [key, value] of entries) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenRecord(value, newKey));
    } else if (Array.isArray(value)) {
      result[newKey] = value;
    } else {
      result[newKey] = value;
    }
  }
  return result;
}

export function inferColumns(records) {
  const cols = [];
  const seen = new Set();
  for (const r of asRecords(records)) {
    const flat = flattenRecord(r || {});
    for (const k of Object.keys(flat)) {
      if (!seen.has(k)) {
        seen.add(k);
        cols.push(k);
      }
    }
  }
  return cols;
}

function csvEscape(value) {
  if (value === null || value === undefined) return '';
  let s;
  if (typeof value === 'object') s = JSON.stringify(value);
  else s = String(value);
  if (/[",\n\r\t]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function toCsv(records, columns) {
  const recs = asRecords(records);
  const cols = (Array.isArray(columns) && columns.length) ? columns : inferColumns(recs);
  const flatRecs = recs.map((r) => flattenRecord(r || {}));
  const lines = [];
  if (cols.length) lines.push(cols.map(csvEscape).join(','));
  for (const fr of flatRecs) {
    lines.push(cols.map((c) => csvEscape(fr[c])).join(','));
  }
  return lines.join('\n');
}

export function toTsv(records, columns) {
  const recs = asRecords(records);
  const cols = (Array.isArray(columns) && columns.length) ? columns : inferColumns(recs);
  const flatRecs = recs.map((r) => flattenRecord(r || {}));
  const lines = [];
  if (cols.length) lines.push(cols.join('\t'));
  for (const fr of flatRecs) {
    lines.push(cols.map((c) => {
      const v = fr[c];
      if (v === null || v === undefined) return '';
      const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
      if (/[\t\n\r"]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    }).join('\t'));
  }
  return lines.join('\n');
}

function sqlLiteral(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : 'NULL';
  }
  if (typeof value === 'object') {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function toSql(records, tableName) {
  const recs = asRecords(records);
  const cols = inferColumns(recs);
  const table = (tableName && String(tableName).trim()) ? String(tableName).trim() : 'data';
  const flatRecs = recs.map((r) => flattenRecord(r || {}));
  if (cols.length === 0) return '';
  const colList = cols.join(', ');
  const stmts = flatRecs.map((fr) => {
    const vals = cols.map((c) => sqlLiteral(fr[c])).join(', ');
    return `INSERT INTO ${table} (${colList}) VALUES (${vals});`;
  });
  return stmts.join('\n');
}

function yamlScalar(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  return JSON.stringify(value);
}

function dumpYaml(value, indent = 0) {
  const pad = ' '.repeat(indent);
  if (Array.isArray(value)) {
    if (value.length === 0) return pad + '[]';
    return value.map((item) => {
      if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
        const keys = Object.keys(item);
        if (keys.length === 0) return pad + '- {}';
        const firstKey = keys[0];
        const firstVal = item[firstKey];
        let line = pad + '- ' + firstKey + ':';
        if (firstVal !== null && typeof firstVal === 'object') {
          line += '\n' + dumpYaml(firstVal, indent + 4);
        } else {
          line += ' ' + yamlScalar(firstVal);
        }
        for (const key of keys.slice(1)) {
          const val = item[key];
          if (val !== null && typeof val === 'object') {
            line += '\n' + pad + '  ' + key + ':\n' + dumpYaml(val, indent + 4);
          } else {
            line += '\n' + pad + '  ' + key + ': ' + yamlScalar(val);
          }
        }
        return line;
      }
      return pad + '- ' + yamlScalar(item);
    }).join('\n');
  }
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) return pad + '{}';
    return keys.map((key) => {
      const val = value[key];
      if (val !== null && typeof val === 'object') {
        return pad + key + ':\n' + dumpYaml(val, indent + 2);
      }
      return pad + key + ': ' + yamlScalar(val);
    }).join('\n');
  }
  return pad + yamlScalar(value);
}

export function toYaml(records) {
  const recs = asRecords(records);
  if (recs.length === 0) return '[]';
  return dumpYaml(recs, 0);
}

export function toMarkdownTable(records, columns) {
  const recs = asRecords(records);
  const cols = (Array.isArray(columns) && columns.length) ? columns : inferColumns(recs);
  const flatRecs = recs.map((r) => flattenRecord(r || {}));
  if (cols.length === 0) return '';
  const header = `| ${cols.join(' | ')} |`;
  const sep = `| ${cols.map(() => '---').join(' | ')} |`;
  const rows = flatRecs.map((fr) => `| ${cols.map((c) => {
    const v = fr[c];
    const s = v === null || v === undefined ? '' : (typeof v === 'object' ? JSON.stringify(v) : String(v));
    return s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
  }).join(' | ')} |`);
  return [header, sep, ...rows].join('\n');
}

function tsType(value) {
  if (value === null || value === undefined) return 'any';
  if (Array.isArray(value)) return 'any[]';
  if (typeof value === 'object') return 'Record<string, any>';
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'any';
}

function sanitizeIdent(name, fallback) {
  const s = String(name || '').replace(/[^a-zA-Z0-9_]/g, '');
  if (!s) return fallback;
  if (/^[0-9]/.test(s)) return '_' + s;
  return s;
}

export function toTs(records, typeName, exportName) {
  const recs = asRecords(records);
  const tn = sanitizeIdent(typeName, 'Record');
  const en = sanitizeIdent(exportName, 'data');
  // collect keys from top-level records (not flattened) for interface
  const keys = [];
  const seen = new Set();
  for (const r of recs) {
    if (r && typeof r === 'object' && !Array.isArray(r)) {
      for (const k of Object.keys(r)) {
        if (!seen.has(k)) { seen.add(k); keys.push(k); }
      }
    }
  }
  const interfaceLines = [`export interface ${tn} {`];
  for (const k of keys) {
    const sample = recs.find((r) => r && Object.prototype.hasOwnProperty.call(r, k));
    const t = sample ? tsType(sample[k]) : 'any';
    interfaceLines.push(`  ${sanitizeIdent(k, 'field')}: ${t};`);
  }
  interfaceLines.push('}');
  const data = `export const ${en}: ${tn}[] = ${JSON.stringify(recs, null, 2)};`;
  return `${interfaceLines.join('\n')}\n\n${data}`;
}

function inferTypeSchema(value, seen = new Set()) {
  if (value === null || value === undefined) return {};
  if (Array.isArray(value)) {
    const item = value.length ? inferTypeSchema(value[0], seen) : {};
    return { type: 'array', items: item };
  }
  if (typeof value === 'object') {
    const props = {};
    const required = [];
    for (const [k, v] of Object.entries(value)) {
      props[k] = inferTypeSchema(v, seen);
      required.push(k);
    }
    const schema = { type: 'object', properties: props };
    if (required.length) schema.required = required;
    return schema;
  }
  if (typeof value === 'string') return { type: 'string' };
  if (typeof value === 'number') return Number.isInteger(value) ? { type: 'integer' } : { type: 'number' };
  if (typeof value === 'boolean') return { type: 'boolean' };
  return {};
}

export function toJsonSchema(records, title) {
  const recs = asRecords(records);
  // union keys across records
  const keys = [];
  const seen = new Set();
  for (const r of recs) {
    if (r && typeof r === 'object' && !Array.isArray(r)) {
      for (const k of Object.keys(r)) {
        if (!seen.has(k)) { seen.add(k); keys.push(k); }
      }
    }
  }
  const props = {};
  const required = [...keys];
  for (const k of keys) {
    const sample = recs.find((r) => r && Object.prototype.hasOwnProperty.call(r, k));
    props[k] = sample ? inferTypeSchema(sample[k]) : {};
  }
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: title ? String(title) : 'GeneratedData',
    type: 'array',
    items: {
      type: 'object',
      properties: props,
    },
  };
  if (required.length) schema.items.required = required;
  return schema;
}

export function toJson(records, schema) {
  const recs = asRecords(records);
  if (!schema) return JSON.stringify(recs, null, 2);
  let sch;
  if (schema === true) sch = toJsonSchema(recs, 'GeneratedData');
  else if (typeof schema === 'string') sch = toJsonSchema(recs, schema);
  else if (typeof schema === 'object') sch = schema;
  else sch = toJsonSchema(recs, String(schema));
  return JSON.stringify({ schema: sch, data: recs }, null, 2);
}

export function convert(records, format, options = {}) {
  const opts = options || {};
  const f = String(format || 'json').toLowerCase().trim();
  switch (f) {
    case 'json':
      return toJson(records, opts.schema);
    case 'csv':
      return toCsv(records, opts.columns);
    case 'tsv':
      return toTsv(records, opts.columns);
    case 'markdown':
    case 'md':
    case 'table':
      return toMarkdownTable(records, opts.columns);
    case 'typescript':
    case 'ts':
      return toTs(records, opts.typeName || opts.type, opts.exportName || opts.export || opts.name);
    case 'yaml':
    case 'yml':
      return toYaml(records);
    case 'sql':
      return toSql(records, opts.tableName || opts.table);
    case 'json-schema':
    case 'jsonschema':
    case 'schema':
      return JSON.stringify(toJsonSchema(records, opts.title), null, 2);
    default:
      throw new Error(`Unknown format: ${format}`);
  }
}
