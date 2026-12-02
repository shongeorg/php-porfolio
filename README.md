# Portfolio — Nx + NestJS + Next.js + Storybook

Портфоліо-сайт як монорепозиторій **Nx**: JSON API на **NestJS** (Fastify),
SSR-клієнт на **Next.js** (App Router), спільні типізовані бібліотеки та
UI-компоненти з **Storybook**. Дані — **SQLite** через **Prisma ORM**.

## Стек

| Шар | Технології |
|-----|------------|
| Монорепозиторій | Nx 24, pnpm 12, Node.js 24 |
| API | NestJS 12 + Fastify, `@nestjs/swagger` |
| ORM / БД | Prisma 7 + `better-sqlite3` (SQLite) |
| Валідація / контракти | Zod 4, спільні типи `@portfolio/contracts` |
| Клієнт | Next.js 16 (App Router), React 19, Server Actions |
| UI / документація | Storybook 10 (`@storybook/react-vite`), a11y addon |
| Мова | TypeScript 6 |

## Структура

```text
apps/
├── api/                     NestJS + Fastify
│   └── src/
│       ├── main.ts          bootstrap, CORS, cookie, multipart, static, Swagger
│       ├── app.module.ts    модулі та провайдери
│       ├── config.ts        .env, storage, ліміти
│       ├── public/          публічні GET-маршрути
│       ├── auth/            логін, логаут, сесія, тема
│       ├── admin/           захищений CRUD, налаштування, журнал
│       ├── projects/        вибірка, пагінація, серіалізація
│       ├── settings/        key/value налаштування
│       ├── activity/        журнал дій
│       ├── github/          GitHub API + файловий кеш
│       ├── uploads/         збереження зображень
│       ├── common/          JWT, сесія, CSRF, помилки, хелпери
│       ├── prisma/          PrismaService
│       └── generated/       згенерований Prisma Client (gitignored)
└── web/                     Next.js App Router
    ├── app/
    │   ├── page.tsx         головна
    │   ├── projects/        список + деталі
    │   ├── github/          живий GitHub
    │   ├── about/           про проєкт
    │   ├── admin/           login + захищена адмінка
    │   ├── actions.ts       Server Actions для мутацій
    │   ├── api/[...path]/   проксі на Nest API
    │   └── uploads/[...path] проксі завантажень
    ├── lib/                 env, server-api, site, seo, proxy
    ├── proxy.ts             Next 16 proxy (x-pathname)
    └── next.config.ts

libs/
├── contracts/               Zod-схеми + DTO (спільні для API й web)
├── api-client/              типізований fetch-клієнт
├── ui/                      React-компоненти + *.stories.tsx
│   └── .storybook/          конфігурація Storybook
└── utils/                   форматери, safeHref, query-хелпери

prisma/
└── schema.prisma            Admin, Project, Setting, ActivityLog

storage/                     SQLite, uploads/, cache/ (gitignored)
```

## Вимоги

- Node.js **24.15+ < 25** (`.nvmrc` — 24.22.1)
- pnpm **12.25.1** (через `corepack`)

```bash
corepack enable
corepack pnpm install
```

## Налаштування

`.env` лежить у корені та **навмисно відстежується git** (демо-конфіг).

```dotenv
FRONTEND_PORT=3000
API_PORT=3001
PUBLIC_URL=http://localhost:3000
API_URL=http://localhost:3001
DB_PATH=storage/portfolio.sqlite
JWT_SECRET=dev-portfolio-secret
JWT_TTL_SECONDS=604800
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
GITHUB_USERNAME=octocat
```

