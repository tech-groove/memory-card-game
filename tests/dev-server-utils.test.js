import test from "node:test";
import assert from "node:assert/strict";

import { parsePort, shouldIgnoreChangePath } from "../src/dev-server-utils.js";

test("parsePort: 유효 포트를 정수로 반환", () => {
  assert.equal(parsePort("4173"), 4173);
  assert.equal(parsePort(3000), 3000);
});

test("parsePort: 범위 밖 값은 에러", () => {
  assert.throws(() => parsePort(0), /PORT/);
  assert.throws(() => parsePort(70000), /PORT/);
  assert.throws(() => parsePort("abc"), /PORT/);
});

test("shouldIgnoreChangePath: git/node_modules/appledouble 파일을 무시", () => {
  assert.equal(shouldIgnoreChangePath(".git/HEAD"), true);
  assert.equal(shouldIgnoreChangePath("node_modules/pkg/index.js"), true);
  assert.equal(shouldIgnoreChangePath("src/._web.js"), true);
});

test("shouldIgnoreChangePath: 일반 소스 파일은 무시하지 않음", () => {
  assert.equal(shouldIgnoreChangePath("src/ui/web.js"), false);
  assert.equal(shouldIgnoreChangePath("index.html"), false);
});
