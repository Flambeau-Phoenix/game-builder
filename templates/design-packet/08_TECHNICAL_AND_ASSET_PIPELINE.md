---
doc_id: DOC-08
version: "1.0.0"
status: draft
depends_on: ["DOC-03", "DOC-04", "DOC-06", "DOC-07"]
last_updated_by: "human:architect"
extension_tags: ["technical", "architecture", "assets", "canvas-manifest"]
---

# 08_TECHNICAL_AND_ASSET_PIPELINE — Runtime Architecture & Asset Manifest

> **[GUIDED PROMPT]:** Bridge the design packet directly to implementation code and asset generation. Define the runtime technical constraints, code module mapping, determinism/networking rules, and the complete **Asset & OhMyGame Canvas Manifest (`AST-*`)** with ready-to-execute AI generation prompts or procedural rendering specs.

## 1. Runtime & Engine Architecture Constraints

```yaml
runtime_architecture:
  engine_stack: "[e.g., TypeScript + HTML5 Canvas2D / WebGL / Phaser 3 / Three.js / Godot 4]"
  target_framerate: 60
  fixed_timestep_hz: 60
  resolution_scaling: "1920x1080 logical canvas, letterboxed aspect-ratio lock (16:9)"
  determinism_and_rng:
    seeded_prng_required: true
    rng_algorithm: "sfc32 or mulberry32 seeded per run/stage"
    netcode_model: "Local Single-State | Rollback-Ready Deterministic Input Lockstep | Authoritative Host State Sync"
  performance_budgets:
    max_active_entities: 250
    max_draw_calls_per_frame: 100
    initial_bundle_size_mb: 10.0
```

## 2. Code Module Traceability Map (`src/` <-> UGDP IDs)

> **[GUIDED PROMPT]:** Define the canonical file structure under `src/` so coding agents place implementation files in predictable locations and maintain 1:1 traceability with UGDP IDs.

| Source File Path | Responsibility | Implemented UGDP IDs |
| :--- | :--- | :--- |
| `src/core/GameStateMachine.ts` | Global FSM transitions and loop ticking | `STATE-01..06`, `LOOP-01..03`, `WIN-*`, `LOSS-*` |
| `src/core/ConfigAndTuning.ts` | Centralized tuning constants & scaling formulas | `tuning_SYS_*`, `scaling_curves`, `MOD-*` |
| `src/ecs/Components.ts` | Serializable data component definitions | `CMP-01..03` |
| `src/ecs/EntityFactory.ts` | Archetype instantiation from YAML specs | `ENT-01..03` |
| `src/systems/LocomotionSystem.ts` | Spatial solver and movement rules | `SYS-01`, `ACT-01` |
| `src/systems/InteractionSystem.ts` | Primary action & utility execution | `SYS-02`, `ACT-02`, `ACT-03` |
| `src/systems/EconomySystem.ts` | Resource pools, sources, sinks, converters | `RES-01..03`, `NODE-01..05` |
| `src/world/LevelGenerator.ts` | Arena bounds, spawning, and pacing beats | `WLD-01..02`, `BEAT-01..03` |
| `src/ui/HudAndScreens.ts` | Screen overlays, HUD bindings, and FX triggers | `UI-01..06`, `FX-01..04` |

## 3. Asset & OhMyGame Canvas Manifest (`AST-*`)

> **[GUIDED PROMPT]:** Every visual sprite, 3D model, shader, or sound effect referenced by `ENT-*`, `WLD-*`, `UI-*`, or `FX-*` must be registered here. Include both a **Procedural Fallback Spec** (so code agents can render playable geometry immediately with zero external dependencies) and an **AI Asset Generation Prompt** (for OhMyGame Canvas generation).

