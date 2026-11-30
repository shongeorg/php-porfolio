# Bun Portfolio

Навчальний портфоліо-сайт, переписаний з чистого PHP на **Bun + TypeScript + SQLite**.
Без фреймворків, ORM, збирача та сторонніх бібліотек: тільки вбудовані API Bun,
власний роутер на `Bun.serve`, власні JWT-сесії та серверний рендеринг HTML.

## Стек

| Шар | Рішення |
|-----|---------|
| Runtime | Bun 1.4+ |
| Мова | TypeScript (Bun виконує `.ts` напряму) |
| HTTP | `Bun.serve({ routes })` |
| База | `bun:sqlite` |
| Сесії | власний JWT (HS256) на `Bun.CryptoHasher` |
| Паролі | `Bun.password` (argon2id) |
| CSRF | `Bun.CSRF` |
| Файли | `Bun.file`, `Bun.write`, `BunFile.delete()` |
| Стилі | BEM + CSS-змінні, світла/темна тема |

Жодного `node:*` імпорту та жодної npm-бібліотеки в коді застосунку.

## Запуск

```bash
bun run src/index.ts
# або
bun run dev
```

Сервер стартує на `http://localhost:3000`, база й демо-дані створюються автоматично.

```bash
bun run seed   # перевірити/досіяти базу вручну
```

Окремий `bun install` не потрібен: залежностей немає.

### Демо-доступ

- Адмінка: `http://localhost:3000/admin/login`
- Логін: `admin`
- Пароль: `admin`

Пароль і логін задаються у `.env` (`ADMIN_USERNAME`, `ADMIN_PASSWORD`) і застосовуються
лише під час першого сіду, коли таблиця `admins` порожня.

## Змінні середовища

`.env` **навмисно не ігнорується** git — це навчальний проєкт і конфіг має бути видимим.

```dotenv
PORT=3000
PUBLIC_URL=http://localhost:3000
DB_PATH=storage/portfolio.sqlite
JWT_SECRET=dev-bun-portfolio-secret
JWT_TTL_SECONDS=604800
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
GITHUB_USERNAME=octocat
```

Bun читає `.env` автоматично, код звертається до нього через `Bun.env`.

## Маршрути

### Публічні

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/` | Головна: hero, статистика, вибрані проєкти |
| GET | `/projects` | Список проєктів: пошук, тег, пагінація |
| GET | `/projects/:slug` | Деталі проєкту + схожі проєкти |
| GET | `/github` | Жива панель GitHub із файловим кешем |
| GET | `/about` | Про мене, стек, контакти |
| POST | `/theme` | Перемикання теми через cookie |
| GET | `/sitemap.xml` | Динамічна карта сайту |
| GET | `/robots.txt` | robots.txt |
| GET | `/uploads/*` | Завантажені зображення |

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

### JSON API

| Метод | Шлях | Опис |
|-------|------|------|
| GET | `/api/projects?page=1&perPage=9&search=&tag=` | Пагінований список активних проєктів |
| GET | `/api/projects/:slug` | Один проєкт |
| GET | `/api/github?page=1&perPage=6` | GitHub-профіль + пагіновані репозиторії |
| GET | `/api/health` | Статус сервера |

Приклад відповіді списку:

```json
{
  "data": [{ "id": 1, "title": "Bun Portfolio", "tags": ["Bun", "TypeScript"] }],
  "meta": {
    "page": 1,
    "perPage": 9,
    "total": 8,
    "totalPages": 1,
    "hasPrev": false,
    "hasNext": false,
    "filters": { "search": "", "tag": "" }
  }
}
```

## Структура

```text
src/
├── index.ts              Bun.serve + ініціалізація БД
├── routes.ts             карта маршрутів
├── config.ts             шляхи та .env
├── db.ts                 SQLite, схема, сіди
├── jwt.ts                власний HS256 JWT
├── auth.ts               cookie-сесія, requireAdmin
├── csrf.ts               Bun.CSRF-обгортка
├── theme.ts              system/light/dark
├── github.ts             GitHub API + файловий кеш
├── uploads.ts            збереження/видалення зображень
├── helpers.ts            esc, пагінація, slugify, дати
├── logger.ts             логування запитів
├── paths.ts              власний join без node:path
├── controllers/          public, admin, api
├── models/               admin, project, setting, activity
└── views/                layout, partials, public, admin
public/
├── style.css
└── favicon.svg
storage/
├── uploads/              завантажені зображення
└── cache/                кеш GitHub
```

## База даних

SQLite-файл за замовчуванням: `storage/portfolio.sqlite` (ігнорується git).

Таблиці:

- `admins` — логін і argon2-хеш пароля;
- `projects` — назва, slug, опис, URL, репозиторій, зображення, теги, прапорці;
- `settings` — key/value для текстів сайту, GitHub і теми;
- `activity_log` — журнал входів і CRUD-дій.

Схема створюється через `CREATE TABLE IF NOT EXISTS`, сіди — ідемпотентно.

## Пагінація

Пагінація є обов'язковою для всіх списків:

- сторінки приймають `?page=` та `?perPage=` (1–48);
- SQL-вибірки використовують `LIMIT ? OFFSET ?`;
- GitHub-репозиторії пагінуються після отримання кешу;
- API повертає `meta.total`, `meta.totalPages`, `meta.hasPrev`, `meta.hasNext`.

«Віддати все» одним запитом навмисно не реалізовано.

## Безпека та сесії

- JWT підписується HMAC-SHA256 через `new Bun.CryptoHasher("sha256", JWT_SECRET)`.
- Токен містить `sub`, `username`, `jti`, `iat`, `exp`; зберігається в `httpOnly` cookie.
- Паролі хешуються `Bun.password.hash(..., { algorithm: "argon2id" })`.
- Усі POST-мутації перевіряють CSRF-токен `Bun.CSRF`, прив'язаний до `jti` сесії.
- Вивід користувацьких даних проходить через `esc()` (`htmlspecialchars`-еквівалент).
- Завантаження обмежені 5 МБ і типами PNG/JPEG/WebP/GIF/AVIF.

Проєкт навчальний, тому частина компромісів (наприклад, `guest` CSRF-сесія для
неавторизованих) зроблена свідомо. Для продакшену варто додати rate limiting,
ротацію JWT-секрету та перевірку магічних байтів файлів.

## Теми та CSS

Тема зберігається в cookie `theme` (`system`, `light`, `dark`) і перемикається
формою без клієнтського JS. CSS використовує:

- `color-scheme` і `prefers-color-scheme`;
- CSS-змінні та `color-mix()`;
- `clamp()` для типографіки;
- `repeat(auto-fill, minmax(min(100%, 20rem), 1fr))` для сіток;
- container queries для карток;
- нативний `<dialog>` для підтвердження видалення;
- `prefers-reduced-motion` і `:focus-visible`.

## Перевірка

```bash
bun src/index.ts
curl -s http://localhost:3000/api/health
curl -s 'http://localhost:3000/api/projects?page=1&perPage=3'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/projects
```

У репозиторії також налаштований Chrome DevTools MCP (`opencode.json`), яким
перевірялися десктопний/мобільний рендер, відсутність горизонтального скролу,
темна тема та нативний діалог видалення.

## Статус

Це переписування виконано на гілці `dev-bun`. Гілка `main` зі старою PHP-версією
не змінювалася.
