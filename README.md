# Game Builder

Game-agnostic game design builder plugin for OhMyGame.

## Install
Install from the plugin market or load as a dev folder.

## Usage
Use tools: item_forge, crafting, codex, balance_table, balance_model, action_door, scaffold, export_data, plus cdb_* content database tools (npc, bestiary, items, upgrades, recipes, stations, crafting progression, quests, achievements, save schemas, localization, telemetry, encounters, scaffold archetypes).

### Output formats
Generators support multiple output formats for use in any game/engine: json, csv, tsv, markdown, typescript, yaml, sql, json-schema. Use the `format` option on item_forge/balance_table/crafting/codex, or the `export_data`/`convert` tool to re-export any JSON data in another format.

## Permissions
- native: runs native code
- project.files: write: writes scaffold packs and templates into the project
- composer: fills composer

## Screenshots
See docs/screenshots/.