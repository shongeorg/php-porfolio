# AGENTS.md

Інструкції для агентів, які працюють із цим репозиторієм.

## Що це

Портфоліо-сайт як **Nx-монорепозиторій**:

- `apps/api` — JSON API на **NestJS + Fastify**;
- `apps/web` — **Next.js 16** (App Router, SSR, Server Actions);
- `libs/contracts` — Zod-схеми та спільні DTO;
- `libs/api-client` — типізований HTTP-клієнт;
- `libs/ui` — React-компоненти з історіями **Storybook**;
- `libs/utils` — форматери та хелпери;
- `prisma/schema.prisma` — модель даних SQLite;
- `storage/` — база, завантаження, кеш GitHub (gitignored).

Runtime — **Node.js 24**, пакетний менеджер — **pnpm** (через `corepack`).

## Головні правила

1. **Node + pnpm.** Використовуй `process.env`, `node:fs`, `node:path`,
   `node:crypto` тощо. Не додавай Bun-специфічних API.
2. **Бекенд — NestJS + Fastify + Prisma + Zod.** HTML на бекенді не
   рендериться; кожен зовнішній вхід проходить Zod-схему з
   `@portfolio/contracts`.
3. **Фронтенд — Next.js App Router.** Дані вантаж на сервері; клієнтський JS
   лише там, де потрібен (`"use client"`, форми, `<dialog>`).
4. **TypeScript без коментарів.** Код має бути самодостатнім.
5. **Спільні типи — тільки в `libs/contracts`.** Не дублюй DTO між API й web.
6. **Пагінація обов'язкова** для кожного списку (проєкти, адмінка, GitHub,
   журнал). «Віддати все» не реалізовувати.
7. **Гілка `dev-nest`.** Не комітити в `main`, `dev-bun`, `dev-elysia`.
8. **`.env` публічний** і навмисно відстежується git.
9. **Мова інтерфейсу — українська.**
10. Не додавати залежності без явної потреби. Нові npm-пакети — лише за
    згодою.

## Команди

```bash
corepack pnpm install
corepack pnpm dev            # API :3001 + Next :3000
corepack pnpm build          # api + web
corepack pnpm start          # production
corepack pnpm typecheck      # tsc для всіх проєктів
corepack pnpm storybook      # Storybook :6006
corepack pnpm build-storybook
corepack pnpm prisma generate
corepack pnpm prisma db push
```

Окремі проєкти:

```bash
corepack pnpm nx serve api
corepack pnpm nx dev web
corepack pnpm nx typecheck web
corepack pnpm nx storybook ui
```

`lint` і `test` цілі не налаштовані — не вигадуй їх.

## Архітектура

### API (`apps/api`)

```text
src/
├── main.ts            bootstrap, Fastify-плагіни, Swagger, listen
├── app.module.ts      контролери та провайдери
├── config.ts          .env, ROOT_DIR, storage, ліміти, CORS
├── public/            health, settings, stats, projects, github
├── auth/              session, login, logout, theme, AdminService
├── admin/             dashboard, CRUD, settings, activity
├── projects/          list/get/create/update/delete, пагінація
├── settings/          key/value
├── activity/          журнал
├── github/            GitHub API + JSON-кеш
├── uploads/           збереження/видалення зображень
├── common/            jwt, session, csrf, api.exception, filter, helpers
├── prisma/            PrismaService
└── generated/prisma/  Prisma Client (gitignored)
```

- Контролери — `@Controller("api")` / `@Controller("api/admin")`.
- Публічні маршрути — `PublicController`, сесія — `AuthController`,
  захищені — `AdminController`.
- Помилки — `ApiException` + `ApiExceptionFilter`; коди: `unauthorized`,
  `csrf`, `not_found`, `validation`, `github_unavailable`.
- Читання форм — `readForm(request)`, поля — `formString`, `formInt`,
  `formFlag` (`common/helpers.ts`).
- Серіалізація рядків БД — `serializeProject`, `serializeAdminProject`,
  `serializeActivity`, `pageMeta` (`projects/projects.service.ts`,
  `activity/activity.service.ts`).
- Доступ до БД — тільки через сервіси; запити параметризовані Prisma.
- Шляхи — `join`/`resolve` з `node:path`, корінь — `ROOT_DIR`.
- Статичні завантаження — `@fastify/static` з `UPLOADS_DIR`.
- OpenAPI — `GET /api/openapi` (Swagger JSON).

### Web (`apps/web`)

- Дані для сторінок — `api` з `lib/server-api.ts` (`@portfolio/api-client`),
  cookie прокидається через `cookieHeader()`.
- Сайт-налаштування й сесія — `getSite()` у `lib/site.ts` (React `cache`).
- Мутації — Server Actions у `app/actions.ts` → `POST /api/admin/*`.
- Після успіху — редірект із `?notice=`; помилки — `?error=`.
- Cookie `session` виставляє **Next** після успішного логіну; Nest повертає
  JWT у JSON і cookie не ставить.
- Cookie `theme` теж виставляє Next.
- Захищений layout — `app/admin/(protected)/layout.tsx`.
- `/api/*` та `/uploads/*` проксіюються через `lib/proxy.ts` і route handlers.
- `proxy.ts` (Next 16) лише додає `x-pathname`; це не middleware.
- Тему й акцент підставляє `app/layout.tsx` через `data-theme` / `--accent`.
- `v-html`-аналогів немає; небезпечний HTML не рендерити.
- Посилання користувача фільтруються через `safeHref` (`@portfolio/utils`).

### Storybook (`libs/ui`)

- Компоненти: `Icon`, `ThemeToggle`, `Flash`, `ProjectCard`, `Pagination`,
  `EmptyState`, `StatCard`, `ProjectForm`, `SettingsForm`, `DeleteDialog`,
  `LoginForm`.
- Кожен компонент має `*.stories.tsx`; назви історій — українською.
- Конфіг — `libs/ui/.storybook/main.ts`; глобальні стилі — з
  `apps/web/app/globals.css`.

## Безпека

- JWT підписується HMAC-SHA256 (`node:crypto`), живе в `httpOnly` cookie
  `session`, яку ставить Next.
- Паролі — `@node-rs/argon2` (argon2id). Демо: `admin` / `admin`.
- CSRF-токен прив'язаний до `jti` сесії; для гостей — `"guest"`. Кожен POST
  у формі містить `_csrf`.
- Завантаження: до 5 МБ, лише PNG/JPEG/WebP/GIF/AVIF, імена — UUIDv7.
- Видалення проєкту прибирає файл зображення.
- `secure` для cookie вмикається на HTTPS.

## Перевірка змін

```bash
corepack pnpm typecheck
corepack pnpm build

curl -s http://localhost:3001/api/health
curl -s 'http://localhost:3001/api/projects?page=1&perPage=3'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/projects
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/admin
```

Візуальна перевірка — Chrome DevTools MCP (`opencode.json`): десктоп і
мобільний viewport (`390x844`, mobile/touch), відсутність горизонтального
скролу, світла/темна тема, нативний `<dialog>`, вхід в адмінку, CRUD,
пагінація.

## Чого не робити

- Не повертати PHP, Hono, Nuxt, SvelteKit, Drizzle чи Bun-код.
- Не рендерити HTML на бекенді та не додавати шаблонізатори до Nest.
- Не комітити `storage/*.sqlite`, кеш, завантаження, логи,
  `apps/api/src/generated`, `apps/api/dist`, `apps/web/.next`,
  `storybook-static`.
- Не змінювати `main`, `dev-bun`, `dev-elysia`.
- Не пересіювати робочу базу тестовими проєктами.
