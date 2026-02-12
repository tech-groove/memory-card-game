import test from "node:test";
import assert from "node:assert/strict";

import { reducer, getInitialState } from "../src/core/reducer.js";
import { createDeck } from "../src/core/deck.js";

test("createDeck: size 검증", () => {
  assert.throws(() => createDeck(3), /짝수/);
  assert.throws(() => createDeck(0), /짝수/);
  assert.throws(() => createDeck(54), /짝수/);
});

test("START: 초기 게임 상태를 만든다", () => {
  const state = reducer(getInitialState(), {
    type: "START",
    payload: { size: 4, options: { seed: 1 } }
  });

  assert.equal(state.deck.length, 4);
  assert.equal(state.selected.length, 0);
  assert.equal(state.moves, 0);
  assert.equal(state.status, "playing");
  assert.equal(state.lock, false);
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

test("RESOLVE_MATCH: 매칭 성공 시 matched로 바뀌고 moves 증가", () => {
  const state = {
    deck: [
      { id: "a", pairId: "p1", state: "faceUp" },
      { id: "b", pairId: "p1", state: "faceUp" },
      { id: "c", pairId: "p2", state: "faceDown" },
      { id: "d", pairId: "p2", state: "faceDown" }
    ],
    selected: ["a", "b"],
    moves: 0,
    lock: false,
    status: "playing"
  };
  const next = reducer(state, { type: "RESOLVE_MATCH" });

  assert.equal(next.deck[0].state, "matched");
  assert.equal(next.deck[1].state, "matched");
  assert.equal(next.selected.length, 0);
  assert.equal(next.moves, 1);
});
