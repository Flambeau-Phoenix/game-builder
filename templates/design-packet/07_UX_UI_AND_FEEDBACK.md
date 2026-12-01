---
doc_id: DOC-07
version: "1.0.0"
status: draft
depends_on: ["DOC-02", "DOC-03", "DOC-04", "DOC-05"]
last_updated_by: "human:architect"
extension_tags: ["ux", "ui", "hud", "feedback", "accessibility"]
---

# 07_UX_UI_AND_FEEDBACK — Interface Architecture, Telegraphing & Juice

> **[GUIDED PROMPT]:** Map every Global State (`STATE-*`) to a concrete UI View (`UI-*`), bind every player-visible Resource (`RES-*`) or Component state (`CMP-*`) to an on-screen or diegetic indicator, and define deterministic Sensory Feedback rules (`FX-*`) so the game feels responsive and readable.

## 1. Screen & HUD View Registry (`UI-*`)

| UI ID | View / Widget Name | Bound State (`STATE-*`) | Layer Type (`FullScreen\|HUD\|Modal\|Diegetic`) | Displayed Data (`RES-*` / `CMP-*`) | Interactive Controls & Target Transitions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `UI-01` | `Boot & Loading Splash` | `STATE-01` | `FullScreen` | `Asset loading progress (%)` | `Auto-advances to STATE-02 on completion` |
| `UI-02` | `Title & Main Menu` | `STATE-02` | `FullScreen` | `Working title, high score / meta status` | `[Start Session -> STATE-03]`, `[Settings Modal]` |
| `UI-03` | `Session / Loadout Setup` | `STATE-03` | `FullScreen` | `Unlocked MOD-* options, WLD-* preview` | `[Launch -> STATE-04]`, `[Back -> STATE-02]` |
| `UI-04` | `Primary Gameplay HUD` | `STATE-04` | `HUD + Diegetic` | `RES-01`, `RES-02`, `RES-03`, `CMP-03.cooldown` | `Non-blocking; listens for Pause input -> STATE-05` |
| `UI-05` | `Pause Overlay` | `STATE-05` | `Modal` | `Current stage stats, control map (ACT-*)` | `[Resume -> STATE-04]`, `[Abandon -> STATE-02]` |
| `UI-06` | `Post-Game Summary` | `STATE-06` | `FullScreen` | `Outcome (WIN/LOSS), RES-01 total, NODE-05` | `[Next/Retry -> STATE-03]`, `[Menu -> STATE-02]` |

## 2. HUD Spatial Layout & Diegetic Bindings (`UI-04`)

> **[GUIDED PROMPT]:** Specify where information lives on screen vs. attached directly to entities in world space (diegetic UI). Favor diegetic indicators near the player's focal point for time-critical resources (`PIL-02`).

```yaml
hud_layout_UI_04:
  reference_resolution: [1920, 1080]
  safe_margin_px: 32
  screen_anchors:
    top_left:
      widget: "Integrity & Status Bar"
      bound_data: "RES-02"
      color_role: "player_interactive (shifts to hazard_threat when < 25%)"
    top_center:
      widget: "Objective Quota & Stage Timer"
      bound_data: "RES-01 vs scaling_curves.stage_quota_target"
      color_role: "reward_resource"
    bottom_left:
      widget: "Action Input Prompts"
      bound_data: "ACT-01, ACT-02, ACT-03 bindings"
  diegetic_world_space_widgets:
    - widget: "Radial Action Fuel / Cooldown Arc"
      attached_to: "ENT-01"
      offset_world: [0.0, -1.2]
      bound_data: "RES-03 and CMP-03.cooldown_timer"
      visibility_rule: "Visible only when RES-03 < 100% or cooldown_timer > 0"
```

## 3. Sensory Feedback, Telegraphing & Juice Matrix (`FX-*`)

> **[GUIDED PROMPT]:** Every critical mechanical event (`ACT-*`, `NODE-*`, `BEAT-*`) must have a clear multi-sensory signature (Visual, Audio, Camera/Haptic) with exact durations so coding agents can implement procedural or asset-driven juice immediately.

| FX ID | Trigger Event (`SYS-*` / `NODE-*` / `BEAT-*`) | Visual / Particle Spec | Audio Spec (`AST-*` / Synth) | Camera / Time / Haptic Spec | Duration |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `FX-01` | `ACT-02 activated in SYS-02` | `Muzzle/origin flash + directional line trail (player_interactive color)` | `AST-05 (Crisp mechanical trigger snap)` | `Directional camera nudge (2px opposite vector)` | `120ms` |
| `FX-02` | `NODE-04 damage taken on ENT-01` | `Entity white flash (60ms) + spark burst (hazard_threat color)` | `AST-06 (Low-end impact crunch)` | `Hit-stop 40ms + Trauma screen shake (0.35 intensity)` | `250ms` |
| `FX-03` | `ENT-03 hazard telegraph (pre-attack)` | `Expanding high-contrast danger ring / vector line` | `AST-07 (Rising pitch charge tone)` | `None (must remain crystal clear to read)` | `600ms lead` |
| `FX-04` | `NODE-01 resource captured` | `Floating +Value text + particle arc into HUD top_center` | `AST-08 (Harmonic chime, pitch +5% per chain)` | `Subtle HUD widget scale pop (1.0 -> 1.25 -> 1.0)` | `300ms` |

## 4. Accessibility & Ergonomic Rules

- **Colorblind Safety:** All states encoded by color (`hazard_threat` vs `player_interactive`) must also be differentiated by shape/iconography (e.g., dashed/spiked outlines for hazards vs smooth solid outlines for friendly affordances).
- **Screen Shake & Flash Toggles:** Camera trauma (`FX-02`) and full-screen flashes must multiply by a user-configurable `screen_shake_scale (0.0 .. 1.0)` and `flash_intensity_scale (0.0 .. 1.0)`.
- **Input Remapping & Hold/Toggle:** All continuous inputs in `ACT-*` must support a user toggle option.

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 1 (Screen & HUD View Registry):** Append new `UI-XX` rows when new `STATE-XX` states or sub-modals are added.
- **Section 2 (HUD Spatial Layout):** Add new anchor widgets or `diegetic_world_space_widgets` entries when new `RES-*` resources are introduced.
- **Section 3 (Sensory Feedback Matrix):** Append new `FX-XX` rows for new system actions, status effects, or pacing beats.

### Invariants
- Every `STATE-*` in `02_CORE_LOOPS_AND_STATE.md` must map to at least one `UI-*` view in Section 1.
- Every player-facing `RES-*` in `05_ECONOMY_AND_PROGRESSION.md` must be bound to either a `screen_anchors` widget or a `diegetic_world_space_widgets` entry in Section 2.
- All hazardous actions by `ENT-*` threats must include a telegraph `FX-*` row with a lead time `>= 250ms` (for real-time games) or `>= 1 turn` (for turn-based games).

### Agent Expansion Prompt Snippet
```text
Read 02_CORE_LOOPS_AND_STATE.md, 05_ECONOMY_AND_PROGRESSION.md, and 07_UX_UI_AND_FEEDBACK.md. Ensure every STATE-* has a mapped UI-* view, every RES-* is bound in hud_layout_UI_04, and every core action/damage/reward event has a deterministic multi-sensory FX-* specification. Sync IDs with 00_MASTER_INDEX.md.
```
