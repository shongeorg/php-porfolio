# AGENTS.md

Інструкції для агентів, які працюють із цим репозиторієм.

## Що це

Портфоліо-сайт: **Hono + Drizzle ORM + Zod** на бекенді та **Nuxt 4 (Vue 3) із
SSR** на фронтенді. Runtime — **Bun**. Це переписування старого PHP-проєкту;
PHP-код видалено повністю.

Репозиторій — Bun-workspace із трьома пакетами:

- `backend/` — JSON API на Hono (порт `API_PORT`, типово 3001);
- `frontend2/` — робочий Nuxt-клієнт (порт `FRONTEND_PORT`, типово 3000);
- `frontend/` — старіший SvelteKit-клієнт, залишений для довідки;
- `scripts/` — запуск обох процесів;
- `storage/` — SQLite, завантаження, кеш GitHub (ігнорується git).

## Головні правила

1. **Тільки Bun.** У коді застосунку жодних `node:*` імпортів, `Buffer`,
   `process`, `node:crypto`, `node:path`, `node:fs`. Використовуй `Bun.env`,
   `Bun.file`, `Bun.write`, `Bun.CryptoHasher`, `Bun.password`, `Bun.CSRF`,
   `bun:sqlite`. Згенерована збірка Nuxt/Nitro — виняток.
2. **Бекенд — Hono + Drizzle + Zod.** HTML на бекенді не рендериться. Кожен
   зовнішній вхід проходить Zod-схему з `backend/src/schemas.ts`.
3. **Фронтенд — Nuxt SSR.** Сторінки рендеряться на сервері; клієнтський JS
   лише там, де він справді потрібен (форми, `<dialog>`).
4. **TypeScript без коментарів.** Код має бути самодостатнім.
5. **Bun-native API.** Спершу звіряйся з документацією Bun, а не з Node-прикладами.
6. **Пагінація обов'язкова** для кожного списку (сторінки, API, GitHub-репозиторії,
   журнал). «Віддати все» не реалізовувати.
7. **Гілка `dev-hono`.** Ніколи не комітити в `main`, `dev-bun` чи `dev-elysia`
   і не змінювати їх.
8. **`.env` публічний** і навмисно відстежується git.
9. **Мова інтерфейсу — українська.**
10. Не додавати залежності без явної потреби. Дозволені стекові пакети вже
    встановлені; нові npm-бібліотеки — лише за згодою.

## Команди

```bash
bun install
bun run dev          # backend :3001 + Nuxt :3000
bun run seed         # перевірити/досіяти базу
bun run typecheck    # tsc (backend) + vue-tsc (frontend2)
bun run build        # збірка Nuxt
bun run start        # production-запуск
```

Окремі пакети:

```bash
bun --cwd backend run dev
bun run dev:nuxt
bun run dev:svelte   # старий SvelteKit-клієнт
bun --cwd backend run typecheck
bun --cwd frontend2 run typecheck
bun run check:svelte
```

Bun читає `.env` із кореня, тому запускай backend з кореня репозиторію.

## Архітектура

```text
backend/src/
├── index.ts          Hono: cors, timing, logger, bodyLimit, static, error
├── openapi.ts        OpenAPI 3.1-специфікатор
├── config.ts         .env, ROOT_DIR, storage, CORS
├── auth.ts           JWT-сесія з cookie або Bearer, currentAdmin
├── jwt.ts            власний HS256 на Bun.CryptoHasher
├── csrf.ts           Bun.CSRF, прив'язка до jti
├── schemas.ts        Zod: listQuery, login, theme, project, settings
├── theme.ts          system/light/dark
├── github.ts         GitHub API + JSON-кеш
├── uploads.ts        збереження/видалення зображень
├── helpers.ts        slugify, splitTags, form-хелпери
├── logger.ts         withLog / requestLogger (Hono middleware)
├── paths.ts          joinPath/isAbsolutePath без node:path
├── db/               client.ts, schema.ts, seed.ts
├── models/           admin.ts, project.ts, setting.ts, activity.ts
└── routes/           public.ts, session.ts, admin.ts, http.ts, serialize.ts

frontend2/
├── app/
│   ├── app.vue         шапка, навігація, тема, футер
│   ├── error.vue       сторінка помилки
│   ├── components/     Icon, ThemeToggle, Flash, ProjectCard,
│   │                   Pagination, EmptyState, StatCard, ProjectForm,
│   │                   DeleteDialog
│   ├── composables/    api.ts (SSR + cookie), seo.ts
│   ├── middleware/     admin.ts
│   ├── pages/          index, projects, github, about, admin/*
│   ├── utils/          format.ts, types.ts
│   └── assets/css/     style.css
├── server/
│   ├── api/            проксі /api, auth, theme, admin-мутації
│   ├── routes/         uploads, sitemap.xml, robots.txt
│   └── utils/          backend.ts
├── public/             favicon.svg
├── nuxt.config.ts
└── tsconfig.json
```

