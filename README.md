# PHP Portfolio — навчальний проєкт на HTMX

Чистий PHP 8.3+ портфоліо без фреймворків, без Node-білду, без Docker, без зовнішніх сервісів.
Сховище даних — SQLite через PDO. Інтерактивність — **HTMX** (server-rendered fragments). Авторизація адмінки — **PHP sessions** (без JWT).

## Вимоги

- PHP **8.3+** (тестовано на 8.4)
- Розширення `pdo_sqlite`, `sqlite3`, `mbstring`
- Нічого іншого. **Composer не потрібен. Node.js не потрібен.** HTMX вендориться локально в `public/vendor/htmx.min.js`.

Перевірити:
```sh
php -v
php -m | grep -Ei 'sqlite|mbstring'
```

## Запуск

```sh
php -S localhost:3000 -t public
```

Відкрийте `http://localhost:3000/`.

Або через скрипт: `sh scripts/serve.sh`. Головне — запускається саме `php -S localhost:3000 -t public`, без реверс-проксі чи зовнішнього сервера.

База SQLite створюється **автоматично** за шляхом `DB_PATH` при першому запуску; міграції застосовуються автоматично. Потрібні директорії `storage/`, `storage/sessions`, `storage/cache`, `storage/logs` створюються за потреби. Очистити й перезібрати базу можна видаливши `storage/portfolio.sqlite`.

## Конфігурація `.env`

Файл `.env` у корені навмисно закомічений (навчальний проєкт). Невикористані ключі не викликають помилок. Реальні змінні оточення мають пріоритет над файлом. Значення не замінювати продакшн-орієнтованими.

```ini
PORT=3000
PUBLIC_URL=http://localhost:3000
DB_PATH=storage/portfolio.sqlite
JWT_SECRET=dev-bun-portfolio-secret
JWT_TTL_SECONDS=604800
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
GITHUB_USERNAME=octocat
```

- `PORT` / `PUBLIC_URL` — для посилань; сам веб-сервер запускається на `localhost:3000`.
- `DB_PATH` — шлях до SQLite (відносний шлях рахується від кореня проєкту).
- `JWT_*` — зберігаються для сумісності навчальної конфігурації, **JWT не реалізовано й не використовується**. Автентифікація — PHP-сесії.
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` — облікові дані адмінки. За замовчуванням `admin` / `admin`. Пароль у БД зберігається лише як `password_hash`, ніколи відкритим текстом.
- `GITHUB_USERNAME` — логін GitHub для блоку профілю. Інформація з GitHub **опційна**: якщо API недоступний, сайт працює далі, панель просто не показується. Ніяких зовнішніх API для основного контенту.

## Адмінка

- Вхід: `/admin/login`, **`admin` / `admin`** (з `.env`). Адмінка `/admin`, проєкти `/admin/projects`.
- Усі адмін-маршрути захищені middleware авторизації. Вихід — `POST /admin/logout`.
- Після успішного входу `session_regenerate_id(true)`. Захист сесії: `use_strict_mode`, `httponly`, `SameSite=Lax`, `secure=0` (локальний HTTP), `use_only_cookies`, сесії в `storage/sessions`.
- **CSRF**: токен у сесії + hidden-поле `csrf_token` / заголовок `X-CSRF-Token`, `hash_equals`, перевірка для всіх `POST`. Без валідного токена — `403`.
- CRUD проєктів: створення / редагування / видалення, перемикання видимості, зміна порядку (↑/↓), валідація на сервері, підготовлені вирази PDO, транзакції для мультизмін. Усі мутації лише через `POST`.
- HTMX: форми та кнопки оновлюють `#projects-panel` частковими фрагментами; `HX-Request` визначає формат відповіді, але **не** довіряється для безпеки; валідація — server-rendered `422`; конфлікти/помилки — `403/404/405/500`. `hx-confirm` для видалення.

### Маршрути

