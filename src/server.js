import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { CONTENT_TYPES, resolvePath } from "./server-common.js";

const root = process.cwd();
const port = Number(process.env.PORT || 4173);

const server = http.createServer(async (req, res) => {
  try {
    const target = resolvePath(root, new URL(req.url, "http://localhost").pathname);
    const ext = path.extname(target);
    const body = await fs.readFile(target);
    res.writeHead(200, { "Content-Type": CONTENT_TYPES[ext] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  }
});

server.on("error", (error) => {
  if (error && typeof error === "object" && "code" in error && error.code === "EADDRINUSE") {
    console.error(`포트 ${port}가 이미 사용 중입니다. 다른 포트로 실행하세요. 예) PORT=4273 npm start`);
    process.exit(1);
  }
  console.error("서버 시작에 실패했습니다.", error);
  process.exit(1);
});

server.listen(port, () => {
  console.log(`Memory game: http://localhost:${port}`);
});
