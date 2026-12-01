---
doc_id: DOC-03
version: "1.0.0"
status: draft
depends_on: ["DOC-01", "DOC-02"]
last_updated_by: "human:architect"
extension_tags: ["mechanics", "systems", "inputs", "tuning"]
---

# 03_MECHANICS_AND_SYSTEMS — Modular System Registry & Rules

> **[GUIDED PROMPT]:** This document is the mechanical blueprint of the game. Every mechanic is defined as an isolated, composable System (`SYS-*`) that processes specific Components (`CMP-*`) and responds to abstract Actions (`ACT-*`). Do not hardcode specific entity stats here—define the systemic rules, mathematical formulas, edge cases, and exposed tuning parameters.

## 1. Abstract Input & Action Mapping (`ACT-*`)

> **[GUIDED PROMPT]:** Map player intent or AI/system triggers to device-agnostic Action IDs (`ACT-*`). If the game is turn-based, pointer-driven, or idle, map cursor/selection verbs instead of directional movement.

| Action ID | Action Name | Input Type (`Digital\|Axis1D\|Axis2D\|Vector\|Pointer`) | Default Bindings (KBM / Gamepad / Touch) | Governing System (`SYS-*`) | Preconditions / Cooldowns |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ACT-01` | `PRIMARY_MOVE` | `Axis2D` | `WASD / Left Stick / Virtual Joystick` | `SYS-01` | `Active in STATE-04; Entity not immobilized` |
| `ACT-02` | `PRIMARY_ACTION` | `Digital + Vector` | `LMB / Right Trigger / Tap Target` | `SYS-02` | `Active in STATE-04; Cooldown <= 0` |
| `ACT-03` | `SECONDARY_UTILITY` | `Digital` | `Space / South Button / Secondary Button` | `SYS-02` | `Active in STATE-04; Resource RES-01 >= cost` |

## 2. System Registry (`SYS-*`)

| System ID | System Name | Pillar Link (`PIL-*`) | Loop Link (`LOOP-*`) | Tick Domain (`FixedPhysics\|Frame\|Turn\|Event`) | Required Components (`CMP-*`) | Priority Order |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SYS-01` | `[e.g., Locomotion & Spatial Solver]` | `PIL-01` | `LOOP-01` | `FixedPhysics (60Hz)` | `CMP-01`, `CMP-02` | `10` |
| `SYS-02` | `[e.g., Primary Interaction & Force Transfer]` | `PIL-01`, `PIL-02` | `LOOP-01`, `LOOP-02` | `FixedPhysics (60Hz)` | `CMP-01`, `CMP-03` | `20` |

## 3. Detailed System Specifications

### 3.1 `SYS-01`: `[System Name]`
- **Purpose & Intent:** `[Concise description of what this system computes and why it supports its linked pillar.]`
- **Inputs & Triggers:** Processes `ACT-01` on any entity possessing `CMP-01` and `CMP-02` during `STATE-04`.
- **Core Algorithmic Rules & Formulas:**
  1. `[Step 1: e.g., Read input vector I from ACT-01 and clamp magnitude to 1.0.]`
  2. `[Step 2: e.g., Compute target velocity V_target = I * max_speed.]`
  3. `[Step 3: e.g., Apply acceleration/damping formula: V_next = lerp(V_current, V_target, 1 - exp(-accel_rate * dt)).]`
- **Edge Cases & Conflict Resolution:**
  - *Simultaneous Opposing Inputs:* `[e.g., Cancel vector to (0,0); apply passive braking damping.]`
  - *Boundary / Collision Contact:* `[e.g., Project velocity vector along surface tangent; emit collision event if impact speed > threshold.]`
- **Exposed Tuning Parameters:**
```yaml
tuning_SYS_01:
  max_speed:
    type: "float"
    default: 8.0
    min: 1.0
    max: 30.0
    unit: "world_units_per_sec"
    description: "Top linear speed under standard thrust/movement."
  accel_rate:
    type: "float"
    default: 12.0
    min: 0.5
    max: 50.0
    unit: "per_sec"
    description: "Responsiveness coefficient for reaching target velocity."
```

### 3.2 `SYS-02`: `[System Name]`
- **Purpose & Intent:** `[Concise description of system behavior.]`
- **Inputs & Triggers:** Triggered by `ACT-02` or `ACT-03` on entities with `CMP-01` and `CMP-03`.
- **Core Algorithmic Rules & Formulas:**
  1. `[Step 1: Validate precondition and deduct resource/start cooldown.]`
  2. `[Step 2: Execute spatial query / raycast / state mutation.]`
  3. `[Step 3: Emit feedback event FX-01 and apply state delta to target entity.]`
- **Edge Cases & Conflict Resolution:**
  - *Invalid/Out-of-Range Target:* `[e.g., Play dry-fire feedback FX-02; do not consume resource.]`
- **Exposed Tuning Parameters:**
```yaml
tuning_SYS_02:
  effective_range:
    type: "float"
    default: 10.0
    min: 0.5
    max: 100.0
    unit: "world_units"
    description: "Maximum interaction distance."
  cooldown_sec:
    type: "float"
    default: 0.5
    min: 0.05
    max: 10.0
    unit: "seconds"
    description: "Minimum delay between consecutive activations."
```

## 4. System Interaction Matrix (`SYS-* x SYS-*`)

> **[GUIDED PROMPT]:** Document emergent interactions where the output of Row System alters the behavior of Column System. Leave cells as `—` if systems are orthogonal.

| Source \ Target | `SYS-01` | `SYS-02` |
| :--- | :--- | :--- |
| **`SYS-01`** | *Self: Collision clamping* | Velocity from `SYS-01` adds momentum bonus to `SYS-02` impulse. |
| **`SYS-02`** | Recoil/tether force from `SYS-02` injects external impulse into `SYS-01` velocity. | *Self: Cooldown lock* |

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 1 (Action Mapping):** Append new `ACT-XX` rows when adding new player or systemic verbs.
- **Section 2 (System Registry):** Append new `SYS-XX` rows with an explicit `Priority Order` integer so execution order remains deterministic.
- **Section 3 (Detailed System Specifications):** Append new `### 3.X SYS-XX: [Name]` subsections following the exact 5-part template (Purpose, Inputs, Rules, Edge Cases, YAML Tuning block).
- **Section 4 (System Interaction Matrix):** Add a new row and column for every newly registered `SYS-XX`.

### Invariants
- Every `SYS-*` must link to at least one `PIL-*` and one `LOOP-*`, and must not violate any `NG-*` in `01_VISION_AND_PILLARS.md`.
- Every `SYS-*` must have a unique `Priority Order` integer within its `Tick Domain` to prevent non-deterministic race conditions.
- All magic numbers in algorithmic rules must be parameterized inside the `tuning_SYS_XX` YAML block.

### Agent Expansion Prompt Snippet
```text
Read 00_MASTER_INDEX.md, 01_VISION_AND_PILLARS.md, 02_CORE_LOOPS_AND_STATE.md, and 03_MECHANICS_AND_SYSTEMS.md. Design and append a new system [SYS-XX: Name] that reinforces [PIL-XX] and operates within [LOOP-XX]. Include any required ACT-* bindings, step-by-step deterministic formulas, edge cases, a tuning_SYS_XX YAML block, and update the System Interaction Matrix and 00_MASTER_INDEX.md.
```
