---
doc_id: DOC-00
version: "1.0.0"
status: draft
depends_on: []
last_updated_by: "human:architect"
extension_tags: ["index", "registry", "governance"]
---

# 00_MASTER_INDEX — Single Source of Truth & Packet Registry

> **[GUIDED PROMPT]:** Populate this index first when scaffolding a project, and update it automatically at the end of every human or agent editing pass. This file acts as the root manifest for the entire game design packet.

## 1. Project Metadata

```yaml
project:
  project_id: "PRJ-TEMPLATE-01"
  working_title: "[Insert Working Title]"
  logline: "[One-sentence hook describing the player's core activity, context, and primary tension]"
  dimension_mode: "2D | 2.5D | 3D | Text/Abstract"
  perspective: "Top-Down | Side-View | Isometric | First-Person | Third-Person | Fixed-Screen | Diegetic-UI"
  session_topology: "Single-Player | Local-Multiplayer | Co-op-Online | PvP-Online | Asynchronous"
  target_platforms: ["Web", "Desktop"]
  target_engine_runtime: "[e.g., TypeScript/Canvas2D, Phaser 3, Three.js, Godot 4, Unity, Bevy, Custom]"
  current_milestone: "M0: Concept & Packet Scaffolding | M1: Greybox Prototype | M2: Vertical Slice | M3: Content Production | M4: Polish"
```

## 2. Scope Locks & Guardrails

> **[GUIDED PROMPT]:** Define hard boundaries to prevent scope creep and stop AI agents from over-engineering systems outside the current milestone.

| Lock ID | Constraint Category | Active Scope Lock (Strictly Enforced) | Milestone Unlock |
| :--- | :--- | :--- | :--- |
| `LCK-01` | Core Mechanics | Maximum of `[N]` active primary systems (`SYS-*`) for playable prototype. | M2 |
| `LCK-02` | Content / Entities | Maximum of `[N]` distinct entity archetypes (`ENT-*`) in initial build. | M2 |
| `LCK-03` | Multiplayer / Netcode | `[e.g., Single-player local state only; no networking in M1]` | M3 |
| `LCK-04` | Asset Fidelity | `[e.g., Procedural geometric primitives or 64x64 sprites only]` | M2 |

## 3. Packet Document Status & Dependency Matrix

| Doc ID | File Path | Status (`draft\|expanding\|locked`) | Version | Depends On | Completeness (`0-100%`) | Last Updated By |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `DOC-AGENTS` | `AGENTS.md` | `locked` | `1.0.0` | `[]` | `100%` | `human:architect` |
| `DOC-00` | `00_MASTER_INDEX.md` | `draft` | `1.0.0` | `[]` | `20%` | `human:architect` |
| `DOC-01` | `01_VISION_AND_PILLARS.md` | `draft` | `1.0.0` | `["DOC-00"]` | `0%` | `human:architect` |
| `DOC-02` | `02_CORE_LOOPS_AND_STATE.md` | `draft` | `1.0.0` | `["DOC-01"]` | `0%` | `human:architect` |
| `DOC-03` | `03_MECHANICS_AND_SYSTEMS.md` | `draft` | `1.0.0` | `["DOC-01", "DOC-02"]` | `0%` | `human:architect` |
| `DOC-04` | `04_ENTITIES_AND_DATA_MODELS.md` | `draft` | `1.0.0` | `["DOC-02", "DOC-03"]` | `0%` | `human:architect` |
| `DOC-05` | `05_ECONOMY_AND_PROGRESSION.md` | `draft` | `1.0.0` | `["DOC-02", "DOC-03", "DOC-04"]` | `0%` | `human:architect` |
| `DOC-06` | `06_WORLD_LEVELS_AND_NARRATIVE.md` | `draft` | `1.0.0` | `["DOC-01", "DOC-02", "DOC-03", "DOC-04", "DOC-05"]` | `0%` | `human:architect` |
| `DOC-07` | `07_UX_UI_AND_FEEDBACK.md` | `draft` | `1.0.0` | `["DOC-02", "DOC-03", "DOC-04", "DOC-05"]` | `0%` | `human:architect` |
| `DOC-08` | `08_TECHNICAL_AND_ASSET_PIPELINE.md` | `draft` | `1.0.0` | `["DOC-03", "DOC-04", "DOC-06", "DOC-07"]` | `0%` | `human:architect` |

