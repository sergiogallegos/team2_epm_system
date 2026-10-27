# Engineering Project Management System test plan

Version 0.1, 2026-10-27. This plan documents the test approach and cases for all four EPMS subsystems. It follows the structure of the course test-plan template.

## 1 Introduction

### 1.1 Purpose

Verify that the implementation honors the Part 1 CRC contracts and supports the planned user workflows. The plan defines unit, integration, and system testing, inputs, expected outcomes, incident reporting, and evidence.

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

Positive cases verify promised results. Negative and boundary cases verify rejected requests and unchanged state. GitHub Actions runs automated checks on pushes and pull requests to main. Browser procedures cover end-user interactions separately from HTTP testing.

## 2 Applicable references

- Final SDD, coding standards, SCM plan, and review checklists in `docs/reference/part1/`.
- `docs/design/contracts.md` for executable contract detail and clarifications.
- `docs/scm/traceability-matrix.md` for R1.1–R4.1 mapping.
- The instructor's `testplan-report-template.doc`, whose headings and case fields are used here. Its template credits Donaldson and Siegel (2001, pp. 321–323) and Pfleeger (1998, p. 365).
- Requirement IDs use the submitted SCM traceability table; the separate SRS is not included in the archived files.

## 3 Testing approach

### Unit testing

Run `npm test`. Jest tests `PolicyService` permissions and `TasksService.assign` with injected collaborators mocked. Objectives: allow authorized roles/assignees, deny other actors, require project membership, and avoid writes after failed preconditions. These tests do not need a server or database.

### Integration testing

Run `npm run test:integration` using PostgreSQL 18 and the isolated `epms_test` database. The suite refuses another database name, applies the actual migration, and resets fixtures before every case. Objectives: verify unique membership, email uniqueness, foreign keys, status checks, atomic project/membership creation, and persistent state after rejection. A forced trigger failure tests real transaction rollback.

### HTTP testing

The same Jest suite uses Supertest with the real Nest application, DTO validation, guards, services, and database. Objectives: verify HTTP codes, safe response fields, authentication, role permissions, membership filtering, deadline validation, status updates, and personal dashboard counts. Test fixtures may promote users directly to prepare roles; role assignment itself is also tested through the admin-only endpoint.

### Browser system testing

Browser procedures exercise local test accounts, form states, project/task lists, access controls, summary refresh, and error messages. Browser checks are manual; CI automates unit and API/database tests. Executed browser checks and screenshots are recorded in [verification results](results.md).

### Test environment

Automated tests use installed dependencies and an isolated PostgreSQL 18 database named `epms_test`. The HTTP suite applies migrations and resets fixtures for each case. Browser tests require a running frontend, backend, and local database.

## 4 Test execution

| Trigger                      | Checks                                                        |
| ---------------------------- | ------------------------------------------------------------- |
| `npm test`                   | Unit tests                                                    |
| `npm run check`              | Formatting, lint, backend/frontend builds, unit tests         |
| `npm run test:integration`   | HTTP flows and PostgreSQL integration                         |
| Push or pull request to main | Clean install and all automated checks through GitHub Actions |
| Manual browser execution     | System procedures below                                       |

Executed outcomes and environments are recorded in [results](results.md).

## 5 Test cases

The automated cases below are implemented in `backend/test/system.e2e-spec.ts`, with additional focused cases in `backend/src/common/policy.service.spec.ts` and `backend/src/tasks/tasks.service.spec.ts`. Each suite contains individually named assertions. Current status is recorded in the results file rather than duplicated here.

