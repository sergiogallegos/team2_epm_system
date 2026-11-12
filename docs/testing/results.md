# Verification results

Verification date: 2026-10-27. The application was verified locally on macOS with Node 26.12.1, npm 11.20.0, and PostgreSQL 18, and on a GitHub-hosted Ubuntu runner.

## Automated checks

| Check                       | Result                                                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Clean install               | `npm ci` passed                                                                                                               |
| Formatting and lint         | `npm run check` passed                                                                                                        |
| Backend and frontend builds | Passed                                                                                                                        |
| Unit tests                  | 18 passed across 3 suites                                                                                                     |
| PostgreSQL and HTTP tests   | 57 passed                                                                                                                     |
| Dependency audit            | 0 reported vulnerabilities at verification time                                                                               |
| Fresh migration and seed    | Initial and repeat runs passed                                                                                                |
| Part 1 reference copies     | All 9 documents matched the original files byte-for-byte                                                                      |
| GitHub Actions              | [CI run 40549078636](https://github.com/sergiogallegos/team2_epm_system/actions/runs/40549078636) passed for commit `bd13425` |

CI ran the clean install, format/lint/build/unit checks, and PostgreSQL/HTTP suite. The pull-request commit-message step was skipped because this run was triggered by a push to main.

Local database verification used an isolated native PostgreSQL 18 cluster. GitHub Actions used a PostgreSQL 18 service container. Windows execution and the local Docker Compose launch have not been verified.

## Coverage

The unit suite covers management and assignee permissions, assignment preconditions, no writes after rejection, and JWT signature/expiry/role validation. HTTP and database cases cover registration, login, role assignment, project membership and visibility, task deadlines and status, dashboard counts, pagination, database constraints, and transaction rollback.

Ten user-picker cases cover management-only directory access, authentication, safe profile fields, bounded pagination, project-member visibility, and assignment eligibility after joining a project.

Migrations and seeding each ran twice on a fresh database. The resulting database contained one user, one administrator, and one applied migration.

## Browser checks

Chrome checks covered manager sign-in, project creation, task creation and assignment, completion, and dashboard count refresh. The Project X task screen also displayed the existing assignee's email and selected it correctly in the assignment dropdown. These checks are manual and cover the interactions listed here, rather than every browser test case in the plan.

The sample screenshots below show local test data from the initial implementation. They predate the grayscale theme and email-picker updates.

![Project task saved as Done](screenshots/project-task-done.png)

![Dashboard showing one Done task](screenshots/dashboard-done.png)

The updated light-theme sign-in screen:

![Grayscale sign-in screen](screenshots/monochrome-login.png)

## UI redesign, Phase 1

Verification date: 2026-11-01, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 18 backend and 23 frontend unit tests                 |
| `npm run test:integration` | Passed: 64 tests across 2 suites, including the migration backfill on old-format rows        |
| Fresh migration and seed   | Passed on a throwaway database; a repeated seed preserved one administrator                  |
| Browser procedure (SYS06)  | 33 scripted checks passed in headless Edge at 1440px, 900px, and 390px, with a clean console |

## UI redesign, Phase 2

Verification date: 2026-11-01, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 32 backend and 37 frontend unit tests                                                      |
| `npm run test:integration` | Passed: 156 tests across 3 suites, including the permission matrix and role migration on old-format rows                          |
| Browser procedure (SYS07)  | 23 scripted checks passed in headless Edge at 1440px with Owner, Member, promoted Manager, non-member, and administrator accounts |

## UI redesign, Phase 3

Verification date: 2026-11-01, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 55 backend and 85 frontend unit tests                                                 |
| `npm run test:integration` | Passed: 237 tests across 4 suites, including task numbering under concurrency and the task field backfill                    |
| Browser procedure (SYS08)  | 48 scripted checks passed in headless Edge at 1440px with Owner and Member accounts, plus 3 layout checks at 900px and 390px |

## UI redesign, Phase 4

Verification date: 2026-11-01, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 95 backend and 101 frontend unit tests                         |
| `npm run test:integration` | Passed: 321 tests across 5 suites, including the status migration backfill and foreign key invariants |
| Browser procedure (SYS09)  | 37 scripted checks passed in headless Edge at 1440px with Owner and Member accounts                   |

## UI redesign, Phase 5

Verification date: 2026-11-01, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 101 backend and 136 frontend unit tests                                                  |
| `npm run test:integration` | Passed: 336 tests across 5 suites, including the last-active rule, undoing a move, and the status repair migration              |
| Browser procedure (SYS10)  | 69 scripted checks passed in headless Edge at 1440px, 900px, and 390px with Owner and Member accounts, including emulated touch |

## UI redesign, Phase 6

Verification date: 2026-11-02, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 119 backend and 157 frontend unit tests                                  |
| `npm run test:integration` | Passed: 345 tests across 5 suites, including metrics values and permissions                                     |
| Browser procedure (SYS11)  | 37 scripted checks passed in headless Edge at 1440px and 390px with an Owner account and the acceptance fixture |

## UI redesign, Phase 7

Verification date: 2026-11-02, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 122 backend and 187 frontend unit tests                                            |
| `npm run test:integration` | Passed: 392 tests across 6 suites, including invitations, member removal, and the metrics date                            |
| Browser procedure (SYS12)  | 45 scripted checks passed in headless Edge at 1440px and 390px with Owner, Manager, and Member accounts and a new sign-up |

## UI redesign, Phase 8

Verification date: 2026-11-02, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run check`            | Passed: formatting, lint, both builds, 124 backend and 204 frontend unit tests                                                                                                                                                 |
| `npm run test:integration` | Passed: 471 tests across 7 suites, including a read-only test for every project write                                                                                                                                          |
| Browser procedure (SYS13)  | 108 scripted checks passed in headless Edge at 1440px and 390px with Owner, Manager, Member, and Admin accounts. The UserSelect hint was checked with a stubbed empty member list, because a real project always has its Owner |

## UI redesign, Phase 9

Verification date: 2026-11-02, on Windows 11 with Node 26.12.1 and PostgreSQL 18 in Docker Compose.

| Check                      | Result                                                                                                                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`            | Passed: formatting, lint, both builds, 146 backend and 228 frontend unit tests                                                                                                               |
| `npm run test:integration` | Passed: 472 tests across 7 suites                                                                                                                                                            |
| Browser procedure (SYS14)  | 233 scripted checks passed in headless Edge at 1440px and 390px with Owner, Manager, and Member accounts, including a Completed project and the empty state                                  |
| Metrics response time      | 300 tasks, 10 members, 500 requests per run, two runs each. Before: median 6.7 and 7.5 ms, p95 7.9 and 10.0 ms, 121 bytes. After: median 9.3 and 10.8 ms, p95 11.8 and 14.6 ms, 23,158 bytes |

## Regression history

The initial integration run returned HTTP 500 for two project-list cases. The joined pagination query was corrected to order by the TypeORM entity property `project.createdAt`. The regression run passed, followed by the expanded 57-case HTTP/database suite.

## Section 5 test case execution

Verification date: 2026-11-05, on Windows with PowerShell, PostgreSQL 18 in Docker Compose, Jest for the backend, Vitest 5.0.5 for the frontend, and Chrome for the browser cases. Each spec file was run on its own with verbose output, so every screenshot lists the named tests for its cases.

### Backend unit cases

Command: `npm test -w backend -- <file> --verbose`. Every listed suite passed.

| Case       | File                                          | Tests                                 | Screenshot                                                                          |
| ---------- | --------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------- |
| UT01       | `src/auth/auth.service.spec.ts`               | 5 passed                              | [ut01-auth-service.png](screenshots/section5/ut01-auth-service.png)                 |
| UT02       | `src/common/policy.service.spec.ts`           | 15 passed                             | [ut02-policy-service.png](screenshots/section5/ut02-policy-service.png)             |
| UT03       | `src/tasks/tasks.service.spec.ts`             | 6 passed                              | [ut03-tasks-service.png](screenshots/section5/ut03-tasks-service.png)               |
| UT04       | `src/tasks/task.rules.spec.ts`                | 32 passed                             | [ut04-task-rules.png](screenshots/section5/ut04-task-rules.png)                     |
| UT05       | `src/tasks/task-status.rules.spec.ts`         | 28 passed                             | [ut05-task-status-rules.png](screenshots/section5/ut05-task-status-rules.png)       |
| UT06, UT08 | `src/projects/metrics.service.spec.ts`        | 129 passed across 7 suites (see note) | [ut06-ut08-metrics-service.png](screenshots/section5/ut06-ut08-metrics-service.png) |
| UT07       | `src/invitations/invitations.service.spec.ts` | 2 passed                              | [ut07-invitations-service.png](screenshots/section5/ut07-invitations-service.png)   |

The UT06/UT08 command was entered without a space between `--` and the file path, so Jest ran the whole backend unit suite. All 129 tests across 7 suites passed, including `metrics.service.spec.ts`.

### PostgreSQL and HTTP cases

Command: `npm run test:integration -w backend -- <file pattern> --verbose`, against the isolated `epms_test` database. Every listed suite passed.

| Case                         | File                     | Tests     | Screenshot                                                                |
| ---------------------------- | ------------------------ | --------- | ------------------------------------------------------------------------- |
| TC01–TC29, TC52              | `system.e2e-spec`        | 71 passed | [tc-system-e2e.png](screenshots/section5/tc-system-e2e.png)               |
| TC31–TC33, TC43, TC46, TC53  | `project-roles.e2e-spec` | 90 passed | [tc-project-roles-e2e.png](screenshots/section5/tc-project-roles-e2e.png) |
| TC35, TC36                   | `tasks.e2e-spec`         | 82 passed | [tc-tasks-e2e.png](screenshots/section5/tc-tasks-e2e.png)                 |
| TC38, TC39, TC41             | `task-statuses.e2e-spec` | 82 passed | [tc-task-statuses-e2e.png](screenshots/section5/tc-task-statuses-e2e.png) |
| TC44, TC45                   | `invitations.e2e-spec`   | 44 passed | [tc-invitations-e2e.png](screenshots/section5/tc-invitations-e2e.png)     |
| TC47–TC51                    | `settings.e2e-spec`      | 88 passed | [tc-settings-e2e.png](screenshots/section5/tc-settings-e2e.png)           |
| TC30, TC34, TC37, TC40, TC42 | `migrations.int-spec`    | 37 passed | [tc-migrations-int.png](screenshots/section5/tc-migrations-int.png)       |

The `system.e2e-spec` screenshot shows the suite summary only.

### Frontend unit cases

Command: `npm test -w frontend -- <file> --reporter=verbose`. Every listed file passed.

| Case       | File                                                     | Tests     | Screenshot                                                                                          |
| ---------- | -------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------- |
| FE01       | `src/types/display.test.ts`                              | 7 passed  | [fe01-display.png](screenshots/section5/fe01-display.png)                                           |
| FE02       | `src/hooks/useSignUpForm.test.ts`                        | 6 passed  | [fe02-use-sign-up-form.png](screenshots/section5/fe02-use-sign-up-form.png)                         |
| FE03       | `src/hooks/useReturnPath.test.ts`                        | 10 passed | [fe03-use-return-path.png](screenshots/section5/fe03-use-return-path.png)                           |
| FE04       | `src/components/RequireSession.test.tsx`                 | 6 passed  | [fe04-require-session.png](screenshots/section5/fe04-require-session.png)                           |
| FE05       | `src/components/ui/cx.test.ts`                           | 1 passed  | [fe05-cx.png](screenshots/section5/fe05-cx.png)                                                     |
| FE06, FE22 | `src/hooks/useProjectPermissions.test.ts`                | 18 passed | [fe06-fe22-use-project-permissions.png](screenshots/section5/fe06-fe22-use-project-permissions.png) |
| FE07       | `src/hooks/useCurrentProject.test.ts`                    | 6 passed  | [fe07-use-current-project.png](screenshots/section5/fe07-use-current-project.png)                   |
| FE08       | `src/types/workingDays.test.ts`                          | 15 passed | [fe08-working-days.png](screenshots/section5/fe08-working-days.png)                                 |
| FE09       | `src/hooks/useTaskQuery.test.ts`                         | 8 passed  | [fe09-use-task-query.png](screenshots/section5/fe09-use-task-query.png)                             |
| FE10       | `src/hooks/useTaskAutosave.test.ts`                      | 3 passed  | [fe10-use-task-autosave.png](screenshots/section5/fe10-use-task-autosave.png)                       |
| FE11, FE16 | `src/components/tasks/modal/TaskDetailsModal.test.tsx`   | 16 passed | [fe11-fe16-task-details-modal.png](screenshots/section5/fe11-fe16-task-details-modal.png)           |
| FE12, FE14 | `src/types/taskStatuses.test.ts`                         | 12 passed | [fe12-fe14-task-statuses.png](screenshots/section5/fe12-fe14-task-statuses.png)                     |
| FE13       | `src/components/ui/Select.test.tsx`                      | 3 passed  | [fe13-select.png](screenshots/section5/fe13-select.png)                                             |
| FE14       | `src/types/taskBoard.test.ts`                            | 5 passed  | [fe14-task-board.png](screenshots/section5/fe14-task-board.png)                                     |
| FE15       | `src/hooks/useTaskMove.test.ts`                          | 6 passed  | [fe15-use-task-move.png](screenshots/section5/fe15-use-task-move.png)                               |
| FE16       | `src/components/board/BoardCard.test.tsx`                | 8 passed  | [fe16-board-card.png](screenshots/section5/fe16-board-card.png)                                     |
| FE17       | `src/hooks/useProjectMetrics.test.ts`                    | 11 passed | [fe17-use-project-metrics.png](screenshots/section5/fe17-use-project-metrics.png)                   |
| FE18       | `src/components/layout/BottomBar.test.tsx`               | 12 passed | [fe18-bottom-bar.png](screenshots/section5/fe18-bottom-bar.png)                                     |
| FE19       | `src/types/team.test.ts`                                 | 12 passed | [fe19-team.png](screenshots/section5/fe19-team.png)                                                 |
| FE20       | `src/components/members/MemberRow.test.tsx`              | 5 passed  | [fe20-member-row.png](screenshots/section5/fe20-member-row.png)                                     |
| FE20       | `src/components/members/InvitationActions.test.tsx`      | 4 passed  | [fe20-invitation-actions.png](screenshots/section5/fe20-invitation-actions.png)                     |
| FE21       | `src/pages/AcceptInvitePage.test.tsx`                    | 9 passed  | [fe21-accept-invite-page.png](screenshots/section5/fe21-accept-invite-page.png)                     |
| FE23       | `src/components/settings/ProjectDetailsSection.test.tsx` | 7 passed  | [fe23-project-details-section.png](screenshots/section5/fe23-project-details-section.png)           |
| FE24       | `src/components/settings/ProjectMembershipRow.test.tsx`  | 5 passed  | [fe24-project-membership-row.png](screenshots/section5/fe24-project-membership-row.png)             |
| FE25       | `src/types/dashboard.test.ts`                            | 15 passed | [fe25-dashboard.png](screenshots/section5/fe25-dashboard.png)                                       |
| FE26       | `src/components/dashboard/DashboardView.test.tsx`        | 9 passed  | [fe26-dashboard-view.png](screenshots/section5/fe26-dashboard-view.png)                             |

### Browser cases

| Case  | Result            | Observed                                                                                                                                                                                               |
| ----- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SYS01 | Passed            | The List tab showed task 1, testTask, assigned to test1, with status Done and due Nov 5                                                                                                                |
| SYS02 | Passed            | Owner and Incognito member windows both showed task 2, SYS02, assigned to test1; the member's Task modal reported All changes saved                                                                    |
| SYS03 | Passed on Windows | `npm run check` passed, with 249 frontend unit tests across 36 files; `npm run seed` preserved existing accounts                                                                                       |
| SYS04 | Passed            | The manager's List tab showed testTask saved as Done                                                                                                                                                   |
| SYS05 | Passed            | The account menu showed test1 with test1@test.com; the List tab and bottom bar showed 2 tasks, PP 50%, DG +50%, SPI 1.00                                                                               |
| SYS06 | Passed            | In device mode, the project shell kept its tabs, the list stacked into cards, and the bottom bar collapsed to PP with More                                                                             |
| SYS07 | Passed            | Owner and Incognito member windows opened task 1, testTask, and each reported All changes saved                                                                                                        |
| SYS08 | Passed            | Searching SYS08 returned task 3 in both windows: test1, To Do, Nov 6 to Nov 8, 1d duration                                                                                                             |
| SYS09 | Passed            | Task 4, SYS09, showed as Cancelled with Show cancelled on; after restoring, it showed To Do, and searching 4 found it                                                                                  |
| SYS10 | Passed            | Dragging a task from on status to another successfully applied the status change and system shows a functioning undo                                                                                   |
| SYS11 | Passed            | The bottom bar showed PP, DG, SPI, and PROY with a tooltip for each; moving a task to Done updated the values without a reload, and the bar expanded with More at phone width                          |
| SYS12 | Passed            | The Owner searched members and changed a role; invitations were created, regenerated, and cancelled; the invited user accepted the link and joined, and the cancelled link showed as invalid           |
| SYS13 | Passed            | Project details saved after a reload; test1 left the project; the Completed project was read-only for Owner, Member, and admin; the UserSelect hint appeared, and Settings worked at phone width       |
| SYS14 | Passed            | The Dashboard showed the summary, bars, and donut for an active project, rendered for a Completed project, showed the empty state for a new project, and worked for all three roles and at phone width |

![SYS01: task assigned to test1 and saved as Done](screenshots/section5/sys01-task-done.png)

![SYS02: owner and member windows showing the SYS02 task assigned to test1](screenshots/section5/sys02-member-assignee.png)

![SYS03: npm run check on Windows](screenshots/section5/sys03-npm-run-check.png)

![SYS03: npm run seed on Windows](screenshots/section5/sys03-npm-run-seed.png)

![SYS04: manager List tab with the task saved as Done](screenshots/section5/sys04-manager-task-done.png)

![SYS05: account menu with email, task count, and bottom bar](screenshots/section5/sys05-account-and-bottom-bar.png)

![SYS06: project List tab at 500 px width](screenshots/section5/sys06-narrow-layout.png)

![SYS07: owner and member windows with the same task open](screenshots/section5/sys07-owner-and-member.png)

![SYS08: List search for SYS08 in both windows](screenshots/section5/sys08-list-search.png)

![SYS09: task 4 cancelled](screenshots/section5/sys09-cancelled.png)

![SYS09: task 4 restored and found by number](screenshots/section5/sys09-restored-number-search.png)
