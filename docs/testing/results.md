# Verification results

Local verification performed on 2026-10-27 using macOS, Node 26.12.1, npm 11.20.0, and PostgreSQL 18. Tests were run by the coding assistant. This is not a record of independent team approval or instructor acceptance.

| Check                         | Observed result                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| Clean dependency installation | `npm ci` succeeded with the committed lockfile                                                     |
| Formatting and lint           | Passed through `npm run check`                                                                     |
| Backend/frontend builds       | Passed through `npm run check`                                                                     |
| Unit tests                    | 18 passed across 3 suites                                                                          |
| PostgreSQL and HTTP tests     | 57 passed across the integration/HTTP suite                                                        |
| Dependency audit              | 0 reported vulnerabilities at verification time                                                    |
| Part 1 copies                 | All 9 source documents verified byte-for-byte against final submission folder                      |
| Browser manager flow          | Chrome: login, project creation, task creation/assignment, DONE update, and summary refresh passed |
| Fresh migration and seed      | Passed on fresh database and repeat runs                                                           |

The database run uses an isolated PostgreSQL 18 cluster on a temporary loopback port because Docker Desktop was not running. Docker Compose is provided for normal team use; a Docker-based local launch was not executed here. Windows onboarding and GitHub-hosted Actions have not been executed. The same automated test commands are configured in CI, but no hosted result is claimed until the workflow runs after a push/PR.

The first integration execution had two failures in project listing and 45 passing tests. TypeORM joined pagination required the entity property `project.createdAt` instead of the raw column spelling. The query was corrected and all 47 tests passed afterward. JWT tests additionally verify successful validation, expiry, wrong signing key, and an invalid role.

## Sample browser runs

Only synthetic local accounts and project data are shown. These are screenshots of the running implementation, not mockups.

![Project task saved as Done](screenshots/project-task-done.png)

![Dashboard showing one Done task](screenshots/dashboard-done.png)

The browser run used a Project Manager's own membership for assignment and verified the resulting personal summary. The automated suite separately covers Team Member permissions and cross-user rejection. The independent two-account browser acceptance sequence in SYS01, the SYS02 browser rejection case, and Windows SYS03 remain team tasks.

## Setup verification note

Migrations and seeding each ran twice against a separate fresh temporary database. All commands succeeded. A database query confirmed exactly one user, one administrator, and one applied migration after the repeat runs.

## Team acceptance record

Tester/name: pending. Date and commit: pending. Windows version/browser: pending. Independent SYS01/SYS02 outcome: pending. CI run URL: pending after the first pushed PR. Reviewer/CCB/DBA approval links: pending. These fields require actual team activity and must not be filled with inferred results.

## User picker update

Email dropdowns now replace UUID entry for project membership, task assignment, and admin role changes. Ten additional HTTP cases passed for authentication, management-only directory access, safe response fields, pagination, project membership visibility, and eligibility after joining. The complete suite now has 18 unit and 57 HTTP/database tests. The live Project X screen showed the existing assignee email and selected it correctly in the task dropdown; existing preview data was not changed.
