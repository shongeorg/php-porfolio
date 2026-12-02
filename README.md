# Portfolio — AdonisJS + Edge + Lucid

Full-stack портфоліо на **AdonisJS 7 + TypeScript**. Один Node.js application обслуговує публічні сторінки, адмінку, форми, авторизацію та роботу з даними. HTML рендериться сервером через **Edge**. База даних — **SQLite**, доступ до неї — через **Lucid ORM**.

Це цільова архітектура після міграції з попереднього Nx/NestJS/Next.js стеку. Міграція має виконуватися поетапно: спочатку агент досліджує старий monorepo та переносить його дизайн, стилі, компоненти, assets і функціональність у новий AdonisJS application; потім запускає та перевіряє новий застосунок; і лише після успішної перевірки видаляє старий Nx monorepo та legacy runtime. Старий проєкт не можна видаляти на початку міграції.

## Стек

| Рівень | Технології |
|---|---|
| Runtime | Node.js 26.14.0 LTS, версія зафіксована в `.nvmrc` |
| Framework | AdonisJS 7.7.x |
| Мова | TypeScript |
| Пакетний менеджер | pnpm 12.25.1 |
| Views | Edge templates |
| ORM | Lucid ORM |
| Database | SQLite |
| Auth / sessions | Офіційні AdonisJS packages |
| Validation | VineJS |
| Frontend | HTML + Edge + чистий CSS + мінімальний vanilla JS |
| CSS guidance | GoogleChrome Modern Web Guidance skill |
| Tests | AdonisJS Japa |

AdonisJS 7 потребує Node.js 24 або новішого. Проєкт зафіксований на Node.js 26.14.0 — актуальному LTS релізі на момент оновлення документації.

## Environment та конфігурація

- Для порту web application використовувати одну змінну середовища `PORT` — порт AdonisJS.
- Не додавати окремі `API_PORT`, `WEB_PORT`, `FRONTEND_PORT` або інші application ports. У проєкті має бути один порт AdonisJS.
- Поточні налаштування бази даних, шлях/файл SQLite, логін адміністратора та пароль залишити такими, як вони є зараз. Не змінювати, не генерувати заново, не скидати й не підміняти ці значення під час міграції.
- Перенести наявні DB/admin credentials у цільову конфігурацію без зміни їхніх значень. Не записувати секрети в документацію.

## Архітектурні правила

- AdonisJS — єдиний application framework для web, server-side rendering та backend.
- Edge — єдиний HTML template engine. Не додавати React, Vue, Next.js, NestJS, API client чи окремий frontend application.
- Lucid — єдиний ORM. Не додавати Prisma, Drizzle або інший data layer.
- SQLite залишається основною базою. Використовувати Lucid migrations і seeders; не синхронізувати схему через ORM push-команди.
- Використовувати офіційні AdonisJS packages для auth, sessions, validation, routing, middleware, uploads та інших задач, якщо пакет покриває потребу.
- Публічні сторінки та адмінка рендеряться на сервері. Не будувати JSON API для внутрішньої взаємодії сторінок, якщо це не потрібний зовнішній контракт.
- Усі залежності та скрипти керуються pnpm.
- Не додавати залежності без реальної потреби.
- У коді TypeScript не писати коментарі, якщо вони не запитані.
- Інтерфейс і тексти сайту — українською.

## Дизайн і компоненти

Візуальний дизайн поточного портфоліо зберігається. Міграція фреймворку не є приводом для редизайну.

Зберегти поточні кольори, типографіку, відступи, форми, картки, навігацію, адаптивність, світлу/темну тему, анімації та загальну композицію. Поточний CSS — джерело дизайну; переносити його як чистий CSS, не переписуючи без потреби.

React-компоненти з попередньої UI-бібліотеки перевести в Edge components/partials з тією ж візуальною поведінкою:

- Icon
- ThemeToggle
- Flash
- ProjectCard
- Pagination
- EmptyState
- StatCard
- ProjectForm
- SettingsForm
- DeleteDialog
- LoginForm

Storybook та React UI runtime не входять у цільовий стек. Не втрачати самі компоненти: їхні шаблони, стани та стилі реалізувати через Edge, HTML, CSS і невеликий vanilla JS там, де потрібна інтерактивність.

