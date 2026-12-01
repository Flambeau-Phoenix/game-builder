# ID Taxonomy

Prefix-typed IDs for design elements. Regex: `^(PIL|NG|LOOP|STATE|WIN|LOSS|SYS|ACT|ENT|CMP|RES|NODE|MOD|WLD|BEAT|UI|FX|AST|LCK)-[0-9]{2,3}$`.

| Prefix | Domain | Home doc |
|---|---|---|
| PIL | Design pillars | 01 |
| NG | Non-goals | 01 |
| LOOP | Gameplay loops | 02 |
| STATE | Global FSM states | 02 |
| WIN / LOSS | Terminal predicates | 02 |
| SYS | Systems | 03 |
| ACT | Abstract input actions | 03 |
| ENT | Entity archetypes | 04 |
| CMP | Data components | 04 |
| RES | Resources/metrics | 05 |
| NODE | Economy flow nodes | 05 |
| MOD | Horizontal unlocks/modifiers | 05 |
| WLD | World/level units | 06 |
| BEAT | Pacing/narrative beats | 06 |
| UI | Screens/HUD widgets | 07 |
| FX | Sensory feedback rules | 07 |
| AST | Asset specs | 08 |
| LCK | Scope locks | 00 |
| DOC | Document IDs | frontmatter |

Rules: never delete or renumber an ID. Mark retired IDs [DEPRECATED]. High-water marks only ever increase.