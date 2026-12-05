# Agent Task: Rewrite PHP Portfolio as a Local HTMX Learning Project

## 1. Project

Repository: https://github.com/shongeorg/php-porfolio

Rewrite the existing project into a clean, fully functional PHP portfolio application intended for local development and learning.

This is an educational project, not a production SaaS deployment.

Do not preserve unnecessary infrastructure or architectural decisions from the previous implementation. Inspect the repository, identify existing functionality and data structures, then replace the implementation with a coherent design.

The task is to implement the application, not merely generate files or describe an architecture.

## 2. Technology Stack

Use only:

- PHP 8.3+
- SQLite
- PDO
- HTMX
- HTML5
- CSS3
- JavaScript only where HTMX and native browser APIs are insufficient
- PHP sessions for authentication
- Composer only if a genuinely necessary dependency is introduced

Do not use:

- FrankenPHP
- Docker or Docker Compose
- Vercel
- PostgreSQL
- MySQL
- Redis
- JWT authentication
- Laravel, Symfony or another full-stack PHP framework
- React, Vue, Angular or another SPA framework
- Tailwind CSS
- Bootstrap
- jQuery
- Node.js build tooling
- External database services

The application must run directly using the PHP development server.

## 3. Environment Configuration

Create and use the following `.env` file:

PORT=3000
PUBLIC_URL=http://localhost:3000
DB_PATH=storage/portfolio.sqlite
JWT_SECRET=dev-bun-portfolio-secret
JWT_TTL_SECONDS=604800
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin
GITHUB_USERNAME=octocat

The `.env` file is intentionally committed to the repository as part of this educational project.

Do not add `.env` to `.gitignore`.

Do not replace the supplied values with production-oriented configuration.

Do not introduce secret-management infrastructure.

Use a small environment configuration loader. Do not add a dependency solely to load this file.

The JWT configuration values are retained in the supplied educational configuration, but JWT must not be implemented or used. Authentication must use PHP sessions.

Unused configuration must not cause runtime errors.

## 4. Local Development

The application must start with:

php -S localhost:3000 -t public

The project must work without Docker, a reverse proxy, a cloud platform or a separately installed application server.

Create a simple startup command or script if useful, but do not make it dependent on additional tooling.

The SQLite database must be created automatically when it does not exist.

The application must create the required storage directories when necessary.

## 5. Architecture

Use a lightweight PHP architecture with clear separation of responsibilities.

Suggested structure:

- `public/` — public entry point and static assets
- `src/` — application code
- `src/Controllers/` — request handling
- `src/Services/` — business logic
- `src/Repositories/` — database access
- `src/Middleware/` — authentication and request protection
- `src/Database/` — SQLite connection and migrations
- `src/Support/` — configuration and shared utilities
- `views/` — PHP templates
- `views/layouts/` — shared layouts
- `views/components/` — reusable UI components
- `storage/` — SQLite database and runtime files
- `tests/` — automated tests

You may adjust this structure if the existing project provides a simpler and more coherent solution.

Do not create unnecessary abstractions.

Do not introduce a dependency injection container, ORM, event bus or service locator.

Use PDO directly for database access.

Use a small front controller and a straightforward routing mechanism.

## 6. SQLite Database

Use SQLite through PDO.

Database path:

storage/portfolio.sqlite

Implement automatic database initialization and schema migrations.

The database must support the portfolio's existing functionality, including:

- Projects
- Project descriptions
- Project images or image paths
- Project links
- Project technologies
- Project ordering
- Project visibility
- Admin authentication configuration if required by the chosen design

Inspect the existing repository and preserve meaningful portfolio data structures and features.

Do not blindly copy the old database architecture.

Use appropriate SQLite constraints and indexes.

Enable foreign keys.

Use prepared statements for all dynamic SQL values.

Use transactions for operations that modify multiple related records.

Do not store passwords in plaintext in the database.

## 7. Portfolio

Implement a complete public portfolio.

The public page must display:

- Portfolio introduction
- Projects
- Project descriptions
- Technologies
- Project links
- GitHub profile information
- Responsive navigation
- Footer

Project cards must be generated from SQLite data.

The portfolio must remain usable if GitHub API access fails.

Use the configured `GITHUB_USERNAME` value.

GitHub information must not be required for the application to start.

Do not introduce an external API dependency for core portfolio functionality.

## 8. Admin Panel

Implement a functional admin panel with session-based authentication.

