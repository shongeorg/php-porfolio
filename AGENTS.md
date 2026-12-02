# AGENTS.md

Інструкції для агентів, які працюють із цим репозиторієм.

## Ціль проєкту

Мігрувати портфоліо на **один AdonisJS 7 full-stack application** з TypeScript, Edge, Lucid ORM та SQLite. Поточний Nx/NestJS/Next.js код — legacy implementation; не підтримувати його як паралельний runtime.

## Обов'язковий стек

- Node.js **26.14.0**, точна версія в `.nvmrc`.
- AdonisJS **7.7.x**.
- TypeScript.
- pnpm **12.25.1**, версія зафіксована в `packageManager`.
- Edge templates.
- Lucid ORM + SQLite.
- Офіційні AdonisJS packages для auth, sessions, validation, middleware, uploads та інших framework features.
- VineJS для валідації.
- Japa для тестів.
- HTML, чистий CSS і мінімальний vanilla JS.

Node 26.14.0 відповідає вимозі AdonisJS 7 (Node 24+) та є LTS-релізом. Не змінюй версію Node без перевірки сумісності з AdonisJS та залежностями.

## Environment, port та збереження даних

- Для AdonisJS використовуй одну змінну порту `PORT`. Не вводь `API_PORT`, `WEB_PORT`, `FRONTEND_PORT` або додаткові application ports.
- Залиши поточні налаштування SQLite/database та наявний файл/шлях БД без змін, якщо окремо не доручено міграцію даних.
- Залиши наявний логін адміністратора та пароль без змін. Не скидай, не перевипускай і не замінюй credentials автоматично.
- Під час перенесення конфігурації збережи фактичні наявні значення DB/admin credentials. Не виводь їх у README, AGENTS, логи чи звіт.
- Якщо нова структура Adonis потребує іншої назви config key, адаптуй лише механізм читання; значення та секрети залишаються незмінними.

## Заборонений legacy stack

Не додавати та не відновлювати:

- Nx або Nx workspace.
- NestJS, Fastify як окремий application server.
- Next.js, React, React DOM.
- Prisma, Prisma Client або Prisma schema.
- окремий frontend/backend application.
- JSON API та HTTP client для внутрішнього зв'язку між frontend і backend.
- Storybook / React component library.
- Zod contracts, окремий api-client package.
- Tailwind, Sass/SCSS, Less, CSS-in-JS.
- npm, yarn, bun.

## Обов'язковий порядок міграції

Виконуй міграцію поетапно. Не видаляй старий Nx monorepo на початку роботи.

1. Спочатку досліди старий проєкт: Nx workspace structure, `apps/`, `libs/`, package manifests, routes, controllers, Prisma schema, seeders, auth, admin, CSS, assets, UI components, layouts, images, fonts, design tokens, scripts та всі поточні функції.
2. Використовуй старий проєкт як джерело поведінки й дизайну. Переглянь існуючі стилі, компоненти, сторінки та assets; перенеси їх у нову реалізацію AdonisJS + Edge з максимально точним збереженням зовнішнього вигляду та функціональності. Не роби редизайн.
3. Створи й налаштуй новий AdonisJS application у цільовій архітектурі. Підніми його на єдиному `PORT`, налаштуй Lucid + SQLite, збережи наявні database/admin credentials і перенеси дані без втрат.
4. Реалізуй у новому застосунку всі public pages, admin flows, auth, CRUD, GitHub integration, uploads, settings, activity log, SEO та інші функції старого проєкту. Старі файли залишаються доступними для порівняння під час цієї роботи.
5. Перевір новий AdonisJS application: pnpm install, typecheck, lint, tests, build, запуск, migrations, auth, CRUD, uploads, CSS/design, responsive та основні user flows. Порівняй нові сторінки зі старою реалізацією.
6. Лише після того, як новий AdonisJS application повністю реалізований і перевірений, видали старий Nx monorepo та його legacy runtime: Nx configs/workspace, старі `apps/` і `libs/`, Next.js/NestJS/Prisma/React dependencies, старі scripts та конфігурації. Не видаляй потрібні assets, CSS, компоненти, дані або документацію до їх перенесення.
7. Після видалення legacy stack повторно виконай перевірки та переконайся, що в репозиторії залишився один AdonisJS application без Nx workspace.

Не видаляй legacy-файли раніше цього етапу. Не залишай мертвих scripts, dependencies, configs або workspace references у фінальному стані.

## Правила AdonisJS