| Asset ID | Asset Name | Type (`Sprite\|Tileset\|Model3D\|VFX\|SFX\|Music\|Font`) | Linked IDs (`ENT-*`/`FX-*`/`UI-*`) | Dimensions / Format | File Path (`assets/...`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AST-01` | `Player Rig Sprite` | `Sprite` | `ENT-01` | `64x64 PNG (transparent)` | `assets/sprites/ent_01_player_rig.png` |
| `AST-02` | `Thruster Plume Sheet` | `Sprite (4-frame)` | `ENT-01`, `SYS-01` | `256x64 PNG` | `assets/sprites/ent_01_thruster_sheet.png` |
| `AST-03` | `Objective Prop Sprite` | `Sprite` | `ENT-02` | `64x64 PNG (transparent)` | `assets/sprites/ent_02_objective_prop.png` |
| `AST-04` | `Hazard Drone Sprite` | `Sprite` | `ENT-03` | `64x64 PNG (transparent)` | `assets/sprites/ent_03_hazard_drone.png` |
| `AST-05` | `Action Trigger SFX` | `SFX` | `FX-01` | `WAV/OGG (120ms)` | `assets/audio/fx_01_trigger.wav` |
| `AST-06` | `Impact Damage SFX` | `SFX` | `FX-02` | `WAV/OGG (250ms)` | `assets/audio/fx_02_impact.wav` |
| `AST-07` | `Hazard Charge SFX` | `SFX` | `FX-03` | `WAV/OGG (600ms)` | `assets/audio/fx_03_telegraph.wav` |
| `AST-08` | `Resource Capture SFX` | `SFX` | `FX-04` | `WAV/OGG (300ms)` | `assets/audio/fx_04_capture.wav` |

## 4. Procedural Fallback & AI Generation Specs (`AST-*`)

```yaml
asset_generation_specs:
  AST-01:
    file_path: "assets/sprites/ent_01_player_rig.png"
    procedural_fallback:
      primitive: "Polygon (Chevron / Industrial Octagon)"
      fill_color: "#00F5D4" # player_interactive from DOC-01
      stroke_color: "#FFFFFF"
      stroke_width: 2
    canvas_ai_prompt: "Top-down 2D game sprite of an industrial utility craft, high-contrast cyan (#00F5D4) and dark slate (#12161F) chassis, clean vector silhouette, crisp readable edges, isolated on transparent background, 64x64."
  AST-03:
    file_path: "assets/sprites/ent_02_objective_prop.png"
    procedural_fallback:
      primitive: "Hexagon with inner core"
      fill_color: "#FEE440" # reward_resource from DOC-01
      stroke_color: "#FFFFFF"
      stroke_width: 2
    canvas_ai_prompt: "Top-down 2D game sprite of a high-value gold (#FEE440) containment canister with industrial hazard stripes, clean vector style, isolated on transparent background, 64x64."
  AST-04:
    file_path: "assets/sprites/ent_03_hazard_drone.png"
    procedural_fallback:
      primitive: "Spiked Diamond"
      fill_color: "#FF2A85" # hazard_threat from DOC-01
      stroke_color: "#FFFFFF"
      stroke_width: 2
    canvas_ai_prompt: "Top-down 2D game sprite of an aggressive autonomous security drone, sharp angular silhouette, glowing magenta-red (#FF2A85) core, dark metallic frame, isolated on transparent background, 64x64."
  AST-05:
    file_path: "assets/audio/fx_01_trigger.wav"
    procedural_fallback:
      web_audio_synth: "Bandpass noise burst (800Hz->2400Hz, 40ms) + triangle pitch drop (600Hz->180Hz, 100ms)"
    canvas_ai_prompt: "Crisp mechanical pneumatic launch click followed by a short magnetic tether hum, 120ms, dry game SFX."
```

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 2 (Code Module Traceability Map):** Append new `src/...` file rows when new systems (`SYS-*`) or world generators (`WLD-*`) are added.
- **Section 3 (Asset & Canvas Manifest):** Append new `AST-XX` rows for any new entity (`ENT-*`), feedback rule (`FX-*`), or UI element (`UI-*`).
- **Section 4 (Procedural Fallback & AI Generation Specs):** Append a corresponding `AST-XX` block under `asset_generation_specs` for every new row in Section 3.

### Invariants
- **100% Playable Without External Assets:** Every `AST-*` entry must include a valid `procedural_fallback` definition (geometric primitive for visuals, WebAudio synth recipe for audio) so the game can be compiled and played immediately before or during AI asset generation.
- Every `AST-*` prompt must explicitly reference the hex color codes from `color_palette_roles` in `01_VISION_AND_PILLARS.md` to guarantee visual cohesion.
- File paths in `AST-*` must use lowercase `snake_case` prefixed with the primary linked ID (e.g., `ent_01_...`, `fx_01_...`).

### Agent Expansion Prompt Snippet
```text
Read 04_ENTITIES_AND_DATA_MODELS.md, 07_UX_UI_AND_FEEDBACK.md, and 08_TECHNICAL_AND_ASSET_PIPELINE.md. Ensure every ENT-* and FX-* has a corresponding AST-* entry in Section 3 and a complete procedural_fallback + canvas_ai_prompt block in Section 4 using the exact hex palette from 01_VISION_AND_PILLARS.md. Sync IDs with 00_MASTER_INDEX.md.
```
