# Local setup and testing

Each local installation uses an independent database. These commands start from the repository root unless stated otherwise. Use the same pinned Node version on macOS, Windows, and CI.

## Install prerequisites

Install Git, **Node.js 26.12.1**, and Docker Desktop from their official sites. Start Docker Desktop before database commands. On Windows, enable the WSL 2 backend when Docker's installer requests it and use PowerShell. On macOS, use Terminal. If already using nvm on macOS, `nvm install` and `nvm use` read `.nvmrc`.

Verify:

```sh
node --version
npm --version
git --version
docker compose version
```

Node must report `v26.12.1`. Windows users whose PowerShell policy blocks `npm.ps1` can use `npm.cmd` in place of `npm`; no policy change is needed.

## Clone and install

```sh
git clone https://github.com/sergiogallegos/team2_epm_system.git
cd team2_epm_system
npm ci
```

For a private repository, authenticate with your GitHub account first. Do not put a personal access token in the clone URL. `npm ci` uses the committed lockfile. Do not copy `node_modules` between machines.

Copy the environment example on macOS:

```sh
cp backend/.env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

Generate a local JWT secret on either OS:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Open `backend/.env` in your editor. Replace `JWT_SECRET` with the generated value. Set `SEED_ADMIN_EMAIL` and optionally `SEED_ADMIN_FIRST_NAME` and `SEED_ADMIN_LAST_NAME`, and replace `SEED_ADMIN_PASSWORD` with your own password (8–72 UTF-8 bytes). The application rejects unchanged placeholder secrets. Keep this file private; Git ignores it.

## Start the database and application

```sh
docker compose up -d db
docker compose ps
npm run migration:run
npm run seed
npm run dev:backend
```

Wait until the database is healthy before running migrations. For sample data, set `SEED_DEMO_PASSWORD` and run `npm run seed:demo`: it adds the Northbridge Engineering demo, with seven accounts on `northbridge.example` that share that password and four projects in different states. Reruns change nothing; `npm run seed:demo -- --reset` rebuilds it with fresh dates. See [the demo script](demo-script.md) for the accounts and a walkthrough. A second terminal runs:

```sh
npm run dev:frontend
```

Open http://localhost:5173. The frontend forwards `/api` requests to port 3000. Sign in as the seeded admin. The seed is idempotent: it never resets an existing account's password or role. To use PostgreSQL installed directly instead of Docker, create a local database and adjust `DATABASE_URL`; use PostgreSQL 18.

## Try a complete scenario

1. Register a second user in another browser window. Remember the email used to register.
2. As admin, give a test account administrator access in Settings > Users if desired. That account logs out and back in.
3. As admin or manager, create a project. The creator becomes its initial member.
4. Open the project's Team tab, choose Invite user with that user's email, and copy the link. Open it in the second window to join.
5. Create a task by selecting that member's email and a due date.
6. As the member, sign in again or reopen the dashboard. Move the task to In Progress, then Done.
7. Check that the summary changes and that the member has no management controls.

## Run checks

No database is needed for:

```sh
npm run check
```

For the database and HTTP suite:

```sh
docker compose --profile test up -d test-db
npm run test:integration
```

The example environment already sets `TEST_DATABASE_URL` to port 5433 and database `epms_test`. Tests refuse a different database name, apply migrations, and clear test records before every case. The suite clears records in `epms_test`; use a dedicated database and run it sequentially.

`npm run build` compiles the backend and creates `frontend/dist`. `npm run start -w backend` runs the compiled API after migrations. Frontend production hosting and HTTPS infrastructure are outside this local setup.

## Stop and resume

Press Ctrl+C in each application terminal, then:

```sh
docker compose stop db test-db
```

Development data is retained in the named volume. The test container uses temporary storage. `docker compose up -d db` resumes work. Avoid `docker compose down -v` unless you intend to erase your local development database.

## Troubleshooting

- Cannot connect to Docker: start Docker Desktop and wait for it to finish loading.
- Port 5432 is in use: change the development port mapping and the port in `DATABASE_URL` together. Leave test port 5433 separate.
- Database connection refused: check `docker compose ps` and database credentials.
- Missing relation/table: run `npm run migration:run` from the repository root.
- Invalid secret: replace the JWT placeholder; use at least 32 random characters.
- Login fails after changing the seed: the seed intentionally preserves existing accounts. Use the original local credentials.
- Administrator access did not change: log out and sign in. Existing tokens keep their original access for up to one hour, as specified in Part 1.
- Session disappeared after refresh: expected; access tokens are stored only in memory.
- Dependency changes: pull the latest `package-lock.json` and run `npm ci` again.

Reference installation information: [Node.js](https://nodejs.org/en/download/current), [Docker Desktop](https://docs.docker.com/desktop/), [Git](https://git-scm.com/downloads).
