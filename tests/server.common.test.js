import test from "node:test";
import assert from "node:assert/strict";

import { injectLiveReloadScript, resolvePath } from "../src/server-common.js";

test("resolvePath: 루트 경로는 index.html로 해석한다", () => {
  const target = resolvePath("/tmp/project", "/");
  assert.equal(target, "/tmp/project/index.html");
});

test("resolvePath: 경로 순회는 차단한다", () => {
  assert.throws(() => resolvePath("/tmp/project", "/../../etc/passwd"), /invalid path/);
  assert.throws(() => resolvePath("/tmp/project", "/%2e%2e/%2e%2e/etc/passwd"), /invalid path/);
});

test("injectLiveReloadScript: html body에 스니펫을 주입한다", () => {
  const html = "<html><body><main></main></body></html>";
  const output = injectLiveReloadScript(html);
  assert.equal(output.includes("/__dev/events"), true);
  assert.equal(output.includes("</body>"), true);
});

test("injectLiveReloadScript: 이미 주입된 html은 중복 삽입하지 않는다", () => {
  const html = "<html><body><script>new EventSource('/__dev/events')</script></body></html>";
  const output = injectLiveReloadScript(html);
  assert.equal(output, html);
});
