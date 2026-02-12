<!-- docs/STATE_MACHINE.md -->
# State Machine & Flow

## High-level State Machine
```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Playing: START

  Playing --> Playing: FLIP [selected=0]
  Playing --> Checking: FLIP [selected=1]

  Checking --> Playing: RESOLVE_MATCH
  Checking --> Locked: mismatchDetected (lock=true)
  Locked --> Playing: RESOLVE_MISMATCH (afterDelay, lock=false)

  Playing --> Cleared: allMatched
  Cleared --> Idle: RESET
