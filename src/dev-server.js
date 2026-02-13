import http from "node:http";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { CONTENT_TYPES, injectLiveReloadScript, resolvePath } from "./server-common.js";
import { parsePort, shouldIgnoreChangePath } from "./dev-server-utils.js";

const root = process.cwd();
const port = parsePort(process.env.PORT || 4173);

const clients = new Set();

function broadcastReload(changedPath) {
  const payload = JSON.stringify({ path: changedPath ?? "" });
  for (const client of clients) {
    client.write(`event: reload\ndata: ${payload}\n\n`);
  }
}

function watchOne(target) {
  const watcher = fsSync.watch(target, { recursive: true }, (_, filePath) => {
    const changed = String(filePath ?? "");
    if (shouldIgnoreChangePath(changed)) return;
    broadcastReload(changed);
  });
  watcher.on("error", () => {});
  return watcher;
}

function setupWatchers() {
  const targets = ["index.html", "src", "docs", "tests", "package.json"];
  const watchers = [];
  for (const relative of targets) {
    const target = path.join(root, relative);
    if (!fsSync.existsSync(target)) continue;
    try {
      watchers.push(watchOne(target));
    } catch {
      // Ignore unsupported watch target and continue.
    }
  }
  return watchers;
}

const watchers = setupWatchers();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/__dev/events") {
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive"
      });
      res.write("retry: 800\n\n");
      clients.add(res);
      req.on("close", () => clients.delete(res));
      return;
    }

    const target = resolvePath(root, url.pathname);
    const ext = path.extname(target);
    const body = await fs.readFile(target);

    if (ext === ".html") {
      const html = injectLiveReloadScript(body.toString("utf8"));
      res.writeHead(200, { "Content-Type": CONTENT_TYPES[ext] });
      res.end(html);
      return;
    }

    res.writeHead(200, { "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  }
});

server.on("error", (error) => {
  if (error && typeof error === "object" && "code" in error && error.code === "EADDRINUSE") {
    console.error(`포트 ${port}가 이미 사용 중입니다. 다른 포트로 실행하세요. 예) PORT=4273 npm run dev`);
    process.exit(1);
  }
  console.error("dev 서버 시작에 실패했습니다.", error);
  process.exit(1);
});

server.listen(port, () => {
  console.log(`Memory game dev: http://localhost:${port}`);
});

function shutdown() {
  for (const watcher of watchers) {
    watcher.close();
  }
  for (const client of clients) {
    client.end();
  }
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
