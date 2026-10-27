# Contributing

The shared integration branch is **main**. Work on a separate branch and merge through a pull request. Local installation is documented in [docs/setup.md](docs/setup.md).

## Pull the latest changes

```sh
git switch main
git pull --ff-only origin main
npm ci
```

Run `npm run migration:run` when the update includes a database migration.

## Create a branch

Use `feature/`, `fix/`, or `docs/` followed by the issue number and a short description:

```sh
git switch -c feature/42-task-assignment
```

## Check and commit

```sh
npm run format
npm run check
npm run test:integration
git status
git add <changed-files>
git commit -m "feat(tasks): validate project membership (#42)"
```

Integration tests require the separate `epms_test` database described in the setup guide. Keep `.env`, dependencies, and generated builds out of commits; `.gitignore` excludes them.

Commit messages use `type(scope): description (#issue-number)`. Supported types include `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, and `build`. Issue 42 is an example.

Enable the local commit-message hook once per clone:

```sh
git config core.hooksPath .githooks
```

## Push and open a pull request

```sh
git push -u origin feature/42-task-assignment
```

On GitHub:

1. Open a pull request from the work branch into **main**.
2. Fill in the summary, issue link, affected contracts, and test results.
3. Request a review from another contributor.
4. Resolve comments and wait for the CI checks to pass.
5. Use **Squash and merge**, keeping the commit title in the format above.

The Part 1 SCM plan defines change classes: A requires peer review, B requires the area lead, and C covers architecture, schema, and security changes requiring CCB approval. Database changes also require DBA review. The original review checklists are in `docs/reference/part1/`.

## Resolve changes from main

From the work branch:

```sh
git fetch origin
git merge origin/main
```

Resolve conflicts, stage the resolved files, complete the merge, rerun checks, and push the branch. Do not force-push shared branches.

After the pull request is merged:

```sh
git switch main
git pull --ff-only origin main
```

## Automated checks

GitHub Actions runs on pushes and pull requests to main. The workflow installs dependencies, checks formatting and lint, builds both applications, and runs unit and PostgreSQL/HTTP tests. Pull-request runs also check commit messages.

GitHub branch protection is configured separately from the workflow. The workflow file itself does not enforce merge permissions.
