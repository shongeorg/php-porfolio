import { count } from "drizzle-orm";
import { ADMIN_PASSWORD, ADMIN_USERNAME, DEFAULT_GITHUB_USERNAME } from "../config";
import { db, sqlite } from "./client";
import { admins, projects, settings } from "./schema";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  repo_url TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  entity TEXT NOT NULL DEFAULT '',
  entity_id INTEGER,
  details TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_projects_active ON projects(is_active);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_log(created_at);
`;

const DEFAULT_SETTINGS: Record<string, string> = {
  site_title: "Bun Portfolio",
  site_tagline: "Портфоліо на Elysia + SvelteKit",
  site_description: "Навчальний портфоліо-сайт на Elysia, Drizzle ORM, SQLite та SvelteKit.",
  owner_name: "Олександр",
  owner_role: "Full-stack розробник",
  about_text:
    "Пишу вебзастосунки на TypeScript та Bun. Люблю чистий код, швидкі інтерфейси й проєкти, які можна показати людям.",
  contact_email: "hello@example.com",
  github_username: DEFAULT_GITHUB_USERNAME,
  github_location: "Україна",
  theme: "system",
  accent: "#e8572a",
};

const SEED_PROJECTS = [
  {
    title: "Bun Portfolio",
    slug: "bun-portfolio",
    description:
      "Цей сайт: Elysia API, Drizzle ORM, SQLite, JWT-сесії та серверний рендеринг SvelteKit.",
    url: "https://bun.com",
    repoUrl: "https://github.com/oven-sh/bun",
    tags: "Elysia,SvelteKit,TypeScript,SQLite",
    featured: 1,
    sortOrder: 1,
  },
  {
    title: "Менеджер задач",
    slug: "task-manager",
    description: "Канбан-дошка з drag-and-drop, фільтрами та збереженням стану в SQLite.",
    url: "",
    repoUrl: "",
    tags: "TypeScript,SQLite,UI",
    featured: 1,
    sortOrder: 2,
  },
  {
    title: "Погодний дашборд",
    slug: "weather-dashboard",
    description: "Візуалізація погоди з кешуванням запитів і адаптивними графіками.",
    url: "",
    repoUrl: "",
    tags: "API,CSS,Charts",
    featured: 1,
    sortOrder: 3,
  },
  {
    title: "Мінімальний CMS",
    slug: "mini-cms",
    description: "Редактор сторінок із версіями, ролями та експортом у Markdown.",
    url: "",
    repoUrl: "",
    tags: "PHP,MySQL,Admin",
    featured: 0,
    sortOrder: 4,
  },
  {
    title: "API для нотаток",
    slug: "notes-api",
    description: "REST API з пагінацією, пошуком і токен-авторизацією.",
    url: "",
    repoUrl: "",
    tags: "Elysia,REST,JWT",
    featured: 0,
    sortOrder: 5,
  },
  {
    title: "Генератор палітр",
    slug: "palette-generator",
    description: "Інструмент для створення доступних кольорових схем із перевіркою контрасту.",
    url: "",
    repoUrl: "",
    tags: "CSS,Accessibility,Tools",
    featured: 0,
    sortOrder: 6,
  },
  {
    title: "Файловий провідник",
    slug: "file-explorer",
    description: "Перегляд файлів із сервера через Bun.file та стрімінг великих відповідей.",
    url: "",
    repoUrl: "",
    tags: "Bun,Files,Streams",
    featured: 0,
    sortOrder: 7,
  },
  {
    title: "Чат на SSE",
    slug: "sse-chat",
    description: "Кімнати, історія повідомлень і живі оновлення через Server-Sent Events.",
    url: "",
    repoUrl: "",
    tags: "SSE,TypeScript,Realtime",
    featured: 0,
    sortOrder: 8,
  },
];

export function migrate(): void {
  sqlite.exec(SCHEMA);
}

export async function seed(): Promise<void> {
  const [adminTotal] = db.select({ value: count() }).from(admins).all();
  if ((adminTotal?.value ?? 0) === 0) {
    const hash = await Bun.password.hash(ADMIN_PASSWORD, { algorithm: "argon2id" });
    db.insert(admins).values({ username: ADMIN_USERNAME, passwordHash: hash }).run();
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    db.insert(settings).values({ key, value }).onConflictDoNothing().run();
  }

  const [projectTotal] = db.select({ value: count() }).from(projects).all();
  if ((projectTotal?.value ?? 0) === 0) {
    db.insert(projects).values(SEED_PROJECTS).run();
  }
}

export async function initDb(): Promise<void> {
  migrate();
  await seed();
}
