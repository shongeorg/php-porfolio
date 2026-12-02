const json = (description: string) => ({
  description,
  content: { "application/json": { schema: { type: "object" } } },
});

const dataJson = (description: string) => ({
  description,
  content: { "application/json": { schema: { type: "object", properties: { data: {} } } } },
});

const listJson = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          data: { type: "array", items: { type: "object" } },
          meta: { type: "object" },
        },
      },
    },
  },
});

const form = (fields: Record<string, { type: string }>) => ({
  required: true,
  content: {
    "application/x-www-form-urlencoded": { schema: { type: "object", properties: fields }, required: ["_csrf"] },
  },
});

const errors = {
  400: json("Некоректний запит"),
  401: json("Потрібна авторизація"),
  403: json("Невірний CSRF-токен"),
  404: json("Не знайдено"),
  422: json("Помилка валідації"),
  500: json("Внутрішня помилка"),
} as const;

const pageParams = [
  { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
  { name: "perPage", in: "query", schema: { type: "integer", minimum: 1, maximum: 48 } },
];

const projectId = { name: "id", in: "path", required: true, schema: { type: "integer" } };

export const openapiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Portfolio API",
    version: "4.0.0",
    description: "Hono + Drizzle ORM + Zod API для портфоліо на SvelteKit.",
  },
  servers: [{ url: "http://localhost:3001" }],
  tags: [
    { name: "public", description: "Публічні дані" },
    { name: "session", description: "Сесія, вхід, тема" },
    { name: "admin", description: "Адмінка, потрібен JWT" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      sessionCookie: { type: "apiKey", in: "cookie", name: "session" },
    },
  },
  paths: {
    "/api/health": {
      get: { tags: ["public"], summary: "Стан API", responses: { 200: json("OK") } },
    },
    "/api/settings": {
      get: { tags: ["public"], summary: "Публічні налаштування", responses: { 200: json("Key/value налаштування") } },
    },
    "/api/stats": {
      get: { tags: ["public"], summary: "Лічильники проєктів", responses: { 200: json("Кількість проєктів") } },
    },
    "/api/projects": {
      get: {
        tags: ["public"],
        summary: "Пагінований список проєктів",
        parameters: [
          ...pageParams,
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "tag", in: "query", schema: { type: "string" } },
          { name: "featured", in: "query", schema: { type: "string", enum: ["0", "1"] } },
          { name: "order", in: "query", schema: { type: "string", enum: ["manual", "newest"] } },
        ],
        responses: { 200: listJson("Список проєктів") },
      },
    },
    "/api/projects/{slug}": {
      get: {
        tags: ["public"],
        summary: "Один проєкт зі схожими",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: dataJson("Проєкт"), 404: json("Проєкт не знайдено") },
      },
    },
    "/api/github": {
      get: {
        tags: ["public"],
        summary: "GitHub-профіль і репозиторії",
        parameters: pageParams,
        responses: { 200: json("Профіль, репозиторії, мета"), 502: json("GitHub недоступний") },
      },
    },
    "/api/session": {
      get: {
        tags: ["session"],
        summary: "Поточний адмін, CSRF-токен, тема",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        responses: { 200: json("Стан сесії") },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["session"],
        summary: "Вхід, повертає JWT",
        requestBody: form({ username: { type: "string" }, password: { type: "string" }, next: { type: "string" } }),
        responses: { 200: json("JWT і дані адміна"), 401: json("Невірні дані"), 403: json("CSRF"), 422: json("Валідація") },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["session"],
        summary: "Вихід",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        requestBody: form({}),
        responses: { 200: json("OK"), 401: json("Немає сесії"), 403: json("CSRF") },
      },
    },
    "/api/theme": {
      post: {
        tags: ["session"],
        summary: "Зміна теми",
        requestBody: form({ theme: { type: "string" }, next: { type: "string" } }),
        responses: { 200: json("Тема і редірект"), 403: json("CSRF"), 422: json("Валідація") },
      },
    },
    "/api/admin/dashboard": {
      get: {
        tags: ["admin"],
        summary: "Дашборд",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        responses: { 200: json("Статистика, останні проєкти й дії"), 401: json("Немає доступу") },
      },
    },
    "/api/admin/projects": {
      get: {
        tags: ["admin"],
        summary: "Проєкти для адмінки",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        parameters: [...pageParams, { name: "search", in: "query", schema: { type: "string" } }],
        responses: { 200: listJson("Проєкти"), 401: json("Немає доступу") },
      },
      post: {
        tags: ["admin"],
        summary: "Створити проєкт",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        requestBody: form({}),
        responses: { 200: json("Створений проєкт"), ...errors },
      },
    },
    "/api/admin/projects/{id}": {
      get: {
        tags: ["admin"],
        summary: "Один проєкт для редагування",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        parameters: [projectId],
        responses: { 200: json("Проєкт"), 401: json("Немає доступу"), 404: json("Не знайдено") },
      },
      post: {
        tags: ["admin"],
        summary: "Оновити проєкт",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        parameters: [projectId],
        requestBody: form({}),
        responses: { 200: json("Оновлений проєкт"), ...errors },
      },
    },
    "/api/admin/projects/{id}/delete": {
      post: {
        tags: ["admin"],
        summary: "Видалити проєкт",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        parameters: [projectId],
        requestBody: form({}),
        responses: { 200: json("OK"), ...errors },
      },
    },
    "/api/admin/settings": {
      get: {
        tags: ["admin"],
        summary: "Налаштування",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        responses: { 200: json("Значення"), 401: json("Немає доступу") },
      },
      post: {
        tags: ["admin"],
        summary: "Зберегти налаштування",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        requestBody: form({}),
        responses: { 200: json("Збережені значення"), ...errors },
      },
    },
    "/api/admin/activity": {
      get: {
        tags: ["admin"],
        summary: "Журнал дій",
        security: [{ sessionCookie: [] }, { bearerAuth: [] }],
        parameters: pageParams,
        responses: { 200: listJson("Записи журналу"), 401: json("Немає доступу") },
      },
    },
  },
};