1. Використовуй актуальні AdonisJS 7 APIs. Перед реалізацією перевір офіційну документацію встановленої версії та типи пакетів.
2. Routes — у `start/routes.ts`; використовуй named routes і route helpers у Edge.
3. HTTP handlers — контролери; бізнес-логіка — сервіси/queries за потреби. Не створюй надмірну багатошарову архітектуру.
4. Views — Edge templates. Повторюваний UI винось у Edge components/partials та layouts.
5. Дані — Lucid models, query builder та migrations. Не писати SQL вручну без обґрунтованої потреби.
6. SQLite — єдина база даних. Використовуй підтримуваний Lucid SQLite driver та коректну конфігурацію connection.
7. Зміни схеми — лише через Lucid migrations; додай seeders для необхідних стартових даних.
8. Валідація вхідних даних — VineJS validators. Не довіряй request payload, query params або multipart metadata.
9. Auth — офіційний AdonisJS Auth/session flow. Не реалізовуй самописний JWT, якщо штатна session authentication відповідає задачі.
10. Захищені admin routes — через middleware/guards; перевіряй авторизацію на сервері для кожної мутації.
11. CSRF — штатний AdonisJS Shield/CSRF механізм. Не створюй власну HMAC-систему, якщо офіційний пакет покриває сценарій.
12. Завантаження файлів — перевіряй розмір, дозволені типи та фактичний формат, генеруй безпечні імена; не використовуй ім'я файлу від клієнта як шлях.
13. Пагінація обов'язкова для списків проєктів, адмінки, GitHub та журналу. Не віддавати необмежені колекції.
14. Обробляй помилки через AdonisJS exception handling та зрозумілі flash/validation повідомлення в Edge.
15. Не створюй API endpoints лише для того, щоб серверна Edge-сторінка отримала дані, які вже доступні через Lucid.

## Дизайн і UI

Зберігай поточний дизайн портфоліо, не роби редизайн без окремого запиту.

Поточні CSS tokens, палітра, світла/темна тема, typography, layout, spacing, shadows, radius, responsive behavior, card styles, navigation, forms, admin layout та transitions — дизайн-джерело істини.

Перенеси та адаптуй поточні компоненти в Edge:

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

React components та Storybook замінюються Edge components/partials. Зберігай їхні HTML semantics, CSS classes, стани, поведінку та візуальний результат.

### CSS правила

- Тільки чистий CSS. Без Tailwind, Sass, Less та CSS-in-JS.
- Використовуй custom properties для design tokens і тем.
- Не дублюй великі стилі; підтримуй зрозумілий cascade.
- Використовуй `@layer`, сучасні selectors, logical properties та native responsive CSS там, де це доречно.
- Responsive: mobile-first, без horizontal overflow.
- Accessibility: семантична розмітка, label для inputs, keyboard support, focus-visible, contrast, reduced motion.
- Не замінюй native HTML primitives кастомними JS-компонентами без необхідності.
- Не додавай client-side JS, якщо задачу можна виконати Edge/HTML/CSS.

## GoogleChrome Modern Web Guidance

У репозиторії є `skills-lock.json` з GoogleChrome `modern-web-guidance`.

Перед будь-якою зміною HTML, CSS або client-side JS:

1. Знайди та прочитай доступний локальний skill `modern-web-guidance`.
2. Виконай його workflow: пошук 2–5 слів для конкретного UI/platform pattern, потім retrieve відповідного guide.
3. Для CSS architecture/layout/theme використовуй релевантні guides, зокрема `css`, `css-layout`, `responsive-design`, `accessibility`, `motion` — лише ті, що відповідають задачі.
4. Застосуй рекомендації та browser-support fallbacks із guide.
5. Не вигадуй guide IDs чи правила. Якщо skill недоступний, повідом про це у звіті та працюй із перевіреними стандартними API.

Не запускай modern-web-guidance для чистих backend, ORM, migration, Git чи tooling задач.

## Функціональність, яку потрібно зберегти

### Public

- Home: hero, статистика, featured projects.
- Projects: пошук, теги, пагінація.
- Project detail: дані та related projects.
- GitHub: profile, repositories, languages, stars/forks, кеш.
- About page.
- sitemap.xml та robots.txt.
- SEO metadata, canonical URL та structured data.

### Admin

- Login/logout.
- Dashboard.
- Projects list/create/edit/delete.
- Image upload/remove.
- Site settings.
- Activity log.
- Theme preference.
- Захист усіх admin routes.

### Lucid models

- Admin.
- Project.
- Setting.
- ActivityLog.

Збережи поля та зв'язки, які вже існують у старій Prisma schema, але переведи їх у Lucid models та migrations. Не копіюй Prisma API або її conventions.

## pnpm та scripts

Усі package installs, scripts та CLI запускати через pnpm. Використовуй `pnpm`, не npm/yarn/bun/corepack.

Root `package.json` має містити:

- точний `packageManager` для pnpm;
- `engines.node`, що відповідає `.nvmrc`;
- scripts для dev, build, start, typecheck, lint, test, migrations та seed.

Видали Nx scripts і всі scripts, які запускають старі apps або Prisma.

## Якість і перевірка

Після змін запускати доступні перевірки:

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Для змін БД додатково перевірити migration на чистій SQLite базі та rollback, якщо migration підтримує rollback.

Для UI перевірити через Chrome DevTools MCP:

- desktop і mobile viewport 390×844;
- світлу й темну тему;
- публічні сторінки та admin;
- login/logout та CRUD;
- upload/delete image;
- keyboard navigation і focus;
- відсутність горизонтального overflow.

Не заявляй, що перевірка пройшла, якщо команда не завершилася з exit code 0.

## Git

- Не змінюй branch без прямої вказівки.
- Не роби commit/push без прямої вказівки.
- Не видаляй SQLite дані користувача під час міграції.
- Перед видаленням legacy-файлів перевір, що потрібна функціональність перенесена.
- Не змінюй вміст секретів і не виводь їх у terminal logs.
