# AGENTS.md

Інструкції для агентів, які працюють із цим репозиторієм.

## Що це

Портфоліо-сайт на **Bun + TypeScript + SQLite** з серверним рендерингом HTML.
Це переписування старого PHP-проєкту; PHP-код видалено повністю.

## Головні правила

1. **Тільки Bun.** Ніяких `node:*` імпортів, `Buffer`, `process`, `node:crypto`,
   `node:path`, `node:fs`. Використовуй `Bun.env`, `Bun.file`, `Bun.write`,
   `Bun.CryptoHasher`, `Bun.password`, `Bun.CSRF`, `bun:sqlite`.
2. **Жодних зовнішніх залежностей** у коді застосунку. Ні фреймворків, ні ORM,
   ні npm-бібліотек. Усе інше — власні реалізації в `src/`.
3. **TypeScript без коментарів.** Код має бути самодостатнім; коментарі не додавати.
4. **Bun-native API.** Спершу звіряйся з документацією Bun, а не з Node-прикладами.
5. **Пагінація обов'язкова** для кожного списку (сторінки, API, GitHub-репозиторії).
   «Віддати все» не реалізовувати.
6. **Гілка `dev-bun`.** Ніколи не комітити в `main` і не змінювати його.
7. **`.env` публічний** і навмисно відстежується git.
8. **Мова інтерфейсу — українська.**

## Команди

```bash
bun src/index.ts        # запуск сервера
bun --watch src/index.ts # режим розробки
bun src/seed.ts         # перевірити/досіяти базу
bunx tsc --noEmit       # перевірка типів (за потреби)
```

Залежностей немає, `bun install` не потрібен. Сервер слухає `PORT` (типово 3000).

## Архітектура

```
src/
├── index.ts        Bun.serve({ routes, error })
├── routes.ts       карта маршрутів (метод → контролер)
├── config.ts       .env, шляхи, константи
├── db.ts           bun:sqlite, схема, ідемпотентні сіди
├── jwt.ts          власний HS256 JWT
├── auth.ts         cookie-сесія, requireAdmin
├── csrf.ts         Bun.CSRF, прив'язка до jti сесії
├── theme.ts        system/light/dark
├── github.ts       GitHub API + JSON-кеш
├── uploads.ts      збереження/видалення зображень
├── helpers.ts      esc, пагінація, slugify, форматування
├── logger.ts       обгортка withLog для хендлерів
├── paths.ts        joinPath/isAbsolutePath без node:path
├── controllers/    public, admin, api
├── models/         admin, project, setting, activity
└── views/          layout, partials, public, admin
public/             style.css, favicon.svg
storage/            sqlite, uploads/, cache/ (усе ігнорується git)
```

### Маршрути

- Публічні: `/`, `/projects`, `/projects/:slug`, `/github`, `/about`,
  `/theme` (POST), `/sitemap.xml`, `/robots.txt`, `/uploads/*`.
- Адмінка: `/admin/login`, `/admin/logout`, `/admin`,
  `/admin/projects`, `/admin/projects/new`, `/admin/projects/:id/edit`,
  `/admin/projects/:id/delete`, `/admin/settings`, `/admin/activity`.
- API: `/api/projects`, `/api/projects/:slug`, `/api/github`, `/api/health`.
- Невідомі шляхи → `publicController.notFound` (404).

## Робота з кодом

- Хендлери приймають `BunRequest`, повертають `Response` (або `Promise<Response>`).
- HTML рендериться рядками в `src/views/`; увесь користувацький текст проходить `esc()`.
- Форми містять `_csrf`; кожен POST перевіряє токен через `csrfVerify`.
- Доступ до БД — тільки через `src/models/*`, запити параметризовані.
- SQL-дати в UTC; під час форматування додається `Z`.
- Шляхи збираються через `joinPath` із `src/paths.ts`.
- Міграції не використовуються: `CREATE TABLE IF NOT EXISTS` + сіди.
- Статичні файли віддаються через `Bun.file`, завантаження — через `{ dir }`.

## Безпека

- JWT підписується HMAC-SHA256 (`new Bun.CryptoHasher("sha256", JWT_SECRET)`),
  живе в `httpOnly` cookie `session`.
- Паролі — `Bun.password` (argon2id). Демо-доступ: `admin` / `admin`.
- CSRF-токен прив'язаний до `jti` сесії; для гостей — `"guest"`.
- Завантаження: до 5 МБ, лише PNG/JPEG/WebP/GIF/AVIF, імена — UUIDv7.
- Видалення проєкту прибирає і файл зображення.

## Перевірка змін

```bash
curl -s http://localhost:3000/api/health
curl -s 'http://localhost:3000/api/projects?page=1&perPage=3'
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/projects
```

Для візуальної перевірки використовуй Chrome DevTools MCP (`opencode.json`):
десктоп і мобільний viewport, відсутність горизонтального скролу, темна тема,
нативний `<dialog>`.

## Чого не робити

- Не повертати PHP-файли й не відновлювати старі скрипти.
- Не додавати `package.json`-залежності без явної потреби.
- Не використовувати `tsconfig.json` (Bun виконує TypeScript напряму).
- Не комітити `storage/*.sqlite`, кеш, завантаження чи логи.
