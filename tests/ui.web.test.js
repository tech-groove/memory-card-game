import test from "node:test";
import assert from "node:assert/strict";

import { cardLabel, isCardDisabled } from "../src/ui/web.js";

test("cardLabel: faceDown은 물음표를 반환", () => {
  assert.equal(cardLabel({ pairId: "pair-2", state: "faceDown" }), "?");
});

test("cardLabel: faceUp/matched는 pair 번호를 반환", () => {
  assert.equal(cardLabel({ pairId: "pair-7", state: "faceUp" }), "7");
  assert.equal(cardLabel({ pairId: "pair-7", state: "matched" }), "7");
});

test("isCardDisabled: lock, status, card state 조건을 반영", () => {
  const card = { id: "a", state: "faceDown" };
  assert.equal(isCardDisabled(card, { lock: true, status: "playing" }), true);
  assert.equal(isCardDisabled(card, { lock: false, status: "idle" }), true);
  assert.equal(
    isCardDisabled({ id: "b", state: "matched" }, { lock: false, status: "playing" }),
    true
  );
  assert.equal(isCardDisabled(card, { lock: false, status: "playing" }), false);
});
