# Portfolio — Go + SQLite

Нативний Windows-застосунок (PowerShell, без Docker/WSL) поверх Go.

Один full-stack app на **Go 1.27.4**: Chi router, `net/http`, **templ**, **HTMX** (vanilla JS лише для теми), SQLite через **modernc.org/sqlite** (no CGO), запити генеруються **sqlc**, міграції **Goose**, паролі **bcrypt** (читання старого AdonisJS scrypt підтримується). Дизайн і український контент збережено з попередньої реалізації; чистий CSS, токени `app.css`, світла/темна тема, адаптив.

## Мова

Інтерфейс, повідомлення та документація — **українською**.

## Вимоги

- Go **1.27.4** (точна версія). Без Node, npm, pnpm, Docker, WSL, зовнішньої БД.
- Інструменти (за потреби генерації): `templ`, `sqlc`, `goose` через `go install ...`. Готовий застосунок генерує `*_templ.go` і sqlc-код; для збірки `go build` достатньо Go.

## Швидкий старт (PowerShell)

```powershell
go version                      # go1.27.4
Copy-Item .env.example .env     # не заповнюй та не коміть секрети
go mod tidy
go run ./cmd/migrate            # Goose, ідемпотентно, не стирає дані
go run ./cmd/server             # http://127.0.0.1:3000
```

Або `scripts\dev.ps1`, `scripts\build.ps1`, `scripts\run.ps1`, `scripts\test.ps1`, `scripts\vet.ps1`, `scripts\migrate.ps1`, `scripts\sqlc.ps1`, `scripts\templ.ps1`.

## База даних

- Один SQLite-файл: **`data/portfolio.db`**. Схема + дані збережені; нічого не пересіюється/не видаляється.
- При старті `go run ./cmd/server` застосунок сам запускає Goose-міграції (embedded). `go run ./cmd/migrate` — окремо.
- WAL, `busy_timeout`, `foreign_keys`, `SetMaxOpenConns(1)`.
- `storage/uploads/` для зображень; `/storage/uploads/*` віддається статично; `/css/*`, `/js/*`, `/favicon.svg`.
- sqlc: `sqlc.yaml`, `db/schema.sql`, `db/queries/*.sql` → `internal/db`. `scripts\sqlc.ps1` перегенеровує.
- templ: `internal/app/views/*.templ` → `*_templ.go`. `scripts\templ.ps1`.

## Змінні оточення (`.env`, не комітити)

- `PORT` (default `3000`)
- `HOST` (default `127.0.0.1`)
- `APP_URL` (default `http://localhost:3000`; `https` вмикає Secure-cookie)
- `DB_PATH` (default `data/portfolio.db`)

**Не друкувати `.env`, APP_KEY, паролі, `password_hash`, ключі.** Сесії в таблиці `sessions` SQLite.

## Функції

**Публічні:** Головна (`/`), Про мене (`/about`), Проєкти (`/projects`, пошук `?search=`, теги, пагінація 9/сторінку), деталі `/projects/:slug`, GitHub (`/github`, профіль із `settings.github_username`), `/robots.txt`, `/sitemap.xml`, SEO meta + canonical + Open Graph + JSON-LD, 404/500, тема `app_theme=light|dark|system`, HTMX-fragment для списку проєктів при `HX-Request`.

**Адмінка** (`/admin`, захищено auth; CSRF; сесії SQLite): вхід `/admin/login`, вихід `POST /admin/logout`, Панель `/admin`, Проєкти CRUD `/admin/projects` + `/new` + `/:id/edit` + `POST /:id` + `POST /:id/delete`, Налаштування `/admin/settings`, Журнал `/admin/activity` (пагінація 15). Валідація: title≥3, slug `^[a-z0-9-]+$`, siteTitle/siteTagline/githubUsername≥1. Flash.

**Auth:** bcrypt; читання наявного AdonisJS `$scrypt$...`. Cookie `portfolio_session` HttpOnly SameSite=Lax (+Secure під https), `app_theme` JS. Session id + CSRF у SQLite.

## Архітектура

```
cmd/server      HTTP entrypoint (net/http + Chi, graceful shutdown)
cmd/migrate     Goose entrypoint
internal/config env -> Config
internal/database SQLite (modernc, no CGO) + embedded Goose migrations
internal/database/migrations *.sql
internal/db      sqlc-generated queries/models
internal/app     Server, routes, middleware (requestID, logging, recover, security headers, CSRF, auth), handlers
internal/app/views templ components + view models
internal/auth    bcrypt + legacy scrypt verify
db/schema.sql db/queries sqlc
static/css/app.css static/js app.js htmx.min.js static/favicon.svg
data/portfolio.db storage/uploads
```

## Перевірка

```powershell
gofmt -w .
go vet ./...
go test ./...
go build ./...
go build -o bin\portfolio.exe ./cmd/server
```