### Маршрути

- Публічні сторінки: `/`, `/projects`, `/projects/:slug`, `/github`, `/about`,
  `/sitemap.xml`, `/robots.txt`.
- Адмінка: `/admin/login`, `/admin`, `/admin/projects`, `/admin/projects/new`,
  `/admin/projects/:id/edit`, `/admin/settings`, `/admin/activity`.
- Мутації Nuxt: `POST /api/theme`, `/api/auth/login`, `/api/auth/logout`,
  `/api/admin/projects`, `/api/admin/projects/:id`,
  `/api/admin/projects/:id/delete`, `/api/admin/settings`.
- API: `/api/health`, `/api/settings`, `/api/stats`, `/api/projects`,
  `/api/projects/:slug`, `/api/github`, `/api/session`, `/api/auth/login`,
  `/api/auth/logout`, `/api/theme`, `/api/admin/*`, `/api/openapi`.

## Робота з кодом

### Бекенд

- Застосунок збирається як `new Hono()` у `backend/src/index.ts`; модулі
  маршрутів експортують `registerXxxRoutes(app: Hono)`.
- Хендлери Hono приймають `c`, повертають `c.json(body, status)` або `Response`.
- `onError` і `notFound` повертають JSON; назви помилок — `unauthorized`,
  `csrfFailed`, `notFound`, `unprocessable` із `routes/http.ts`.
- Форми читаються через `readForm(request)`; поля — `formString`, `formInt`,
  `formFlag` із `helpers.ts`.
- Серіалізація рядків БД — тільки через `routes/serialize.ts`
  (`serializeProject`, `serializeAdminProject`, `serializeActivity`, `pageMeta`).
- Доступ до БД — тільки через `backend/src/models/*`, запити параметризовані.
- Drizzle-схема — `backend/src/db/schema.ts`; клієнт — `backend/src/db/client.ts`.
- Міграції не використовуються: `CREATE TABLE IF NOT EXISTS` + ідемпотентні сіди
  в `backend/src/db/seed.ts`. Не пересіювати робочу базу.
- SQL-дати в UTC; у фронтенді додається `Z` під час форматування.
- Шляхи збираються через `joinPath` із `backend/src/paths.ts`.
- Статичні завантаження віддає `serveStatic` із `hono/bun` з `UPLOADS_DIR`.
- OpenAPI доступний на `/api/openapi`.

### Фронтенд

- Дані для сторінок вантажаться через `apiFetch` із `app/composables/api.ts`:
  на сервері додається `API_URL` і cookie через `useRequestHeaders(["cookie"])`,
  на клієнті — відносний `/api/...`.
- Сайт-налаштування й сесія — `useSite()` в `app.vue`, ключ `site`; сторінки
  читають їх через `useNuxtData("site")`.
- Мутації — Nuxt server routes у `frontend2/server/api/*`; вони проксіюють
  `FormData` на Hono й повертають JSON або редірект.
- Після успіху — `navigateTo(...?notice=...)`; `Flash.vue` читає
  `notice`/`error` із query.
- Cookie `session` виставляє **Nuxt** після успішного `POST /api/auth/login`
  (Hono повертає JWT у JSON). Hono cookie не встановлює.
- Cookie `theme` теж виставляє Nuxt у `POST /api/theme`.
- Guard адмінки — `app/middleware/admin.ts`, який звіряє `/api/session`.
- Тему й акцент підставляє `app.vue` через `useHead` (`data-theme`, `--accent`);
  не дублювати це в компонентах.
- Весь користувацький текст у Vue екранується автоматично; `v-html` дозволений
  лише для власних SVG-іконок і JSON-LD.
- Посилання користувача фільтруються через `safeHref`.
- `/api/*` та `/uploads/*` проксіюються через `server/api/[...path].ts` і
  `server/routes/uploads/[...path].ts`.

## Безпека

- JWT підписується HMAC-SHA256 (`new Bun.CryptoHasher("sha256", JWT_SECRET)`),
  живе в `httpOnly` cookie `session`, яку ставить Nuxt.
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
- Не рендерити HTML на бекенді та не додавати шаблонізатори до Hono.
- Не використовувати `tsconfig.json` у корені; конфіги лежать у пакетах.
- Не комітити `storage/*.sqlite`, кеш, завантаження, логи, `frontend/.svelte-kit`,
  `frontend/build`, `frontend2/.nuxt`, `frontend2/.output` чи `frontend2/.data`.
- Не змінювати `main`, `dev-bun` і `dev-elysia`.
- Не пересіювати робочу базу з 100+ тестовими проєктами.