| Test ID | Objective and requirements               | Input and operator action                                                          | Expected result                                                                  | Approach and notes     |
| ------- | ---------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------- |
| TC01    | Register safely, R1.1 / 1,4,7            | POST email/password; then inspect response and stored row                          | 201; Team Member; no hash in response; stored bcrypt hash                        | HTTP + database        |
| TC02    | Reject invalid registration, R1.1        | Submit existing normalized email, client role, or invalid fields                   | 409 for duplicate; 400 for invalid/extra fields; no privilege escalation         | HTTP boundary          |
| TC03    | Authenticate, R1.1 / 2,3,5,6,10          | Login with correct/wrong password; call protected route without/with invalid token | Correct credentials return token; invalid credentials/token 401; invalid DTO 400 | HTTP                   |
| TC04    | Role assignment, R1.1 / 11,20            | Admin sets member to PM; sign in again; repeat as PM or with unknown role          | New token permits project creation; PM gets 403; bad role gets 400               | HTTP sequence          |
| TC05    | Atomic project creation, R2.1 / 12,16    | Manager creates project; inspect membership; force second insert to fail           | Project+membership persist together; forced failure leaves no project            | HTTP + real rollback   |
| TC06    | Project list visibility, R2.1 / 14,18,29 | List as member and outsider; submit excessive limit                                | Only own memberships; outsider empty; excessive limit 400                        | HTTP + boundary        |
| TC07    | Project editing, R2.1 / 13,17            | Manager updates name/status/date; member repeats; invalid/missing ID               | Saved values; member 403; invalid UUID 400; missing project 404                  | HTTP                   |
| TC08    | Membership, R2.1 / 15,19                 | Manager adds same member twice; member attempts addition                           | Exactly one membership; unauthorized actor 403                                   | HTTP + database        |
| TC09    | Task creation, R3.1 / 21,25              | Manager creates task; Team Member attempts creation                                | TODO task persisted; member 403                                                  | HTTP                   |
| TC10    | Assignment invariant, R3.1 / 22,26,29    | Assign outsider; inspect previous assignee; add membership and retry               | First 400 and unchanged row; second succeeds                                     | Unit + HTTP + database |
| TC11    | Deadline validation, R3.1 / 23,27        | Set 2026-12-01; try 2026-02-30, words, timestamp; repeat as member                 | Calendar date persisted; invalid values 400; member 403                          | HTTP boundary          |
| TC12    | Status permission, R3.1 / 24,28          | Assignee changes IN_PROGRESS then DONE; unrelated member repeats; send CANCELLED   | Valid updates succeed; other member 403; unknown status 400                      | Unit + HTTP            |
| TC13    | Project task visibility, R3.1            | Outsider requests project task list                                                | 403                                                                              | HTTP                   |
| TC14    | Personal dashboard, R4.1 / 30–37         | Get own tasks/projects/summary; try another userId; use empty account              | Own data only; extra identity selector 400; all empty counts zero                | HTTP                   |
| TC15    | Summary across pages, R4.1 / 31,37       | Create 52 assigned TODO tasks and read summary                                     | todo=52 regardless of 50-row list page                                           | HTTP + database        |
| TC16    | Storage invariants, R3.1                 | Direct SQL attempts nonmember assignee and invalid status                          | PostgreSQL FK/check rejection                                                    | Database integration   |
| SYS01   | Full browser workflow, R1.1–R4.1         | Follow detailed sequence below                                                     | Project/task visible, completion updates summary                                 | Manual system          |
| SYS02   | Browser rejected action, R3.1            | Manager inspects assignee options, then adds a registered nonmember to the project | Nonmember absent initially; appears after project membership is added            | Manual system          |
| SYS03   | Cross-platform onboarding                | Fresh clone on macOS and Windows; follow setup; run checks and SYS01               | App and tests run with the documented commands                                   | Manual setup           |

### SYS01 detailed procedure

Objective: verify a user can complete the designed workflow through the browser. Executed coverage is recorded in the results document. Resources: local API, frontend, PostgreSQL, admin/manager and member accounts.

| Step | Operator action                                         | Purpose                      | Expected result                           |
| ---- | ------------------------------------------------------- | ---------------------------- | ----------------------------------------- |
| 1    | Register a member and note their email                  | Establish member identity    | Dashboard loads; no management controls   |
| 2    | Sign in as admin or manager; create a project           | Start managed work           | Project appears in My projects            |
| 3    | Open project and select the member's email              | Establish allowed assignment | Saved confirmation                        |
| 4    | Create a task with title, selected member, and due date | Assign work                  | To Do task appears with entered values    |
| 5    | Sign in as member and open dashboard                    | Verify personal visibility   | Assigned task and correct To Do count     |
| 6    | Change to In Progress, then Done                        | Verify status contract       | Saved status and summary count update     |
| 7    | Sign out; refresh                                       | Verify session boundary      | Sign-in screen; no protected data remains |

### User picker regression cases

Verify that Admin/Project Manager can load email options, Team Members receive 403 for the global directory, unauthenticated requests receive 401, and responses contain only id/email/role. Verify bounded pagination and that project lists exclude nonmembers, deny outsider reads, and include a user after membership is added. These ten cases are automated in the user selection lists group. In the browser, check Add a member, Create a task, task reassignment, and admin role dropdowns. UUIDs remain API values and are never manually entered.
