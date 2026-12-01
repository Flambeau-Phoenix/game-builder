---
doc_id: DOC-06
version: "1.0.0"
status: draft
depends_on: ["DOC-01", "DOC-02", "DOC-03", "DOC-04", "DOC-05"]
last_updated_by: "human:architect"
extension_tags: ["world", "levels", "topology", "narrative", "pacing"]
---

# 06_WORLD_LEVELS_AND_NARRATIVE — Spatial Topology, Pacing & Context

> **[GUIDED PROMPT]:** Define the spatial or structural arenas (`WLD-*`) where gameplay takes place, how levels are constructed (hand-authored, wave-scripted, or procedurally generated), and how narrative context or pacing beats (`BEAT-*`) are delivered. For abstract/board/card games, `WLD-*` represents the board topology, grid dimensions, or encounter deck structure.

## 1. World / Structural Topology Registry (`WLD-*`)

| World Unit ID | Name / Archetype | Generation Mode (`Authored\|Procedural\|Hybrid\|StaticArena`) | Dimensions / Bounds | Active Entities (`ENT-*`) | Environmental Modifiers (`SYS-*` Deltas) | Target Duration |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `WLD-01` | `[e.g., Standard Sector Arena]` | `Hybrid (Authored bounds + Procedural spawns)` | `100 x 100 units` | `ENT-01`, `ENT-02`, `ENT-03` | `Standard tuning_SYS_01 parameters` | `3m – 5m` |
| `WLD-02` | `[e.g., High-Hazard Chokepoint Zone]` | `Authored` | `120 x 60 units` | `ENT-01`, `ENT-02`, `ENT-03` | `tuning_SYS_01.drag reduced by 50%` | `4m – 6m` |

## 2. Spatial & Procedural Generation Rules

> **[GUIDED PROMPT]:** Define the structural grammar, tile/room constraints, or spawn distribution rules so an agent can generate playable levels or level-generator code deterministically.

```yaml
level_generation_spec:
  coordinate_system: "Cartesian 2D (Origin at center [0,0], +Y Up) | Grid [Cols x Rows] | 3D Right-Handed"
  boundary_behavior: "Hard Solid Walls | Toroidal Wrap-Around | Lethal Void Out-of-Bounds"
  zonation_rules:
    safe_spawn_zone:
      radius: 12.0
      position: [0.0, -35.0]
      rule: "Zero ENT-03 hazards may spawn or path into safe_spawn_zone during initial 10 seconds."
    objective_distribution:
      target_entity: "ENT-02"
      count_formula: "5 + stage_index * 2"
      min_separation_distance: 8.0
      placement_band: "Distance 20.0 to 85.0 from safe_spawn_zone"
    hazard_distribution:
      target_entity: "ENT-03"
      count_formula: "2 + floor(stage_index * 1.5)"
      placement_band: "Mid-field and outer perimeter intersecting paths between safe_spawn_zone and ENT-02 clusters"
```

## 3. Pacing & Narrative Beats (`BEAT-*`)

> **[GUIDED PROMPT]:** Even non-narrative games have **Pacing Beats** (e.g., onboarding teach moment, mid-stage escalation, climax extraction). If the game includes narrative, bind lore/dialogue delivery directly to these beats while obeying `NG-*` (e.g., non-blocking radio barks vs. modal cutscenes).

| Beat ID | Beat Name & Phase | Trigger Condition (`STATE-*` / `WLD-*` / `RES-*`) | Gameplay Intensity (`Low\|Med\|High\|Peak`) | Systemic Event / Spawner Action | Narrative / Diegetic Delivery (`UI-*` / `FX-*`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BEAT-01` | `Stage Insertion & Teach` | `Enter STATE-04 in WLD-01 (t = 0s)` | `Low` | `Spawn ENT-01 and 1 nearby unguarded ENT-02` | `Display objective banner UI-04; optional 1-line comms bark` |
| `BEAT-02` | `Mid-Stage Escalation` | `RES-01 reaches >= 50% of stage_quota_target` | `High` | `Spawn secondary wave of ENT-03 hazards` | `Trigger warning siren FX-03; shift music stem to High Tension` |
| `BEAT-03` | `Climax & Extraction Unlock` | `RES-01 >= 100% of stage_quota_target` | `Peak` | `Open extraction beacon in WLD-01; start countdown` | `Beacon pulse FX-04; urgent extraction UI prompt` |

## 4. World Lore & Diegetic Framing (Optional)

- **Setting Premise:** `[1 concise paragraph establishing the world context and why the core loop exists within the fiction.]`
- **Faction / Actor Framing:**
  - *Player Role (`ENT-01`):* `[Who/what the player embodies]`
  - *Opposition / Environment (`ENT-03` / `WLD-*`):* `[Why the world or opposition resists the player]`
- **Voice & Tone Guidelines:** `[e.g., Crisp industrial telemetry, dry gallows humor, zero fourth-wall breaking; max 14 words per diegetic transmission.]`

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 1 (World Topology Registry):** Append new `WLD-XX` archetypes (biomes, arenas, puzzle stages, or encounter templates).
- **Section 2 (Spatial & Procedural Generation Rules):** Add biome-specific or stage-specific rule blocks under `level_generation_spec`.
- **Section 3 (Pacing & Narrative Beats):** Append new `BEAT-XX` rows for boss encounters, tutorial steps, or narrative milestones.

### Invariants
- Every `WLD-*` entry must only reference `ENT-*` IDs that exist in `04_ENTITIES_AND_DATA_MODELS.md`.
- `safe_spawn_zone` (or an equivalent fair-start rule) must prevent unavoidable frame-0 damage/loss upon entering `STATE-04`.
- Narrative delivery in `BEAT-*` must never violate `NG-*` constraints defined in `01_VISION_AND_PILLARS.md`.

### Agent Expansion Prompt Snippet
```text
Read 04_ENTITIES_AND_DATA_MODELS.md, 05_ECONOMY_AND_PROGRESSION.md, and 06_WORLD_LEVELS_AND_NARRATIVE.md. Add a new world/level archetype (WLD-XX) with distinct environmental modifiers, specify its procedural/spatial placement rules in Section 2, and add corresponding pacing beats (BEAT-XX) in Section 3. Sync new IDs with 00_MASTER_INDEX.md.
```
