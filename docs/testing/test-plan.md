# Engineering Project Management System test plan

Version 0.1, 2026-10-27. Technical draft for Team 2 review. This Markdown version follows the supplied `testplan-report-template.doc` sections and test-case fields; it is not a completed or approved Word submission.

## Document control

Initial/current release: 0.1, 2026-10-27. Guidance team/customer approval: pending. Team reviewer, next review, and final update dates: to be assigned at sprint planning. Distribution: all seven Team 2 members named in the Part 1 SDD, instructor/advisor, and designated reviewers. Change summary: initial executable test plan covering all four designed subsystems. Page count is not applicable to this Markdown source.

## 1 Introduction

### 1.1 Purpose

Verify that the implementation honors the Part 1 CRC contracts and supports the planned user workflows. The plan defines unit, integration, and system testing, inputs, expected outcomes, incident reporting, and evidence. Developers execute automated checks; an assigned teammate independently repeats system cases and reviews results.

### 1.2 Scope

Registration/login, fixed roles, project editing and membership, task creation/assignment/deadlines/status, and the personal dashboard are included. Gantt, billing, chat, files, external integrations, public hosting, and production load testing are outside the designed increment.

### 1.3 System overview

```mermaid
flowchart LR
  User[Browser user] --> UI[React forms]
  UI --> API[NestJS HTTP boundary]
  API --> Rules[Services and contracts]
  Rules --> DB[(PostgreSQL 18)]
```

Unit tests isolate rules. Integration tests exercise the Rules/DB boundary with real PostgreSQL. HTTP tests exercise the API/Rules/DB path. Browser system tests exercise the full User/UI/API/DB path.

### 1.4 Test approach overview

Use positive cases to verify promised results and negative/boundary cases to verify rejected requests and unchanged state. Run automated checks for each PR and before a baseline. Repeat the end-user workflow in Chrome on macOS and a supported browser on Windows before submission. Automated HTTP coverage does not establish browser or OS coverage.

## 2 Applicable references

- Final SDD, coding standards, SCM plan, and review checklists in `docs/reference/part1/`.
- `docs/design/contracts.md` for executable contract detail and clarifications.
- `docs/scm/traceability-matrix.md` for R1.1–R4.1 mapping.
- The instructor's `testplan-report-template.doc`, whose headings and case fields are used here. Its template credits Donaldson and Siegel (2001, pp. 321–323) and Pfleeger (1998, p. 365).
- Separate SRS is referenced in Part 1 but was not supplied in the final submission folder; team must confirm IDs against it.

## 3 Testing approach

### Unit testing

Run `npm test`. Jest tests `PolicyService` permissions and `TasksService.assign` with injected collaborators mocked. Objectives: allow authorized roles/assignees, deny other actors, require project membership, and avoid writes after failed preconditions. These tests do not need a server or database.

### Integration testing

Run `npm run test:integration` using PostgreSQL 18 and the isolated `epms_test` database. The suite refuses another database name, applies the actual migration, and resets fixtures before every case. Objectives: verify unique membership, email uniqueness, foreign keys, status checks, atomic project/membership creation, and persistent state after rejection. A forced trigger failure tests real transaction rollback.

### HTTP testing

The same Jest suite uses Supertest with the real Nest application, DTO validation, guards, services, and database. Objectives: verify HTTP codes, safe response fields, authentication, role permissions, membership filtering, deadline validation, status updates, and personal dashboard counts. Test fixtures may promote users directly to prepare roles; role assignment itself is also tested through the admin-only endpoint.

### Browser system testing

Use the steps below with local test accounts. Verify form state, project/task lists, access controls, summary refresh, and helpful errors. Capture actual screenshots of sample runs. Record browser, OS, date, tester, commit, and outcome. Do not count an HTTP test as a completed browser test. Browser checks are currently manual; CI automates the API/database tests.

### Entry and exit criteria

Entry: dependencies installed, migrations applied, test database isolated, and expected contract behavior reviewed. Exit: format/lint/build/unit/HTTP/DB checks pass; browser happy and rejected workflows are reviewed; no known high-severity functional defect remains; review findings are resolved or explicitly accepted by the team. Customer acceptance and team sign-off remain separate gates.

Report incidents as GitHub Issues with severity, requirement/contract ID, steps and input, expected/actual outcome, environment, screenshot/log, and owner. Retest the original failure and neighboring behavior after a fix. Never attach passwords, real tokens, or private `.env` files.

## 4 Test schedule

| Stage                   | Activities                                                  | Timing                     | Owner                         |
| ----------------------- | ----------------------------------------------------------- | -------------------------- | ----------------------------- |
| Sprint planning         | Agree cases, tester assignments, estimates, and dates       | Before check-in            | Team to assign                |
| Each feature PR         | Unit and HTTP/DB tests; review results                      | Before merge               | Author and reviewer           |
| Midpoint                | R1.1 and R2.1 positive/negative cases and DbC demonstration | Instructor's check-in date | Team to confirm               |
| Before final submission | All R1.1–R4.1 cases; macOS/Windows setup; screenshots       | Before baseline review     | Test lead to assign           |
| After fixes             | Repeat affected cases and CI                                | Each correction            | Author and independent tester |

Actual run evidence is in [results](results.md). Dates for future team activities are intentionally unfilled until agreed.

## 5 Test cases

The automated cases below are implemented in `backend/test/system.e2e-spec.ts`, with additional focused cases in `backend/src/common/policy.service.spec.ts` and `backend/src/tasks/tasks.service.spec.ts`. Each suite contains individually named assertions. Current status is recorded in the results file rather than duplicated here.

