export function safeNextPath(value: string, fallback = "/"): string {
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
