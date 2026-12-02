# AGENTS.md

Інструкції для агентів, які працюють із цим репозиторієм.

## Мета

Підтримувати портфоліо як **один AdonisJS 7 full-stack application** на TypeScript з Edge, Lucid ORM і SQLite.

У репозиторії не повинно бути паралельного runtime з Nx, NestJS, Next.js, React або Prisma. Legacy-код є лише тимчасовим джерелом поведінки, дизайну та даних під час міграції.

## Обов'язковий стек

- Node.js **26.14.0**, точна версія в `.nvmrc`.
- AdonisJS **7.7.x**.
- TypeScript.
- pnpm **12.25.1**, версія зафіксована в `packageManager`.
- Edge templates.
- Lucid ORM + SQLite.
- Офіційні AdonisJS packages для auth, sessions, Shield/CSRF, validation, middleware, uploads та інших framework features.
- VineJS для валідації.
- Japa для тестів.
- HTML, чистий CSS і мінімальний vanilla JS.

Не змінюй версію Node без перевірки сумісності з AdonisJS та залежностями. Node 26.14.0 відповідає вимозі AdonisJS 7 (Node 24+) і зафіксований у `.nvmrc`.

## Мова та стиль

- Відповідай українською.
- Інтерфейс, повідомлення та документація сайту — українською.
- Не додавай коментарі в TypeScript без реальної потреби.
- Не роби редизайн без окремого запиту.
- Не додавай залежності, якщо задачу можна вирішити штатними засобами AdonisJS, HTML, CSS або Edge.

## Environment, порт і збереження даних

- Використовуй одну змінну порту `PORT`. Не додавай `API_PORT`, `WEB_PORT`, `FRONTEND_PORT` або інші application ports.
- Залишай поточний шлях до SQLite-бази та наявний файл БД без змін, якщо окремо не доручено міграцію даних.
- Не пересіюй, не перестворюй і не видаляй наявні дані користувача.
- Залишай наявний логін адміністратора та пароль без змін. Не скидай, не перевипускай і не замінюй credentials автоматично.
- Під час перенесення конфігурації збережи фактичні значення DB/admin credentials. Не виводь їх у README, AGENTS, логи, коміти або звіт.
- Якщо структура AdonisJS потребує іншої назви config key, адаптуй лише механізм читання. Значення та секрети залишаються незмінними.

## Заборонений legacy stack

Не додавати та не відновлювати:

- Nx або Nx workspace.
- NestJS, Fastify як окремий application server.
- Next.js, React, React DOM.
- Prisma, Prisma Client або Prisma schema.
- окремий frontend/backend application.
- JSON API та HTTP client для внутрішнього зв'язку між frontend і backend.
- Storybook або React component library.
- Zod contracts та окремий api-client package.
- Tailwind, Sass/SCSS, Less, CSS-in-JS.
- npm, yarn, bun.

## Порядок міграції

Не видаляй старий Nx monorepo до завершення перенесення.

1. Досліди старий проєкт: Nx workspace, `apps/`, `libs/`, package manifests, routes, controllers, Prisma schema, seeders, auth, admin, CSS, assets, UI components, layouts, images, fonts, design tokens, scripts і всі поточні функції.
2. Використовуй старий проєкт як джерело поведінки й дизайну. Перенеси стилі, компоненти, сторінки та assets в AdonisJS + Edge з максимально точним збереженням зовнішнього вигляду й функціональності.
3. Створи й налаштуй AdonisJS application на єдиному `PORT`; налаштуй Lucid + SQLite, збережи наявні database/admin credentials і перенеси дані без втрат.
4. Реалізуй public pages, admin flows, auth, CRUD, GitHub integration, uploads, settings, activity log, SEO та інші функції старого проєкту.
5. Перевір новий застосунок: install, typecheck, lint, tests, build, запуск, migrations, auth, CRUD, uploads, CSS/design, responsive та основні user flows. Порівняй сторінки зі старою реалізацією.
6. Лише після повної реалізації та перевірки видали Nx workspace, старі `apps/` і `libs/`, Next.js/NestJS/Prisma/React dependencies, старі scripts та конфігурації.
7. Після видалення legacy повторно виконай перевірки та переконайся, що залишився один AdonisJS application без Nx workspace.

Не залишай мертвих scripts, dependencies, configs або workspace references у фінальному стані.

## Правила AdonisJS

1. Використовуй актуальні AdonisJS 7 APIs. Перед реалізацією перевіряй офіційну документацію встановленої версії та типи пакетів.
2. Routes — у `start/routes.ts`; використовуй named routes і route helpers у Edge.
3. HTTP handlers — контролери. Бізнес-логіку виноси в сервіси або query-функції за потреби, без надмірної багатошарової архітектури.
4. Views — Edge templates. Повторюваний UI виноси в Edge components/partials і layouts.
5. Дані — Lucid models, query builder і migrations. Не пиши SQL вручну без обґрунтованої потреби.
6. SQLite — єдина база даних. Використовуй підтримуваний Lucid SQLite driver і коректну конфігурацію connection.
7. Зміни схеми — лише через Lucid migrations. Для необхідних стартових даних додавай seeders.
8. Валідація вхідних даних — VineJS validators. Не довіряй request payload, query params або multipart metadata.
9. Auth — офіційний AdonisJS Auth/session flow. Не реалізовуй самописний JWT, якщо штатна session authentication відповідає задачі.
10. Захищені admin routes — через middleware/guards. Перевіряй авторизацію на сервері для кожної мутації.
11. CSRF — штатний AdonisJS Shield/CSRF. Не створюй власну HMAC-систему, якщо офіційний пакет покриває сценарій.
12. Завантаження файлів — перевіряй розмір, дозволені типи та фактичний формат; генеруй безпечні імена. Не використовуй ім'я файлу від клієнта як шлях.
13. Пагінація обов'язкова для списків проєктів, адмінки, GitHub і журналу. Не віддавай необмежені колекції.
14. Обробляй помилки через AdonisJS exception handling і зрозумілі flash/validation повідомлення в Edge.
15. Не створюй API endpoints лише для того, щоб серверна Edge-сторінка отримала дані, які вже доступні через Lucid.

