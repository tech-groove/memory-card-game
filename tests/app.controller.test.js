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

function findMatchPair(state) {
  const first = state.deck[0];
  const second = state.deck.find((c) => c.id !== first.id && c.pairId === first.pairId);
  if (!second) throw new Error("match pair를 찾을 수 없습니다.");
  return [first.id, second.id];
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
  assert.equal(after.combo, 0);
});

test("연속 매칭 시 콤보 보너스 점수가 누적된다", () => {
  const controller = createGameController({ matchScore: 50, comboBonus: 15 });
  controller.start(4, { seed: 2 });

  const [m1a, m1b] = findMatchPair(controller.getState());
  controller.flip(m1a);
  controller.flip(m1b);
  const afterFirst = controller.getState();
  assert.equal(afterFirst.score, 50);
  assert.equal(afterFirst.combo, 1);

  const remaining = afterFirst.deck.filter((c) => c.state === "faceDown");
  controller.flip(remaining[0].id);
  controller.flip(remaining[1].id);
  const afterSecond = controller.getState();
  assert.equal(afterSecond.combo, 2);
  assert.equal(afterSecond.score, 115);
  assert.equal(afterSecond.bestCombo, 2);
});

test("startWithDifficulty: 프리셋 크기/난이도/maxMoves 반영", () => {
  const controller = createGameController();
  controller.startWithDifficulty("hard", { seed: 7 });
  const state = controller.getState();
  const rules = controller.getActiveRules();

  assert.equal(state.difficulty, "hard");
  assert.equal(state.deck.length, 24);
  assert.equal(state.maxMoves, 52);
  assert.equal(rules.comboBonus, 20);
  assert.equal(rules.matchScore, 90);
});

test("maxMoves 도달 시 gameOver 상태로 전환", () => {
  const fake = createFakeScheduler();
  const customPresets = {
    tiny: {
      size: 4,
      mismatchDelayMs: 100,
      matchScore: 10,
      mismatchPenalty: 5,
      comboBonus: 5,
      maxMoves: 1
    }
  };
  const controller = createGameController({
    schedule: fake.schedule,
    difficultyPresets: customPresets
  });
  controller.startWithDifficulty("tiny", { seed: 1 });
  const [a, b] = findMismatchPair(controller.getState());
  controller.flip(a);
  controller.flip(b);
  fake.flushAll();

  assert.equal(controller.getState().status, "gameOver");
});

test("startWithDifficulty: 지원하지 않는 난이도면 에러", () => {
  const controller = createGameController();
  assert.throws(() => controller.startWithDifficulty("nightmare"), /지원하지 않는 난이도/);
});

test("flip: 비정상 cardId 입력은 무시한다", () => {
  const controller = createGameController();
  controller.start(4, { seed: 1 });
  const before = controller.getState();
  controller.flip("");
  controller.flip(null);
  controller.flip(123);
  const after = controller.getState();
  assert.deepEqual(after, before);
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
