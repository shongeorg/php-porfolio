import { db } from "../db";
import type { AdminRow } from "../types";

export function adminCount(): number {
  const row = db.query("SELECT COUNT(*) AS count FROM admins").get() as { count: number };
  return row.count;
}

export function findAdminByUsername(username: string): AdminRow | null {
  return db.query("SELECT * FROM admins WHERE username = ?").get(username) as AdminRow | null;
}

export function findAdminById(id: number): AdminRow | null {
  return db.query("SELECT * FROM admins WHERE id = ?").get(id) as AdminRow | null;
}

export async function createAdmin(username: string, password: string): Promise<AdminRow> {
  const hash = await Bun.password.hash(password, { algorithm: "argon2id" });
  return db
    .query("INSERT INTO admins (username, password_hash) VALUES (?, ?) RETURNING *")
    .get(username, hash) as AdminRow;
}

export async function checkCredentials(username: string, password: string): Promise<AdminRow | null> {
  const admin = findAdminByUsername(username);
  if (!admin) return null;
  const valid = await Bun.password.verify(password, admin.password_hash);
  return valid ? admin : null;
}
