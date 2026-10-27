# Tool versions

Recorded 2026-10-27. Exact dependency patches are pinned in the root/backend/frontend package manifests and `package-lock.json`; use `npm ci` to reproduce them.

| Tool                       | Version                   | Reason                                                                                 |
| -------------------------- | ------------------------- | -------------------------------------------------------------------------------------- |
| Node.js                    | 26.12.1                   | Latest stable release verified from nodejs.org and npm; explicitly requested by Sergio |
| npm used for verification  | 11.20.0                   | Installed with the local runtime; lockfile version 3                                   |
| TypeScript                 | 6.0.3                     | Part 1 specifies 6.0.x                                                                 |
| React                      | See frontend/package.json | Fixed exact patch in manifest and lockfile                                             |
| NestJS core/platform       | 11.2.8                    | Compatible modular implementation of submitted stack                                   |
| TypeORM                    | 0.3.31                    | Part 1 specifies 0.3.x                                                                 |
| PostgreSQL                 | 18                        | Submitted database major; Docker and CI use postgres:18                                |
| ESLint / typescript-eslint | 9.39.5 / 8.72.1           | Submitted tool major versions                                                          |
| Prettier                   | 3.9.10                    | Submitted formatting rules                                                             |
| Jest / Supertest           | 30.5.2 / 7.3.1            | Submitted testing stack                                                                |

The Node 22 reference in SCM and Node 24 reference in the coding standard are superseded for this implementation by the user's Node 26.12.1 decision. The original submissions remain unchanged as historical references. ESLint 9 emits a lifecycle deprecation notice from npm; it is retained to match the submitted major version. Changing its major should be a reviewed tooling change. Multer is overridden to 2.5.0 to patch the Nest platform adapter's transitive dependency. The app has no upload feature.

PostgreSQL's `18` image tag follows patch releases within the selected major. A fully immutable deployment would pin an image digest during baseline preparation. Each teammate records `git --version` during onboarding. Version/branch decisions and formal team approvals belong in the team's change record.
