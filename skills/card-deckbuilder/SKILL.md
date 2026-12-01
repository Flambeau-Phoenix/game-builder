---
name: card-deckbuilder
description: Design advice for card/deckbuilder games.
---

# Card / Deckbuilder

## Core loop
Draw -> play cards -> resolve -> build deck.

## Required systems
- Card item forge (effects, costs)
- Balance model (damage/defense)
- RNG (shuffles via Mulberry32)
- Codex (card glossary)

## Tuning advice
- Clear card text.
- Deterministic shuffles.
- Synergy visibility.

## Pitfalls
- Dead draws.
- Opaque interactions.

## References
Slay the Spire, Hearthstone, Marvel Snap.