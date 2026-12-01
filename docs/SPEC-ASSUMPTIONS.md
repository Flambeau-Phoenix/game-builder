# Spec assumptions

- Manifest uses `configuration` object keyed by field id (per real plugin evidence).
- Native entry at `./native/index.mjs`; registration via `context.registerTool(name, fn)` and `context.registerCommand(id, fn)`.
- Panel uses `@ohmygame/plugin-ui` connect.
- Locale files at `locales/en.json` and `locales/zh-CN.json`.
- Skills declared as `"./skills/"` string.
- Tools declared with `input` JSON Schema path.

Verify with `ohmygame-plugin check` when available.