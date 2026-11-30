import { Database } from "bun:sqlite";
import { $ } from "bun";
import { ADMIN_PASSWORD, ADMIN_USERNAME, CACHE_DIR, DB_PATH, DEFAULT_GITHUB_USERNAME, STORAGE_DIR, UPLOADS_DIR } from "./config";

await $`mkdir -p ${STORAGE_DIR} ${UPLOADS_DIR} ${CACHE_DIR}`.quiet();

export const db = new Database(DB_PATH, { create: true });

db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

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
  site_tagline: "Портфоліо на Bun + TypeScript",
  site_description: "Навчальний портфоліо-сайт на Bun, TypeScript, SQLite та власному JWT.",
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
    description: "Цей сайт: Bun.serve, вбудований роутер, SQLite, JWT-сесії та серверний рендеринг без фреймворків.",
    url: "https://bun.com",
    repo_url: "https://github.com/oven-sh/bun",
    tags: "Bun,TypeScript,SQLite",
    featured: 1,
    sort_order: 1,
  },
  {
    title: "Менеджер задач",
    slug: "task-manager",
    description: "Канбан-дошка з drag-and-drop, фільтрами та збереженням стану в SQLite.",
    url: "",
    repo_url: "",
    tags: "TypeScript,SQLite,UI",
    featured: 1,
    sort_order: 2,
  },
  {
    title: "Погодний дашборд",
    slug: "weather-dashboard",
    description: "Візуалізація погоди з кешуванням запитів і адаптивними графіками.",
    url: "",
    repo_url: "",
    tags: "API,CSS,Charts",
    featured: 1,
    sort_order: 3,
  },
  {
    title: "Мінімальний CMS",
    slug: "mini-cms",
    description: "Редактор сторінок із версіями, ролями та експортом у Markdown.",
    url: "",
    repo_url: "",
    tags: "PHP,MySQL,Admin",
    featured: 0,
    sort_order: 4,
  },
  {
    title: "API для нотаток",
    slug: "notes-api",
    description: "REST API з пагінацією, пошуком і токен-авторизацією.",
    url: "",
    repo_url: "",
    tags: "Bun,REST,JWT",
    featured: 0,
    sort_order: 5,
  },
  {
    title: "Генератор палітр",
    slug: "palette-generator",
    description: "Інструмент для створення доступних кольорових схем із перевіркою контрасту.",
    url: "",
    repo_url: "",
    tags: "CSS,Accessibility,Tools",
    featured: 0,
    sort_order: 6,
  },
  {
    title: "Файловий провідник",
    slug: "file-explorer",
    description: "Перегляд файлів із сервера через Bun.file та стрімінг великих відповідей.",
    url: "",
    repo_url: "",
    tags: "Bun,Files,Streams",
    featured: 0,
    sort_order: 7,
  },
  {
    title: "Чат на SSE",
    slug: "sse-chat",
    description: "Кімнати, історія повідомлень і живі оновлення через Server-Sent Events.",
    url: "",
    repo_url: "",
    tags: "SSE,TypeScript,Realtime",
    featured: 0,
    sort_order: 8,
  },
];

export function migrate(): void {
  db.exec(SCHEMA);
}

export async function seed(): Promise<void> {
  const adminCount = db.query("SELECT COUNT(*) AS count FROM admins").get() as { count: number };
  if (adminCount.count === 0) {
    const hash = await Bun.password.hash(ADMIN_PASSWORD, { algorithm: "argon2id" });
    db.query("INSERT INTO admins (username, password_hash) VALUES (?, ?)").run(ADMIN_USERNAME, hash);
  }

  const insertSetting = db.query("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) insertSetting.run(key, value);

  const projectCount = db.query("SELECT COUNT(*) AS count FROM projects").get() as { count: number };
  if (projectCount.count === 0) {
    const insertProject = db.query(
      `INSERT INTO projects (title, slug, description, url, repo_url, tags, featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const project of SEED_PROJECTS) {
      insertProject.run(
        project.title,
        project.slug,
        project.description,
        project.url,
        project.repo_url,
        project.tags,
        project.featured,
        project.sort_order,
      );
    }
  }
}

export async function initDb(): Promise<void> {
  migrate();
  await seed();
}
