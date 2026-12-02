import { unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Injectable } from "@nestjs/common";
import { v7 as uuidv7 } from "uuid";
import { MAX_UPLOAD_BYTES, UPLOADS_DIR } from "../config";

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export type UploadResult = { path: string; error: string };

@Injectable()
export class UploadsService {
  async save(file: string | File | null): Promise<UploadResult> {
    if (!(file instanceof File) || file.size === 0) return { path: "", error: "" };
    if (file.size > MAX_UPLOAD_BYTES) {
      return { path: "", error: "Зображення завелике: максимум 5 МБ." };
    }
    const extension = EXTENSIONS[file.type];
    if (!extension) {
      return { path: "", error: "Підтримуються PNG, JPEG, WebP, GIF та AVIF." };
    }
    const name = `${uuidv7()}.${extension}`;
    await writeFile(join(UPLOADS_DIR, name), Buffer.from(await file.arrayBuffer()));
    return { path: `/uploads/${name}`, error: "" };
  }

  async delete(path: string): Promise<void> {
    if (!path.startsWith("/uploads/")) return;
    const name = path.slice("/uploads/".length);
    if (!/^[a-zA-Z0-9._-]+$/.test(name)) return;
    await unlink(join(UPLOADS_DIR, name)).catch(() => undefined);
  }
}
