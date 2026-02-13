import { reducer, getInitialState } from "../core/reducer.js";
import { areTwoSelectedMatching } from "../core/selectors.js";
import { DIFFICULTY_PRESETS, getDifficultyPreset } from "./difficulty.js";

function assertPositiveInteger(value, label) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${label}는 1 이상의 정수여야 합니다.`);
  }
}

function toCancelableTimer(rawTimer, clearSchedule) {
  if (typeof rawTimer === "object" && rawTimer && typeof rawTimer.cancel === "function") {
    return rawTimer;
  }
  return {
    cancel() {
      clearSchedule(rawTimer);
    }
  };
}

export function createGameController({
  delayMs = 800,
  matchScore = 100,
  mismatchPenalty = 15,
  schedule = setTimeout,
  clearSchedule = clearTimeout,
  difficultyPresets = DIFFICULTY_PRESETS
} = {}) {
  assertPositiveInteger(delayMs, "delayMs");
  assertPositiveInteger(matchScore, "matchScore");
  assertPositiveInteger(mismatchPenalty, "mismatchPenalty");

  let state = getInitialState();
  let pendingTimeout = null;
  let activeRules = {
    delayMs,
    matchScore,
    mismatchPenalty
  };
  const listeners = new Set();

  function emit() {
    for (const listener of listeners) listener(state);
  }

  function dispatch(action) {
    state = reducer(state, action);
    emit();
  }

  function start(size, options) {
    assertPositiveInteger(size, "size");
    if (pendingTimeout) {
      pendingTimeout.cancel();
      pendingTimeout = null;
    }
    const safeOptions = options ?? {};
    dispatch({
      type: "START",
      payload: {
        size,
        options: { seed: safeOptions.seed },
        difficulty: safeOptions.difficulty ?? "custom"
      }
    });
  }

  function startWithDifficulty(difficulty, options) {
    const preset = getDifficultyPreset(difficulty, difficultyPresets);
    activeRules = {
      delayMs: preset.mismatchDelayMs,
      matchScore: preset.matchScore,
      mismatchPenalty: preset.mismatchPenalty
    };
    start(preset.size, { ...(options ?? {}), difficulty });
  }

  function reset() {
    if (pendingTimeout) {
      pendingTimeout.cancel();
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
      dispatch({ type: "RESOLVE_MATCH", payload: { scoreDelta: activeRules.matchScore } });
      return;
    }

    dispatch({ type: "LOCK" });
    const rawTimer = schedule(() => {
      dispatch({ type: "RESOLVE_MISMATCH", payload: { scoreDelta: -activeRules.mismatchPenalty } });
      pendingTimeout = null;
    }, activeRules.delayMs);
    pendingTimeout = toCancelableTimer(rawTimer, clearSchedule);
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
    startWithDifficulty,
    reset,
    flip,
    subscribe,
    getState,
    getDifficultyPresets() {
      return difficultyPresets;
    }
  };
}
