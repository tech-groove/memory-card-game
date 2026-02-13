import test from "node:test";
import assert from "node:assert/strict";

import {
  getBoardColumns,
  getCardAspectRatio,
  getComboText,
  getModalContent,
  getScoreFeedback,
  isCardDisabled
} from "../src/ui/web.js";

test("getBoardColumns: 카드 수 경계값 기준 열 수를 계산", () => {
  assert.equal(getBoardColumns(0), 4);
  assert.equal(getBoardColumns(16), 4);
  assert.equal(getBoardColumns(24), 6);
  assert.equal(getBoardColumns(32), 8);
});

test("getCardAspectRatio: 현재 모든 난이도에서 정사각 비율을 사용한다", () => {
  assert.equal(getCardAspectRatio("easy"), "1 / 1");
  assert.equal(getCardAspectRatio("normal"), "1 / 1");
  assert.equal(getCardAspectRatio("hard"), "1 / 1");
});

test("getComboText: 2 이상에서만 콤보 문구를 반환", () => {
  assert.equal(getComboText(0), "");
  assert.equal(getComboText(1), "");
  assert.equal(getComboText(2), "Combo x2!");
});

test("getScoreFeedback: 콤보 보너스가 포함된 점수 문구를 만든다", () => {
  const feedback = getScoreFeedback(
    { moves: 3, score: 150, combo: 1 },
    { moves: 4, score: 275, combo: 2 },
    { comboBonus: 25 }
  );
  assert.equal(feedback.tone, "positive");
  assert.equal(feedback.text, "+125점 (콤보 보너스 +25)");
});

test("getScoreFeedback: 불일치로 점수 감소 시 음수 문구를 만든다", () => {
  const feedback = getScoreFeedback(
    { moves: 7, score: 140, combo: 3 },
    { moves: 8, score: 125, combo: 0 },
    { comboBonus: 25 }
  );
  assert.equal(feedback.tone, "negative");
  assert.equal(feedback.text, "-15점");
});

test("getModalContent: cleared/gameOver 상태에서 모달 정보를 반환", () => {
  const cleared = getModalContent({
    status: "cleared",
    score: 300,
    moves: 20,
    bestCombo: 4,
    maxMoves: 40
  });
  assert.equal(cleared.title, "승리!");

  const gameOver = getModalContent({
    status: "gameOver",
    score: 80,
    moves: 40,
    bestCombo: 2,
    maxMoves: 40
  });
  assert.equal(gameOver.title, "게임 오버");
});

test("isCardDisabled: lock/status/card state 조건을 반영", () => {
  const card = { id: "a", state: "faceDown" };
  assert.equal(isCardDisabled(card, { lock: true, status: "playing" }), true);
  assert.equal(isCardDisabled(card, { lock: false, status: "idle" }), true);
  assert.equal(
    isCardDisabled({ id: "b", state: "matched" }, { lock: false, status: "playing" }),
    true
  );
  assert.equal(isCardDisabled(card, { lock: false, status: "playing" }), false);
});
