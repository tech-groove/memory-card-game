import test from "node:test";
import assert from "node:assert/strict";

import { createSfxManager, getSfxPattern, SFX_EVENTS } from "../src/ui/sfx.js";

test("getSfxPattern: 정의된 이벤트 패턴을 반환", () => {
  const pattern = getSfxPattern(SFX_EVENTS.MATCH);
  assert.equal(Array.isArray(pattern), true);
  assert.equal(pattern.length > 0, true);
});

test("getSfxPattern: 알 수 없는 이벤트는 에러", () => {
  assert.throws(() => getSfxPattern("unknown"), /지원하지 않는 사운드 이벤트/);
});

test("createSfxManager: 오디오 컨텍스트가 없어도 안전하게 동작", () => {
  const manager = createSfxManager({
    enabled: true,
    createAudioContext: () => null
  });
  assert.equal(manager.play(SFX_EVENTS.FLIP), false);
  manager.setEnabled(false);
  assert.equal(manager.isEnabled(), false);
});

test("createSfxManager: 볼륨 설정 범위를 검증한다", () => {
  const manager = createSfxManager({
    enabled: true,
    volume: 1.4,
    createAudioContext: () => null
  });
  assert.equal(manager.getVolume(), 1.4);
  assert.equal(manager.setVolume(2), 2);
  assert.throws(() => manager.setVolume(4), /volume은 0~3 범위/);
});
