# AGENTS.md

Інструкції для агентів у цьому репозиторії. Мета: портфоліо як **один нативний Windows Go full-stack application** з templ, HTMX, SQLite. Не відновлювати legacy-стек.

## Мета

Один застосунок на Go. Без паралельного runtime Node/AdonisJS/React/Prisma, без Docker/WSL, без зовнішньої БД.

## Обов'язковий стек

- **Go 1.27.4** (нативний Windows; PowerShell). Не змінювати версію Go без перевірки.
- Chi router `github.com/go-chi/chi/v5`; `net/http`.
- **templ** `github.com/a-h/templ` (`.templ` → `*_templ.go`, `templ generate`).
- **HTMX** `static/js/htmx.min.js`; fragments для `HX-Request`. Чистий CSS; **мінімальний vanilla JS** лише коли потрібно (тема). Без React/Vue/Svelte/Alpine/SPA.
- **SQLite** єдина БД `data/portfolio.db`; `modernc.org/sqlite`, **no CGO**. Без ORM; запити через **sqlc** (`sqlc.yaml`, `db/schema.sql`, `db/queries`, `internal/db`).
- Міграції **Goose** `internal/database/migrations/*.sql`, embedded; ідемпотентно. **Не змінювати існуючі дані; не пересіювати/не видаляти; не виводити `password_hash`.** Зберігати admin credentials.
- **bcrypt**; підтримка читання наявного AdonisJS scrypt. Без JWT/plaintext.
- Сесії cookie + SQLite `sessions`; HttpOnly; SameSite=Lax; Secure під https; **CSRF** hidden `csrf_token`/`X-CSRF-Token`.
- Не Docker/WSL/npm/yarn/bun/pnpm. Тільки PowerShell + `go`. Go-інструменти `templ`, `sqlc`, `goose`, `air` через `go install`.
- Не забувати переписувати **README.md** і **AGENTS.md** при зміні стека.

## Мова

- Відповідай українською.
- Інтерфейс, повідомлення, документація — українською.
- Без зайвих коментарів у Go. Не робити редизайн без запиту.
- Не додавати залежності без потреби.

## Environment, порт, дані

- Один `PORT` (default 3000). `HOST`. `APP_URL`. `DB_PATH`=`data/portfolio.db`. `.env` не комітити; `.env.example`.
- Не друкувати секрети (`.env`, `APP_KEY`, паролі, `password_hash`, ключі, креденшіали) у logs/commits/звіт. Не виводити `.env`.
- Не змінювати шлях до DB; `storage/portfolio.sqlite` лишається; копія `data/portfolio.db`.
- `storage/uploads` не видаляти.

## Правила Go/templ/SQLite

1. Routes Chi; named; HTTP handlers → контролери/методи; бізнес-логіка в сервісах/query-функціях без надмірності.
2. Views templ; повторне → компоненти; layout. Escaping автоматичний; `templ.Raw` лише для довіреного JSON-LD.
3. Дані: sqlc + SQLite; schema змінювати **лише Goose-міграціями**. Стартові дані — seeders, не пересів.
4. Валідація вхідних даних (title≥3, slug, min1, типи, ліміти). Не довіряти payload/query/cookies.
5. Auth + `requireAdmin`; CSRF; Secure/HttpOnly/SameSite. Серверна перевірка кожної мутації.
6. Пагінація: проєкти 9, адмінка, журнал 15. Без необмежених списків.
7. Помилки: `serverError`, `notFound`, recoverer, flash. 404/500.
8. Uploads (якщо додаються): перевіряти розмір/тип/реальний формат; безпечні імена; не client filename як path. (Поточний проєкт: `image` string `/storage/uploads`.)
9. Не створювати JSON API для внутрішніх даних. HTMX fragment + повний HTML.

## Дизайн/CSS

Зберігати дизайн. `static/css/app.css` = джерело. CSS custom properties tokens; світла/темна `data-theme=light|dark|system`; `app_theme`. Semantic HTML; labels; keyboard; focus-visible; reduced-motion; `@layer`/container queries/responsive/print; mobile-first; без horizontal overflow. `@view-transition`. Без Tailwind/Sass/CSS-in-JS. Тема — vanilla JS `app_theme`.

## Функції (зберегти)

**Public:** `/`, `/about`, `/projects`(search/tags/page9), `/projects/:slug`, `/github`, `/robots.txt`, `/sitemap.xml`, SEO meta/canonical/OG/JSON-LD, 404/500, theme.  
**Admin:** `/admin/login`, `POST /admin/logout`, `/admin`, projects CRUD, `/admin/settings`, `/admin/activity`, всі admin захищено. Flash. Login success/error. "Проєкт успішно створено/оновлено", "Проєкт видалено", "Налаштування збережено", "Ви успішно увійшли", "Ви вийшли з панелі адміністратора".

**Моделі:** Admin(id,username,password_hash,created_at); Project(...); Setting(key,value); ActivityLog(id,actor,action,entity,entity_id,details,created_at); sessions.  
Activity log read-only (не писати нові записи без запиту). GitHub page = посилання профілю. Image = string; немає upload UI без запиту.

## PowerShell / перевірка

```powershell
gofmt -w .
go mod tidy
& "$env:USERPROFILE\go\bin\templ.exe" generate   # scripts\templ.ps1
& "$env:USERPROFILE\go\bin\sqlc.exe" generate      # scripts\sqlc.ps1
go vet ./...
go test ./...
go build ./...
go run ./cmd/migrate
go run ./cmd/server
```
Для змін БД: перевірити новий SQLite + rollback + не втрачати дані. Не заявляти, що перевірка пройшла, якщо команда не завершилась exit 0. Не комітити/не push без прямої вказівки. Не змінювати branch.

## Legacy

Не додавати/відновлювати: Nx/NestJS/Next/React/Vue/Svelte/Alpine/Prisma/AdonisJS/Node runtime/npm/pnpm/yarn/bun/Docker/WSL. Legacy AdonisJS-код видаляти лише після перевірки паритету. Один Go app.

## Git

Не комітити/push без вказівки. Не змінювати branch. Не видаляти SQLite-дані. Не друкувати секрети.