## 4. Global ID Registry & High-Water Marks

> **[GUIDED PROMPT]:** Track the highest allocated numeric suffix for each ID prefix so agents can deterministically allocate the next ID without collisions.

| ID Prefix | Domain | Governing Document | Active IDs | Highest Allocated ID |
| :--- | :--- | :--- | :--- | :--- |
| `PIL-` | Design Pillars | `01_VISION_AND_PILLARS.md` | `PIL-01` | `PIL-01` |
| `NG-` | Non-Goals | `01_VISION_AND_PILLARS.md` | `NG-01` | `NG-01` |
| `LOOP-` | Gameplay Loops | `02_CORE_LOOPS_AND_STATE.md` | `LOOP-01` | `LOOP-01` |
| `STATE-` | Global Game States | `02_CORE_LOOPS_AND_STATE.md` | `STATE-01` | `STATE-01` |
| `SYS-` | Mechanics & Systems | `03_MECHANICS_AND_SYSTEMS.md` | `SYS-01` | `SYS-01` |
| `ACT-` | Input / System Actions | `03_MECHANICS_AND_SYSTEMS.md` | `ACT-01` | `ACT-01` |
| `ENT-` | Entity Archetypes | `04_ENTITIES_AND_DATA_MODELS.md` | `ENT-01` | `ENT-01` |
| `CMP-` | Data Components | `04_ENTITIES_AND_DATA_MODELS.md` | `CMP-01` | `CMP-01` |
| `RES-` | Resources & Metrics | `05_ECONOMY_AND_PROGRESSION.md` | `RES-01` | `RES-01` |
| `NODE-` | Economy & Progression Nodes | `05_ECONOMY_AND_PROGRESSION.md` | `NODE-01` | `NODE-01` |
| `WLD-` | World / Level Units | `06_WORLD_LEVELS_AND_NARRATIVE.md` | `WLD-01` | `WLD-01` |
| `BEAT-` | Pacing & Narrative Beats | `06_WORLD_LEVELS_AND_NARRATIVE.md` | `BEAT-01` | `BEAT-01` |
| `UI-` | Screens & HUD Widgets | `07_UX_UI_AND_FEEDBACK.md` | `UI-01` | `UI-01` |
| `FX-` | Sensory Feedback Rules | `07_UX_UI_AND_FEEDBACK.md` | `FX-01` | `FX-01` |
| `AST-` | Asset Specifications | `08_TECHNICAL_AND_ASSET_PIPELINE.md` | `AST-01` | `AST-01` |

## 5. Architectural Decision & Expansion Changelog

| Timestamp / Pass | Actor | Docs Modified | Summary of Changes & IDs Added |
| :--- | :--- | :--- | :--- |
| `YYYY-MM-DD` | `human:architect` | `DOC-00..DOC-08` | Initial UGDP scaffolding created. |

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 2 (Scope Locks):** Append new `LCK-XX` rows when milestone boundaries shift.
- **Section 4 (Global ID Registry):** Update `Active IDs` and `Highest Allocated ID` whenever any downstream document allocates a new ID.
- **Section 5 (Changelog):** Append a single row at the end of every agent expansion pass.

### Invariants
- `DOC-00` through `DOC-08` IDs and their `depends_on` DAG relationships must never introduce circular dependencies.
- `Highest Allocated ID` must always reflect the monotonically increasing high-water mark (never decrement, even if an ID is deprecated).

### Agent Expansion Prompt Snippet
```text
Audit all documents in game-design-packet/ (01 through 08). Reconcile the Global ID Registry, Completeness percentages, and Version numbers in 00_MASTER_INDEX.md against the actual contents of each file, and log any discrepancies or newly registered IDs in Section 5.
```
