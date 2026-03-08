# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development (hot reload via nodemon + ts-node)
npm run dev

# Build TypeScript to dist/
npm run build

# Run built server
npm start

# Tests
npm test
npm run test:watch
npm run test:coverage

# Run a single test file
npx jest src/__tests__/app.test.ts

# Lint / format
npm run lint
npm run lint:fix
npm run format
npm run format:check
```

## Architecture

This is a minimal Express 5 + TypeScript server. The app is split into two entry points:

- **[src/app.ts](src/app.ts)** — creates and exports the Express `Application` instance with middleware registered. Kept separate so tests can import the app without starting the HTTP server.
- **[src/index.ts](src/index.ts)** — imports `app` and calls `app.listen()`. This is the actual server entry point.

Route/controller pattern:
- **[src/routes/](src/routes/)** — defines `Router` instances and maps HTTP methods + paths to controller functions, then exports the router.
- **[src/controllers/](src/controllers/)** — contains the handler logic. Controllers are plain functions with `(req: Request, res: Response)` signatures.
- **[src/middleware/](src/middleware/)** — for custom middleware (currently empty).

Tests live in **[src/\_\_tests\_\_/](src/__tests__/)** and use `supertest` to make HTTP requests against the exported `app` instance (not a live server). Jest config is in [src/jest.config.js](src/jest.config.js).

TypeScript compiles from `src/` → `dist/` (commonjs, ES2020 target, strict mode).
