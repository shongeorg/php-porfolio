# Bun Portfolio

Портфоліо-сайт: **Hono + Drizzle ORM + Zod** на бекенді та **Nuxt 4 (Vue 3) із
серверним рендерингом** на фронтенді. Runtime — **Bun 1.4+**, база — **SQLite**.
Старіший SvelteKit-клієнт залишено в `frontend/` як довідковий, робочий
фронтенд — `frontend2/`.

## Стек

| Шар | Рішення |
|-----|---------|
| Runtime | Bun 1.4+, без Node.js-специфічних API |
| API | Hono 4 + `hono/bun` (`serveStatic`), `hono/cors`, `hono/timing`, `hono/body-limit` |
| Валідація | Zod |
| ORM | Drizzle ORM + `bun:sqlite` |
| Документація | власний OpenAPI 3.1-специфікатор на `/api/openapi` |
| Фронтенд | Nuxt 4.7 + Vue 3.5, SSR, Nitro preset `bun` |
| Сесії | власний JWT (HS256) на `Bun.CryptoHasher` |
| Паролі | `Bun.password` (argon2id) |
| CSRF | `Bun.CSRF`, прив'язаний до `jti` сесії |
| Файли | `Bun.file`, `Bun.write`, `BunFile.delete()` |
| Стилі | BEM + CSS-змінні, світла/темна тема |

Код застосунку не використовує `node:*` і не рендерить HTML на бекенді:
Hono віддає JSON та статичні завантаження, сторінки рендерить Nuxt на сервері.

## Структура

```text
backend/
├── src/
│   ├── index.ts              Hono-застосунок, middleware, Bun.serve-експорт
│   ├── openapi.ts            OpenAPI 3.1-специфікатор
│   ├── config.ts             .env, шляхи, константи
│   ├── auth.ts               JWT-сесія, currentAdmin
│   ├── jwt.ts                власний HS256 JWT
│   ├── csrf.ts               Bun.CSRF-обгортка
│   ├── schemas.ts            Zod-схеми запитів і форм
│   ├── theme.ts              system/light/dark
│   ├── github.ts             GitHub API + файловий кеш
│   ├── uploads.ts            збереження/видалення зображень
│   ├── helpers.ts            slugify, теги, form-хелпери
│   ├── logger.ts             Hono-middleware логування
│   ├── paths.ts              joinPath без node:path
│   ├── db/                   client, schema, seed
│   ├── models/               admin, project, setting, activity
│   └── routes/               public, session, admin, http, serialize
├── drizzle.config.ts
├── package.json
└── tsconfig.json

frontend2/
├── app/
│   ├── app.vue               шапка, навігація, тема, футер
│   ├── error.vue             сторінка помилки
│   ├── components/           Icon, ProjectCard, Pagination, ProjectForm…
│   ├── composables/          api.ts (SSR + cookie), seo.ts
│   ├── middleware/           admin.ts (guard адмінки)
│   ├── pages/                публічні сторінки та адмінка
│   ├── utils/                format.ts, types.ts
│   └── assets/css/           style.css
├── server/
│   ├── api/                  проксі API, вхід/вихід, CSRF-мутації
│   ├── routes/               uploads, sitemap.xml, robots.txt
│   └── utils/backend.ts      виклики Hono з cookie
├── public/                   favicon.svg
├── nuxt.config.ts
├── tsconfig.json
└── package.json

frontend/                    старий SvelteKit-клієнт (не використовується)

scripts/
├── dev.ts                    backend + Nuxt у режимі розробки
└── start.ts                  production-запуск зі збірки Nuxt

storage/                      sqlite, uploads/, cache/ (ігнорується git)
```

## Запуск

```bash
bun install

bun run dev        # backend :3001 + Nuxt :3000
bun run seed       # перевірити/досіяти базу
bun run typecheck  # tsc для backend + vue-tsc для frontend2

bun run build      # збірка Nuxt (.output)
bun run start      # backend + зібраний Nuxt
```

Окремі частини:

```bash
bun run dev:backend
bun run dev:nuxt
bun run check:svelte   # перевірка старого SvelteKit-клієнта
```

Публічна адреса — `http://localhost:3000`, API — `http://localhost:3001`.
Nuxt-сервер проксіює `/api/*` та `/uploads/*` на Hono, тому браузер бачить лише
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

