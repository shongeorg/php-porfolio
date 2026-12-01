# AGENTS.md

Інструкції для агентів, які працюють із цим репозиторієм.

## Що це

Портфоліо-сайт: **Elysia + Drizzle ORM + Zod** на бекенді та **SvelteKit із SSR**
на фронтенді. Runtime — **Bun**. Це переписування старого PHP-проєкту; PHP-код
видалено повністю.

Репозиторій — Bun-workspace із двома пакетами:

- `backend/` — JSON API на Elysia (порт `API_PORT`, типово 3001);
- `frontend/` — SvelteKit SSR (порт `FRONTEND_PORT`, типово 3000);
- `scripts/` — запуск обох процесів;
- `storage/` — SQLite, завантаження, кеш GitHub (ігнорується git).

## Головні правила

1. **Тільки Bun.** У коді застосунку жодних `node:*` імпортів, `Buffer`,
   `process`, `node:crypto`, `node:path`, `node:fs`. Використовуй `Bun.env`,
   `Bun.file`, `Bun.write`, `Bun.CryptoHasher`, `Bun.password`, `Bun.CSRF`,
   `bun:sqlite`. Згенерована збірка SvelteKit — виняток.
2. **Бекенд — Elysia + Drizzle + Zod.** HTML на бекенді не рендериться. Кожен
   зовнішній вхід проходить Zod-схему з `backend/src/schemas.ts`.
3. **Фронтенд — SvelteKit SSR.** Сторінки рендеряться на сервері; клієнтський JS
   лише там, де він справді потрібен (наприклад, `use:enhance`).
4. **TypeScript без коментарів.** Код має бути самодостатнім.
5. **Bun-native API.** Спершу звіряйся з документацією Bun, а не з Node-прикладами.
6. **Пагінація обов'язкова** для кожного списку (сторінки, API, GitHub-репозиторії,
   журнал). «Віддати все» не реалізовувати.
7. **Гілка `dev-elysia`.** Ніколи не комітити в `main`/`dev-bun` і не змінювати їх.
8. **`.env` публічний** і навмисно відстежується git.
9. **Мова інтерфейсу — українська.**
10. Не додавати залежності без явної потреби. Дозволені стекові пакети вже
    встановлені; нові npm-бібліотеки — лише за згодою.

## Команди

```bash
bun install
bun run dev          # backend :3001 + frontend :3000
bun run seed         # перевірити/досіяти базу
bun run typecheck    # tsc (backend) + svelte-check (frontend)
bun run build        # збірка SvelteKit
bun run start        # production-запуск
```

Окремі пакети:

```bash
bun --cwd backend run dev
bun --cwd frontend run dev -- --port 3000
bun --cwd backend run typecheck
bun --cwd frontend run check
```

Bun читає `.env` із кореня, тому запускай backend з кореня репозиторію.

## Архітектура

```text
backend/src/
├── index.ts          Elysia: cors, openapi, server-timing, static, error
├── config.ts         .env, ROOT_DIR, storage, CORS
├── auth.ts           JWT-сесія з cookie або Bearer, currentAdmin
├── jwt.ts            власний HS256 на Bun.CryptoHasher
├── csrf.ts           Bun.CSRF, прив'язка до jti
├── schemas.ts        Zod: listQuery, login, theme, project, settings
├── theme.ts          system/light/dark
├── github.ts         GitHub API + JSON-кеш
├── uploads.ts        збереження/видалення зображень
├── helpers.ts        slugify, splitTags, form-хелпери
├── logger.ts         withLog / requestLogger
├── paths.ts          joinPath/isAbsolutePath без node:path
├── db/               client.ts, schema.ts, seed.ts
├── models/           admin.ts, project.ts, setting.ts, activity.ts
└── routes/           public.ts, session.ts, admin.ts, http.ts, serialize.ts

frontend/src/
├── app.html          %theme_attr% / %accent%
├── app.d.ts
├── hooks.server.ts   SSR-тема та акцент
├── lib/
│   ├── components/   Icon, ThemeToggle, Seo, Flash, ProjectCard,
│   │                 Pagination, EmptyState, StatCard, ProjectForm, DeleteDialog
│   ├── server/       api.ts (API_URL, cookie-forwarding), proxy.ts
│   ├── format.ts     дати, числа, queryString, splitParagraphs
│   └── types.ts      спільні типи відповідей API
└── routes/
    ├── +layout.server.ts / +layout.svelte / +error.svelte
    ├── +page.*, projects/, github/, about/, theme/, sitemap.xml/, robots.txt/
    ├── api/[...path]/+server.ts        проксі на Elysia
    ├── uploads/[...path]/+server.ts    проксі завантажень
    └── admin/                          guard, login, CRUD, settings, activity
```

### Маршрути

- Публічні сторінки: `/`, `/projects`, `/projects/:slug`, `/github`, `/about`,
  `/theme` (POST), `/sitemap.xml`, `/robots.txt`.
