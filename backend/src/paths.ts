export function joinPath(...parts: string[]): string {
  return parts
    .filter((part) => part.length > 0)
    .map((part, index) => {
      if (index === 0) return part.replace(/\/+$/, "") || "/";
      return part.replace(/^\/+/, "").replace(/\/+$/, "");
    })
    .join("/");
}

export function isAbsolutePath(value: string): boolean {
  return value.startsWith("/");
}
