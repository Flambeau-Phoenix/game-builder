const PII_TOKENS = ['email', 'password', 'phone', 'realname', 'ipaddress', 'ssn', 'address'];

export function defineEvent(input = {}) {
  return {
    eventId: input.eventId ?? input.id ?? null,
    eventName: input.eventName ?? input.name ?? '',
    category: input.category ?? 'general',
    properties: input.properties || [],
  };
}

function toEvents(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input;
  if (input.events) {
    if (Array.isArray(input.events)) return input.events;
    return Object.values(input.events);
  }
  if (input.telemetryEvents) {
    if (Array.isArray(input.telemetryEvents)) return input.telemetryEvents;
    return Object.values(input.telemetryEvents);
  }
  if (input.eventId) return [input];
  return [];
}

export function lintEvents(input = {}) {
  const events = toEvents(input);
  const warnings = [];
  for (const evt of events) {
    for (const prop of evt.properties || []) {
      const lower = String(prop.name || '').toLowerCase();
      if (PII_TOKENS.some((t) => lower.includes(t))) {
        warnings.push({ eventId: evt.eventId, code: 'PII_FIELD_FORBIDDEN', property: prop.name });
      }
      if (prop.type === 'string' && (!prop.allowedValues || prop.allowedValues.length === 0)) {
        warnings.push({ eventId: evt.eventId, code: 'UNBOUNDED_STRING_CARDINALITY', property: prop.name });
      }
    }
  }
  return {
    valid: warnings.length === 0,
    warnings,
    events: events.length,
  };
}

export const eventDefine = defineEvent;
export const eventLint = lintEvents;
export const cdb_event_define = defineEvent;
export const cdb_event_lint = lintEvents;

export default { defineEvent, eventDefine, lintEvents, eventLint, cdb_event_define, cdb_event_lint };