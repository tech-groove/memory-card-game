<!-- docs/STATE_MACHINE.md -->
# State Machine & Flow

## High-level State Machine
```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Playing: START_WITH_DIFFICULTY

  Playing --> Playing: FLIP [selected=0]
  Playing --> Checking: FLIP [selected=1]

  Checking --> Playing: RESOLVE_MATCH (+baseScore + comboBonus)
  Checking --> Locked: mismatchDetected (lock=true)
  Locked --> Playing: RESOLVE_MISMATCH (afterDelayByDifficulty, -score, lock=false)
  Locked --> GameOver: RESOLVE_MISMATCH (moves >= maxMoves)
  Checking --> GameOver: RESOLVE_MATCH (moves >= maxMoves && notCleared)

  Playing --> Cleared: allMatched
  Cleared --> Playing: START_WITH_DIFFICULTY
  GameOver --> Playing: START_WITH_DIFFICULTY
  Playing --> Idle: RESET
  Cleared --> Idle: RESET
  GameOver --> Idle: RESET
```

## Interaction Notes
- Difficulty select triggers `START_WITH_DIFFICULTY` and restarts with preset deck size/rules.
- During `Locked`, all `FLIP` inputs are ignored.
- Match resolves immediately; mismatch resolves only after preset delay (animation window).
- Consecutive matches increase `combo`; combo affects score bonus.
- `RESET` always returns to `Idle` with empty board/state.
