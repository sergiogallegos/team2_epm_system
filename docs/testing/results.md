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