## Моделі та дані

Збережи поля й зв'язки наявної схеми, перевівши їх у Lucid models і migrations:

- `Admin` — username та password hash.
- `Project` — title, slug, description, URLs, image, tags, featured, active, sort order.
- `Setting` — key/value налаштування.
- `ActivityLog` — admin, action, entity type/id, description, timestamp.

Не копіюй Prisma API або її conventions. Не змінюй наявні дані під час створення схеми.

## Дизайн і UI

Зберігай поточний дизайн портфоліо. Поточні CSS tokens, палітра, світла/темна тема, typography, layout, spacing, shadows, radius, responsive behavior, card styles, navigation, forms, admin layout і transitions є дизайн-джерелом істини.

Перенеси та адаптуй у Edge:

- `Icon`
- `ThemeToggle`
- `Flash`
- `ProjectCard`
- `Pagination`
- `EmptyState`
- `StatCard`
- `ProjectForm`
- `SettingsForm`
- `DeleteDialog`
- `LoginForm`

React components і Storybook замінюються Edge components/partials. Зберігай їхні HTML semantics, CSS classes, стани, поведінку та візуальний результат.

### CSS

- Тільки чистий CSS. Без Tailwind, Sass, Less і CSS-in-JS.
- Використовуй custom properties для design tokens і тем.
- Не дублюй великі стилі; підтримуй зрозумілий cascade.
- Використовуй `@layer`, сучасні selectors, logical properties і native responsive CSS там, де це доречно.
- Responsive — mobile-first, без horizontal overflow.
- Accessibility — семантична розмітка, label для inputs, keyboard support, focus-visible, contrast, reduced motion.
- Не замінюй native HTML primitives кастомними JS-компонентами без необхідності.
- Не додавай client-side JS, якщо задачу можна виконати Edge/HTML/CSS.

## GoogleChrome Modern Web Guidance

У репозиторії є `skills-lock.json` з GoogleChrome `modern-web-guidance`.

Перед будь-якою зміною HTML, CSS або client-side JS:

1. Знайди та прочитай доступний локальний skill `modern-web-guidance`.
2. Виконай його workflow: пошук 2–5 слів для конкретного UI/platform pattern, потім retrieve відповідного guide.
3. Для CSS architecture/layout/theme використовуй релевантні guides, зокрема `css`, `css-layout`, `responsive-design`, `accessibility`, `motion`, лише ті, що відповідають задачі.
4. Застосуй рекомендації та browser-support fallbacks із guide.
5. Не вигадуй guide IDs чи правила. Якщо skill недоступний, повідом про це у звіті та працюй із перевіреними стандартними API.

Не запускай `modern-web-guidance` для чистих backend, ORM, migration, Git або tooling задач.

## Функціональність, яку потрібно зберегти

### Public

- Home: hero, статистика, featured projects.
- Projects: пошук, теги, пагінація.
- Project detail: дані та related projects.
- GitHub: profile, repositories, languages, stars/forks, кеш.
- About page.
- `sitemap.xml` і `robots.txt`.
- SEO metadata, canonical URL і structured data.

### Admin

- Login/logout.
- Dashboard.
- Projects list/create/edit/delete.
- Image upload/remove.
- Site settings.
- Activity log.
- Theme preference.
- Захист усіх admin routes.

## pnpm і scripts

Усі package installs, scripts і CLI запускай через pnpm. Якщо `pnpm` не доступний у `PATH`, використовуй `corepack pnpm`. Не використовуй npm, yarn або bun.

Root `package.json` має містити:

- точний `packageManager` для pnpm;
- `engines.node`, що відповідає `.nvmrc`;
- scripts для dev, build, start, typecheck, lint, test, migrations і seed.

Видали Nx scripts і всі scripts, які запускають старі apps або Prisma.

## Перевірка

Після змін запускай доступні перевірки:

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Для змін БД додатково перевір migration на чистій SQLite-базі та rollback, якщо migration підтримує rollback.

Для UI перевір через Chrome DevTools MCP:

- desktop і mobile viewport 390×844;
- світлу й темну тему;
- публічні сторінки та admin;
- login/logout і CRUD;
- upload/delete image;
- keyboard navigation і focus;
- відсутність горизонтального overflow.

Не заявляй, що перевірка пройшла, якщо команда не завершилася з exit code 0.

## Git

- Не змінюй branch без прямої вказівки.
- Не роби commit/push без прямої вказівки.
- Не видаляй SQLite-дані користувача під час міграції.
- Перед видаленням legacy-файлів перевір, що потрібна функціональність перенесена.
- Не змінюй вміст секретів і не виводь їх у terminal logs.
