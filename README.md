# Portfolio

Особисте портфоліо як одна full-stack application на AdonisJS 7. Публічні сторінки, адмінка, CRUD проєктів і налаштування рендеряться на сервері через Edge.

## Стек

- Node.js 26.14.0 (`.nvmrc`)
- AdonisJS 7.7
- TypeScript
- Edge templates
- Lucid ORM + SQLite
- VineJS
- Auth і session на офіційних пакетах AdonisJS
- Shield/CSRF
- Vite
- Japa
- HTML, чистий CSS і мінімальний vanilla JS

Nx, NestJS, Next.js, React, Prisma, Tailwind, Sass і окремий frontend/backend не використовуються.

## Вимоги

- Node.js 26.14.0
- pnpm 12.25.1

```powershell
corepack enable
pnpm install
```

## Запуск

```powershell
pnpm dev
```

Застосунок буде доступний на `http://localhost:3000`.

Для запуску без HMR:

```powershell
pnpm build
pnpm start
```

## Перевірки

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## База даних

SQLite-файл і налаштування зберігаються локально. Реальні значення беруться з `.env`, який не комітиться.

```powershell
pnpm migrate
pnpm migrate:status
pnpm migrate:rollback
pnpm seed
```

## Основні сторінки

- `/` — головна, статистика та вибрані проєкти
- `/projects` — пошук, пагінація й картки проєктів
- `/projects/:slug` — деталі проєкту та схожі роботи
- `/github` — профіль GitHub
- `/about` — інформація про розробника
- `/sitemap.xml`, `/robots.txt` — SEO-файли
- `/admin/login` — вхід до адмінки
- `/admin` — dashboard
- `/admin/projects` — CRUD проєктів
- `/admin/settings` — налаштування сайту
- `/admin/activity` — журнал дій

## Структура

- `start/routes.ts` — маршрути
- `app/controllers/Http` — HTTP-контролери
- `app/models` — Lucid models
- `app/validators` — VineJS validators
- `database/migrations` — схема SQLite
- `resources/views` — Edge templates
- `resources/css` — дизайн-токени та стилі
- `resources/js` — мінімальна інтерактивність
- `tests` — Japa tests
