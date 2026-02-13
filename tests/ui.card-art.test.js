import test from "node:test";
import assert from "node:assert/strict";

import { getCardArtDataUri, getCardArtSpec } from "../src/ui/card-art.js";

test("getCardArtSpec: 동일 pairId는 동일 아트 스펙을 만든다", () => {
  const a = getCardArtSpec("pair-7");
  const b = getCardArtSpec("pair-7");
  assert.deepEqual(a, b);
});

test("getCardArtSpec: 잘못된 pairId도 안전한 기본값을 반환", () => {
  const spec = getCardArtSpec("oops");
  assert.equal(typeof spec.suit, "string");
  assert.equal(typeof spec.rank, "string");
  assert.equal(typeof spec.theme, "object");
  assert.equal(typeof spec.theme.stroke, "string");
});

test("getCardArtDataUri: SVG 데이터 URI를 반환", () => {
  const uri = getCardArtDataUri("pair-3");
  assert.equal(uri.startsWith("data:image/svg+xml,"), true);
});

test("getCardArtSpec: suit/rank/theme 조합을 결정적으로 만든다", () => {
  const spec = getCardArtSpec("pair-11");
  assert.equal(spec.suit, "spade");
  assert.equal(spec.rank, "2");
  assert.equal(spec.theme.name, "cream");
});

test("getCardArtDataUri: 카드 SVG에 랭크 텍스트가 포함된다", () => {
  const spec = getCardArtSpec("pair-9");
  const uri = getCardArtDataUri("pair-9");
  const svg = decodeURIComponent(uri.slice("data:image/svg+xml,".length));
  assert.equal(svg.includes(`>${spec.rank}<`), true);
});
