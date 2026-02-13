<!-- docs/ARCHITECTURE.md -->
# Memory Card Game Architecture (Web-first, App-ready)

## Goal
Build a memory card matching game with:
- Clean separation of game rules and UI
- Deterministic, testable core logic
- Safe handling of rapid inputs (no race conditions)
- Extensible features (difficulty, scoring, themes, persistence)

## Recommended Architecture
**3-layer structure**
1. **Core (Domain / Engine)**  
   - Pure logic: state, actions, reducer, deck creation, shuffle, selectors
   - Scoring boundaries (`score >= 0`) and card-state invariants
   - No UI, no timers, no storage

2. **App (Use cases / Controller)**  
   - Orchestrates flows: timers, mismatch delay, difficulty presets, scoring/combos/max-moves policy
   - Calls Core reducer and triggers follow-up actions after timeouts (`LOCK` -> `RESOLVE_MISMATCH`)

3. **UI (Presentation / Renderer)**  
   - DOM rendering, event binding, accessibility
   - Difficulty selector + board rendering (original SVG card art)
   - Card flip / return animations
   - Combo feedback (`Combo xN!`) and result modal (`승리/게임 오버`)
   - SFX playback with ON/OFF toggle
   - Converts UI events to App actions

### Why this architecture
- Core is portable: Web -> Mobile App -> Desktop App without rewriting rules
- App layer isolates side-effects (time, storage) from deterministic logic
- UI stays dumb: render from state, dispatch actions

## Platform Considerations (If building as an App)
Core stays the same. Changes are isolated to adapters:
- **UI Adapter**: DOM -> React Native / Flutter / Native UI
- **Storage Adapter**: localStorage -> AsyncStorage/UserDefaults/SQLite
- **Lifecycle Adapter**: handle background/foreground transitions (pause/resume timers)

## Folder Layout (Web-first)
```
src/
  core/
  app/
  ui/
  main.js
  styles.css
  server.js
tests/
docs/
```


## Non-Functional Requirements
- Correctness: input lock during mismatch animation
- Performance: event delegation + avoid heavy work in render hot path
- Security:
  - avoid unsafe HTML injection patterns (`innerHTML` with user input)
  - validate external input (difficulty names, deck size)
  - avoid remote media dependencies for card assets (local deterministic SVG generation)
  - prevent static server path traversal
- Testability: reducer + controller + UI helper coverage
