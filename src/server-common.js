import path from "node:path";

export const CONTENT_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
});

const LIVE_RELOAD_SNIPPET = `<script>
(() => {
  const events = new EventSource("/__dev/events");
  events.addEventListener("reload", () => window.location.reload());
})();
</script>`;

export function resolvePath(root, urlPath) {
  if (typeof root !== "string" || root.length === 0) {
    throw new Error("root는 비어있지 않은 문자열이어야 합니다.");
  }
  if (typeof urlPath !== "string" || urlPath.length === 0) {
    throw new Error("urlPath는 비어있지 않은 문자열이어야 합니다.");
  }
  const pathname = urlPath === "/" ? "/index.html" : urlPath;
  let decodedPathname = "";
  try {
    decodedPathname = decodeURIComponent(pathname);
  } catch {
    throw new Error("invalid path");
  }
  const rawSegments = decodedPathname.split(/[\\/]+/).filter(Boolean);
  if (rawSegments.includes("..")) {
    throw new Error("invalid path");
  }
  const normalized = path.normalize(decodedPathname).replace(/^[/\\]+/, "");
  const target = path.join(root, normalized);
  const relative = path.relative(root, target);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("invalid path");
  }
  return target;
}

export function injectLiveReloadScript(html) {
  if (typeof html !== "string") {
    throw new Error("html은 문자열이어야 합니다.");
  }
  if (html.includes("/__dev/events")) return html;
  if (html.includes("</body>")) {
    return html.replace("</body>", `${LIVE_RELOAD_SNIPPET}\n  </body>`);
  }
  return `${html}\n${LIVE_RELOAD_SNIPPET}`;
}
