# Working as a team

Use **main** as the shared integration branch. Every change reaches it through a reviewed pull request. This replaces Part 1's `develop` workflow at Sergio's request on 2026-10-27. Never force-push or push unreviewed work directly to main.

## One issue and one branch per change

Create a GitHub Issue describing the requirement, SDD contract, expected behavior, tests, estimate, and change class. Follow the Part 1 SCM approval rules: Class A needs a peer, Class B needs the area lead with the CM informed, and Class C needs CCB review. Database changes also need DBA review. This repository does not claim those reviews have occurred.

Start from an updated main:

```sh
git switch main
git pull --ff-only origin main
git switch -c feature/42-task-assignment
```

Use `feature/`, `fix/`, or `docs/` plus the real issue number. The number 42 here is an example, not a created issue.

Enable the local Conventional Commit check once per clone:

```sh
git config core.hooksPath .githooks
```

## Implement and test

Read the relevant Part 1 contract first. Keep controllers thin, enforce business rules in services, and add positive and negative cases. Update the traceability matrix in the same change. Let Prettier format the code.

```sh
npm run format
npm run check
npm run test:integration
git status
git add backend/src/tasks/tasks.service.ts backend/src/tasks/tasks.service.spec.ts
git commit -m "feat(tasks): validate project membership (#42)"
git push -u origin feature/42-task-assignment
```

Stage the files belonging to your change; avoid committing `.env`, generated builds, or unrelated files. Commit messages use `type(scope): description (#issue-number)`. Types include `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, and `build`. CI checks PR commit messages too.

## Open and review the pull request

On GitHub, open a pull request from your branch into **main**. Fill the template with the issue link, contracts, change class, test evidence, screenshots for UI work, and any AI assistance. Request at least one teammate other than the author. The reviewer uses the original code review checklist in `docs/reference/part1/` and records findings in the PR. Passing CI is not a substitute for that review.

If main changed while you worked:

```sh
git fetch origin
git merge origin/main
```

Resolve conflicts in the editor, stage the resolved files, commit the merge, and rerun the checks. Push the branch again. Do not force-push shared branches.

When review approval and all checks are present, use **Squash and merge** on GitHub. Keep the squash commit title in the same Conventional Commit format. This is how changes are pushed to main: GitHub performs the reviewed merge.

After merging:

```sh
git switch main
git pull --ff-only origin main
git branch -d feature/42-task-assignment
```

A squash merge can make Git say the local branch is not fully merged. Keep it until you verify the PR was merged; deletion can be done later. Teammates run `git pull --ff-only origin main`, `npm ci` if dependencies changed, and `npm run migration:run` if a migration was added.

## Repository settings for the Configuration Manager

The workflow file does not configure GitHub branch protection. In the repository's rules for **main**, require a pull request, at least one approving review, the `checks` CI job, resolved conversations, and no force pushes. Confirm which repository plan supports these settings. Configure them before accepting team work. Repository settings must be configured separately; committing the workflow does not enable branch protection.

Only the CM creates approved baseline tags/releases. Keep human approval links, actual hours, retrospective findings, and baseline evidence truthful. Preserve the Part 1 reference copies; record revisions in the active Part 2 documentation.

## Initial implementation handoff

On 2026-10-27, Sergio explicitly authorized the initial implementation commit and direct push to main so teammates could pull and review it. This initial import has no assigned issue number and is a one-time exception to the PR/issue workflow above. It does not represent completed peer review or baseline approval. Subsequent changes should follow the normal branch and PR process.