- `API_URL` читає Next на сервері; `PUBLIC_URL` — canonical/SEO.
- `CORS_ORIGINS` (необов'язково) типово = `PUBLIC_URL` + localhost-порти.
- Демо-вхід в адмінку: **admin / admin**.

Ініціалізація бази:

```bash
corepack pnpm prisma generate   # Prisma Client → apps/api/src/generated
corepack pnpm prisma db push    # створює storage/portfolio.sqlite
```

## Команди

```bash
corepack pnpm dev            # API :3001 + Next :3000
corepack pnpm dev:api        # тільки Nest (nest start --watch)
corepack pnpm dev:web        # тільки Next (next dev)
corepack pnpm build          # збірка api + web
corepack pnpm start          # production-запуск api + web
corepack pnpm typecheck      # tsc для всіх проєктів
corepack pnpm storybook      # Storybook :6006
corepack pnpm build-storybook # статична збірка storybook-static/
```

Окремі проєкти Nx:

```bash
corepack pnpm nx serve api
corepack pnpm nx dev web
corepack pnpm nx typecheck web
corepack pnpm nx storybook ui
```

> `lint` і `test` цілі поки не налаштовані — окремих лінтерів/тестів у
> репозиторії немає.

## Маршрути

### Сторінки Next

| Метод | Шлях | Призначення |
|-------|------|-------------|
| GET | `/` | головна: hero, статистика, вибрані проєкти |
| GET | `/projects` | список із пошуком, тегами й пагінацією |
| GET | `/projects/:slug` | деталі проєкту + схожі |
| GET | `/github` | профіль і репозиторії з GitHub API |
| GET | `/about` | про сайт і власника |
| GET | `/admin/login` | форма входу |
| GET | `/admin` | дашборд |
| GET | `/admin/projects` | список проєктів в адмінці |
| GET | `/admin/projects/new` | створення |
| GET | `/admin/projects/:id/edit` | редагування |
| GET | `/admin/settings` | налаштування сайту |
| GET | `/admin/activity` | журнал дій |
| GET | `/sitemap.xml`, `/robots.txt` | SEO |
| ALL | `/api/*` | проксі на Nest API |
| GET | `/uploads/*` | проксі зображень |

### API Nest (порт 3001)

| Метод | Шлях | Призначення |
|-------|------|-------------|
| GET | `/api/health` | статус, runtime, фреймворк |
| GET | `/api/settings` | публічні налаштування |
| GET | `/api/stats` | лічильники проєктів |
| GET | `/api/projects?page=&perPage=&search=&tag=&featured=&order=` | пагінований список |
| GET | `/api/projects/:slug` | деталі + схожі |
| GET | `/api/github?page=&perPage=` | GitHub-профіль + репозиторії |
| GET | `/api/session` | адмін, CSRF-токен, тема |
| POST | `/api/auth/login` | логін → JWT у JSON |
| POST | `/api/auth/logout` | логаут (CSRF) |
| POST | `/api/theme` | зміна теми (CSRF) |
| GET | `/api/admin/dashboard` | статистика + останні дії |
| GET | `/api/admin/projects` | список в адмінці |
| GET | `/api/admin/projects/:id` | один проєкт |
| POST | `/api/admin/projects` | створення (multipart + CSRF) |
| POST | `/api/admin/projects/:id` | редагування |
| POST | `/api/admin/projects/:id/delete` | видалення |
| GET/POST | `/api/admin/settings` | читання/збереження налаштувань |
| GET | `/api/admin/activity` | журнал із пагінацією |
| GET | `/api/openapi` | OpenAPI 3.1 (Swagger JSON) |

## Як працює авторизація

1. Next рендерить сторінку й викликає Nest через `@portfolio/api-client`,
   передаючи cookie поточного запиту (`cookieHeader()`).
2. `POST /api/auth/login` перевіряє Zod-схему, CSRF і пароль (argon2id),
   повертає JWT у JSON.
3. **Next** (Server Action) виставляє `httpOnly` cookie `session`. Nest cookie
   не ставить.
4. CSRF-токен прив'язаний до `jti` сесії; для гостей — до `guest`.
5. Захищений layout `admin/(protected)` перевіряє сесію, інакше редірект на
   `/admin/login`.

## Дані

SQLite: `storage/portfolio.sqlite` (gitignored).

- `Admin` — логін і argon2-хеш пароля;
- `Project` — назва, slug, опис, URL, репозиторій, зображення, теги, порядок;
- `Setting` — key/value (SEO, власник, GitHub, тема, акцент);
- `ActivityLog` — журнал CRUD-дій.

Prisma Client генерується в `apps/api/src/generated/prisma` і **не комітиться**.
Міграції не використовуються: `prisma db push` синхронізує схему.

## Безпека

- JWT HS256 (`node:crypto`), `sub`, `username`, `jti`, `iat`, `exp`;
  `httpOnly` cookie `session`.
- Паролі — `@node-rs/argon2` (argon2id).
- CSRF — HMAC-токен, прив'язаний до `jti`; кожен POST містить `_csrf`.
- Завантаження: до 5 МБ, лише PNG/JPEG/WebP/GIF/AVIF, імена — UUIDv7.
- Видалення проєкту прибирає файл зображення.
- Next проксі не пропускає hop-by-hop заголовки; користувацькі посилання
  проходять через `safeHref`.

## Перевірка

```bash
corepack pnpm dev

curl -s http://localhost:3001/api/health
curl -s 'http://localhost:3001/api/projects?page=1&perPage=3'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/projects
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/admin
```

Візуальна перевірка — Chrome DevTools MCP (`opencode.json`): десктоп і
мобільний viewport `390x844`, відсутність горизонтального скролу, світла/темна
тема, нативний `<dialog>`, вхід в адмінку, CRUD, пагінація.

## Гілка

Робоча гілка — **`dev-nest`**. `main`, `dev-bun`, `dev-elysia` не змінювати.
