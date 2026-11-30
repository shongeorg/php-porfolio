import { MAX_UPLOAD_BYTES, UPLOADS_DIR } from "./config";
import { joinPath } from "./paths";

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function saveUpload(file: FormDataEntryValue | null): Promise<{ path: string; error: string }> {
  if (!(file instanceof File) || file.size === 0) return { path: "", error: "" };
  if (file.size > MAX_UPLOAD_BYTES) {
    return { path: "", error: "Зображення завелике: максимум 5 МБ." };
  }
  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return { path: "", error: "Підтримуються PNG, JPEG, WebP, GIF та AVIF." };
  }
  const name = `${Bun.randomUUIDv7()}.${extension}`;
  await Bun.write(joinPath(UPLOADS_DIR, name), file);
  return { path: `/uploads/${name}`, error: "" };
}

export function deleteUpload(path: string): void {
  if (!path.startsWith("/uploads/")) return;
  const name = path.slice("/uploads/".length);
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return;
  void Bun.file(joinPath(UPLOADS_DIR, name)).delete();
}
