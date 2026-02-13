import test from "node:test";
import assert from "node:assert/strict";

import { reducer, getInitialState } from "../src/core/reducer.js";
import { createDeck } from "../src/core/deck.js";

function baseState(overrides = {}) {
  return {
    deck: [],
    selected: [],
    moves: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    maxMoves: null,
    lock: false,
    status: "playing",
    difficulty: "normal",
    ...overrides
  };
}

test("createDeck: size 검증", () => {
  assert.throws(() => createDeck(3), /짝수/);
  assert.throws(() => createDeck(0), /짝수/);
  assert.throws(() => createDeck(54), /짝수/);
});

test("START: 초기 게임 상태(score/combo/maxMoves 포함)를 만든다", () => {
  const state = reducer(getInitialState(), {
    type: "START",
    payload: { size: 4, options: { seed: 1 }, difficulty: "easy", maxMoves: 12 }
  });

  assert.equal(state.deck.length, 4);
  assert.equal(state.selected.length, 0);
  assert.equal(state.moves, 0);
  assert.equal(state.score, 0);
  assert.equal(state.combo, 0);
  assert.equal(state.bestCombo, 0);
  assert.equal(state.maxMoves, 12);
  assert.equal(state.status, "playing");
  assert.equal(state.lock, false);
  assert.equal(state.difficulty, "easy");
});

test("FLIP: lock 상태에서는 입력을 무시한다", () => {
  let state = reducer(getInitialState(), {
    type: "START",
    payload: { size: 4, options: { seed: 2 } }
  });
  state = { ...state, lock: true };
  const cardId = state.deck[0].id;

  const next = reducer(state, { type: "FLIP", payload: { cardId } });
  assert.deepEqual(next, state);
});

test("RESOLVE_MATCH: 매칭 성공 시 combo/bestCombo/점수/moves를 갱신", () => {
  const state = baseState({
    deck: [
      { id: "a", pairId: "p1", state: "faceUp" },
      { id: "b", pairId: "p1", state: "faceUp" },
      { id: "c", pairId: "p2", state: "faceDown" },
      { id: "d", pairId: "p2", state: "faceDown" }
    ],
    selected: ["a", "b"],
    score: 20,
    combo: 1,
    bestCombo: 1
  });

  const next = reducer(state, { type: "RESOLVE_MATCH", payload: { scoreDelta: 80 } });

  assert.equal(next.deck[0].state, "matched");
  assert.equal(next.deck[1].state, "matched");
  assert.equal(next.selected.length, 0);
  assert.equal(next.moves, 1);
  assert.equal(next.score, 100);
  assert.equal(next.combo, 2);
  assert.equal(next.bestCombo, 2);
});

test("RESOLVE_MISMATCH: 감점 후 점수 하한 0 + combo 초기화", () => {
  const state = baseState({
    deck: [
      { id: "a", pairId: "p1", state: "faceUp" },
      { id: "b", pairId: "p2", state: "faceUp" },
      { id: "c", pairId: "p1", state: "faceDown" },
      { id: "d", pairId: "p2", state: "faceDown" }
    ],
    selected: ["a", "b"],
    score: 5,
    combo: 3,
    bestCombo: 3,
    lock: true
  });
  const next = reducer(state, { type: "RESOLVE_MISMATCH", payload: { scoreDelta: -20 } });

  assert.equal(next.moves, 1);
  assert.equal(next.score, 0);
  assert.equal(next.combo, 0);
  assert.equal(next.bestCombo, 3);
  assert.equal(next.selected.length, 0);
  assert.equal(next.lock, false);
});

test("maxMoves 도달 시 gameOver 상태가 된다", () => {
  const state = baseState({
    deck: [
      { id: "a", pairId: "p1", state: "faceUp" },
      { id: "b", pairId: "p2", state: "faceUp" },
      { id: "c", pairId: "p1", state: "faceDown" },
      { id: "d", pairId: "p2", state: "faceDown" }
    ],
    selected: ["a", "b"],
    moves: 3,
    maxMoves: 4,
    lock: true
  });
  const next = reducer(state, { type: "RESOLVE_MISMATCH", payload: { scoreDelta: -5 } });

  assert.equal(next.status, "gameOver");
  assert.equal(next.moves, 4);
});
