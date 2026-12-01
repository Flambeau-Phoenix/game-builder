---
doc_id: DOC-04
version: "1.0.0"
status: draft
depends_on: ["DOC-02", "DOC-03"]
last_updated_by: "human:architect"
extension_tags: ["entities", "components", "data-models", "ecs"]
---

# 04_ENTITIES_AND_DATA_MODELS — Composable Schemas & Archetypes

> **[GUIDED PROMPT]:** Define all interactive objects, actors, projectiles, cards, tiles, or abstract nodes using a **Component-Composition** pattern (`CMP-*` composed into `ENT-*` archetypes). This translates cleanly into any engine architecture (ECS, Node composition in Godot, ActorComponents in Unreal/Unity, or plain TypeScript interfaces).

## 1. Component Schema Registry (`CMP-*`)

> **[GUIDED PROMPT]:** Define reusable data bags (`CMP-*`). Components hold pure state/data; logic lives in `SYS-*` (`03_MECHANICS_AND_SYSTEMS.md`).

| Component ID | Component Name | Processed By (`SYS-*`) | Data Schema (Fields : Type : Default) | Description |
| :--- | :--- | :--- | :--- | :--- |
| `CMP-01` | `TransformState` | `SYS-01`, `SYS-02` | `pos: vec2/vec3 (0,0)`, `rot: float (0.0)`, `scale: vec2 (1,1)` | Spatial coordinates and orientation in world or grid space. |
| `CMP-02` | `Kinematics` | `SYS-01` | `vel: vec2/vec3 (0,0)`, `mass: float (1.0)`, `drag: float (0.1)` | Velocity, mass, and damping properties for motion solvers. |
| `CMP-03` | `InteractableActor` | `SYS-02` | `state: enum ("IDLE"), cooldown_timer: float (0.0), faction: string ("NEUTRAL")` | State and action readiness for interactive entities. |

## 2. Entity Archetype Catalog (`ENT-*`)

| Entity ID | Archetype Name | Category (`Player\|Agent\|Prop\|Hazard\|Trigger\|Projectile\|Abstract`) | Attached Components (`CMP-*`) | Governing Systems (`SYS-*`) | Visual/Audio Asset Links (`AST-*`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ENT-01` | `[e.g., Player Rig]` | `Player` | `CMP-01`, `CMP-02`, `CMP-03` | `SYS-01`, `SYS-02` | `AST-01`, `AST-02` |
| `ENT-02` | `[e.g., Dynamic World Object]` | `Prop` | `CMP-01`, `CMP-02` | `SYS-01` | `AST-03` |
| `ENT-03` | `[e.g., Autonomous Threat / Hazard]` | `Hazard` | `CMP-01`, `CMP-02`, `CMP-03` | `SYS-01`, `SYS-02` | `AST-04` |

## 3. Archetype Data Payloads & Default Instantiation Specs

> **[GUIDED PROMPT]:** Provide exact serialized JSON/YAML templates for each `ENT-*` so coding agents can generate prefabs, entity factories, or database tables directly.

```yaml
entity_archetypes:
  ENT-01:
    name: "Player Rig"
    tags: ["player", "controllable", "persistent_in_stage"]
    lifecycle_states: ["SPAWNING", "ACTIVE", "DISABLED", "DESTROYED"]
    components:
      CMP-01:
        pos: [0.0, 0.0]
        rot: 0.0
        scale: [1.0, 1.0]
      CMP-02:
        vel: [0.0, 0.0]
        mass: 10.0
        drag: 0.15
      CMP-03:
        state: "ACTIVE"
        cooldown_timer: 0.0
        faction: "PLAYER"

  ENT-02:
    name: "Dynamic World Object"
    tags: ["prop", "physics_body", "interactable"]
    lifecycle_states: ["ACTIVE", "CAPTURED", "DESTROYED"]
    components:
      CMP-01:
        pos: [0.0, 0.0]
        rot: 0.0
        scale: [1.0, 1.0]
      CMP-02:
        vel: [0.0, 0.0]
        mass: 25.0
        drag: 0.05
```

## 4. Entity Lifecycle & State Transition Rules

| Entity ID | Initial State | Transition (`From -> To`) | Triggering Condition / System Event | Side Effects (Spawns, FX, Economy) |
| :--- | :--- | :--- | :--- | :--- |
| `ENT-01` | `SPAWNING` | `SPAWNING -> ACTIVE` | `Spawn timer (0.5s) elapsed in STATE-04` | `Enable ACT-* inputs; play FX-01` |
| `ENT-01` | `ACTIVE` | `ACTIVE -> DESTROYED` | `LOSS-01 predicate triggered` | `Disable inputs; trigger FX-02; transition to STATE-06` |
| `ENT-02` | `ACTIVE` | `ACTIVE -> CAPTURED` | `Enters delivery zone in WLD-01 via SYS-02` | `Award RES-01 via NODE-01; despawn entity` |

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 1 (Component Schema Registry):** Append new `CMP-XX` rows when a new or expanded `SYS-*` requires additional state fields.
- **Section 2 (Entity Archetype Catalog):** Append new `ENT-XX` rows up to the active milestone scope lock (`LCK-02` in `00_MASTER_INDEX.md`).
- **Section 3 (Archetype Data Payloads):** Append new `ENT-XX` YAML blocks matching the exact schema of their attached `CMP-*` components.
- **Section 4 (Entity Lifecycle):** Append state transition rows for each new `ENT-XX`.

### Invariants
- An `ENT-*` archetype may only attach `CMP-*` components that are registered in Section 1.
- Component schemas in Section 1 must contain pure serializable data types (primitives, vectors, enums, arrays of IDs)—never function pointers or unserializable runtime closures.
- Every `ENT-*` with a visual presence must reference at least one `AST-*` ID in `08_TECHNICAL_AND_ASSET_PIPELINE.md`.

### Agent Expansion Prompt Snippet
```text
Read 03_MECHANICS_AND_SYSTEMS.md and 04_ENTITIES_AND_DATA_MODELS.md. Design and append new entity archetypes (ENT-*) and any required data components (CMP-*) needed to make our systems playable. Provide complete default YAML payloads in Section 3 and lifecycle transition rules in Section 4, then sync all new IDs with 00_MASTER_INDEX.md.
```
