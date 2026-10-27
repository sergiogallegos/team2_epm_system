# Team 2 Engineering Project Management System

A small React and NestJS application for projects, memberships, tasks, and a personal dashboard. PostgreSQL stores the data. TypeScript is used throughout. The implementation follows the final Part 1 SDD and uses **Design by Contract** to connect CRC responsibilities to validation, service rules, database constraints, and tests.

## Start here

- [Local setup on macOS and Windows](docs/setup.md)
- [Team branches, pull requests, and merging into main](CONTRIBUTING.md)
- [Part 1 reference documents](docs/reference/part1/)
- [Design and contract mapping](docs/design/contracts.md)
- [Test plan](docs/testing/test-plan.md) and [verification results](docs/testing/results.md)
- [Part 2 delivery checklist](docs/part2-status.md)
- [Small spec-driven AI workflow](docs/ai-workflow.md)

## Quick start

Install **Node 26.12.1**, Git, and Docker Desktop. Start Docker Desktop. From the repository root:

```sh
npm ci
```

Copy `backend/.env.example` to `backend/.env` using the OS-specific command in the setup guide. Set a random `JWT_SECRET` and your local seed administrator password, then run:

```sh
docker compose up -d db
npm run migration:run
npm run seed
npm run dev:backend
```

In a second terminal:

```sh
npm run dev:frontend
```

Open **http://localhost:5173**. Sign in using your seed administrator credentials. New registrations receive the Team Member role. An administrator can assign a Project Manager role by selecting the user's email; the user signs in again to receive it.

## Commands

| Command                    | Purpose                                                 |
| -------------------------- | ------------------------------------------------------- |
| `npm run check`            | Formatting, lint, both builds, unit tests               |
| `npm run test:integration` | Real PostgreSQL and HTTP tests; resets only `epms_test` |
| `npm run format`           | Apply the team's formatting rules                       |
| `npm run migration:run`    | Apply pending database migrations                       |
| `npm run seed`             | Create the initial admin if the account is absent       |

## Source layout

```text
backend/src/auth/       Register, login, tokens, guards
backend/src/users/      User persistence and administrator role assignment
backend/src/projects/   Project creation, editing, and memberships
backend/src/tasks/      Task assignment, dates, statuses, and personal queries
backend/src/dashboard/  Read-only composition of project and task services
backend/db/             Versioned schema and administrator seed
backend/test/           HTTP and PostgreSQL integration tests
frontend/src/           Small React pages, forms, and HTTP client
.github/workflows/      Automated checks for main and its pull requests
docs/                   References, contracts, tests, and team instructions
```

Tokens stay in browser memory, so refreshing the page signs you out. Lists use 50-record pages. No Gantt chart, billing, chat, file uploads, or external integrations are included. The development servers bind to your laptop; this setup is for local work, not public hosting.