| Test ID | Objective and requirements               | Input and operator action                                                          | Expected result                                                                  | Approach and notes            |
| ------- | ---------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------- |
| TC01    | Register safely, R1.1 / 1,4,7            | POST email/password; then inspect response and stored row                          | 201; Team Member; no hash in response; stored bcrypt hash                        | HTTP + database               |
| TC02    | Reject invalid registration, R1.1        | Submit existing normalized email, client role, or invalid fields                   | 409 for duplicate; 400 for invalid/extra fields; no privilege escalation         | HTTP boundary                 |
| TC03    | Authenticate, R1.1 / 2,3,5,6,10          | Login with correct/wrong password; call protected route without/with invalid token | Correct credentials return token; invalid credentials/token 401; invalid DTO 400 | HTTP                          |
| TC04    | Role assignment, R1.1 / 11,20            | Admin sets member to PM; sign in again; repeat as PM or with unknown role          | New token permits project creation; PM gets 403; bad role gets 400               | HTTP sequence                 |
| TC05    | Atomic project creation, R2.1 / 12,16    | Manager creates project; inspect membership; force second insert to fail           | Project+membership persist together; forced failure leaves no project            | HTTP + real rollback          |
| TC06    | Project list visibility, R2.1 / 14,18,29 | List as member and outsider; submit excessive limit                                | Only own memberships; outsider empty; excessive limit 400                        | HTTP + boundary               |
| TC07    | Project editing, R2.1 / 13,17            | Manager updates name/status/date; member repeats; invalid/missing ID               | Saved values; member 403; invalid UUID 400; missing project 404                  | HTTP                          |
| TC08    | Membership, R2.1 / 15,19                 | Manager adds same member twice; member attempts addition                           | Exactly one membership; unauthorized actor 403                                   | HTTP + database               |
| TC09    | Task creation, R3.1 / 21,25              | Manager creates task; Team Member attempts creation                                | TODO task persisted; member 403                                                  | HTTP                          |
| TC10    | Assignment invariant, R3.1 / 22,26,29    | Assign outsider; inspect previous assignee; add membership and retry               | First 400 and unchanged row; second succeeds                                     | Unit + HTTP + database        |
| TC11    | Deadline validation, R3.1 / 23,27        | Set 2026-12-01; try 2026-02-30, words, timestamp; repeat as member                 | Calendar date persisted; invalid values 400; member 403                          | HTTP boundary                 |
| TC12    | Status permission, R3.1 / 24,28          | Assignee changes IN_PROGRESS then DONE; unrelated member repeats; send CANCELLED   | Valid updates succeed; other member 403; unknown status 400                      | Unit + HTTP                   |
| TC13    | Project task visibility, R3.1            | Outsider requests project task list                                                | 403                                                                              | HTTP                          |
| TC14    | Personal dashboard, R4.1 / 30–37         | Get own tasks/projects/summary; try another userId; use empty account              | Own data only; extra identity selector 400; all empty counts zero                | HTTP                          |
| TC15    | Summary across pages, R4.1 / 31,37       | Create 52 assigned TODO tasks and read summary                                     | todo=52 regardless of 50-row list page                                           | HTTP + database               |
| TC16    | Storage invariants, R3.1                 | Direct SQL attempts nonmember assignee and invalid status                          | PostgreSQL FK/check rejection                                                    | Database integration          |
| SYS01   | Full browser workflow, R1.1–R4.1         | Follow detailed sequence below                                                     | Project/task visible, completion updates summary                                 | Manual system                 |
| SYS02   | Browser rejected action, R3.1            | Manager inspects assignee options, then adds a registered nonmember to the project | Nonmember absent initially; appears after project membership is added            | Manual system                 |
| SYS03   | Cross-platform onboarding                | Fresh clone on macOS and Windows; follow setup; run checks and SYS01               | Both teammates can run app and tests with documented commands                    | Manual setup; Windows pending |

### SYS01 detailed procedure

Objective: verify a user can complete the designed workflow through the browser. Current status: see results. Estimated execution: 10 minutes. Resources: local API, frontend, PostgreSQL, admin/manager and member accounts. The browser evidence already captured covers manager login, project/task creation, completion, and summary; the independent two-account acceptance run remains a team activity.

| Step | Operator action                                         | Purpose                      | Expected result                           |
| ---- | ------------------------------------------------------- | ---------------------------- | ----------------------------------------- |
| 1    | Register a member and note their email                  | Establish member identity    | Dashboard loads; no management controls   |
| 2    | Sign in as admin or manager; create a project           | Start managed work           | Project appears in My projects            |
| 3    | Open project and select the member's email              | Establish allowed assignment | Saved confirmation                        |
| 4    | Create a task with title, selected member, and due date | Assign work                  | To Do task appears with entered values    |
| 5    | Sign in as member and open dashboard                    | Verify personal visibility   | Assigned task and correct To Do count     |
| 6    | Change to In Progress, then Done                        | Verify status contract       | Saved status and summary count update     |
| 7    | Sign out; refresh                                       | Verify session boundary      | Sign-in screen; no protected data remains |

Concluding remarks: record tester, date, browser/OS, commit, screenshots, outcome, and incident links in the results file. The testing lead and team membership for final sign-off must be entered by the team.

### User picker regression cases

Verify that Admin/Project Manager can load email options, Team Members receive 403 for the global directory, unauthenticated requests receive 401, and responses contain only id/email/role. Verify bounded pagination and that project lists exclude nonmembers, deny outsider reads, and include a user after membership is added. These ten cases are automated in the user selection lists group. In the browser, check Add a member, Create a task, task reassignment, and admin role dropdowns. UUIDs remain API values and are never manually entered.
