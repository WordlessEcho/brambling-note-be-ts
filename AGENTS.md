# Repository Guidelines

## Project Structure & Module Organization

This repository is a Node.js/Express backend for the Brambling Note app. The entry point is `index.js`, which loads `app.js`; `app.js` configures middleware, static file serving from `build/`, MongoDB connection, and API routers.

- `controllers/`: Express routers for notes, users, login, email, and test-only endpoints.
- `models/`: Mongoose schemas for persisted domain objects.
- `utils/`: configuration, logging, middleware, email helpers, and test utilities.
- `request/`: VS Code REST Client files for debugging and generating HTTP requests.
- `build/`: compiled frontend assets served by Express in production.

## Build, Test, and Development Commands

Use the package scripts in `package.json`. The lockfile is `pnpm-lock.yaml`, so prefer `pnpm` unless you intentionally update package-manager metadata.

- `pnpm install`: install dependencies.
- `pnpm dev`: run the API with `nodemon` and `NODE_ENV=development`.
- `pnpm start`: run production mode with `node index.js`.
- `pnpm test`: run Vitest in verbose mode with `NODE_ENV=test`.
- `pnpm lint`: run ESLint over the repository.
- `pnpm start:test`: start the server using test configuration.

## Coding Style & Naming Conventions

Code uses CommonJS (`require`/`module.exports`), two-space indentation, no semicolons, and single quotes in backend source files. ESLint is configured in `eslint.config.mjs` with `@eslint/js` recommended rules, CommonJS source type for `*.js`, Node globals, and `build/**` ignored. Run `pnpm lint` before committing. Keep router modules named after their route domain, for example `controllers/notes.js`, and model files singular, for example `models/user.js`. Prefer async/await in controllers and pass unexpected errors to Express middleware when practical.

## Testing Guidelines

Vitest is the configured test runner, with Supertest used for API tests. Keep tests in `tests/` using `*.test.js` names, such as `api.test.js` or `for_testing.test.js`. Shared setup helpers belong in `tests/test_helper.js`. Tests run with `NODE_ENV=test`, Node environment, globals enabled, and file parallelism disabled, so configure `TEST_MONGODB_URI` separately from production data. Use `controllers/testing.js` only for test-only reset/setup routes.

## Commit & Pull Request Guidelines

Recent history includes a Conventional Commits style subject such as `chore(lint): remove outdated eslint`; follow that pattern for new commits (`feat(notes): ...`, `fix(login): ...`, `chore(deps): ...`). Keep subjects imperative and scoped.

Pull requests should include a concise description, linked issue when relevant, test/lint results, and notes about environment or database changes. Include screenshots only when changes affect the served frontend assets in `build/`.

## Security & Configuration Tips

Environment values are loaded through `dotenv` in `utils/config.js`. Keep `.env` local and avoid committing secrets such as `MONGODB_URI`, `TEST_MONGODB_URI`, JWT `SECRET`, or email credentials. Use separate databases for development and tests.
