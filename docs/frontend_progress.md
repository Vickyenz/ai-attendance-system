# Frontend progress

- 2026-12-23: Task 1 - Scaffold and design tokens. Added the Vite/React/TypeScript frontend, design tokens, local fonts, capture constants, API contract types, and a temporary palette/type/button/status page. `npm run lint` and `npm run build` pass.

Follow-ups:
- Task 3 is next: signup and login screens.
- Visual states still need manual review in a browser at desktop and mobile widths.

- 2026-12-23: Task 2 - API client and auth plumbing. Added the typed fetch client and ApiError handling, auth context and protected routing, TanStack Query setup, endpoint hooks and plain API functions, placeholder routes, and Vitest client tests. Package installation was not authorized in this environment, so `npm run lint`, `npm run build`, and `npm test` could not be executed and should be rerun after dependencies are installed.
