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
- `lock: boolean` — when true, ignore flips (prevents race conditions)
- `status: "idle" | "playing" | "cleared"`

## Invariants (must always hold)
- `selected.length <= 2`
- If `lock === true`, FLIP actions do not change state
- A `matched` card never returns to `faceDown`
- `status === "cleared"` => input ignored (or only RESET allowed)

## Actions (Core-level)
- `START({ size })`
- `FLIP({ cardId })`
- `RESOLVE_MATCH()` — marks selected as matched and clears selection
- `RESOLVE_MISMATCH()` — flips selected back and clears selection
- `RESET()`

> Note: UI should dispatch `FLIP`. App/controller decides when to dispatch RESOLVE_* actions (e.g., after a delay).
