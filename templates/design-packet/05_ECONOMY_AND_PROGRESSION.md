---
doc_id: DOC-05
version: "1.0.0"
status: draft
depends_on: ["DOC-02", "DOC-03", "DOC-04"]
last_updated_by: "human:architect"
extension_tags: ["economy", "resources", "progression", "scaling"]
---

# 05_ECONOMY_AND_PROGRESSION — Resource Graphs, Pacing & Scaling

> **[GUIDED PROMPT]:** This module models **all numerical and structural flows** as an abstract Resource Graph (`RES-*` flowing through `NODE-*` Sources, Pools, Converters, Sinks, and Gates). This applies universally: in a pure action/arcade game, `RES-*` might be Time, Combo Multiplier, and Stamina; in a strategy/RPG game, `RES-*` might be Gold, Mana, and Tech Points. If there is no cross-session meta-progression, set `Persistence Scope` to `Session-Only`.

## 1. Resource & Metric Registry (`RES-*`)

| Resource ID | Name | Role (`Vital\|ActionFuel\|Currency\|Score\|Timer\|MetaUnlock`) | Bounds (`Min .. Max`) | Initial Value | Persistence Scope (`Tick\|Stage\|Run\|Permanent`) | Governing UI (`UI-*`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `RES-01` | `[e.g., Primary Objective Quota / Score]` | `Currency / Score` | `0 .. 999999` | `0` | `Run` | `UI-04` |
| `RES-02` | `[e.g., Hull Integrity / Stability]` | `Vital` | `0 .. 100` | `100` | `Run` | `UI-04` |
| `RES-03` | `[e.g., Action Energy / Heat]` | `ActionFuel` | `0 .. 100` | `100` | `Stage` | `UI-04` |

## 2. Economy Flow Graph (`NODE-*`: Sources, Converters, Sinks, Gates)

> **[GUIDED PROMPT]:** Every resource (`RES-*`) must have at least one Source (or initial grant) and at least one Sink, Decay, or Gate condition so the economy never deadlocks or inflates infinitely without purpose.

| Node ID | Node Type (`Source\|Converter\|Sink\|Gate`) | Triggering System / Event (`SYS-*` / `ENT-*`) | Input Cost / Drain (`RES-*`) | Output Grant / Effect (`RES-*` / Unlock) | Formula / Rate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `NODE-01` | `Source` | `ENT-02 captured via SYS-02` | `None` | `+RES-01` | `grant = base_value * (1.0 + stage_index * 0.25)` |
| `NODE-02` | `Sink` | `ACT-03 activated in SYS-02` | `-25 RES-03` | `Execute utility impulse` | `Instantaneous deduction on activation` |
| `NODE-03` | `Source` | `Passive regeneration in SYS-02` | `None` | `+RES-03` | `regen = 15.0 * dt (after 1.0s inactivity delay)` |
| `NODE-04` | `Sink` | `Hazard collision on ENT-01` | `-RES-02` | `Trigger LOSS-01 if RES-02 <= 0` | `damage = clamp(impact_speed * 2.5, 5, 50)` |
| `NODE-05` | `Converter` | `Post-stage intermission` | `-100 RES-01` | `+25 RES-02 (Repair) OR Unlock Mod` | `1:1 fixed exchange or escalating cost` |

## 3. Progression & Difficulty Scaling Curves

> **[GUIDED PROMPT]:** Define the mathematical functions governing how challenge, pacing, or unlock costs scale over time, stage index, or player skill. Remember `NG-*` constraints (e.g., if `NG-03` forbids vertical stat inflation, scale complexity/hazard density rather than raw HP sponges).

```yaml
scaling_curves:
  stage_quota_target:
    target_resource: "RES-01"
    independent_variable: "stage_index (n >= 1)"
    formula: "round(100 * pow(n, 1.35))"
    sample_values:
      stage_1: 100
      stage_3: 441
      stage_5: 879
      stage_10: 2238
  hazard_spawn_budget:
    target_system: "World Spawner (WLD-*)"
    independent_variable: "elapsed_stage_seconds (t) and stage_index (n)"
    formula: "base_budget(n) + floor(t / 30.0) * 2.0"
    cap: 25.0
```

## 4. Horizontal Unlocks / Loadout Modifiers (Optional)

> **[GUIDED PROMPT]:** Omit or leave empty if the game has a fixed ruleset (e.g., arcade/puzzle). Otherwise, list behavioral modifiers, tools, or upgrades unlocked via `NODE-*` converters.

| Unlock ID | Name | Unlock Gate (`NODE-*` / `RES-*`) | Target System / Entity (`SYS-*` / `ENT-*`) | Behavioral Modification (Exact Parameter Delta) |
| :--- | :--- | :--- | :--- | :--- |
| `MOD-01` | `[e.g., High-Tension Spool]` | `NODE-05 (150 RES-01)` | `SYS-02`, `ENT-01` | `Increases tuning_SYS_02.effective_range by +40%, increases ACT-03 cost by +10 RES-03.` |

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 1 (Resource Registry):** Append new `RES-XX` rows for new currencies, meters, or scoring metrics.
- **Section 2 (Economy Flow Graph):** Append new `NODE-XX` rows to introduce new Sources, Sinks, Converters, or Gates.
- **Section 3 (Scaling Curves):** Append new YAML curve definitions under `scaling_curves`.
- **Section 4 (Horizontal Unlocks):** Append new `MOD-XX` rows that modify exposed `tuning_SYS_*` parameters or `CMP-*` defaults.

### Invariants
- **No Orphan Resources:** Every `RES-*` declared in Section 1 must appear in at least one `NODE-*` row in Section 2 or one `WIN-*/LOSS-*` predicate in `02_CORE_LOOPS_AND_STATE.md`.
- **Explicit Bounds:** Every `RES-*` must define deterministic `Min .. Max` clamping bounds to prevent overflow/underflow bugs.
- All `MOD-*` unlocks must respect `NG-*` non-goals in `01_VISION_AND_PILLARS.md`.

### Agent Expansion Prompt Snippet
```text
Read 03_MECHANICS_AND_SYSTEMS.md, 04_ENTITIES_AND_DATA_MODELS.md, and 05_ECONOMY_AND_PROGRESSION.md. Verify that every resource (RES-*) has balanced Sources and Sinks (NODE-*), expand the scaling_curves YAML with concrete mathematical formulas, and add 3 horizontal modifiers (MOD-*) that alter tuning_SYS_* parameters without violating NG-* rules. Sync IDs with 00_MASTER_INDEX.md.
```
