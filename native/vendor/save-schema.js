export function defineSaveSchema(input = {}) {
  return {
    saveId: input.saveId ?? input.id ?? null,
    schemaVersion: Number(input.schemaVersion ?? 1),
    previousSaveId: input.previousSaveId ?? null,
    fields: input.fields || [],
  };
}

function toSchemas(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (input.schemas) {
    if (Array.isArray(input.schemas)) return input.schemas;
    return Object.values(input.schemas);
  }
  if (input.saveSchemas) {
    if (Array.isArray(input.saveSchemas)) return input.saveSchemas;
    return Object.values(input.saveSchemas);
  }
  if (input.schemaVersion !== undefined) return [input];
  return [];
}

export function migrateCheck(input = {}) {
  const schemas = toSchemas(input).slice().sort((a, b) => (a.schemaVersion ?? 0) - (b.schemaVersion ?? 0));
  let state = structuredClone(input.samplePayload ?? input.payload ?? { credits: 250, inventory: ['ITM-01'] });
  const trace = [];
  for (const schema of schemas) {
    const next = { _schemaVersion: schema.schemaVersion };
    for (const field of schema.fields || []) {
      if (field.renamedFrom && state && state[field.renamedFrom] !== undefined) {
        next[field.key] = state[field.renamedFrom];
      } else if (state && state[field.key] !== undefined) {
        next[field.key] = state[field.key];
      } else {
        next[field.key] = field.defaultValue !== undefined ? structuredClone(field.defaultValue) : null;
      }
    }
    trace.push({ saveId: schema.saveId, schemaVersion: schema.schemaVersion, snapshot: structuredClone(next) });
    state = next;
  }
  return { valid: true, finalPayload: state, trace };
}

export const saveSchemaDefine = defineSaveSchema;
export const saveMigrateCheck = migrateCheck;
export const cdb_save_schema_define = defineSaveSchema;
export const cdb_save_migrate_check = migrateCheck;

export default { defineSaveSchema, saveSchemaDefine, migrateCheck, saveMigrateCheck, cdb_save_schema_define, cdb_save_migrate_check };