- Адмінка: `/admin/login`, `/admin/logout`, `/admin`, `/admin/projects`,
  `/admin/projects/new`, `/admin/projects/:id/edit`, `/admin/projects/:id/delete`,
  `/admin/settings`, `/admin/activity`.
- API: `/api/health`, `/api/settings`, `/api/stats`, `/api/projects`,
  `/api/projects/:slug`, `/api/github`, `/api/session`, `/api/auth/login`,
  `/api/auth/logout`, `/api/theme`, `/api/admin/*`, `/api/openapi`.

## Робота з кодом

### Бекенд

- Хендлери Elysia приймають контекст, повертають JSON-об'єкт або `Response`.
- Форми читаються через `readForm(request)`; поля — `formString`, `formInt`,
  `formFlag` із `helpers.ts`.
- Відповіді про помилки: `unauthorized`, `csrfFailed`, `notFound`,
  `unprocessable` із `routes/http.ts`; вони ж виставляють статус.
- Серіалізація рядків БД — тільки через `routes/serialize.ts`
  (`serializeProject`, `serializeAdminProject`, `serializeActivity`, `pageMeta`).
- Доступ до БД — тільки через `backend/src/models/*`, запити параметризовані.
- Drizzle-схема — `backend/src/db/schema.ts`; клієнт — `backend/src/db/client.ts`.
- Міграції не використовуються: `CREATE TABLE IF NOT EXISTS` + ідемпотентні сіди
  в `backend/src/db/seed.ts`. Не пересіювати робочу базу.
- SQL-дати в UTC; у фронтенді додається `Z` під час форматування.
- Шляхи збираються через `joinPath` із `backend/src/paths.ts`.
- Статичні завантаження віддає `@elysiajs/static` з `UPLOADS_DIR`.
- OpenAPI доступний на `/api/openapi`.

### Фронтенд

- `load`-функції ходять у бекенд через `$lib/server/api` і передають cookie:
  `cookieHeader(cookies)`.
- SSR-адреса API — `API_URL`, типово `http://localhost:3001`.
- Мутації — SvelteKit form actions у `+page.server.ts` або `+server.ts`.
  Вони проксіюють `FormData` на бекенд і повертають `fail(...)` із помилками.
- Після успіху — `redirect(303, ...?notice=...)`; `Flash.svelte` читає
  `notice`/`error` із URL.
- Cookie `session` виставляє **SvelteKit** після успішного `POST /api/auth/login`
  (бекенд повертає JWT у JSON). Бекенд cookie не встановлює.
- Cookie `theme` теж виставляє SvelteKit у `POST /theme`.
- Guard адмінки — `routes/admin/+layout.server.ts` (`parent()` + session).
- Тему й акцент підставляє `hooks.server.ts` у `%theme_attr%` / `%accent%`
  з `app.html`; не дублювати це в компонентах.
- Весь користувацький текст у Svelte екранується автоматично; `{@html}`
  дозволений лише для власних SVG-іконок і JSON-LD.
- Посилання користувача фільтруються через `safeHref`.
- API та завантаження проксіюються через `routes/api/[...path]/+server.ts` і
  `routes/uploads/[...path]/+server.ts`.

## Безпека

- JWT підписується HMAC-SHA256 (`new Bun.CryptoHasher("sha256", JWT_SECRET)`),
  живе в `httpOnly` cookie `session`, яку ставить SvelteKit.
- Паролі — `Bun.password` (argon2id). Демо-доступ: `admin` / `admin`.
- CSRF-токен прив'язаний до `jti` сесії; для гостей — `"guest"`. Кожен POST
  у формі містить `_csrf`.
- Завантаження: до 5 МБ, лише PNG/JPEG/WebP/GIF/AVIF, імена — UUIDv7.
- Видалення проєкту прибирає файл зображення.
- `secure` для cookie вмикається на HTTPS.

## Перевірка змін

```bash
curl -s http://localhost:3001/api/health
curl -s 'http://localhost:3001/api/projects?page=1&perPage=3'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/projects
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/admin
```

Для візуальної перевірки використовуй Chrome DevTools MCP (`opencode.json`):
десктоп і мобільний viewport (`390x844`, mobile/touch), відсутність
горизонтального скролу, світла/темна тема, нативний `<dialog>`, вхід у адмінку,
CRUD, пагінація.

## Чого не робити

- Не повертати PHP-файли й не відновлювати старі скрипти.
- Не рендерити HTML на бекенді та не додавати `@elysiajs/html`.
- Не використовувати `tsconfig.json` у корені; конфіги лежать у пакетах.
- Не комітити `storage/*.sqlite`, кеш, завантаження, логи, `frontend/.svelte-kit`
  чи `frontend/build`.
- Не змінювати `main` і `dev-bun`.
- Не пересіювати робочу базу з 100+ тестовими проєктами.
