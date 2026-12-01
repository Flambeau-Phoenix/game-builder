---
name: platformer
description: Design advice for platformer games.
---

# Platformer (2D/3D)

## Core loop
Traverse levels -> collect -> defeat enemies -> reach goal.

## Required systems
- Physics (jump, gravity, coyote time)
- Level/chunk layout
- Item forge (collectibles)
- Action door (pickup, checkpoint)

## Tuning advice
- Coyote time 0.1s, jump buffer 0.1s.
- Variable jump height.
- Readable silhouettes.

## Pitfalls
- Unforgiving hitboxes.
- No checkpointing.

## References
Celeste, Super Mario Odyssey, Hollow Knight.