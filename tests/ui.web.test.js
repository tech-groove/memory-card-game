import test from "node:test";
import assert from "node:assert/strict";

import { getCardArt, getBoardColumns, isCardDisabled } from "../src/ui/web.js";

test("getCardArt: pairId에 따라 그림 카드 심볼을 반환", () => {
  assert.equal(getCardArt("pair-0"), "🐶");
  assert.equal(getCardArt("pair-1"), "🐱");
  assert.equal(getCardArt("pair-26"), "🐶");
});

test("getCardArt: 잘못된 pairId는 안전한 기본 심볼", () => {
  assert.equal(getCardArt("invalid"), "🎴");
  assert.equal(getCardArt(""), "🎴");
});

test("getBoardColumns: 카드 수 경계값 기준 열 수를 계산", () => {
  assert.equal(getBoardColumns(0), 4);
  assert.equal(getBoardColumns(8), 4);
  assert.equal(getBoardColumns(16), 4);
  assert.equal(getBoardColumns(24), 6);
  assert.equal(getBoardColumns(32), 8);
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
