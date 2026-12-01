# Bun Portfolio

Портфоліо-сайт, переписаний з PHP на **Elysia + Drizzle ORM + Zod** (API) та
**SvelteKit із серверним рендерингом** (фронтенд). Runtime — **Bun 1.4+**,
база — **SQLite**.

## Стек

| Шар | Рішення |
|-----|---------|
| Runtime | Bun 1.4+ |
| API | Elysia + офіційні плагіни (`cors`, `openapi`, `server-timing`, `static`) |
| Валідація | Zod |
| ORM | Drizzle ORM + `bun:sqlite` |
| Фронтенд | SvelteKit 2 + Svelte 5, SSR, адаптер `adapter-node` |
| Сесії | власний JWT (HS256) на `Bun.CryptoHasher` |
| Паролі | `Bun.password` (argon2id) |
| CSRF | `Bun.CSRF`, прив'язаний до `jti` сесії |
| Файли | `Bun.file`, `Bun.write`, `BunFile.delete()` |
| Стилі | BEM + CSS-змінні, світла/темна тема |

Код застосунку не використовує `node:*` та не рендерить HTML на бекенді:
API віддає JSON, сторінки рендерить SvelteKit на сервері.

## Структура

```text
backend/
├── src/
│   ├── index.ts              Elysia, плагіни, обробник помилок
│   ├── config.ts             .env, шляхи, константи
│   ├── auth.ts               JWT-сесія, currentAdmin
│   ├── jwt.ts                власний HS256 JWT
│   ├── csrf.ts               Bun.CSRF-обгортка
│   ├── schemas.ts            Zod-схеми запитів і форм
│   ├── theme.ts              system/light/dark
│   ├── github.ts             GitHub API + файловий кеш
│   ├── uploads.ts            збереження/видалення зображень
│   ├── helpers.ts            slugify, теги, form-хелпери
│   ├── logger.ts             логування запитів
│   ├── paths.ts              joinPath без node:path
│   ├── db/                   client, schema, seed
│   ├── models/               admin, project, setting, activity
│   └── routes/               public, session, admin, http, serialize
├── drizzle.config.ts
├── package.json
└── tsconfig.json

frontend/
├── src/
│   ├── app.html              %theme_attr% / %accent%
│   ├── hooks.server.ts       SSR-тема та акцент із налаштувань
│   ├── lib/components/       Icon, Seo, ProjectCard, Pagination, ProjectForm…
│   ├── lib/server/           api.ts (cookie-forwarding), proxy.ts
│   ├── lib/                  format.ts, types.ts
│   └── routes/               публічні сторінки, адмінка, API-проксі
├── static/                   style.css, favicon.svg
├── svelte.config.js
├── vite.config.ts
└── package.json

scripts/
├── dev.ts                    backend + frontend у режимі розробки
└── start.ts                  production-запуск зі збірки

storage/                      sqlite, uploads/, cache/ (ігнорується git)
```

## Запуск

```bash
bun install

bun run dev        # backend :3001 + frontend :3000
bun run seed       # перевірити/досіяти базу
bun run typecheck  # tsc для backend + svelte-check для frontend

bun run build      # збірка SvelteKit
bun run start      # backend + зібраний frontend
```

Публічна адреса — `http://localhost:3000`, API — `http://localhost:3001`.
SvelteKit проксіює `/api/*` та `/uploads/*` на бекенд, тому клієнт бачить лише
один origin.

### Демо-доступ

- Адмінка: `http://localhost:3000/admin/login`
- Логін: `admin`
- Пароль: `admin`

Пароль і логін задаються у `.env` (`ADMIN_USERNAME`, `ADMIN_PASSWORD`) і
застосовуються лише під час першого сіду, коли таблиця `admins` порожня.

## Змінні середовища

`.env` **навмисно не ігнорується** git — це навчальний проєкт і конфіг має бути
видимим. Bun читає `.env` автоматично, код звертається через `Bun.env`.

```dotenv
FRONTEND_PORT=3000
API_PORT=3001
PUBLIC_URL=http://localhost:3000
API_URL=http://localhost:3001
DB_PATH=storage/portfolio.sqlite
JWT_SECRET=dev-bun-portfolio-secret
JWT_TTL_SECONDS=604800
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
GITHUB_USERNAME=octocat
```

`BODY_SIZE_LIMIT=6M` виставляється скриптами запуску, щоб SvelteKit пропускав
завантаження до 5 МБ. `CORS_ORIGINS` за замовчуванням береться з `PUBLIC_URL`.

## Маршрути

