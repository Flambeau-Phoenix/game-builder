---
doc_id: DOC-01
version: "1.0.0"
status: draft
depends_on: ["DOC-00"]
last_updated_by: "human:architect"
extension_tags: ["vision", "pillars", "non-goals", "aesthetics"]
---

# 01_VISION_AND_PILLARS — Creative Direction & Guardrails

> **[GUIDED PROMPT]:** Define the razor-sharp identity of the game. Every downstream mechanic (`SYS-*`), entity (`ENT-*`), and UI element (`UI-*`) must justify its existence by tracing back to at least one Design Pillar (`PIL-*`) and violating zero Non-Goals (`NG-*`). Omit deep lore or specific level layouts here—save those for `06_WORLD_LEVELS_AND_NARRATIVE.md`.

## 1. High Concept & Player Fantasy

- **Elevator Pitch:** `[2-3 sentences explaining what the player does, the core systemic twist, and why it feels compelling.]`
- **Target Player Experience (Emotional & Cognitive Profile):**
  - *Primary Emotion:* `[e.g., High-wire spatial tension, meditative flow, tactical mastery, chaotic slapstick]`
  - *Cognitive Load Profile:* `[e.g., Fast reflex + low memory | Turn-based calculation + high systemic foresight]`
- **Comparative Touchstones (Mechanical & Aesthetic):**
  - *Touchstone 1:* `[Game A]` — Borrow: `[Specific system/feel]` | Reject: `[Specific aspect not wanted]`
  - *Touchstone 2:* `[Game B]` — Borrow: `[Specific system/feel]` | Reject: `[Specific aspect not wanted]`

## 2. Core Design Pillars (`PIL-*`)

> **[GUIDED PROMPT]:** Limit to 3–4 pillars. A pillar is an actionable filter used to resolve design debates, not a generic adjective like "Fun" or "Polished".

| Pillar ID | Pillar Name | Core Mandate (What It Means) | Systemic Implication (How We Build It) | Litmus Test (How We Verify It) |
| :--- | :--- | :--- | :--- | :--- |
| `PIL-01` | `[e.g., Every Tool is a Vector]` | `[Every item or action alters physical momentum]` | `[All ACT-* actions apply force impulses]` | `[Can the player cross a gap using only utility actions?]` |
| `PIL-02` | `[e.g., Information is Visible]` | `[Zero hidden RNG or opaque stat checks]` | `[All enemy/world states telegraph on-screen via FX-*]` | `[Can a player predict the outcome before committing?]` |
| `PIL-03` | `[e.g., Compact Session Arc]` | `[Complete emotional arc in under 15 minutes]` | `[No meta-grinding required to win a run]` | `[Does a full session conclude within 15m?]` |

## 3. Explicit Non-Goals (`NG-*`)

> **[GUIDED PROMPT]:** Explicitly state what this game is **NOT**. AI agents use `NG-*` entries as hard negative constraints so they do not hallucinate unwanted features.

| Non-Goal ID | Excluded Feature / Pattern | Rationale (Why We Reject It) | Guarded Pillar |
| :--- | :--- | :--- | :--- |
| `NG-01` | `[e.g., No Persistent Inventory Management]` | `[Slows down pacing and distracts from immediate spatial problem-solving]` | `PIL-01`, `PIL-03` |
| `NG-02` | `[e.g., No Procedural Text Dialogue Trees]` | `[Story is communicated strictly through environmental state and short radio barks]` | `PIL-02`, `PIL-03` |
| `NG-03` | `[e.g., No Vertical Stat Inflation (+5% Damage)]` | `[All progression must be horizontal/behavioral rather than numerical scaling]` | `PIL-01`, `PIL-02` |

## 4. Sensory & Aesthetic Direction

### 4.1 Visual Direction & Readability Hierarchy
```yaml
visual_direction:
  art_style: "[e.g., High-contrast vector industrial, crisp 1-bit pixel art, low-poly flat-shaded isometric]"
  camera_framing: "[e.g., Fixed orthographic zoom with dynamic look-ahead]"
  color_palette_roles:
    background_neutral: "#12161F" # Low-saturation, low-contrast backdrop
    structural_world: "#3A4454"   # Solid obstacles and terrain boundaries
    player_interactive: "#00F5D4" # High-visibility player and ally affordances
    hazard_threat: "#FF2A85"      # Immediate danger, damage zones, or antagonistic forces
    reward_resource: "#FEE440"    # Collectible resources, objectives, or positive triggers
  readability_rule: "Foreground threats (hazard_threat) and player affordances (player_interactive) must maintain >= 7:1 contrast ratio against background_neutral at all times."
```

### 4.2 Audio & Acoustic Direction
```yaml
audio_direction:
  sonic_palette: "[e.g., Analog synth pulses, tactile mechanical clicks, muffled vacuum resonance]"
  music_behavior: "[e.g., Adaptive stem layering tied directly to Global Game State (STATE-*) or threat intensity]"
  mix_priority_hierarchy:
    1: "Immediate Hazard Telegraphs & Player Action Confirmations"
    2: "Systemic State Transitions & Resource Pickups"
    3: "Ambient World Bed & Adaptive Music Stems"
```

## Expansion Hooks & Agent Directives

### Allowed Extension Points
- **Section 2 (Core Design Pillars):** Append up to a maximum of 5 total `PIL-*` rows if a major scope expansion occurs.
- **Section 3 (Explicit Non-Goals):** Append new `NG-*` rows whenever a design review rejects a proposed mechanic or trope.
- **Section 4 (Sensory Direction):** Add sub-palettes (e.g., biome-specific overrides) as YAML keys under `color_palette_roles` without removing the 5 core functional color roles.

### Invariants
- Existing `PIL-*` meanings must never be inverted during an expansion pass.
- No downstream system (`SYS-*`) or entity (`ENT-*`) may violate an active `NG-*` rule.
- The 5 functional `color_palette_roles` must always exist so `07_UX_UI_AND_FEEDBACK.md` and `08_TECHNICAL_AND_ASSET_PIPELINE.md` can reference them deterministically.

### Agent Expansion Prompt Snippet
```text
Read 00_MASTER_INDEX.md and 01_VISION_AND_PILLARS.md. Based on the project logline and working title, populate or refine the Core Design Pillars (PIL-*), Explicit Non-Goals (NG-*), and Sensory Direction YAML blocks so they are actionable, testable, and genre-appropriate. Sync any new IDs with 00_MASTER_INDEX.md.
```
