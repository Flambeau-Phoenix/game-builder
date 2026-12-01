---
doc_id: DOC-AGENTS
version: "1.0.0"
status: locked
depends_on: []
last_updated_by: "human:architect"
extension_tags: ["governance", "agent-contract", "validation"]
---

# AGENTS.md — Universal Game Design Packet Operating Contract

> **PURPOSE:** This file defines the strict operational protocol for all AI coding, design, and asset-generation agents interacting with `game-design-packet/` and its implementation codebase.

## 1. Core Operating Principles

1. **Packet-First Truth:** `game-design-packet/` is the authoritative specification. Never invent undocumented mechanics, entities, currencies, UI screens, or assets in code without first registering them in the appropriate packet document and updating `00_MASTER_INDEX.md`.
2. **Respect Document Status Locks:**
   - `status: locked` — Read-only specification. Agents MUST NOT modify existing rules, IDs, or schemas unless explicitly instructed by the user to unlock the document.
   - `status: expanding` — Append-only mode. Agents may append new rows, components, or subsections inside designated `## Expansion Hooks & Agent Directives` boundaries without mutating existing IDs.
   - `status: draft` — Open for full structural editing, refactoring, and ideation.
3. **Deterministic Referential Integrity:** Every cross-reference must use a canonical UGDP ID (`PIL-XX`, `NG-XX`, `LOOP-XX`, `STATE-XX`, `SYS-XX`, `ACT-XX`, `ENT-XX`, `CMP-XX`, `RES-XX`, `NODE-XX`, `WLD-XX`, `BEAT-XX`, `UI-XX`, `FX-XX`, `AST-XX`). Never delete or renumber an existing ID; mark deprecated entries as `[DEPRECATED]` in tables.
4. **Zero Genre Assumption:** Never inject genre tropes (e.g., HP bars, XP levels, inventory grids, gravity, jump buttons) unless explicitly derived from an active `PIL-*`, `LOOP-*`, or `SYS-*` entry.

## 2. Read & Execution Order for Agents

When starting any task (design expansion, code generation, or asset creation), read files in this exact sequence:
1. `00_MASTER_INDEX.md` — Check project metadata, active scope locks, and the Global ID Registry.
2. Target Document(s) (`01` through `08`) and all upstream documents listed in their `depends_on` frontmatter array.
3. `schemas/packet.schema.json` — Verify structural constraints before writing or modifying any YAML/JSON blocks.

## 3. Progressive Expansion Protocol (Step-by-Step)

When asked to expand a feature, mechanic, content unit, or system:
1. **Dependency Check:** Verify that every upstream concept required by the new addition already exists. If a new entity (`ENT-*`) requires an undocumented mechanic (`SYS-*`), register the mechanic in `03_MECHANICS_AND_SYSTEMS.md` first.
2. **ID Allocation:** Allocate the next sequential ID for the target prefix (e.g., if `SYS-04` is the highest existing system, allocate `SYS-05`).
3. **Boundary Enforcement:** Insert new content strictly at the `Allowed Extension Points` specified at the bottom of the target document.
4. **Frontmatter Update:** Increment the document's `version` (semver patch for tuning/rows, minor for new IDs), set `last_updated_by: "agent:<agent-name>"`, and append relevant tags to `extension_tags`.
5. **Master Index Sync:** Update the document table and Global ID Registry counts in `00_MASTER_INDEX.md`.

## 4. Code & Asset Synchronization Contract

- **Code Traceability:** Every gameplay script, module, or data structure generated in `src/` must include a header or docstring comment referencing its governing UGDP IDs (e.g., `// Implements: SYS-02, ENT-01, CMP-03`).
- **Asset Synchronization:** Every visual or audio asset generated on the OhMyGame canvas or saved to `assets/` must correspond to an `AST-XX` entry in `08_TECHNICAL_AND_ASSET_PIPELINE.md`.

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 5 (Project-Specific Agent Rules):** Agents or human architects may append project-specific coding style guides, engine-specific constraints, or custom validation commands below this section.

### Invariants
- Sections 1 through 4 of `AGENTS.md` are immutable across all genres and engines.
- No project-specific rule may override the Deterministic Referential Integrity rule (Principle 1.3).

### Agent Expansion Prompt Snippet
```text
Read game-design-packet/AGENTS.md and 00_MASTER_INDEX.md. Append a "Section 5: Project-Specific Agent Rules" to AGENTS.md defining strict coding and asset conventions for our target runtime defined in 08_TECHNICAL_AND_ASSET_PIPELINE.md. Increment version and update 00_MASTER_INDEX.md.
```
