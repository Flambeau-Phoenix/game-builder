---
doc_id: DOC-02
version: "1.0.0"
status: draft
depends_on: ["DOC-01"]
last_updated_by: "human:architect"
extension_tags: ["loops", "state-machine", "session-flow"]
---

# 02_CORE_LOOPS_AND_STATE — Gameplay Loops & Global State Architecture

> **[GUIDED PROMPT]:** Define the temporal rhythm of the game (Micro, Meso, Macro loops) and the deterministic Global Finite State Machine (`STATE-*`) that governs the application lifecycle. Omit single-session or meta-progression loops if the game is a pure arcade or single-screen puzzle experience (mark omitted tiers as `N/A` in the table).

## 1. Multi-Tier Gameplay Loops (`LOOP-*`)

| Loop ID | Tier & Cadence | Governing Pillar(s) | Trigger / Entry | Player Action Sequence | Feedback / Resolution | Retention / Exit Hook |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `LOOP-01` | **Micro Loop** (`[0.5s – 15s]`) | `PIL-01`, `PIL-02` | `[Immediate spatial/tactical stimulus]` | `[Observe state -> Execute input action -> Manage immediate cost/cooldown]` | `[Sensory telegraph + state delta]` | `[Immediate setup for next micro-action]` |
| `LOOP-02` | **Meso Loop** (`[1m – 15m]`) | `PIL-02`, `PIL-03` | `[Enter stage/encounter/round]` | `[Navigate objective -> Overcome escalating constraints -> Extract/Clear]` | `[Stage summary / resource payout]` | `[Spend/configure before next stage]` |
| `LOOP-03` | **Macro Loop** (`[15m+ / Meta]`) | `PIL-03` | `[Session or Run completion]` | `[Evaluate unlocked options -> Select new loadout/modifier -> Start new run]` | `[New systemic combinations unlocked]` | `[Mastery goal or new world tier]` |

## 2. Global Game State Machine (`STATE-*`)

> **[GUIDED PROMPT]:** Every screen (`UI-*`) and system (`SYS-*`) activates or pauses based on which `STATE-*` is currently active. Ensure every state has at least one valid outgoing transition (except terminal exit).

```text
[STATE-01: BOOT_INIT] ──► [STATE-02: MAIN_MENU] ──► [STATE-03: SESSION_SETUP]
                                 ▲                            │
                                 │                            ▼
                         [STATE-06: POST_GAME] ◄─── [STATE-04: ACTIVE_GAMEPLAY]
                                                              │ ▲
                                                              ▼ │
                                                    [STATE-05: PAUSED_OVERLAY]
```

| State ID | State Name | Active Systems (`SYS-*`) | Active UI View (`UI-*`) | Valid Transitions Out (`Target State : Condition`) | Time Scale / Simulation Mode |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `STATE-01` | `BOOT_INIT` | `None (Asset/Save Load)` | `UI-01` | `STATE-02 : Assets & config loaded` | `0.0 (Suspended)` |
| `STATE-02` | `MAIN_MENU` | `None` | `UI-02` | `STATE-03 : Start selected` | `0.0 (Suspended)` |
| `STATE-03` | `SESSION_SETUP` | `SYS-01 (Init only)` | `UI-03` | `STATE-04 : Ready confirmed`, `STATE-02 : Cancel` | `0.0 (Suspended)` |
| `STATE-04` | `ACTIVE_GAMEPLAY` | `All Gameplay SYS-*` | `UI-04` | `STATE-05 : Pause input`, `STATE-06 : Terminal condition met` | `1.0 (Real-time or Turn-Tick)` |
| `STATE-05` | `PAUSED_OVERLAY` | `None (Input listener only)` | `UI-05` | `STATE-04 : Resume`, `STATE-02 : Abandon session` | `0.0 (Frozen)` |
| `STATE-06` | `POST_GAME` | `Economy/Save commit` | `UI-06` | `STATE-03 : Play Again`, `STATE-02 : Return to Menu` | `0.0 (Suspended)` |

## 3. Session Lifecycle & Terminal Conditions

> **[GUIDED PROMPT]:** Define the exact mathematical or logical predicates that end an `ACTIVE_GAMEPLAY` (`STATE-04`) session or advance the player to the next stage. If the game is endless or sandbox-based, define the high-score or user-initiated exit condition.

```yaml
terminal_conditions:
  victory_predicates:
    - id: "WIN-01"
      condition: "[e.g., Primary Objective Resource RES-01 >= Target Quota AND Player Entity ENT-01 inside Extraction Zone WLD-02]"
      next_state: "STATE-06"
      outcome_tag: "VICTORY_EXTRACTED"
  failure_predicates:
    - id: "LOSS-01"
      condition: "[e.g., Integrity Resource RES-02 <= 0 OR Session Timer RES-03 <= 0]"
      next_state: "STATE-06"
      outcome_tag: "FAILURE_DEPLETED"
  persistence_rules:
    save_trigger: "[e.g., On transition into STATE-06 or at WLD-* checkpoint boundaries]"
    saved_state_scope: "[e.g., Meta-resources and unlocks only; active session state is ephemeral]"
```

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 1 (Gameplay Loops):** Append sub-loops (e.g., `LOOP-04` for a tactical sub-phase or crafting phase) if required by new systems.
- **Section 2 (Global Game State Machine):** Append new `STATE-XX` rows for distinct modal phases (e.g., `STATE-07: SHOP_INTERMISSION` or `STATE-08: CUTSCENE_DIALOGUE`) and wire their transitions into `STATE-04` or `STATE-06`.
- **Section 3 (Terminal Conditions):** Append additional `WIN-XX` or `LOSS-XX` predicates under `terminal_conditions`.

### Invariants
- Every `STATE-*` (except a dedicated application-quit terminal state) must have at least one valid incoming and one valid outgoing transition.
- `STATE-04` (`ACTIVE_GAMEPLAY`) must always remain the primary gameplay state ID so downstream systems (`SYS-*`) can bind to it reliably.

### Agent Expansion Prompt Snippet
```text
Read 01_VISION_AND_PILLARS.md and 02_CORE_LOOPS_AND_STATE.md. Flesh out the Micro, Meso, and Macro loops (LOOP-*) to fulfill all PIL-* pillars, verify that the Global Game State Machine (STATE-*) covers the complete session flow, and define exact mathematical predicates for WIN-* and LOSS-* conditions. Sync IDs with 00_MASTER_INDEX.md.
```