### Сторінки SvelteKit (SSR)

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/` | Головна: hero, статистика, вибрані проєкти |
| GET | `/projects` | Список: пошук, тег, пагінація |
| GET | `/projects/:slug` | Деталі проєкту + схожі |
| GET | `/github` | GitHub-профіль, репозиторії, пагінація |
| GET | `/about` | Про мене, стек, контакти |
| POST | `/theme` | Перемикання теми (cookie `theme`) |
| GET | `/sitemap.xml` | Динамічна карта сайту |
| GET | `/robots.txt` | robots.txt |
| GET | `/api/*` | Проксі на Elysia |
| GET | `/uploads/*` | Проксі завантажень |

### Адмінка (JWT cookie)

| Метод | Шлях | Опис |
|-------|------|------|
| GET/POST | `/admin/login` | Вхід |
| POST | `/admin/logout` | Вихід (CSRF) |
| GET | `/admin` | Дашборд |
| GET | `/admin/projects` | Проєкти: пошук і пагінація |
| GET/POST | `/admin/projects/new` | Створення + завантаження зображення |
| GET/POST | `/admin/projects/:id/edit` | Редагування |
| POST | `/admin/projects/:id/delete` | Видалення (CSRF) |
| GET/POST | `/admin/settings` | Налаштування сайту |
| GET | `/admin/activity` | Журнал дій із пагінацією |

### JSON API (Elysia, порт 3001)

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/api/health` | Статус, runtime, OpenAPI |
| GET | `/api/settings` | Публічні налаштування |
| GET | `/api/stats` | Лічильники проєктів |
| GET | `/api/projects?page=1&perPage=9&search=&tag=&featured=` | Пагінований список |
| GET | `/api/projects/:slug` | Один проєкт + схожі |
| GET | `/api/github?page=1&perPage=6` | GitHub-профіль + репозиторії |
| GET | `/api/session` | Поточний адмін, CSRF-токен, тема |
| POST | `/api/auth/login` | Логін, повертає JWT у JSON |
| POST | `/api/auth/logout` | Вихід (CSRF) |
| POST | `/api/theme` | Зміна теми (CSRF) |
| GET/POST | `/api/admin/*` | Дашборд, CRUD, налаштування, журнал |
| GET | `/api/openapi` | OpenAPI-документація |

Приклад відповіді списку:

```json
{
  "data": [{ "id": 1, "title": "Bun Portfolio", "tags": ["Bun", "TypeScript"] }],
  "tags": ["Bun", "TypeScript"],
  "meta": {
    "page": 1,
    "perPage": 9,
    "total": 8,
    "totalPages": 1,
    "hasPrev": false,
    "hasNext": false,
    "filters": { "search": "", "tag": "", "featured": false }
  }
}
```

## Як працює авторизація

1. SvelteKit рендерить сторінку й бере сесію з `GET /api/session`, передаючи
   cookie далі.
2. `POST /api/auth/login` перевіряє Zod-схему, CSRF і пароль, після чого
   повертає JWT у JSON.
3. SvelteKit сам виставляє `httpOnly` cookie `session` і робить редірект.
4. Кожен наступний SSR-запит і кожна дія передають cookie на бекенд.
5. CSRF-токен генерується для `jti` сесії; для гостей — для `guest`.

Бекенд не виставляє cookie самостійно — це робить SvelteKit.

## База даних

SQLite-файл за замовчуванням: `storage/portfolio.sqlite` (ігнорується git).

Таблиці:

- `admins` — логін і argon2-хеш пароля;
- `projects` — назва, slug, опис, URL, репозиторій, зображення, теги, прапорці;
- `settings` — key/value для текстів сайту, GitHub і теми;
- `activity_log` — журнал входів і CRUD-дій.

Схема описана в `backend/src/db/schema.ts` (Drizzle). Ініціалізація виконується
через `CREATE TABLE IF NOT EXISTS` в `backend/src/db/seed.ts`, сіди — ідемпотентні.
Існуюча база з попередньої версії сумісна.

## Пагінація

Пагінація є обов'язковою для всіх списків:

- сторінки приймають `?page=` та `?perPage=` (1–48);
- Drizzle-вибірки використовують `LIMIT ? OFFSET ?`;
- GitHub-репозиторії пагінуються після отримання кешу;
- API повертає `meta.total`, `meta.totalPages`, `meta.hasPrev`, `meta.hasNext`.

«Віддати все» одним запитом навмисно не реалізовано.

## Безпека

- JWT підписується HMAC-SHA256 через `new Bun.CryptoHasher("sha256", JWT_SECRET)`.
- Токен містить `sub`, `username`, `jti`, `iat`, `exp`; живе в `httpOnly` cookie.
- Паролі хешуються `Bun.password.hash(..., { algorithm: "argon2id" })`.
- Усі POST-мутації перевіряють CSRF-токен `Bun.CSRF`, прив'язаний до `jti` сесії.
- SvelteKit екранує текст автоматично; HTML-рядки не збираються вручну.
- Завантаження обмежені 5 МБ і типами PNG/JPEG/WebP/GIF/AVIF, імена — UUIDv7.
- Видалення проєкту прибирає файл зображення.

Проєкт навчальний, тому частина компромісів (наприклад, `guest` CSRF-сесія для
неавторизованих) зроблена свідомо. Для продакшену варто додати rate limiting,
ротацію JWT-секрету та перевірку магічних байтів файлів.

## Теми та CSS

Тема зберігається в cookie `theme` (`system`, `light`, `dark`) і перемикається
формою без клієнтського JS. `hooks.server.ts` підставляє `data-theme` та
`--accent` ще до першого рендеру, тому немає миготіння.

CSS використовує `color-scheme`, `prefers-color-scheme`, CSS-змінні,
`color-mix()`, `clamp()`, container queries, нативний `<dialog>` для
підтвердження видалення, `prefers-reduced-motion` і `:focus-visible`.

## Перевірка

```bash
bun run dev

curl -s http://localhost:3001/api/health
curl -s 'http://localhost:3001/api/projects?page=1&perPage=3'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/projects
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/admin
```

У репозиторії налаштований Chrome DevTools MCP (`opencode.json`), яким
перевірялися десктопний і мобільний рендер, відсутність горизонтального скролу,
світла/темна тема, нативний `<dialog>`, вхід, CRUD і журнал дій.

## Статус

Переписування виконано на гілці `dev-elysia`. Гілки `main` і `dev-bun` з
попередніми версіями не змінювалися.
