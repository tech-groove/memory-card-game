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
   - No UI, no timers, no storage

2. **App (Use cases / Controller)**  
   - Orchestrates flows: timers, mismatch delay, difficulty, persistence  
   - Calls Core reducer and triggers follow-up actions after timeouts

3. **UI (Presentation / Renderer)**  
   - DOM rendering, event binding, accessibility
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
src/
core/
app/
ui/
main.ts
tests/
docs/


## Non-Functional Requirements
- Correctness: input lock during mismatch animation
- Performance: event delegation + minimal DOM updates
- Security: avoid unsafe HTML injection patterns; validate persisted data
- Testability: reducer + controller test coverage