Admin credentials are loaded from the environment:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`

The admin panel must support:

- Login
- Logout
- Dashboard
- Project listing
- Create project
- Edit project
- Delete project
- Change project order
- Toggle project visibility

Protect all administrative routes.

Regenerate the session ID after successful authentication.

Use secure session cookie settings appropriate for local HTTP development.

Implement CSRF protection for state-changing requests.

Validate all submitted data on the server.

Use POST requests for state-changing operations.

Do not perform deletion or other mutations through GET requests.

Use password hashing and verification where passwords are persisted.

Do not implement JWT.

## 9. HTMX

Use HTMX as the primary mechanism for interactive server-rendered UI.

The application must not become a traditional full-page PHP application with HTMX added only superficially.

Implement meaningful HTMX interactions, including:

- Admin project listing updates
- Project creation
- Project editing
- Project deletion
- Visibility toggling
- Project ordering
- Login validation feedback
- Form validation feedback
- Partial page updates

Use server-rendered HTML fragments.

The server must return appropriate HTML fragments for HTMX requests and complete HTML pages for normal browser requests.

Use the `HX-Request` header to distinguish HTMX requests where necessary.

Keep business logic in PHP services and repositories, not inside templates.

Do not return JSON for interactions that are naturally represented by HTML fragments.

Use HTMX response headers only where they provide a clear benefit.

Handle errors with meaningful server-rendered responses.

## 10. UI and CSS

Create a modern, responsive portfolio interface.

Use:

- Semantic HTML
- Modern CSS
- CSS custom properties
- CSS Grid
- Flexbox
- Responsive layouts
- Accessible form controls
- Clear visual hierarchy
- Consistent spacing and typography

Organize CSS using native CSS features.

Do not use a CSS preprocessor.

Do not use utility CSS frameworks.

The admin interface must be visually consistent with the public portfolio while remaining practical for content management.

Avoid unnecessary animations and decorative complexity.

## 11. Routing

Implement clean routes.

Suggested routes:

GET /
GET /admin
GET /admin/login
POST /admin/login
POST /admin/logout
GET /admin/projects
GET /admin/projects/create
POST /admin/projects
GET /admin/projects/{id}/edit
POST /admin/projects/{id}/update
POST /admin/projects/{id}/delete
POST /admin/projects/{id}/visibility
POST /admin/projects/reorder

Adapt route names if the existing project requires it.

Use appropriate HTTP status codes.

Return 404 for unknown routes.

Return 405 for unsupported HTTP methods where practical.

Do not expose filesystem paths or stack traces to users.

## 12. Security and Validation

Implement the following:

- PDO prepared statements
- CSRF tokens
- Session ID regeneration
- Session-based access control
- Input validation
- Output escaping
- Safe URL validation
- Safe handling of project image paths
- Protection against unauthorized administrative actions
- Proper error handling

Escape HTML output using `htmlspecialchars` with appropriate flags and encoding.

Do not trust client-side validation.

Do not trust HTMX requests merely because they contain the `HX-Request` header.

Do not expose PHP errors in the public interface.

## 13. Error Handling

Implement a consistent error-handling mechanism.

The application must handle:

- Missing database
- Database initialization errors
- Invalid routes
- Invalid form data
- Unauthorized requests
- Missing projects
- Failed GitHub API requests
- Invalid configuration

Errors must be logged locally where appropriate.

The application must remain usable when optional external services are unavailable.

## 14. Testing and Verification

Do not assume that generated code works.

After implementation, execute the application and verify it.

At minimum:

- PHP syntax checks
- Database initialization
- Database migrations
- Public portfolio rendering
- Admin login
- Session persistence
- Unauthorized admin access
- Project creation
- Project editing
- Project deletion
- Project visibility
- HTMX partial responses
- CSRF rejection
- Invalid input handling
- Unknown route handling

Use automated tests where practical.

If a test fails, fix the implementation and rerun the test.

Do not report tests as passed unless they were actually executed.

## 15. Migration from the Existing Project

Inspect the existing repository before making changes.

Identify:

- Existing portfolio features
- Existing project data
- Existing admin functionality
- Existing routes
- Existing assets
- Existing configuration
- Existing deployment-specific code

Preserve useful content and assets.

Remove obsolete infrastructure and deployment code, including:

- FrankenPHP configuration
- Vercel-specific configuration
- Docker configuration
- PostgreSQL configuration
- JWT authentication implementation
- Cloud-specific runtime assumptions

Do not preserve obsolete architecture merely for backward compatibility.

Do not delete meaningful portfolio content without a reason.

## 16. Implementation Workflow

Follow this sequence:

1. Inspect the complete repository.
2. Identify existing functionality and data.
3. Define the new architecture.
4. Implement configuration and SQLite initialization.
5. Implement routing and request handling.
6. Implement repositories and services.
7. Implement public portfolio pages.
8. Implement session-based admin authentication.
9. Implement project CRUD.
10. Implement HTMX interactions.
11. Implement styling.
12. Add tests.
13. Run syntax checks and tests.
14. Start the local server and verify the application.
15. Fix all discovered errors.
16. Update the README with local setup and usage instructions.

Do not stop after creating the project structure.

Do not leave placeholder controllers, fake CRUD operations, empty routes or nonfunctional buttons.

Do not claim that the application is complete until the core functionality has been tested.

## 17. Completion Criteria

The rewrite is complete when:

- The application runs locally on port 3000.
- SQLite is initialized automatically.
- The public portfolio renders correctly.
- Admin authentication works using PHP sessions.
- Admin CRUD operations work.
- HTMX interactions update the interface without unnecessary full-page reloads.
- The application does not require Docker or cloud infrastructure.
- The application does not require PostgreSQL, FrankenPHP or Vercel.
- The project contains no unused JWT authentication implementation.
- Existing useful portfolio content has been preserved.
- Tests and runtime verification have been performed.
- README instructions accurately describe the local application.

The final report must state:

- What was rewritten
- Which features were implemented
- Which obsolete components were removed
- Which tests were executed
- Which tests passed or failed
- Whether the application was actually started and verified

Do not report unverified functionality as complete.


admin/admin - login/pass
