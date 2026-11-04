# Tool versions

Recorded 2026-10-27. Exact dependency patches are pinned in the root/backend/frontend package manifests and `package-lock.json`; use `npm ci` to reproduce them.

| Tool                        | Version                   | Reason                                                  |
| --------------------------- | ------------------------- | ------------------------------------------------------- |
| Node.js                     | 26.12.1                   | Pinned runtime for local development and CI             |
| npm used for verification   | 11.20.0                   | Installed with the local runtime; lockfile version 3    |
| TypeScript                  | 6.0.3                     | Part 1 specifies 6.0.x                                  |
| React                       | See frontend/package.json | Fixed exact patch in manifest and lockfile              |
| NestJS core/platform        | 11.2.8                    | Compatible modular implementation of submitted stack    |
| TypeORM                     | 0.3.31                    | Part 1 specifies 0.3.x                                  |
| PostgreSQL                  | 18                        | Submitted database major; Docker and CI use postgres:18 |
| ESLint / typescript-eslint  | 9.39.5 / 8.72.1           | Submitted tool major versions                           |
| Prettier                    | 3.9.10                    | Submitted formatting rules                              |
| Jest / Supertest            | 30.5.2 / 7.3.1            | Submitted testing stack                                 |
| React Router                | 7.18.5                    | URL per project tab                                     |
| IBM Plex Sans / Mono        | Fontsource 5.3.0          | Design fonts served locally, with no outside request    |
| Tailwind CSS (Vite plugin)  | 4.3.3                     | Utility classes with design tokens in the theme         |
| prettier-plugin-tailwindcss | 0.8.1                     | Consistent Tailwind class order                         |
| Vitest / Testing Library    | 5.0.5 / 16.3.3            | Frontend logic and component tests, with jsdom          |

The application uses Node 26.12.1 in place of the Node 22/24 references in Part 1. ESLint 9 is retained to match the submitted tool major and emits a lifecycle deprecation notice during installation. Multer is overridden to 2.5.0 to patch the NestJS platform adapter's transitive dependency.

The PostgreSQL `18` image tag follows patch releases within that major. Exact npm dependency versions are recorded in the lockfile.
