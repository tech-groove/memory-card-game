import { reducer, getInitialState } from "../core/reducer.js";
import { areTwoSelectedMatching } from "../core/selectors.js";

export function createGameController({ delayMs = 800, schedule = setTimeout } = {}) {
  let state = getInitialState();
  let pendingTimeout = null;
  const listeners = new Set();

  function emit() {
    for (const listener of listeners) listener(state);
  }

  function dispatch(action) {
    state = reducer(state, action);
    emit();
  }

  function start(size, options) {
    if (pendingTimeout) {
      pendingTimeout.cancel?.();
      pendingTimeout = null;
    }
    dispatch({ type: "START", payload: { size, options } });
  }

  function reset() {
    if (pendingTimeout) {
      pendingTimeout.cancel?.();
      pendingTimeout = null;
    }
    dispatch({ type: "RESET" });
  }

  function flip(cardId) {
    const before = state;
    dispatch({ type: "FLIP", payload: { cardId } });

    if (before === state) return;
    if (state.selected.length !== 2) return;

    if (areTwoSelectedMatching(state)) {
      dispatch({ type: "RESOLVE_MATCH" });
      return;
    }

    dispatch({ type: "LOCK" });
    const timer = schedule(() => {
      dispatch({ type: "RESOLVE_MISMATCH" });
      pendingTimeout = null;
    }, delayMs);
    pendingTimeout = typeof timer === "object" && timer ? timer : null;
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(state);
    return () => listeners.delete(listener);
  }

  function getState() {
    return state;
  }

  return {
    start,
    reset,
    flip,
    subscribe,
    getState
  };
}
