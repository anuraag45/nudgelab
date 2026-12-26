# Design: NudgeLab

## Shape

```
React (Vite)  --JSON-->  node:http server  -->  pure TypeScript engine
                               |                     ^
                               +--> eval scorer -----+
```

- The engine is a pure function `decide(profile, now)`. No clock, randomness or I/O, so every result is reproducible.
- The server is stateless. It holds the synthetic profiles. The browser sends back only a profile id, a time, settings and simulated reactions, all from a closed set of types. No free text crosses the trust boundary.
- Server has zero runtime dependencies. Node 24 runs the TypeScript directly.
- Static files are read into memory at start and served from that map, so request paths never reach the filesystem.

## Modules

| Path | Job |
|---|---|
| `src/engine/types.ts` | Data model |
| `src/engine/time.ts` | Local-time arithmetic |
| `src/engine/templates.ts` | All notification copy |
| `src/engine/decide.ts` | The policy in `docs/PRD.md` |
| `src/engine/baselines.ts` | Daily, capped neutral and engagement-driven comparators |
| `eval/holdout/`, `eval/review/` | Random holdout drawn after the rules were frozen; blinded sheets and their scorer |
| `src/engine/simulate.ts` | Multi-day runs |
| `src/data/profiles.ts` | Synthetic users |
| `eval/` | Rubric, scenarios, scorer, results |
| `server/` | HTTP, validation, rate limit, headers |
| `scripts/pdf.ts` | Case study to PDF |
| `src/web/` | Simulator and results views |

## API

| Route | Input | Output |
|---|---|---|
| `GET /api/profiles` | none | profiles |
| `POST /api/decide` | profile id, time, settings, events, reactions | decision from each approach |
| `POST /api/simulate` | same, plus how the person reacts | 14 days of delivered nudges from each approach |
| `GET /api/eval` | none | scores and per-scenario outcomes |
| `GET /api/health` | none | `{ok:true}` |

## Time

All times are the user's local time, written `YYYY-MM-DDTHH:MM` and computed as if UTC. Time zones and daylight saving are out of scope.