### CSS

- Чистий CSS: без Tailwind, Sass/SCSS, Less, CSS-in-JS та UI framework.
- Зберігати CSS custom properties, design tokens, теми та існуючу структуру стилів.
- Використовувати `@layer` для контрольованого каскаду, якщо це узгоджується з поточною CSS-архітектурою.
- Віддавати перевагу сучасним CSS можливостям: Grid, Flexbox, container queries, logical properties, `:has()`, `:focus-visible`, `color-mix()`, `clamp()` та нативним transitions.
- Responsive layout має працювати без горизонтального overflow на мобільних екранах.
- Зберігати доступність: семантичний HTML, клавіатурна навігація, видимий focus, правильні labels, reduced-motion та контраст.
- Перед змінами HTML/CSS/client-side JS агент має виконувати workflow GoogleChrome Modern Web Guidance. Skill зафіксований у `skills-lock.json`; використовувати встановлений skill, а не вигадувати рекомендації.
- Не додавати JS для поведінки, яку надійно забезпечує HTML/CSS.

## Сторінки та функціональність

Зберегти всі поточні функції:

### Публічна частина

- `/` — головна сторінка: hero, статистика, вибрані проєкти.
- `/projects` — список проєктів, пошук, теги та пагінація.
- `/projects/:slug` — деталі проєкту та пов'язані проєкти.
- `/github` — GitHub-профіль, репозиторії, мови та статистика.
- `/about` — інформація про власника/сайт.
- `/sitemap.xml`, `/robots.txt` — SEO.

### Адмінка

- `/admin/login` — авторизація.
- `/admin` — dashboard, статистика, останні записи та активність.
- `/admin/projects` — список і пошук.
- `/admin/projects/new` — створення.
- `/admin/projects/:id/edit` — редагування.
- `/admin/settings` — налаштування сайту.
- `/admin/activity` — журнал активності.

Зберегти CRUD проєктів, завантаження/видалення обкладинок, налаштування сайту, тему, GitHub-інтеграцію, пагінацію та журнал дій.

## Модель даних

Відтворити SQLite-моделі через Lucid:

- `Admin` — username та password hash.
- `Project` — title, slug, description, URLs, image, tags, featured, active, sort order.
- `Setting` — key/value налаштування.
- `ActivityLog` — admin, action, entity type/id, description, timestamp.

Схему створювати Lucid migrations. Усі зміни БД мають бути відтворювані з чистої бази.

## Node.js та pnpm

Node.js:
```text
26.14.0
```

Встановлення та перевірка:
```bash
nvm install
nvm use
node --version
pnpm --version
pnpm install
```

У `package.json` зберігати точний `packageManager` для pnpm та відповідний `engines.node`. Не використовувати npm, yarn, bun або corepack-команди замість pnpm.

## Цільові команди

Після міграції налаштувати кореневі pnpm scripts:

```bash
pnpm dev
pnpm build
pnpm start
pnpm typecheck
pnpm lint
pnpm test
pnpm migration:run
pnpm migration:rollback
pnpm db:seed
```

Команди мають викликати Adonis Ace та відповідні інструменти без Nx. Не залишати scripts, які запускають старі apps/api, apps/web, Prisma або Storybook.

## Перевірка

Після змін перевіряти:

- встановлення залежностей через pnpm;
- typecheck, lint, тести та production build;
- запуск AdonisJS і health endpoint;
- головну, список і деталі проєктів;
- GitHub-сторінку та About;
- login/logout, захищені admin routes;
- project CRUD, image upload/delete;
- settings, activity log, theme;
- migration на чистій SQLite базі;
- десктопний та mobile viewport 390×844;
- світлу/темну тему, keyboard navigation, focus та відсутність горизонтального скролу.

Візуальну перевірку виконувати через Chrome DevTools MCP, якщо він доступний у середовищі.

## Старий стек

Nx, NestJS, Fastify як окремий API, Next.js, React, Prisma, Zod contracts, окремий api-client, Storybook та Nx workspace більше не є цільовою архітектурою. При міграції видалити їхні runtime dependencies, конфігурації, scripts та залишки workspace після перенесення функціональності.