Nuxt отримує `apiUrl` через `runtimeConfig` (`API_URL`), а `PUBLIC_URL`
використовує для canonical-посилань. `CORS_ORIGINS` за замовчуванням береться з
`PUBLIC_URL`; ліміт тіла запиту на бекенді — 5 МБ + запас.

## Маршрути

### Сторінки Nuxt (SSR)

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/` | Головна: hero, статистика, вибрані проєкти |
| GET | `/projects` | Список: пошук, тег, пагінація |
| GET | `/projects/:slug` | Деталі проєкту + схожі |
| GET | `/github` | GitHub-профіль, репозиторії, пагінація |
| GET | `/about` | Про мене, стек, контакти |
| POST | `/api/theme` | Перемикання теми (cookie `theme`) |
| GET | `/sitemap.xml` | Динамічна карта сайту |
| GET | `/robots.txt` | robots.txt |
| GET | `/api/*` | Проксі на Hono |
| GET | `/uploads/*` | Проксі завантажень |

### Адмінка (JWT cookie)

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/admin/login` | Вхід |
| POST | `/api/auth/login` | Вхід, Nuxt виставляє cookie `session` |
| POST | `/api/auth/logout` | Вихід (CSRF) |
| GET | `/admin` | Дашборд |
| GET | `/admin/projects` | Проєкти: пошук і пагінація |
| GET | `/admin/projects/new` | Форма створення |
| GET | `/admin/projects/:id/edit` | Форма редагування |
| POST | `/api/admin/projects` | Створення + завантаження зображення |
| POST | `/api/admin/projects/:id` | Оновлення |
| POST | `/api/admin/projects/:id/delete` | Видалення (CSRF) |
| GET | `/admin/settings` | Налаштування сайту |
| POST | `/api/admin/settings` | Збереження налаштувань |
| GET | `/admin/activity` | Журнал дій із пагінацією |

### JSON API (Hono, порт 3001)

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/api/health` | Статус, runtime, версія Hono |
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
| GET | `/api/openapi` | OpenAPI 3.1-документація |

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

1. Nuxt рендерить сторінку й бере сесію з `GET /api/session`, передаючи cookie
   далі через `useRequestHeaders(["cookie"])`.
2. `POST /api/auth/login` перевіряє Zod-схему, CSRF і пароль, після чого
   повертає JWT у JSON.
3. Nuxt server route виставляє `httpOnly` cookie `session` і повертає шлях для
   редіректу.
4. Кожен наступний SSR-запит і кожна дія передають cookie на бекенд.
5. CSRF-токен генерується для `jti` сесії; для гостей — для `guest`.

Hono не виставляє cookie самостійно — це робить Nuxt у `server/api/auth/*`.

## База даних

SQLite-файл за замовчуванням: `storage/portfolio.sqlite` (ігнорується git).

Таблиці:

- `admins` — логін і argon2-хеш пароля;
- `projects` — назва, slug, опис, URL, репозиторій, зображення, теги, прапорці;
- `settings` — key/value для текстів сайту, GitHub і теми;
- `activity_log` — журнал входів і CRUD-дій.

Схема описана в `backend/src/db/schema.ts` (Drizzle). Ініціалізація виконується
через `CREATE TABLE IF NOT EXISTS` в `backend/src/db/seed.ts`, сіди — ідемпотентні.
Існуюча база з попередніх версій сумісна.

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
- Vue екранує текст автоматично; `v-html` використовується лише для власних SVG.
- Посилання користувача проходять через `safeHref`.
- Завантаження обмежені 5 МБ і типами PNG/JPEG/WebP/GIF/AVIF, імена — UUIDv7.
- Видалення проєкту прибирає файл зображення.

Проєкт навчальний, тому частина компромісів (наприклад, `guest` CSRF-сесія для
неавторизованих) зроблена свідомо. Для продакшену варто додати rate limiting,
ротацію JWT-секрету та перевірку магічних байтів файлів.

## Теми та CSS

Тема зберігається в cookie `theme` (`system`, `light`, `dark`) і перемикається
формою без клієнтського JS. `app.vue` підставляє `data-theme` та `--accent` у
`<html>` ще до першого рендеру, тому немає миготіння.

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
перевіряються десктопний і мобільний рендер, відсутність горизонтального скролу,
світла/темна тема, нативний `<dialog>`, вхід, CRUD і журнал дій.

## Статус

Переписування на Hono + Nuxt виконано на гілці `dev-hono`. Гілки `main`,
`dev-bun` і `dev-elysia` з попередніми версіями не змінювалися.