```
GET  /                                  головна портфоліо
GET  /admin                             дашборд
GET  /admin/login
POST /admin/login                       +CSRF
POST /admin/logout                      +CSRF
GET  /admin/projects
GET  /admin/projects/create
POST /admin/projects                    +CSRF
GET  /admin/projects/{id}/edit
POST /admin/projects/{id}/update        +CSRF
POST /admin/projects/{id}/delete        +CSRF
POST /admin/projects/{id}/visibility    +CSRF
POST /admin/projects/reorder            +CSRF
```
Невідомий маршрут → `404`. Непідтримуваний метод → `405`. Мутацій через `GET` немає.

## База даних

SQLite, `PRAGMA foreign_keys = ON`, `busy_timeout`, prepared statements, індекси, constraints.

Таблиці:
- `projects(id, title, description, image_path, github_url, site_url, tags, sort_order, is_active, created_at, updated_at)` — проєкти, опис, зображення, посилання, технології, порядок, видимість.
- `admins(id, username UNIQUE, password_hash, created_at, updated_at)` — адмін (хеш `password_hash`, сид з `.env`, синхронізується).
- `schema_migrations(version, applied_at)` — версія схеми; міграції ідемпотентні.

## HTMX

Вендориться `public/vendor/htmx.min.js` (htmx 2.x), без збірки. `public/index.js` лише налаштовує `htmx.config.responseHandling` (своп на `422`) та адаптивне меню; бізнес-логіка лишається в PHP. Server-rendered HTML-фрагменти, `hx-post`, `hx-get`, `hx-target`, `hx-swap`, `hx-confirm`, `HX-Redirect`. Не SPA, не JSON для того, що природно є HTML.

## Стилі

`public/index.css` — сучасний CSS3, CSS custom properties, CSS Grid, Flexbox, responsive, semantic HTML, доступність, `prefers-color-scheme` dark, `prefers-reduced-motion`, `color-scheme`. Без Tailwind/Bootstrap/препроцесорів/JS-фреймворків. Рекомендації Modern Web Guidance застосовано.

## Архітектура

```
public/                 вхід + статика (front controller public/index.php)
  index.php             роутер + обробка помилок + сесії + autoload
  index.css, index.js, vendor/htmx.min.js, favicon.svg, robots.txt, sitemap.xml
src/
  Controllers/          обробка запитів
  Services/             бізнес-логіка (Project, Auth, GitHub, SEO)
  Repositories/         доступ до БД (PDO)
  Middleware/           Auth, CSRF, Security headers
  Database/             Connection + Migration (SQLite)
  Support/              Config, Env, Session, Csrf, Router, Request, Response, View, Logger, helpers
views/                  PHP-шаблони + layouts + components (екранування e())
  layouts/, components/, admin/, errors/
data/seo.json           SEO-метадані
storage/                SQLite, sessions, cache, logs (рантайм)
.env                    конфігурація (закомічена)
```

Без DI-контейнера, ORM, event bus, service locator. Без коментарів у коді — лише docblocks.

## Безпека

PDO prepared statements; output escaping `htmlspecialchars(ENT_QUOTES|ENT_SUBSTITUTE, UTF-8)`; безпечна валідація URL (`http/https`, без `javascript:`/`data:`); безпечні шляхи зображень (без `..`, схем, виходу за `public/`); CSRF; session id regeneration; авторизація на кожному адмін-маршруті; `password_hash`/`password_verify`; без plaintext-паролів у БД; без JWT; `404/405/403`; приховання помилок/стеку/шляхів; логування в `storage/logs`; security headers (`nosniff`, `DENY`, `Referrer-Policy`, `COOP`).

## Тести та верифікація

Синтаксис:
```sh
find src public views -name '*.php' -print0 | xargs -0 -n1 php -l
```

Покривають: міграції/ініціалізацію БД, CRUD, валідацію некоректного вводу, порядок, видимість, CSRF-відхилення, безпечні URL/зображення, екранування, `404/405`, роутер, парсинг GitHub, хешування пароля адміна.

Застосунок реально запускався й перевірявся в браузері (Chrome DevTools): публічна сторінка, GitHub-панель, вхід `admin/admin`, session persistence, **CSRF-відхилення**, **404/405**, неавторизований доступ, **HTMX**-часткові оновлення, **додавання**, **редагування**, **видалення**, перемикання видимості, зміна порядку, валідація форм, вихід.
