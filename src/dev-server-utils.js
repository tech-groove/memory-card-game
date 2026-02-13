export function parsePort(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error("PORT는 1~65535 범위의 정수여야 합니다.");
  }
  return parsed;
}

export function shouldIgnoreChangePath(filePath) {
  if (typeof filePath !== "string" || filePath.length === 0) return true;
  const normalized = filePath.replaceAll("\\", "/");
  return (
    normalized.startsWith(".git/") ||
    normalized.includes("/.git/") ||
    normalized.startsWith("node_modules/") ||
    normalized.includes("/node_modules/") ||
    normalized.startsWith("._") ||
    normalized.includes("/._")
  );
}
