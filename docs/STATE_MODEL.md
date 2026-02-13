<!-- docs/STATE_MODEL.md -->
# State Model & Invariants

## Card Model
- `id: string` — unique per card instance
- `pairId: string` — same for matching pairs
- `state: "faceDown" | "faceUp" | "matched"`

## GameState Model (suggested)
- `deck: Card[]`
- `selected: string[]` — list of currently face-up (unresolved) card ids (0..2)
- `moves: number`
- `score: number` — current score (never below 0)
- `lock: boolean` — when true, ignore flips (prevents race conditions)
- `status: "idle" | "playing" | "cleared"`
- `difficulty: "easy" | "normal" | "hard" | "custom"`

## Invariants (must always hold)
- `selected.length <= 2`
- If `lock === true`, FLIP actions do not change state
- A `matched` card never returns to `faceDown`
- `status === "cleared"` => input ignored (or only RESET allowed)
- `score >= 0`

## Actions (Core-level)
- `START({ size, difficulty, options? })`
- `FLIP({ cardId })`
- `LOCK()` — prevents additional FLIP while mismatch animation is running
- `RESOLVE_MATCH({ scoreDelta })` — marks selected as matched, clears selection, increases moves and score
- `RESOLVE_MISMATCH({ scoreDelta })` — flips selected back, clears selection, increases moves and applies penalty
- `RESET()`

## App-level Rule Presets
- `easy`: `size=8`, `delay=900ms`, `+120 / -10`
- `normal`: `size=16`, `delay=800ms`, `+100 / -15`
- `hard`: `size=24`, `delay=650ms`, `+90 / -25`

> Note: UI dispatches `FLIP` and difficulty changes. App/controller decides when to dispatch `LOCK` / `RESOLVE_*` actions (immediate match vs delayed mismatch).
