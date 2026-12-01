import { count, eq } from "drizzle-orm";
import { db } from "../db/client";
import { admins, type AdminRow } from "../db/schema";

export function adminCount(): number {
  const [row] = db.select({ value: count() }).from(admins).all();
  return row?.value ?? 0;
}

export function findAdminByUsername(username: string): AdminRow | null {
  return db.select().from(admins).where(eq(admins.username, username)).get() ?? null;
}

export function findAdminById(id: number): AdminRow | null {
  return db.select().from(admins).where(eq(admins.id, id)).get() ?? null;
}

export async function createAdmin(username: string, password: string): Promise<AdminRow> {
  const hash = await Bun.password.hash(password, { algorithm: "argon2id" });
  return db.insert(admins).values({ username, passwordHash: hash }).returning().get();
}

export async function checkCredentials(username: string, password: string): Promise<AdminRow | null> {
  const admin = findAdminByUsername(username);
  if (!admin) return null;
  const valid = await Bun.password.verify(password, admin.passwordHash);
  return valid ? admin : null;
}
