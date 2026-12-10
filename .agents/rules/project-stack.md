---
trigger: always_on
description: Core stack conventions for the kumeru Next.js web application.
---

# Kumeru Project Stack Rules

- **Framework:** Next.js 16 (`src/app/` App Router) + React 19 + **JavaScript** (ESM, no TypeScript).
- **Database & Auth:** PostgreSQL + Prisma 7 (`@prisma/adapter-pg`) + `iron-session` + `bcryptjs` + `zod`.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`). Use Tailwind v4 syntax and CSS variables rather than legacy v3 `tailwind.config.js` patterns.
- **Next.js 16 APIs:** Verify modern APIs against `node_modules/next/dist/docs/` (`params` and `searchParams` are async Promises; `cacheComponents: true` requires `<Suspense>` around runtime reads like `cookies()` and `searchParams`).
- **React 19:** Prefer Server Components by default; add `'use client'` only at interactive leaf components. Avoid `forwardRef` (pass `ref` as a regular prop).
- **Quality gate:** Run `npm test`, `npm run lint`, and `npm run build` after meaningful code changes.
