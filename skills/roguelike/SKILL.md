---
name: roguelike
description: "Design advice for roguelike/roguelite games: core loop, systems, tuning, pitfalls, references."
---

# Roguelike / Roguelite

## Core loop
Enter run -> fight/loot -> die or extract -> meta progression -> repeat.

## Required systems
- Procedural generation (seeds via Mulberry32)
- Item forge (rarity, affixes)
- Balance table (TTK/TTD)
- Action door (combat, inventory, quest)
- Codex (discovery)

## Tuning advice
- Keep runs 15-45 minutes.
- Pity timer for rare drops.
- Soft caps on stats.

## Pitfalls
- Unbounded exponential growth.
- No recovery from bad RNG.

## References
Hades, Slay the Spire, Dead Cells, Enter the Gungeon.