import test from "node:test";
import assert from "node:assert/strict";

import { createGameController } from "../src/app/controller.js";

function createFakeScheduler() {
  const queue = [];
  function schedule(fn, delay) {
    const item = { fn, delay, cancelled: false };
    queue.push(item);
    return {
      cancel() {
        item.cancelled = true;
      }
    };
  }
  function flushAll() {
    for (const item of queue.splice(0)) {
      if (!item.cancelled) item.fn();
    }
  }
  return { schedule, flushAll, queue };
}

function findMismatchPair(state) {
  for (let i = 0; i < state.deck.length; i += 1) {
    for (let j = i + 1; j < state.deck.length; j += 1) {
      if (state.deck[i].pairId !== state.deck[j].pairId) {
        return [state.deck[i].id, state.deck[j].id];
      }
    }
  }
  throw new Error("mismatch pair를 찾을 수 없습니다.");
}

test("mismatch: lock 후 지연 해제, 카드 원복, 점수 하한 0 유지", () => {
  const fake = createFakeScheduler();
  const controller = createGameController({ delayMs: 500, schedule: fake.schedule });
  controller.start(4, { seed: 1 });

  const [a, b] = findMismatchPair(controller.getState());
  controller.flip(a);
  controller.flip(b);

  const duringLock = controller.getState();
  assert.equal(duringLock.lock, true);
  assert.equal(duringLock.selected.length, 2);

  fake.flushAll();
  const after = controller.getState();
  assert.equal(after.lock, false);
  assert.equal(after.selected.length, 0);
  assert.equal(after.moves, 1);
  assert.equal(after.score, 0);
});

test("match: 즉시 RESOLVE_MATCH 처리 및 점수 증가", () => {
  const controller = createGameController({ matchScore: 70 });
  controller.start(4, { seed: 3 });
  const deck = controller.getState().deck;
  const first = deck[0];
  const second = deck.find((c) => c.id !== first.id && c.pairId === first.pairId);
  assert.ok(second);

  controller.flip(first.id);
  controller.flip(second.id);
  const state = controller.getState();

  const c1 = state.deck.find((c) => c.id === first.id);
  const c2 = state.deck.find((c) => c.id === second.id);
  assert.equal(c1.state, "matched");
  assert.equal(c2.state, "matched");
  assert.equal(state.moves, 1);
  assert.equal(state.score, 70);
});

test("startWithDifficulty: 프리셋 크기/난이도 반영", () => {
  const controller = createGameController();
  controller.startWithDifficulty("hard", { seed: 7 });
  const state = controller.getState();

  assert.equal(state.difficulty, "hard");
  assert.equal(state.deck.length, 24);
});

test("startWithDifficulty: 지원하지 않는 난이도면 에러", () => {
  const controller = createGameController();
  assert.throws(() => controller.startWithDifficulty("nightmare"), /지원하지 않는 난이도/);
});

test("reset: pending mismatch 타이머를 취소", () => {
  const fake = createFakeScheduler();
  const controller = createGameController({ schedule: fake.schedule });
  controller.start(4, { seed: 1 });

  const [a, b] = findMismatchPair(controller.getState());
  controller.flip(a);
  controller.flip(b);
  controller.reset();
  fake.flushAll();

  const state = controller.getState();
  assert.equal(state.status, "idle");
  assert.equal(state.moves, 0);
  assert.equal(state.score, 0);
});
