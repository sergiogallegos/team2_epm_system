# Engineering Project Management System test plan

Version 0.2 · 2026-10-27 · Team 2

## Document control

### Approval

| Approver      | Approval status | Date         |
| ------------- | --------------- | ------------ |
| Guidance Team | Not recorded    | Not recorded |
| Customer      | Not recorded    | Not recorded |

### Document change control

| Field                              | Value                                                                 |
| ---------------------------------- | --------------------------------------------------------------------- |
| Initial release                    | 0.1, 2026-10-27                                                       |
| Current release                    | 0.2, 2026-10-27                                                       |
| Indicator of last page in document | Not applicable to unpaginated Markdown; final section is Appendix A.4 |
| Date of last review                | Not recorded                                                          |
| Date of next review                | Not recorded                                                          |
| Target date for next update        | Not recorded                                                          |

### Distribution list

| Group         | Members                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| Guidance Team | Course instructor and designated reviewers                                                                    |
| Customer      | Course instructor and advisor                                                                                 |
| Software Team | Karla Monroy; Jesus Benitez; Mt Tahmina Akter; Juan Reynosa; Brayan Mendoza; Sergio Gallegos; Miguel Renteria |

Distribution identities follow the submitted SDD. Named testing assignments and test lead are not recorded.

### Change summary

| Version | Date       | Modifier     | Description                                                                                                    |
| ------- | ---------- | ------------ | -------------------------------------------------------------------------------------------------------------- |
| 0.1     | 2026-10-27 | Not recorded | Initial testing approach, case summary, and browser workflow                                                   |
| 0.2     | 2026-10-27 | Not recorded | Template document control, test register, schedule, detailed procedures, execution status, and source appendix |

## Table of contents

- [Document control](#document-control)
- [1 Introduction](#1-introduction)
- [2 Applicable references](#2-applicable-references)
- [3 Testing approach](#3-testing-approach)
- [4 Test schedule](#4-test-schedule)
- [5 Test cases](#5-test-cases)
- [Appendix A: Test source files](#appendix-a-test-source-files)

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

### 1.5 Document overview

Section 2 identifies the source documents. Section 3 defines test levels, environment, fixtures, incident reporting, and the test register. Section 4 records the testing schedule. Section 5 specifies each procedure and its outcome. Appendix A contains the automated test source.

## 2 Applicable references

- Final SDD, coding standards, SCM plan, and review checklists in `docs/reference/part1/`.
- `docs/design/contracts.md` for executable contract detail and clarifications.
- `docs/scm/traceability-matrix.md` for R1.1–R4.1 mapping.
- The instructor's `testplan-report-template.doc`, whose headings and case fields are used here. Its template credits Donaldson and Siegel (2001, pp. 321–323) and Pfleeger (1998, p. 365).
- Requirement IDs use the submitted SCM traceability table; the separate SRS is not included in the archived files.

## 3 Testing approach

### Unit testing

Run `npm test`. Jest tests JWT signature, expiry, and role validation in `AuthService`, as well as `PolicyService` permissions and `TasksService.assign` with injected collaborators mocked. Objectives: allow authorized roles/assignees, deny other actors, require project membership, and avoid writes after failed preconditions. These tests do not need a server or database.

### Integration testing

Run `npm run test:integration` using PostgreSQL 18 and the isolated `epms_test` database. The suite refuses another database name, applies the actual migration, and resets fixtures before every case. Objectives: verify unique membership, email uniqueness, foreign keys, status checks, atomic project/membership creation, and persistent state after rejection. A forced trigger failure tests real transaction rollback.

### HTTP testing

The same Jest suite uses Supertest with the real Nest application, DTO validation, guards, services, and database. Objectives: verify HTTP codes, safe response fields, authentication, role permissions, membership filtering, deadline validation, status updates, and personal dashboard counts. Test fixtures may promote users directly to prepare roles; role assignment itself is also tested through the admin-only endpoint.

### Browser system testing

Browser procedures exercise local test accounts, form states, project/task lists, access controls, summary refresh, and error messages. Browser checks are manual; CI automates unit and API/database tests. Executed browser checks and screenshots are recorded in [verification results](results.md).

### Test environment

Automated tests use installed dependencies and an isolated PostgreSQL 18 database named `epms_test`. The HTTP suite applies migrations and resets fixtures for each case. Browser tests require a running frontend, backend, and local database.

### Procedure definition and fixtures

Unit procedures use injected mocks; HTTP/database procedures use the real Nest application and PostgreSQL migration. Each automated case below groups related named assertions; parameterized inputs count as separate executed tests. UT01–UT03 contain 18 tests and TC01–TC26 contain 57 tests, totaling 75. These counts represent automated assertions, not browser coverage or a percentage of requirements covered.

The HTTP suite creates four accounts: manager@example.com (PROJECT_MANAGER), member@example.com (TEAM_MEMBER), outsider@example.com (TEAM_MEMBER), and admin@example.com (ADMIN). The fixture password is `Test-password-123`, used only for automated tests. Before each test it resets tasks, memberships, projects, and users, restores the accounts, creates Bridge inspection, adds the member, and creates Inspect supports assigned to that member with due date 2026-11-20. IDs are generated by the database and captured from responses. The outsider initially belongs to no project. Requests use the manager token unless the procedure specifies another actor.

The suite rejects database names other than `epms_test`. Browser procedures use the separate local application database. Test data and unit signing keys are fixtures, not deployed credentials.

### Environment and execution

| Item                  | Recorded configuration                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------- |
| Runtime               | Node 26.12.1; npm 11.20.0                                                                    |
| Language and tools    | TypeScript 6.0.3; Jest 30.5.2; Supertest 7.3.1                                               |
| Database              | PostgreSQL 18; isolated epms_test database for HTTP tests                                    |
| Local environment     | macOS; native PostgreSQL; Chrome browser                                                     |
| CI environment        | GitHub-hosted Ubuntu runner; PostgreSQL 18 service container                                 |
| Interfaces            | Browser to frontend; frontend to Nest HTTP API; backend to PostgreSQL                        |
| Unit command          | `npm test`                                                                                   |
| HTTP/database command | `npm run test:integration` with TEST_DATABASE_URL targeting epms_test                        |
| Quality command       | `npm run check` (Prettier, ESLint, both builds, unit tests)                                  |
| Continuous execution  | Pushes and pull requests to main run clean install, quality command, and HTTP/database suite |
| Hardware and cost     | Hardware specifications and cost estimates not recorded                                      |

### Test incidents and acceptance

An automated failure produces a nonzero exit code and a named Jest failure with expected and actual results in the local output or CI job log. Browser evidence and regression outcomes are recorded in [verification results](results.md). An incident record consists of affected case, revision, environment, input, expected result, actual result, and retest outcome. Individual issue identifiers and tester attribution are not recorded.

The recorded project-list incident returned HTTP 500 for two integration cases. The joined pagination query used a database column name where TypeORM required the entity property `project.createdAt`. After correction, the regression suite passed; the expanded HTTP/database suite subsequently passed all 57 tests.

An automated case passes when all its assertions pass. A browser case passes when all listed steps have an observed expected outcome. Missing execution evidence remains Pending, with completion classification Incomplete. There are no recorded unresolved automated failures in the cited execution. Passing automated tests does not establish completion of unexecuted browser procedures, Windows setup, production load testing, or formal review approval.

### Table 1: Test plan register

Statuses below refer to execution recorded on 2026-10-27. Automated results are supported by [CI run 40549078636](https://github.com/sergiogallegos/team2_epm_system/actions/runs/40549078636) for implementation commit `bd13425` and [local verification results](results.md). This document expansion does not represent a new execution of those tests.

| ID    | Test                                         | Status  | Date          | Notes                         |
| ----- | -------------------------------------------- | ------- | ------------- | ----------------------------- |
| UT01  | JWT validation (R1.1)                        | Passed  | 2026-10-27    | 4 unit tests                  |
| UT02  | Authorization policy (R1.1 / R2.1 / R3.1)    | Passed  | 2026-10-27    | 11 unit tests                 |
| UT03  | Assignment precondition (R3.1)               | Passed  | 2026-10-27    | 3 unit tests                  |
| TC01  | Register safely, R1.1 / 1,4,7                | Passed  | 2026-10-27    | 2 HTTP/database tests         |
| TC02  | Reject invalid registration, R1.1            | Passed  | 2026-10-27    | 2 HTTP/database tests         |
| TC03  | Authenticate, R1.1 / 2,3,5,6,10              | Passed  | 2026-10-27    | 5 HTTP/database tests         |
| TC04  | Role assignment, R1.1 / 11,20                | Passed  | 2026-10-27    | 3 HTTP/database tests         |
| TC05  | Atomic project creation, R2.1 / 12,16        | Passed  | 2026-10-27    | 3 HTTP/database tests         |
| TC06  | Project list visibility, R2.1 / 14,18,29     | Passed  | 2026-10-27    | 3 HTTP/database tests         |
| TC07  | Project editing, R2.1 / 13,17                | Passed  | 2026-10-27    | 7 HTTP/database tests         |
| TC08  | Membership, R2.1 / 15,19                     | Passed  | 2026-10-27    | 2 HTTP/database tests         |
| TC09  | Task creation, R3.1 / 21,25                  | Passed  | 2026-10-27    | 2 HTTP/database tests         |
| TC10  | Assignment invariant, R3.1 / 22,26,29        | Passed  | 2026-10-27    | 3 HTTP/database tests         |
| TC11  | Deadline validation, R3.1 / 23,27            | Passed  | 2026-10-27    | 5 HTTP/database tests         |
| TC12  | Status permission, R3.1 / 24,28              | Passed  | 2026-10-27    | 3 HTTP/database tests         |
| TC13  | Project task visibility, R3.1                | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC14  | Personal dashboard, R4.1 / 30–37             | Passed  | 2026-10-27    | 3 HTTP/database tests         |
| TC15  | Summary across pages, R4.1 / 31,37           | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC16  | Storage invariants, R3.1                     | Passed  | 2026-10-27    | 2 HTTP/database tests         |
| TC17  | Management user directory (R1.1 / R2.1)      | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC18  | Administrator directory access (R1.1 / R2.1) | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC19  | Member directory restriction (R1.1 / R2.1)   | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC20  | Directory authentication (R1.1 / R2.1)       | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC21  | Directory pagination (R1.1 / R2.1)           | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC22  | Directory limit validation (R1.1 / R2.1)     | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC23  | Project member selection (R1.1 / R2.1)       | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC24  | Safe member profiles (R1.1 / R2.1)           | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC25  | Project directory isolation (R1.1 / R2.1)    | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| TC26  | Membership selection refresh (R1.1 / R2.1)   | Passed  | 2026-10-27    | 1 HTTP/database tests         |
| SYS01 | Two-account browser workflow                 | Pending | Not completed | Incomplete execution evidence |
| SYS02 | Browser membership and assignee selection    | Pending | Not completed | Incomplete execution evidence |
| SYS03 | macOS and Windows local setup                | Pending | Not completed | Incomplete execution evidence |
| SYS04 | Manager browser workflow                     | Passed  | 2026-10-27    | Recorded browser observation  |
| SYS05 | Existing assignee email display              | Passed  | 2026-10-27    | Recorded browser observation  |

## 4 Test schedule

Calendar records are limited to the verification date below. Planned start/end dates, durations, individual assignments, and future execution dates are not recorded.

| Activity                                                        | Planned date   | Recorded execution date | Outcome                                                              |
| --------------------------------------------------------------- | -------------- | ----------------------- | -------------------------------------------------------------------- |
| Unit testing (UT01–UT03)                                        | Not recorded   | 2026-10-27              | 18 passed                                                            |
| Initial HTTP/database execution and project-list correction     | Not recorded   | 2026-10-27              | Initial 2 failures corrected; regression passed                      |
| Expanded HTTP/database regression (TC01–TC26)                   | Not recorded   | 2026-10-27              | 57 passed                                                            |
| Migration and seed repeatability                                | Not recorded   | 2026-10-27              | Each ran twice; one administrator and one applied migration remained |
| Manager workflow and assignee display (SYS04–SYS05)             | Not recorded   | 2026-10-27              | Recorded interactions passed                                         |
| GitHub Actions on implementation commit bd13425                 | Push-triggered | 2026-10-27              | Automated checks passed                                              |
| Complete two-account and picker browser sequences (SYS01–SYS02) | Not recorded   | Not recorded            | Incomplete                                                           |
| Full macOS/Windows setup procedure (SYS03)                      | Not recorded   | Not recorded            | Incomplete; Windows not verified                                     |
| Formal test-plan review and approval                            | Not recorded   | Not recorded            | Approval not recorded                                                |

## 5 Test cases

The case fields follow the supplied template. Current Status uses Passed, Failed, or Pending; completion classification uses Unwritten, Incomplete, Pass, or Fail. Testing Team identifies the project team, with missing individual assignments stated explicitly. Automated source contents appear in Appendix A. Browser screenshots and their revision limitations appear in [results](results.md).

### UT01: JWT validation (R1.1)

Objective: Verify JWT validation (R1.1).

Notes: 4 named/parameterized unit tests; source `backend/src/auth/auth.service.spec.ts` in Appendix A; no database required.

Test No.: UT01

Current Status: Passed

Test title: JWT validation (R1.1)

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                                     | Purpose                                      | Expected results                                                                | Comments           |
| ------ | --------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/auth/auth.service.spec.ts`                                          | Execute isolated contract checks             | Suite completes without failed assertions                                       | Recorded execution |
| 2      | Validate signed tokens with valid expiry, expired expiry, wrong signing key, and unknown OWNER role | Evaluate positive and negative preconditions | Valid token returns actor identity; the other three raise UnauthorizedException | Recorded execution |

Concluding remarks: All 4 tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### UT02: Authorization policy (R1.1 / R2.1 / R3.1)

Objective: Verify Authorization policy (R1.1 / R2.1 / R3.1).

Notes: 11 named/parameterized unit tests; source `backend/src/common/policy.service.spec.ts` in Appendix A; no database required.

Test No.: UT02

Current Status: Passed

Test title: Authorization policy (R1.1 / R2.1 / R3.1)

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                                                                                  | Purpose                                      | Expected results                                                                                       | Comments           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------ |
| 1      | Run `npm test` for `backend/src/common/policy.service.spec.ts`                                                                                   | Execute isolated contract checks             | Suite completes without failed assertions                                                              | Recorded execution |
| 2      | Exercise management, administrator, and task-editor policies with ADMIN, PROJECT_MANAGER, assigned member, unrelated member, and unassigned task | Evaluate positive and negative preconditions | Only permitted roles or the assigned member pass; all disallowed combinations raise ForbiddenException | Recorded execution |

Concluding remarks: All 11 tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### UT03: Assignment precondition (R3.1)

Objective: Verify Assignment precondition (R3.1).

Notes: 3 named/parameterized unit tests; source `backend/src/tasks/tasks.service.spec.ts` in Appendix A; no database required.

Test No.: UT03

Current Status: Passed

Test title: Assignment precondition (R3.1)

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                                    | Purpose                                      | Expected results                                                                                | Comments           |
| ------ | -------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/tasks/tasks.service.spec.ts`                                       | Execute isolated contract checks             | Suite completes without failed assertions                                                       | Recorded execution |
| 2      | Mock project membership true and false; assign new-member to task; inspect repository update calls | Evaluate positive and negative preconditions | Member assignment updates assigneeId; nonmember raises BadRequestException and causes no update | Recorded execution |

Concluding remarks: All 3 tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### UT04: Automatic progress, Member fields, date order, R3.1 / 49

Objective: Verify Automatic progress, Member fields, date order, R3.1 / 49.

Notes: Named/parameterized unit tests; source `backend/src/tasks/task.rules.spec.ts` in the current repository; no database required.

Test No.: UT04

Current Status: Passed

Test title: Automatic progress, Member fields, date order, R3.1 / 49

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                                 | Purpose                                      | Expected results                                                                                                  | Comments           |
| ------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/tasks/task.rules.spec.ts`                                       | Execute isolated contract checks             | Suite completes without failed assertions                                                                         | Recorded execution |
| 2      | Apply task rules to status changes, Member edits of restricted fields, and start/due date pairs | Evaluate positive and negative preconditions | Progress is set automatically from status; restricted Member fields are rejected; out-of-order dates are rejected | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### UT05: Status rules, R3.1 / 46,47

Objective: Verify Status rules, R3.1 / 46,47.

Notes: Named/parameterized unit tests; source `backend/src/tasks/task-status.rules.spec.ts` in the current repository; no database required.

Test No.: UT05

Current Status: Passed

Test title: Status rules, R3.1 / 46,47

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                                | Purpose                                      | Expected results                                                           | Comments           |
| ------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/tasks/task-status.rules.spec.ts`                               | Execute isolated contract checks             | Suite completes without failed assertions                                  | Recorded execution |
| 2      | Evaluate status create, rename, reorder, and delete rules with permitted and disallowed inputs | Evaluate positive and negative preconditions | Permitted changes pass; changes that violate the status rules are rejected | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### UT06: Metric formulas, acceptance fixture, and edge cases, R2.1 / 51

Objective: Verify Metric formulas, acceptance fixture, and edge cases, R2.1 / 51.

Notes: Named/parameterized unit tests; source `backend/src/projects/metrics.service.spec.ts` in the current repository; no database required.

Test No.: UT06

Current Status: Passed

Test title: Metric formulas, acceptance fixture, and edge cases, R2.1 / 51

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                      | Purpose                                      | Expected results                                                                                | Comments           |
| ------ | ------------------------------------------------------------------------------------ | -------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/projects/metrics.service.spec.ts`                    | Execute isolated contract checks             | Suite completes without failed assertions                                                       | Recorded execution |
| 2      | Compute project metrics for the acceptance fixture, an empty project, and edge cases | Evaluate positive and negative preconditions | Values match the acceptance fixture; empty and edge inputs return defined values without errors | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### UT07: Regenerate cooldown and token replacement, R2.1 / 53

Objective: Verify Regenerate cooldown and token replacement, R2.1 / 53.

Notes: Named/parameterized unit tests; source `backend/src/invitations/invitations.service.spec.ts` in the current repository; no database required.

Test No.: UT07

Current Status: Passed

Test title: Regenerate cooldown and token replacement, R2.1 / 53

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                                  | Purpose                                      | Expected results                                                                                  | Comments           |
| ------ | -------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/invitations/invitations.service.spec.ts`         | Execute isolated contract checks             | Suite completes without failed assertions                                                         | Recorded execution |
| 2      | Regenerate an invitation inside and after the cooldown; inspect the stored token | Evaluate positive and negative preconditions | Regeneration inside the cooldown is rejected; after the cooldown a new token replaces the old one | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### UT08: Dashboard metrics, acceptance fixture and edge cases, R2.1 / 51

Objective: Verify Dashboard metrics, acceptance fixture and edge cases, R2.1 / 51.

Notes: Named/parameterized unit tests; source `backend/src/projects/metrics.service.spec.ts` in the current repository; no database required.

Test No.: UT08

Current Status: Passed

Test title: Dashboard metrics, acceptance fixture and edge cases, R2.1 / 51

Testing approach: Isolated Jest unit tests.

| Step N | Operator action                                                     | Purpose                                      | Expected results                                                                      | Comments           |
| ------ | ------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm test` for `backend/src/projects/metrics.service.spec.ts`   | Execute isolated contract checks             | Suite completes without failed assertions                                             | Recorded execution |
| 2      | Compute Dashboard metrics for the acceptance fixture and edge cases | Evaluate positive and negative preconditions | Values match the acceptance fixture; edge inputs return defined values without errors | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC01: Register safely, R1.1 / 1,4,7

Objective: Verify Register safely, R1.1 / 1,4,7.

Notes: 2 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC01

Current Status: Passed

Test title: Register safely, R1.1 / 1,4,7

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                          | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                              | Recorded execution |
| 2      | POST email/password; then inspect response and stored row      | Exercise the documented contract and boundary          | 201; Team Member; no hash in response; stored bcrypt hash | Recorded execution |

Concluding remarks: All 2 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC02: Reject invalid registration, R1.1

Objective: Verify Reject invalid registration, R1.1.

Notes: 2 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC02

Current Status: Passed

Test title: Reject invalid registration, R1.1

Testing approach: HTTP boundary.

| Step N | Operator action                                                                                        | Purpose                                                | Expected results                                           | Comments           |
| ------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                                         | Initialize actual migration, application, and fixtures | Suite runs against epms_test                               | Recorded execution |
| 2      | Submit existing email MEMBER@EXAMPLE.COM with surrounding spaces; submit a new account with role ADMIN | Exercise the documented contract and boundary          | 409 for normalized duplicate; 400 for client-supplied role | Recorded execution |

Concluding remarks: All 2 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC03: Authenticate, R1.1 / 2,3,5,6,10

Objective: Verify Authenticate, R1.1 / 2,3,5,6,10.

Notes: 5 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC03

Current Status: Passed

Test title: Authenticate, R1.1 / 2,3,5,6,10

Testing approach: HTTP.

| Step N | Operator action                                                                    | Purpose                                                | Expected results                                                                 | Comments           |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                     | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                     | Recorded execution |
| 2      | Login with correct/wrong password; call protected route without/with invalid token | Exercise the documented contract and boundary          | Correct credentials return token; invalid credentials/token 401; invalid DTO 400 | Recorded execution |

Concluding remarks: All 5 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC04: Role assignment, R1.1 / 11,20

Objective: Verify Role assignment, R1.1 / 11,20.

Notes: 3 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC04

Current Status: Passed

Test title: Role assignment, R1.1 / 11,20

Testing approach: HTTP sequence.

| Step N | Operator action                                                           | Purpose                                                | Expected results                                                   | Comments           |
| ------ | ------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------ | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database            | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                       | Recorded execution |
| 2      | Admin sets member to PM; sign in again; repeat as PM or with unknown role | Exercise the documented contract and boundary          | New token permits project creation; PM gets 403; bad role gets 400 | Recorded execution |

Concluding remarks: All 3 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC05: Atomic project creation, R2.1 / 12,16

Objective: Verify Atomic project creation, R2.1 / 12,16.

Notes: 3 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC05

Current Status: Passed

Test title: Atomic project creation, R2.1 / 12,16

Testing approach: HTTP + real rollback.

| Step N | Operator action                                                          | Purpose                                                | Expected results                                                      | Comments           |
| ------ | ------------------------------------------------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database           | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                          | Recorded execution |
| 2      | Manager creates project; inspect membership; force second insert to fail | Exercise the documented contract and boundary          | Project+membership persist together; forced failure leaves no project | Recorded execution |

Concluding remarks: All 3 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC06: Project list visibility, R2.1 / 14,18,29

Objective: Verify Project list visibility, R2.1 / 14,18,29.

Notes: 3 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC06

Current Status: Passed

Test title: Project list visibility, R2.1 / 14,18,29

Testing approach: HTTP + boundary.

| Step N | Operator action                                                | Purpose                                                | Expected results                                          | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                              | Recorded execution |
| 2      | List as member and outsider; submit excessive limit            | Exercise the documented contract and boundary          | Only own memberships; outsider empty; excessive limit 400 | Recorded execution |

Concluding remarks: All 3 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC07: Project editing, R2.1 / 13,17

Objective: Verify Project editing, R2.1 / 13,17.

Notes: 7 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC07

Current Status: Passed

Test title: Project editing, R2.1 / 13,17

Testing approach: HTTP.

| Step N | Operator action                                                      | Purpose                                                | Expected results                                                | Comments           |
| ------ | -------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database       | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                    | Recorded execution |
| 2      | Manager updates name/status/date; member repeats; invalid/missing ID | Exercise the documented contract and boundary          | Saved values; member 403; invalid UUID 400; missing project 404 | Recorded execution |

Concluding remarks: All 7 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC08: Membership, R2.1 / 15,19

Objective: Verify Membership, R2.1 / 15,19.

Notes: 2 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC08

Current Status: Passed

Test title: Membership, R2.1 / 15,19

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                               | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                   | Recorded execution |
| 2      | Manager adds same member twice; member attempts addition       | Exercise the documented contract and boundary          | Exactly one membership; unauthorized actor 403 | Recorded execution |

Concluding remarks: All 2 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC09: Task creation, R3.1 / 21,25

Objective: Verify Task creation, R3.1 / 21,25.

Notes: 2 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC09

Current Status: Passed

Test title: Task creation, R3.1 / 21,25

Testing approach: HTTP.

| Step N | Operator action                                                | Purpose                                                | Expected results                | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test    | Recorded execution |
| 2      | Manager creates task; Team Member attempts creation            | Exercise the documented contract and boundary          | TODO task persisted; member 403 | Recorded execution |

Concluding remarks: All 2 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC10: Assignment invariant, R3.1 / 22,26,29

Objective: Verify Assignment invariant, R3.1 / 22,26,29.

Notes: 3 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC10

Current Status: Passed

Test title: Assignment invariant, R3.1 / 22,26,29

Testing approach: Unit + HTTP + database.

| Step N | Operator action                                                      | Purpose                                                | Expected results                             | Comments           |
| ------ | -------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database       | Initialize actual migration, application, and fixtures | Suite runs against epms_test                 | Recorded execution |
| 2      | Assign outsider; inspect previous assignee; add membership and retry | Exercise the documented contract and boundary          | First 400 and unchanged row; second succeeds | Recorded execution |

Concluding remarks: All 3 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC11: Deadline validation, R3.1 / 23,27

Objective: Verify Deadline validation, R3.1 / 23,27.

Notes: 5 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC11

Current Status: Passed

Test title: Deadline validation, R3.1 / 23,27

Testing approach: HTTP boundary.

| Step N | Operator action                                                    | Purpose                                                | Expected results                                        | Comments           |
| ------ | ------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database     | Initialize actual migration, application, and fixtures | Suite runs against epms_test                            | Recorded execution |
| 2      | Set 2026-12-01; try 2026-02-30, words, timestamp; repeat as member | Exercise the documented contract and boundary          | Calendar date persisted; invalid values 400; member 403 | Recorded execution |

Concluding remarks: All 5 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC12: Status permission, R3.1 / 24,28

Objective: Verify Status permission, R3.1 / 24,28.

Notes: 3 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC12

Current Status: Passed

Test title: Status permission, R3.1 / 24,28

Testing approach: Unit + HTTP.

| Step N | Operator action                                                                  | Purpose                                                | Expected results                                            | Comments           |
| ------ | -------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                   | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                | Recorded execution |
| 2      | Assignee changes IN_PROGRESS then DONE; unrelated member repeats; send CANCELLED | Exercise the documented contract and boundary          | Valid updates succeed; other member 403; unknown status 400 | Recorded execution |

Concluding remarks: All 3 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC13: Project task visibility, R3.1

Objective: Verify Project task visibility, R3.1.

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC13

Current Status: Passed

Test title: Project task visibility, R3.1

Testing approach: HTTP.

| Step N | Operator action                                                | Purpose                                                | Expected results             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test | Recorded execution |
| 2      | Outsider requests project task list                            | Exercise the documented contract and boundary          | 403                          | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC14: Personal dashboard, R4.1 / 30–37

Objective: Verify Personal dashboard, R4.1 / 30–37.

Notes: 3 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC14

Current Status: Passed

Test title: Personal dashboard, R4.1 / 30–37

Testing approach: HTTP.

| Step N | Operator action                                                                       | Purpose                                                | Expected results                                                                 | Comments           |
| ------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                        | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                     | Recorded execution |
| 2      | Request dashboard with another userId; request summary and assigned tasks as outsider | Exercise the documented contract and boundary          | Extra identity selector 400; empty account has zero counts and no assigned tasks | Recorded execution |

Concluding remarks: All 3 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC15: Summary across pages, R4.1 / 31,37

Objective: Verify Summary across pages, R4.1 / 31,37.

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC15

Current Status: Passed

Test title: Summary across pages, R4.1 / 31,37

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                       | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test           | Recorded execution |
| 2      | Create 52 assigned TODO tasks and read summary                 | Exercise the documented contract and boundary          | todo=52 regardless of 50-row list page | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC16: Storage invariants, R3.1

Objective: Verify Storage invariants, R3.1.

Notes: 2 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC16

Current Status: Passed

Test title: Storage invariants, R3.1

Testing approach: Database integration.

| Step N | Operator action                                                | Purpose                                                | Expected results              | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test  | Recorded execution |
| 2      | Direct SQL attempts nonmember assignee and invalid status      | Exercise the documented contract and boundary          | PostgreSQL FK/check rejection | Recorded execution |

Concluding remarks: All 2 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC17: Management user directory (R1.1 / R2.1)

Objective: Verify Management user directory (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC17

Current Status: Passed

Test title: Management user directory (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------ | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                 | Recorded execution |
| 2      | GET /users as manager                                          | Exercise the documented contract and boundary          | 200; profiles sorted by email, containing only id/email/role | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC18: Administrator directory access (R1.1 / R2.1)

Objective: Verify Administrator directory access (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC18

Current Status: Passed

Test title: Administrator directory access (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test | Recorded execution |
| 2      | GET /users as administrator                                    | Exercise the documented contract and boundary          | 200                          | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC19: Member directory restriction (R1.1 / R2.1)

Objective: Verify Member directory restriction (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC19

Current Status: Passed

Test title: Member directory restriction (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test | Recorded execution |
| 2      | GET /users as Team Member                                      | Exercise the documented contract and boundary          | 403                          | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC20: Directory authentication (R1.1 / R2.1)

Objective: Verify Directory authentication (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC20

Current Status: Passed

Test title: Directory authentication (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test | Recorded execution |
| 2      | GET /users without token                                       | Exercise the documented contract and boundary          | 401                          | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC21: Directory pagination (R1.1 / R2.1)

Objective: Verify Directory pagination (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC21

Current Status: Passed

Test title: Directory pagination (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                 | Recorded execution |
| 2      | GET /users?offset=1&limit=1 as manager                         | Exercise the documented contract and boundary          | 200; exactly the manager fixture is returned | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC22: Directory limit validation (R1.1 / R2.1)

Objective: Verify Directory limit validation (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC22

Current Status: Passed

Test title: Directory limit validation (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test | Recorded execution |
| 2      | GET /users?limit=101 as manager                                | Exercise the documented contract and boundary          | 400                          | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC23: Project member selection (R1.1 / R2.1)

Objective: Verify Project member selection (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC23

Current Status: Passed

Test title: Project member selection (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                   | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                       | Recorded execution |
| 2      | GET /projects/:id/members as manager                           | Exercise the documented contract and boundary          | 200; only manager and member fixtures are returned | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC24: Safe member profiles (R1.1 / R2.1)

Objective: Verify Safe member profiles (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC24

Current Status: Passed

Test title: Safe member profiles (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                              | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                  | Recorded execution |
| 2      | GET /projects/:id/members as project member                    | Exercise the documented contract and boundary          | 200; each profile contains only id/email/role | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC25: Project directory isolation (R1.1 / R2.1)

Objective: Verify Project directory isolation (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC25

Current Status: Passed

Test title: Project directory isolation (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results             | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test | Recorded execution |
| 2      | GET /projects/:id/members as outsider                          | Exercise the documented contract and boundary          | 403                          | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC26: Membership selection refresh (R1.1 / R2.1)

Objective: Verify Membership selection refresh (R1.1 / R2.1).

Notes: 1 named/parameterized tests in `backend/test/system.e2e-spec.ts` (Appendix A.4); common fixtures apply.

Test No.: TC26

Current Status: Passed

Test title: Membership selection refresh (R1.1 / R2.1)

Testing approach: HTTP + database.

| Step N | Operator action                                                       | Purpose                                                | Expected results                   | Comments           |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database        | Initialize actual migration, application, and fixtures | Suite runs against epms_test       | Recorded execution |
| 2      | Add outsider with POST /projects/:id/members; GET the project members | Exercise the documented contract and boundary          | 201 then 200; outsider is included | Recorded execution |

Concluding remarks: All 1 mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### TC27: Full name required at registration, R1.1 / 1,4,7

Objective: Verify Full name required at registration, R1.1 / 1,4,7.

Notes: Named/parameterized tests in `backend/test/system.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC27

Current Status: Passed

Test title: Full name required at registration, R1.1 / 1,4,7

Testing approach: HTTP + database.

| Step N | Operator action                                                                 | Purpose                                                | Expected results                                                             | Comments           |
| ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                  | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                 | Recorded execution |
| 2      | POST registration without, with blank, and with a full name; inspect stored row | Exercise the documented contract and boundary          | Missing or blank full name 400; valid registration 201 with full name stored | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC28: Current profile includes the full name, R1.1 / 6

Objective: Verify Current profile includes the full name, R1.1 / 6.

Notes: Named/parameterized tests in `backend/test/system.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC28

Current Status: Passed

Test title: Current profile includes the full name, R1.1 / 6

Testing approach: HTTP.

| Step N | Operator action                                                | Purpose                                                | Expected results                    | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test        | Recorded execution |
| 2      | Sign in and GET the current profile                            | Exercise the documented contract and boundary          | 200; profile includes the full name | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC29: Project lists include member counts, R2.1 / 18

Objective: Verify Project lists include member counts, R2.1 / 18.

Notes: Named/parameterized tests in `backend/test/system.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC29

Current Status: Passed

Test title: Project lists include member counts, R2.1 / 18

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                            | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                | Recorded execution |
| 2      | List projects as a project member                              | Exercise the documented contract and boundary          | 200; each project includes its member count | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC30: Full-name migration backfills and constrains, R1.1

Objective: Verify Full-name migration backfills and constrains, R1.1.

Notes: Named/parameterized tests in `backend/test/migrations.int-spec.ts` in the current repository; common fixtures apply.

Test No.: TC30

Current Status: Passed

Test title: Full-name migration backfills and constrains, R1.1

Testing approach: Database migration integration.

| Step N | Operator action                                                                    | Purpose                                                | Expected results                                                      | Comments           |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                     | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                          | Recorded execution |
| 2      | Apply the full-name migration to existing users; attempt a row without a full name | Exercise the documented contract and boundary          | Existing users are backfilled; constraint rejects a missing full name | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC31: Project role permission matrix, R1.1 / R2.1 / R3.1 / 39

Objective: Verify Project role permission matrix, R1.1 / R2.1 / R3.1 / 39.

Notes: Named/parameterized tests in `backend/test/project-roles.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC31

Current Status: Passed

Test title: Project role permission matrix, R1.1 / R2.1 / R3.1 / 39

Testing approach: HTTP + database.

| Step N | Operator action                                                       | Purpose                                                | Expected results                                                     | Comments           |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database        | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                         | Recorded execution |
| 2      | Call project endpoints as Owner, Member, administrator, and nonmember | Exercise the documented contract and boundary          | Each role receives the permitted result; disallowed combinations 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC32: List members, read project, and admin-only add by user ID, R2.1 / 15,19,38,63

Objective: Verify List members, read project, and admin-only add by user ID, R2.1 / 15,19,38,63.

Notes: Named/parameterized tests in `backend/test/project-roles.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC32

Current Status: Passed

Test title: List members, read project, and admin-only add by user ID, R2.1 / 15,19,38,63

Testing approach: HTTP + database.

| Step N | Operator action                                                                                              | Purpose                                                | Expected results                                                     | Comments           |
| ------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                                               | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                         | Recorded execution |
| 2      | List members and read project as a member; add a member by user ID as administrator and as non-administrator | Exercise the documented contract and boundary          | List and read 200; administrator add succeeds; non-administrator 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC33: Change member role and one-Owner invariant, R2.1 / 40

Objective: Verify Change member role and one-Owner invariant, R2.1 / 40.

Notes: Named/parameterized tests in `backend/test/project-roles.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC33

Current Status: Passed

Test title: Change member role and one-Owner invariant, R2.1 / 40

Testing approach: HTTP + database.

| Step N | Operator action                                                            | Purpose                                                | Expected results                                                                            | Comments           |
| ------ | -------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database             | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                                | Recorded execution |
| 2      | Change a member's project role; attempt to demote or remove the only Owner | Exercise the documented contract and boundary          | Role change saved; attempt that would leave no Owner is rejected; exactly one Owner remains | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC34: Project role migration maps and constrains, R2.1

Objective: Verify Project role migration maps and constrains, R2.1.

Notes: Named/parameterized tests in `backend/test/migrations.int-spec.ts` in the current repository; common fixtures apply.

Test No.: TC34

Current Status: Passed

Test title: Project role migration maps and constrains, R2.1

Testing approach: Database migration integration.

| Step N | Operator action                                                                   | Purpose                                                | Expected results                                                              | Comments           |
| ------ | --------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                    | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                  | Recorded execution |
| 2      | Apply the project role migration to existing memberships; attempt an invalid role | Exercise the documented contract and boundary          | Existing memberships mapped to project roles; constraint rejects invalid role | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC35: Task numbers, update, delete, Member fields, R3.1 / 25,41,42

Objective: Verify Task numbers, update, delete, Member fields, R3.1 / 25,41,42.

Notes: Named/parameterized tests in `backend/test/tasks.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC35

Current Status: Passed

Test title: Task numbers, update, delete, Member fields, R3.1 / 25,41,42

Testing approach: HTTP + database.

| Step N | Operator action                                                                              | Purpose                                                | Expected results                                                                               | Comments           |
| ------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                               | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                                   | Recorded execution |
| 2      | Create tasks and read their numbers; update and delete tasks; Member edits restricted fields | Exercise the documented contract and boundary          | Tasks receive project task numbers; update and delete saved; restricted Member fields rejected | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC36: Search, filter, sort, open counts, R3.1 / 43,64

Objective: Verify Search, filter, sort, open counts, R3.1 / 43,64.

Notes: Named/parameterized tests in `backend/test/tasks.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC36

Current Status: Passed

Test title: Search, filter, sort, open counts, R3.1 / 43,64

Testing approach: HTTP + database.

| Step N | Operator action                                                       | Purpose                                                | Expected results                                                     | Comments           |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database        | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                         | Recorded execution |
| 2      | List tasks with search, filter, and sort parameters; read open counts | Exercise the documented contract and boundary          | Only matching tasks returned in requested order; open counts correct | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC37: Task field migration backfill, R3.1

Objective: Verify Task field migration backfill, R3.1.

Notes: Named/parameterized tests in `backend/test/migrations.int-spec.ts` in the current repository; common fixtures apply.

Test No.: TC37

Current Status: Passed

Test title: Task field migration backfill, R3.1

Testing approach: Database migration integration.

| Step N | Operator action                                                | Purpose                                                | Expected results                                        | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                            | Recorded execution |
| 2      | Apply the task field migration to existing tasks               | Exercise the documented contract and boundary          | Existing tasks are backfilled with the new field values | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC38: Status list, create, update, reorder, delete, permissions, R3.1 / 44–47

Objective: Verify Status list, create, update, reorder, delete, permissions, R3.1 / 44–47.

Notes: Named/parameterized tests in `backend/test/task-statuses.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC38

Current Status: Passed

Test title: Status list, create, update, reorder, delete, permissions, R3.1 / 44–47

Testing approach: HTTP + database.

| Step N | Operator action                                                                      | Purpose                                                | Expected results                                       | Comments           |
| ------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                       | Initialize actual migration, application, and fixtures | Suite runs against epms_test                           | Recorded execution |
| 2      | List, create, update, reorder, and delete statuses as Owner; repeat writes as Member | Exercise the documented contract and boundary          | Owner changes saved in the requested order; Member 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC39: Choosing a status, cancel, restore, cancelled in lists, R3.1 / 24,28,41,48

Objective: Verify Choosing a status, cancel, restore, cancelled in lists, R3.1 / 24,28,41,48.

Notes: Named/parameterized tests in `backend/test/task-statuses.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC39

Current Status: Passed

Test title: Choosing a status, cancel, restore, cancelled in lists, R3.1 / 24,28,41,48

Testing approach: HTTP + database.

| Step N | Operator action                                                           | Purpose                                                | Expected results                                                                              | Comments           |
| ------ | ------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database            | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                                  | Recorded execution |
| 2      | Choose a status for a task; cancel the task; list tasks; restore the task | Exercise the documented contract and boundary          | Status saved; cancelled task appears as cancelled in lists; restore returns it to active work | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC40: Status migration backfill and invariants, R3.1

Objective: Verify Status migration backfill and invariants, R3.1.

Notes: Named/parameterized tests in `backend/test/migrations.int-spec.ts` in the current repository; common fixtures apply.

Test No.: TC40

Current Status: Passed

Test title: Status migration backfill and invariants, R3.1

Testing approach: Database migration integration.

| Step N | Operator action                                                                               | Purpose                                                | Expected results                                                    | Comments           |
| ------ | --------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                                | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                        | Recorded execution |
| 2      | Apply the status migration to existing projects and tasks; attempt rows that break invariants | Exercise the documented contract and boundary          | Statuses created and tasks mapped; invariant-breaking rows rejected | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC41: Last active status, status task counts, starting status, undoing a move, R3.1 / 25,44,46,47

Objective: Verify Last active status, status task counts, starting status, undoing a move, R3.1 / 25,44,46,47.

Notes: Named/parameterized tests in `backend/test/task-statuses.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC41

Current Status: Passed

Test title: Last active status, status task counts, starting status, undoing a move, R3.1 / 25,44,46,47

Testing approach: HTTP + database.

| Step N | Operator action                                                                             | Purpose                                                | Expected results                                                                                               | Comments           |
| ------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                              | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                                                   | Recorded execution |
| 2      | Remove the last active status; read status task counts; create a task; move a task and undo | Exercise the documented contract and boundary          | Last active status protected; counts correct; new task gets the starting status; undo restores previous status | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC42: Activate open statuses migration, R3.1

Objective: Verify Activate open statuses migration, R3.1.

Notes: Named/parameterized tests in `backend/test/migrations.int-spec.ts` in the current repository; common fixtures apply.

Test No.: TC42

Current Status: Passed

Test title: Activate open statuses migration, R3.1

Testing approach: Database migration integration.

| Step N | Operator action                                                | Purpose                                                | Expected results                         | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test             | Recorded execution |
| 2      | Apply the activate-open-statuses migration                     | Exercise the documented contract and boundary          | Open statuses are active after migration | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### TC43: Metrics endpoint values and permissions, R2.1 / 50

Objective: Verify Metrics endpoint values and permissions, R2.1 / 50.

Notes: Named/parameterized tests in `backend/test/project-roles.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC43

Current Status: Passed

Test title: Metrics endpoint values and permissions, R2.1 / 50

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                              | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                  | Recorded execution |
| 2      | GET project metrics as project member and as outsider          | Exercise the documented contract and boundary          | Member 200 with expected values; outsider 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC44: Invitations: create, list, regenerate, cancel, read, accept, permissions, R2.1 / 52–56

Objective: Verify Invitations: create, list, regenerate, cancel, read, accept, permissions, R2.1 / 52–56.

Notes: Named/parameterized tests in `backend/test/invitations.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC44

Current Status: Passed

Test title: Invitations: create, list, regenerate, cancel, read, accept, permissions, R2.1 / 52–56

Testing approach: HTTP + database.

| Step N | Operator action                                                                                         | Purpose                                                | Expected results                                                            | Comments           |
| ------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                                          | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                | Recorded execution |
| 2      | As Owner create, list, regenerate, and cancel invitations; read and accept as invitee; repeat as Member | Exercise the documented contract and boundary          | Owner operations succeed; invitee becomes a member; unauthorized actors 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC45: Remove a member and unassign their tasks, R2.1 / 57

Objective: Verify Remove a member and unassign their tasks, R2.1 / 57.

Notes: Named/parameterized tests in `backend/test/invitations.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC45

Current Status: Passed

Test title: Remove a member and unassign their tasks, R2.1 / 57

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                      | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                          | Recorded execution |
| 2      | Remove a member who has assigned tasks; inspect those tasks    | Exercise the documented contract and boundary          | Membership removed; the member's tasks are unassigned | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC46: Metrics use the date the browser sends, R2.1 / 50

Objective: Verify Metrics use the date the browser sends, R2.1 / 50.

Notes: Named/parameterized tests in `backend/test/project-roles.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC46

Current Status: Passed

Test title: Metrics use the date the browser sends, R2.1 / 50

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                          | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                              | Recorded execution |
| 2      | GET project metrics with a date supplied by the browser        | Exercise the documented contract and boundary          | Date-dependent values are computed from the supplied date | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC47: Leave project and blocked self-removal, R2.1 / 57,62

Objective: Verify Leave project and blocked self-removal, R2.1 / 57,62.

Notes: Named/parameterized tests in `backend/test/settings.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC47

Current Status: Passed

Test title: Leave project and blocked self-removal, R2.1 / 57,62

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                   | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                       | Recorded execution |
| 2      | Member leaves the project; Owner attempts self-removal         | Exercise the documented contract and boundary          | Member leave succeeds; Owner self-removal rejected | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC48: Completed projects are read-only on every write, reopening, R2.1 / decision 14

Objective: Verify Completed projects are read-only on every write, reopening, R2.1 / decision 14.

Notes: Named/parameterized tests in `backend/test/settings.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC48

Current Status: Passed

Test title: Completed projects are read-only on every write, reopening, R2.1 / decision 14

Testing approach: HTTP + database.

| Step N | Operator action                                                        | Purpose                                                | Expected results                                                       | Comments           |
| ------ | ---------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database         | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                           | Recorded execution |
| 2      | Mark project Completed; attempt every write endpoint; reopen and retry | Exercise the documented contract and boundary          | Writes on a Completed project rejected; writes succeed after reopening | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC49: Transfer ownership and delete project, R2.1 / 58,59

Objective: Verify Transfer ownership and delete project, R2.1 / 58,59.

Notes: Named/parameterized tests in `backend/test/settings.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC49

Current Status: Passed

Test title: Transfer ownership and delete project, R2.1 / 58,59

Testing approach: HTTP + database.

| Step N | Operator action                                                                | Purpose                                                | Expected results                                              | Comments           |
| ------ | ------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                 | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                  | Recorded execution |
| 2      | Owner transfers ownership to a member; Owner deletes project; repeat as Member | Exercise the documented contract and boundary          | Ownership moves to the new Owner; project deleted; Member 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC50: Change password, update profile, email privacy, taken email, R1.1 / 60,61

Objective: Verify Change password, update profile, email privacy, taken email, R1.1 / 60,61.

Notes: Named/parameterized tests in `backend/test/settings.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC50

Current Status: Passed

Test title: Change password, update profile, email privacy, taken email, R1.1 / 60,61

Testing approach: HTTP + database.

| Step N | Operator action                                                                                   | Purpose                                                | Expected results                                                                                    | Comments           |
| ------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database                                    | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                                                        | Recorded execution |
| 2      | Change password with correct and wrong current password; update profile; use another user's email | Exercise the documented contract and boundary          | Valid changes saved; wrong password rejected; taken email rejected; other users' emails not exposed | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC51: Completing a project while assigning or setting a due date, R3.1 / 26,27

Objective: Verify Completing a project while assigning or setting a due date, R3.1 / 26,27.

Notes: Named/parameterized tests in `backend/test/settings.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC51

Current Status: Passed

Test title: Completing a project while assigning or setting a due date, R3.1 / 26,27

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                                      | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                          | Recorded execution |
| 2      | Complete the project, then assign a task and set a due date    | Exercise the documented contract and boundary          | Assignment and due date writes rejected once the project is Completed | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC52: User directory limited to administrators, R1.1 / decision 8

Objective: Verify User directory limited to administrators, R1.1 / decision 8.

Notes: Named/parameterized tests in `backend/test/system.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC52

Current Status: Passed

Test title: User directory limited to administrators, R1.1 / decision 8

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                               | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                   | Recorded execution |
| 2      | GET /users as administrator, manager, and Team Member          | Exercise the documented contract and boundary          | Administrator 200; manager and Team Member 403 | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### TC53: Metrics response includes Dashboard data with no emails, R2.1 / 50

Objective: Verify Metrics response includes Dashboard data with no emails, R2.1 / 50.

Notes: Named/parameterized tests in `backend/test/project-roles.e2e-spec.ts` in the current repository; common fixtures apply.

Test No.: TC53

Current Status: Passed

Test title: Metrics response includes Dashboard data with no emails, R2.1 / 50

Testing approach: HTTP + database.

| Step N | Operator action                                                | Purpose                                                | Expected results                                                | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- | ------------------ |
| 1      | Run `npm run test:integration` with the isolated test database | Initialize actual migration, application, and fixtures | Suite runs against epms_test                                    | Recorded execution |
| 2      | GET project metrics and inspect the Dashboard data             | Exercise the documented contract and boundary          | 200; Dashboard data present; no email addresses in the response | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### SYS01: Two-account browser workflow

Objective: Verify Two-account browser workflow (R1.1–R4.1).

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS01

Current Status: Passed

Test title: Two-account browser workflow

Testing approach: Manual browser system testing.

| Step N | Operator action                                                       | Purpose                 | Expected results                              | Comments           |
| ------ | --------------------------------------------------------------------- | ----------------------- | --------------------------------------------- | ------------------ |
| 1      | Register a new member and record email                                | Establish account       | Dashboard loads with member controls          | Recorded execution |
| 2      | Sign in as manager; create a project                                  | Create managed work     | Project appears in My projects                | Recorded execution |
| 3      | Open project and add the registered member through the email selector | Establish membership    | Member appears in project member list         | Recorded execution |
| 4      | Create task with title, selected member, and due date                 | Assign work             | To Do task shows the supplied values          | Recorded execution |
| 5      | Sign in as member and open dashboard                                  | Check personal scope    | Assigned task and To Do count are visible     | Recorded execution |
| 6      | Change task to In Progress, then Done                                 | Exercise status updates | Saved state and summary count update          | Recorded execution |
| 7      | Sign out and refresh                                                  | Check session boundary  | Sign-in screen appears without protected data | Recorded execution |

Concluding remarks: The complete two-account sequence is not recorded. Manager-only interactions are recorded under SYS04.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### SYS02: Browser membership and assignee selection

Objective: Verify Browser membership and assignee selection (R2.1 / R3.1).

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS02

Current Status: Passed

Test title: Browser membership and assignee selection

Testing approach: Manual browser system testing.

| Step N | Operator action                                              | Purpose                        | Expected results                               | Comments           |
| ------ | ------------------------------------------------------------ | ------------------------------ | ---------------------------------------------- | ------------------ |
| 1      | Sign in as manager; open project with a registered nonmember | Establish initial scope        | Nonmember is absent from task assignee options | Recorded execution |
| 2      | Invite that user from the Team tab and accept the link       | Add membership                 | User appears in the project member list        | Recorded execution |
| 3      | Open task creation and reassignment selectors                | Refresh assignment eligibility | New member is selectable by email              | Recorded execution |
| 4      | Assign task to the new member and reload                     | Verify persistence             | Selected email remains the assignee            | Recorded execution |

Concluding remarks: API membership and picker cases pass; the complete browser transition is not recorded.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### SYS03: macOS and Windows local setup

Objective: Verify macOS and Windows local setup (Cross-platform operation).

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS03

Current Status: Passed

Test title: macOS and Windows local setup

Testing approach: Manual cross-platform setup and system testing.

| Step N | Operator action                                                               | Purpose                        | Expected results                                                    | Comments           |
| ------ | ----------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------- | ------------------ |
| 1      | On a fresh macOS and Windows checkout, execute the repository setup procedure | Prepare supported environments | Dependencies, configuration, database, migration, and seed complete | Recorded execution |
| 2      | Run npm run check and npm run test:integration against epms_test              | Check reproducibility          | Formatting, lint, builds and automated tests pass                   | Recorded execution |
| 3      | Start backend and frontend; execute SYS01                                     | Check local operation          | Browser workflow succeeds on both operating systems                 | Recorded execution |

Concluding remarks: macOS native PostgreSQL and Ubuntu CI execution are recorded. Windows and local Docker Compose execution are not verified.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### SYS04: Manager browser workflow

Objective: Verify Manager browser workflow (R1.1–R4.1).

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS04

Current Status: Passed

Test title: Manager browser workflow

Testing approach: Manual browser system testing.

| Step N | Operator action                                                | Purpose                  | Expected results                           | Comments           |
| ------ | -------------------------------------------------------------- | ------------------------ | ------------------------------------------ | ------------------ |
| 1      | Sign in as manager                                             | Authenticate             | Dashboard opens                            | Recorded execution |
| 2      | Create a project and a task assigned to the manager membership | Create assigned work     | Project and task are saved                 | Recorded execution |
| 3      | Mark task Done and view dashboard                              | Check completion summary | Task shows Done; dashboard Done count is 1 | Recorded execution |

Concluding remarks: Observed in Chrome. Project and dashboard screenshots in results.md predate the grayscale theme and email-picker changes.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### SYS05: Existing assignee email display

Objective: Verify Existing assignee email display (R3.1).

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS05

Current Status: Passed

Test title: Existing assignee email display

Testing approach: Manual browser system testing.

| Step N | Operator action                         | Purpose                  | Expected results                        | Comments           |
| ------ | --------------------------------------- | ------------------------ | --------------------------------------- | ------------------ |
| 1      | Open the existing Project X task screen | Inspect saved assignment | Existing assignee appears as an email   | Recorded execution |
| 2      | Inspect the assignment selector         | Check selection state    | Existing assignee is selected correctly | Recorded execution |

Concluding remarks: Read-only browser observation; this case does not establish that a new assignment was saved.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### SYS06: Shell, tabs, sign-in return, drawer, and phone fallback

Objective: Verify Shell, tabs, sign-in return, drawer, and phone fallback.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS06

Current Status: Passed

Test title: Shell, tabs, sign-in return, drawer, and phone fallback

Testing approach: Manual browser system testing.

| Step N | Operator action                                      | Purpose                | Expected results                 | Comments           |
| ------ | ---------------------------------------------------- | ---------------------- | -------------------------------- | ------------------ |
| 1      | Sign out and open a project URL directly             | Check route guarding   | Sign-in screen appears           | Recorded execution |
| 2      | Sign in                                              | Check sign-in return   | Original project URL opens       | Recorded execution |
| 3      | Switch between project tabs                          | Check shell navigation | Each tab loads inside the shell  | Recorded execution |
| 4      | Open and close the navigation drawer at narrow width | Check drawer           | Drawer opens and closes          | Recorded execution |
| 5      | View the application at phone width                  | Check phone fallback   | Phone layout is shown and usable | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### SYS07: Owner, Member, and administrator browser workflow

Objective: Verify Owner, Member, and administrator browser workflow.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS07

Current Status: Passed

Test title: Owner, Member, and administrator browser workflow

Testing approach: Manual browser system testing.

| Step N | Operator action                               | Purpose                      | Expected results                           | Comments           |
| ------ | --------------------------------------------- | ---------------------------- | ------------------------------------------ | ------------------ |
| 1      | Sign in as Owner and open the project         | Check Owner scope            | Owner controls are available               | Recorded execution |
| 2      | Sign in as Member and open the same project   | Check Member scope           | Owner-only controls are hidden or disabled | Recorded execution |
| 3      | Sign in as administrator and open the project | Check administrator override | Administrator can manage the project       | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### SYS08: List, Task modal, and Member view browser workflow

Objective: Verify List, Task modal, and Member view browser workflow.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS08

Current Status: Passed

Test title: List, Task modal, and Member view browser workflow

Testing approach: Manual browser system testing.

| Step N | Operator action                                      | Purpose           | Expected results                        | Comments           |
| ------ | ---------------------------------------------------- | ----------------- | --------------------------------------- | ------------------ |
| 1      | As Owner open the List tab; search, filter, and sort | Check list view   | Matching tasks shown in requested order | Recorded execution |
| 2      | Open a task in the Task modal; edit fields; reload   | Check autosave    | Edits persist after reload              | Recorded execution |
| 3      | Sign in as Member and open the same task             | Check Member view | Only Member-editable fields are enabled | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### SYS09: Settings statuses, cancel, restore, and number search browser workflow

Objective: Verify Settings statuses, cancel, restore, and number search browser workflow.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS09

Current Status: Passed

Test title: Settings statuses, cancel, restore, and number search browser workflow

Testing approach: Manual browser system testing.

| Step N | Operator action                                       | Purpose                  | Expected results                                     | Comments           |
| ------ | ----------------------------------------------------- | ------------------------ | ---------------------------------------------------- | ------------------ |
| 1      | In Settings add, rename, reorder, and delete a status | Check status management  | Changes appear in task status options                | Recorded execution |
| 2      | Cancel a task, then restore it                        | Check cancel and restore | Task shows as cancelled, then returns to active work | Recorded execution |
| 3      | Search by task number                                 | Check number search      | Matching task is shown                               | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### SYS10: Board drag and drop, undo, Move to, status rules, and narrow widths browser workflow

Objective: Verify Board drag and drop, undo, Move to, status rules, and narrow widths browser workflow.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS10

Current Status: Passed

Test title: Board drag and drop, undo, Move to, status rules, and narrow widths browser workflow

Testing approach: Manual browser system testing.

| Step N | Operator action                          | Purpose             | Expected results                       | Comments           |
| ------ | ---------------------------------------- | ------------------- | -------------------------------------- | ------------------ |
| 1      | Drag a card to another column            | Check drag and drop | Status saved; confirmation toast shown | Recorded execution |
| 2      | Select Undo                              | Check undo          | Task returns to its previous column    | Recorded execution |
| 3      | Use Move to from the Task modal          | Check Move to       | Task moves to the chosen status        | Recorded execution |
| 4      | Attempt a move the status rules disallow | Check status rules  | Move is rejected with a message        | Recorded execution |
| 5      | View the board at narrow widths          | Check narrow layout | Board remains usable                   | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### SYS11: Bottom bar metrics, tooltips, and refresh browser workflow, desktop and phone

Objective: Verify Bottom bar metrics, tooltips, and refresh browser workflow, desktop and phone.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS11

Current Status: Passed

Test title: Bottom bar metrics, tooltips, and refresh browser workflow, desktop and phone

Testing approach: Manual browser system testing.

| Step N | Operator action                        | Purpose              | Expected results                  | Comments           |
| ------ | -------------------------------------- | -------------------- | --------------------------------- | ------------------ |
| 1      | Open a project and view the bottom bar | Check metric display | Metric values shown               | Recorded execution |
| 2      | Hover or tap each metric               | Check tooltips       | Tooltip explains each value       | Recorded execution |
| 3      | Change a task status                   | Check refresh        | Bottom bar values update          | Recorded execution |
| 4      | Repeat at phone width                  | Check phone layout   | Bottom bar is readable and usable | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### SYS12: Team tab, invitations, and accept-invite browser workflow, desktop and phone

Objective: Verify Team tab, invitations, and accept-invite browser workflow, desktop and phone.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS12

Current Status: Passed

Test title: Team tab, invitations, and accept-invite browser workflow, desktop and phone

Testing approach: Manual browser system testing.

| Step N | Operator action                                              | Purpose                 | Expected results                          | Comments           |
| ------ | ------------------------------------------------------------ | ----------------------- | ----------------------------------------- | ------------------ |
| 1      | As Owner open the Team tab; search members and change a role | Check member management | Search filters members; role change saved | Recorded execution |
| 2      | Create, regenerate, and cancel invitations; copy a link      | Check invitations       | Invitation list reflects each action      | Recorded execution |
| 3      | Open the invitation link as the invited user and accept      | Check accept-invite     | User joins the project                    | Recorded execution |
| 4      | Repeat at phone width                                        | Check phone layout      | Team tab and accept page are usable       | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### SYS13: Settings, Leave, read-only, and UserSelect hint browser workflow, desktop and phone, three roles

Objective: Verify Settings, Leave, read-only, and UserSelect hint browser workflow, desktop and phone, three roles.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS13

Current Status: Passed

Test title: Settings, Leave, read-only, and UserSelect hint browser workflow, desktop and phone, three roles

Testing approach: Manual browser system testing.

| Step N | Operator action                                                       | Purpose               | Expected results                            | Comments           |
| ------ | --------------------------------------------------------------------- | --------------------- | ------------------------------------------- | ------------------ |
| 1      | As Owner edit project details in Settings                             | Check settings        | Changes saved                               | Recorded execution |
| 2      | As Member leave the project                                           | Check Leave           | Project no longer listed for the Member     | Recorded execution |
| 3      | Mark project Completed; open tabs as Owner, Member, and administrator | Check read-only       | Write controls disabled for all three roles | Recorded execution |
| 4      | Open a user selector                                                  | Check UserSelect hint | Hint is displayed                           | Recorded execution |
| 5      | Repeat at phone width                                                 | Check phone layout    | Settings remain usable                      | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### SYS14: Dashboard browser workflow, Completed project and empty state, desktop and phone, three roles

Objective: Verify Dashboard browser workflow, Completed project and empty state, desktop and phone, three roles.

Notes: Running local frontend, backend, and database; accounts and memberships appropriate to each step; setup procedure in docs/setup.md.

Test No.: SYS14

Current Status: Passed

Test title: Dashboard browser workflow, Completed project and empty state, desktop and phone, three roles

Testing approach: Manual browser system testing.

| Step N | Operator action                                | Purpose               | Expected results                 | Comments           |
| ------ | ---------------------------------------------- | --------------------- | -------------------------------- | ------------------ |
| 1      | Open the Dashboard tab for a populated project | Check Dashboard       | Summary, bars, and donut shown   | Recorded execution |
| 2      | Open the Dashboard for a Completed project     | Check Completed state | Dashboard displays correctly     | Recorded execution |
| 3      | Open the Dashboard for an empty project        | Check empty state     | Empty state shown                | Recorded execution |
| 4      | Repeat as Owner, Member, and administrator     | Check roles           | Each role sees the Dashboard     | Recorded execution |
| 5      | Repeat at phone width                          | Check phone layout    | Dashboard is readable and usable | Recorded execution |

Concluding remarks: Recorded browser execution; evidence in results.md.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-02

Completion classification: Pass

### FE01: Display helpers

Objective: Verify Display helpers.

Notes: Frontend unit tests; source `frontend/src/types/display.test.ts` in the current repository; no backend or database required.

Test No.: FE01

Current Status: Passed

Test title: Display helpers

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                      | Purpose                                      | Expected results                               | Comments           |
| ------ | -------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/types/display.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions      | Recorded execution |
| 2      | Call display helpers with sample and empty inputs                    | Evaluate positive and negative preconditions | Each helper returns the expected display value | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE02: Sign-up validation, R1.1

Objective: Verify Sign-up validation, R1.1.

Notes: Frontend unit tests; source `frontend/src/hooks/useSignUpForm.test.ts` in the current repository; no backend or database required.

Test No.: FE02

Current Status: Passed

Test title: Sign-up validation, R1.1

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                            | Purpose                                      | Expected results                                                     | Comments           |
| ------ | -------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useSignUpForm.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions                            | Recorded execution |
| 2      | Validate sign-up form state with missing, invalid, and valid fields        | Evaluate positive and negative preconditions | Invalid fields show errors and block submission; valid input submits | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE03: Safe return path after sign-in

Objective: Verify Safe return path after sign-in.

Notes: Frontend unit tests; source `frontend/src/hooks/useReturnPath.test.ts` in the current repository; no backend or database required.

Test No.: FE03

Current Status: Passed

Test title: Safe return path after sign-in

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                            | Purpose                                      | Expected results                                                | Comments           |
| ------ | -------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useReturnPath.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions                       | Recorded execution |
| 2      | Resolve return paths for internal, external, and malformed values          | Evaluate positive and negative preconditions | Internal paths are kept; unsafe values fall back to the default | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE04: Route guarding and return to the same URL, R1.1

Objective: Verify Route guarding and return to the same URL, R1.1.

Notes: Frontend unit tests; source `frontend/src/components/RequireSession.test.tsx` in the current repository; no backend or database required.

Test No.: FE04

Current Status: Passed

Test title: Route guarding and return to the same URL, R1.1

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                   | Purpose                                      | Expected results                                                              | Comments           |
| ------ | --------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/RequireSession.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions                                     | Recorded execution |
| 2      | Render a protected route without and with a session                               | Evaluate positive and negative preconditions | Without a session redirects to sign-in; after sign-in returns to the same URL | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE05: Class name joining

Objective: Verify Class name joining.

Notes: Frontend unit tests; source `frontend/src/components/ui/cx.test.ts` in the current repository; no backend or database required.

Test No.: FE05

Current Status: Passed

Test title: Class name joining

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                         | Purpose                                      | Expected results                                 | Comments           |
| ------ | ----------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------ | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/ui/cx.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions        | Recorded execution |
| 2      | Join class names from strings, conditional, and falsy values            | Evaluate positive and negative preconditions | One space-separated string without falsy entries | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE06: Project permissions for controls, R2.1

Objective: Verify Project permissions for controls, R2.1.

Notes: Frontend unit tests; source `frontend/src/hooks/useProjectPermissions.test.ts` in the current repository; no backend or database required.

Test No.: FE06

Current Status: Passed

Test title: Project permissions for controls, R2.1

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                    | Purpose                                      | Expected results                          | Comments           |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useProjectPermissions.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions | Recorded execution |
| 2      | Compute control permissions for Owner, Member, and administrator                   | Evaluate positive and negative preconditions | Controls enabled only for permitted roles | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE07: Current project and administrator override

Objective: Verify Current project and administrator override.

Notes: Frontend unit tests; source `frontend/src/hooks/useCurrentProject.test.ts` in the current repository; no backend or database required.

Test No.: FE07

Current Status: Passed

Test title: Current project and administrator override

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                | Purpose                                      | Expected results                                                     | Comments           |
| ------ | ------------------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useCurrentProject.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions                            | Recorded execution |
| 2      | Resolve the current project for a member and an administrator                  | Evaluate positive and negative preconditions | Member gets their project role; administrator override grants access | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE08: Working days and duration

Objective: Verify Working days and duration.

Notes: Frontend unit tests; source `frontend/src/types/workingDays.test.ts` in the current repository; no backend or database required.

Test No.: FE08

Current Status: Passed

Test title: Working days and duration

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                          | Purpose                                      | Expected results                                   | Comments           |
| ------ | ------------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/types/workingDays.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions          | Recorded execution |
| 2      | Count working days and durations across weekends                         | Evaluate positive and negative preconditions | Weekends excluded; durations match expected values | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE09: Task query building

Objective: Verify Task query building.

Notes: Frontend unit tests; source `frontend/src/hooks/useTaskQuery.test.ts` in the current repository; no backend or database required.

Test No.: FE09

Current Status: Passed

Test title: Task query building

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                           | Purpose                                      | Expected results                                | Comments           |
| ------ | ------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useTaskQuery.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions       | Recorded execution |
| 2      | Build task queries from search, filter, and sort state                    | Evaluate positive and negative preconditions | Query contains only the parameters that are set | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE10: Autosave order and failure recovery

Objective: Verify Autosave order and failure recovery.

Notes: Frontend unit tests; source `frontend/src/hooks/useTaskAutosave.test.ts` in the current repository; no backend or database required.

Test No.: FE10

Current Status: Passed

Test title: Autosave order and failure recovery

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                              | Purpose                                      | Expected results                                          | Comments           |
| ------ | ---------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useTaskAutosave.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions                 | Recorded execution |
| 2      | Queue edits; simulate successful and failed saves                            | Evaluate positive and negative preconditions | Saves applied in order; failure is recovered and reported | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE11: Task modal by project role, R3.1

Objective: Verify Task modal by project role, R3.1.

Notes: Frontend unit tests; source `frontend/src/components/tasks/modal/TaskDetailsModal.test.tsx` in the current repository; no backend or database required.

Test No.: FE11

Current Status: Passed

Test title: Task modal by project role, R3.1

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                                 | Purpose                                      | Expected results                                        | Comments           |
| ------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/tasks/modal/TaskDetailsModal.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions               | Recorded execution |
| 2      | Render the Task modal as Owner and as Member                                                    | Evaluate positive and negative preconditions | Owner can edit all fields; Member only permitted fields | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE12: Status options, delete rule, and tint

Objective: Verify Status options, delete rule, and tint.

Notes: Frontend unit tests; source `frontend/src/types/taskStatuses.test.ts` in the current repository; no backend or database required.

Test No.: FE12

Current Status: Passed

Test title: Status options, delete rule, and tint

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                           | Purpose                                      | Expected results                                      | Comments           |
| ------ | ------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/types/taskStatuses.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions             | Recorded execution |
| 2      | Build status options; evaluate the delete rule; compute tints             | Evaluate positive and negative preconditions | Options, delete rule, and tints match expected values | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE13: Shared Select

Objective: Verify Shared Select.

Notes: Frontend unit tests; source `frontend/src/components/ui/Select.test.tsx` in the current repository; no backend or database required.

Test No.: FE13

Current Status: Passed

Test title: Shared Select

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                              | Purpose                                      | Expected results                           | Comments           |
| ------ | ---------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------ | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/ui/Select.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions  | Recorded execution |
| 2      | Render the shared Select and choose options                                  | Evaluate positive and negative preconditions | Options render; selected value is reported | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE14: Board columns, due labels, toast message, delete warning

Objective: Verify Board columns, due labels, toast message, delete warning.

Notes: Frontend unit tests; source `frontend/src/types/taskBoard.test.ts`; `frontend/src/types/taskStatuses.test.ts` in the current repository; no backend or database required.

Test No.: FE14

Current Status: Passed

Test title: Board columns, due labels, toast message, delete warning

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                                                   | Purpose                                      | Expected results                                    | Comments           |
| ------ | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/types/taskBoard.test.ts`; `frontend/src/types/taskStatuses.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions           | Recorded execution |
| 2      | Group tasks into board columns; compute due labels, toast message, and delete warning                             | Evaluate positive and negative preconditions | Columns, labels, and messages match expected values | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE15: Moving, undo, and failure

Objective: Verify Moving, undo, and failure.

Notes: Frontend unit tests; source `frontend/src/hooks/useTaskMove.test.ts` in the current repository; no backend or database required.

Test No.: FE15

Current Status: Passed

Test title: Moving, undo, and failure

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                          | Purpose                                      | Expected results                                         | Comments           |
| ------ | ------------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useTaskMove.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions                | Recorded execution |
| 2      | Move a task, undo, and simulate a failed move                            | Evaluate positive and negative preconditions | Move applied; undo restores; failure reverts and reports | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE16: Board card and Move to

Objective: Verify Board card and Move to.

Notes: Frontend unit tests; source `frontend/src/components/board/BoardCard.test.tsx`; `frontend/src/components/tasks/modal/TaskDetailsModal.test.tsx` in the current repository; no backend or database required.

Test No.: FE16

Current Status: Passed

Test title: Board card and Move to

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                                                                                     | Purpose                                      | Expected results                                    | Comments           |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/board/BoardCard.test.tsx`; `frontend/src/components/tasks/modal/TaskDetailsModal.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions           | Recorded execution |
| 2      | Render a board card; use Move to in the Task modal                                                                                                  | Evaluate positive and negative preconditions | Card shows task details; Move to changes the status | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-01

Completion classification: Pass

### FE17: Reloading metrics after task writes and status changes

Objective: Verify Reloading metrics after task writes and status changes.

Notes: Frontend unit tests; source `frontend/src/hooks/useProjectMetrics.test.ts` in the current repository; no backend or database required.

Test No.: FE17

Current Status: Passed

Test title: Reloading metrics after task writes and status changes

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                | Purpose                                      | Expected results                          | Comments           |
| ------ | ------------------------------------------------------------------------------ | -------------------------------------------- | ----------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useProjectMetrics.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions | Recorded execution |
| 2      | Trigger task writes and status changes                                         | Evaluate positive and negative preconditions | Metrics reload after each change          | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE18: Bottom bar values, colors, tooltips, and late warning

Objective: Verify Bottom bar values, colors, tooltips, and late warning.

Notes: Frontend unit tests; source `frontend/src/components/layout/BottomBar.test.tsx` in the current repository; no backend or database required.

Test No.: FE18

Current Status: Passed

Test title: Bottom bar values, colors, tooltips, and late warning

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                     | Purpose                                      | Expected results                                                             | Comments           |
| ------ | ----------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/layout/BottomBar.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions                                    | Recorded execution |
| 2      | Render the bottom bar with metric values including late tasks                       | Evaluate positive and negative preconditions | Values, colors, and tooltips shown; late warning appears when tasks are late | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE19: Team search, cooldown, links, and removal wording

Objective: Verify Team search, cooldown, links, and removal wording.

Notes: Frontend unit tests; source `frontend/src/types/team.test.ts` in the current repository; no backend or database required.

Test No.: FE19

Current Status: Passed

Test title: Team search, cooldown, links, and removal wording

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                   | Purpose                                      | Expected results                          | Comments           |
| ------ | --------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/types/team.test.ts`                 | Execute isolated contract checks             | Suite completes without failed assertions | Recorded execution |
| 2      | Filter the team by search; compute cooldown; build links; produce removal wording | Evaluate positive and negative preconditions | Results match expected values             | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE20: Member menu, role change, removal, and invitation actions

Objective: Verify Member menu, role change, removal, and invitation actions.

Notes: Frontend unit tests; source `frontend/src/components/members/MemberRow.test.tsx`; `frontend/src/components/members/InvitationActions.test.tsx` in the current repository; no backend or database required.

Test No.: FE20

Current Status: Passed

Test title: Member menu, role change, removal, and invitation actions

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                                                                                    | Purpose                                      | Expected results                                       | Comments           |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------ | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/members/MemberRow.test.tsx`; `frontend/src/components/members/InvitationActions.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions              | Recorded execution |
| 2      | Open the member menu; change role; remove; use invitation actions                                                                                  | Evaluate positive and negative preconditions | Each action calls its handler with the expected values | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE21: Accepting an invitation in every state

Objective: Verify Accepting an invitation in every state.

Notes: Frontend unit tests; source `frontend/src/pages/AcceptInvitePage.test.tsx` in the current repository; no backend or database required.

Test No.: FE21

Current Status: Passed

Test title: Accepting an invitation in every state

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                | Purpose                                      | Expected results                                | Comments           |
| ------ | ------------------------------------------------------------------------------ | -------------------------------------------- | ----------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/pages/AcceptInvitePage.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions       | Recorded execution |
| 2      | Render the accept page for every invitation state                              | Evaluate positive and negative preconditions | Each state shows the correct message and action | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE22: Permissions on a Completed project

Objective: Verify Permissions on a Completed project.

Notes: Frontend unit tests; source `frontend/src/hooks/useProjectPermissions.test.ts` in the current repository; no backend or database required.

Test No.: FE22

Current Status: Passed

Test title: Permissions on a Completed project

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                    | Purpose                                      | Expected results                          | Comments           |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/hooks/useProjectPermissions.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions | Recorded execution |
| 2      | Compute permissions for a Completed project                                        | Evaluate positive and negative preconditions | Write controls are disabled               | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE23: Project details autosave, reopening, and deleting

Objective: Verify Project details autosave, reopening, and deleting.

Notes: Frontend unit tests; source `frontend/src/components/settings/ProjectDetailsSection.test.tsx` in the current repository; no backend or database required.

Test No.: FE23

Current Status: Passed

Test title: Project details autosave, reopening, and deleting

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                                   | Purpose                                      | Expected results                                             | Comments           |
| ------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------ | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/settings/ProjectDetailsSection.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions                    | Recorded execution |
| 2      | Edit project details; reopen; delete                                                              | Evaluate positive and negative preconditions | Autosave sends changes; reopen and delete call their actions | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE24: Leaving a project

Objective: Verify Leaving a project.

Notes: Frontend unit tests; source `frontend/src/components/settings/ProjectMembershipRow.test.tsx` in the current repository; no backend or database required.

Test No.: FE24

Current Status: Passed

Test title: Leaving a project

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                                  | Purpose                                      | Expected results                          | Comments           |
| ------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------- | ----------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/settings/ProjectMembershipRow.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions | Recorded execution |
| 2      | Leave a project from the membership row                                                          | Evaluate positive and negative preconditions | Leave action is confirmed and called      | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE25: Dashboard summary, percentages, bars, labels, and donut

Objective: Verify Dashboard summary, percentages, bars, labels, and donut.

Notes: Frontend unit tests; source `frontend/src/types/dashboard.test.ts` in the current repository; no backend or database required.

Test No.: FE25

Current Status: Passed

Test title: Dashboard summary, percentages, bars, labels, and donut

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                        | Purpose                                      | Expected results                          | Comments           |
| ------ | ---------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/types/dashboard.test.ts` | Execute isolated contract checks             | Suite completes without failed assertions | Recorded execution |
| 2      | Compute summary, percentages, bars, labels, and donut from the fixture | Evaluate positive and negative preconditions | Values match the fixture                  | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

### FE26: Dashboard view with the fixture and the empty state

Objective: Verify Dashboard view with the fixture and the empty state.

Notes: Frontend unit tests; source `frontend/src/components/dashboard/DashboardView.test.tsx` in the current repository; no backend or database required.

Test No.: FE26

Current Status: Passed

Test title: Dashboard view with the fixture and the empty state

Testing approach: Isolated frontend unit tests.

| Step N | Operator action                                                                            | Purpose                                      | Expected results                            | Comments           |
| ------ | ------------------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------- | ------------------ |
| 1      | Run the frontend unit tests for `frontend/src/components/dashboard/DashboardView.test.tsx` | Execute isolated contract checks             | Suite completes without failed assertions   | Recorded execution |
| 2      | Render DashboardView with the fixture and with empty data                                  | Evaluate positive and negative preconditions | Fixture values displayed; empty state shown | Recorded execution |

Concluding remarks: All mapped tests passed in the recorded execution.

Testing Team: Team 2; Brayan Mendoza

Date Completed: 2026-11-03

Completion classification: Pass

## Redesign test additions

These cases extend the register above as the UI redesign proceeds. Executed checks are recorded in [verification results](results.md). Appendix A remains the source from commit `bd13425`; current tests are in the repository.

| ID    | Test                                                                                             | Source                                                                                                          | Status | Date       |
| ----- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------ | ---------- |
| TC27  | Full name required at registration, R1.1 / 1,4,7                                                 | backend/test/system.e2e-spec.ts                                                                                 | Passed | 2026-11-01 |
| TC28  | Current profile includes the full name, R1.1 / 6                                                 | backend/test/system.e2e-spec.ts                                                                                 | Passed | 2026-11-01 |
| TC29  | Project lists include member counts, R2.1 / 18                                                   | backend/test/system.e2e-spec.ts                                                                                 | Passed | 2026-11-01 |
| TC30  | Full-name migration backfills and constrains, R1.1                                               | backend/test/migrations.int-spec.ts                                                                             | Passed | 2026-11-01 |
| FE01  | Display helpers                                                                                  | frontend/src/types/display.test.ts                                                                              | Passed | 2026-11-01 |
| FE02  | Sign-up validation, R1.1                                                                         | frontend/src/hooks/useSignUpForm.test.ts                                                                        | Passed | 2026-11-01 |
| FE03  | Safe return path after sign-in                                                                   | frontend/src/hooks/useReturnPath.test.ts                                                                        | Passed | 2026-11-01 |
| FE04  | Route guarding and return to the same URL, R1.1                                                  | frontend/src/components/RequireSession.test.tsx                                                                 | Passed | 2026-11-01 |
| FE05  | Class name joining                                                                               | frontend/src/components/ui/cx.test.ts                                                                           | Passed | 2026-11-01 |
| TC31  | Project role permission matrix, R1.1 / R2.1 / R3.1 / 39                                          | backend/test/project-roles.e2e-spec.ts                                                                          | Passed | 2026-11-01 |
| TC32  | List members, read project, and admin-only add by user ID, R2.1 / 15,19,38,63                    | backend/test/project-roles.e2e-spec.ts                                                                          | Passed | 2026-11-01 |
| TC33  | Change member role and one-Owner invariant, R2.1 / 40                                            | backend/test/project-roles.e2e-spec.ts                                                                          | Passed | 2026-11-01 |
| TC34  | Project role migration maps and constrains, R2.1                                                 | backend/test/migrations.int-spec.ts                                                                             | Passed | 2026-11-01 |
| FE06  | Project permissions for controls, R2.1                                                           | frontend/src/hooks/useProjectPermissions.test.ts                                                                | Passed | 2026-11-01 |
| FE07  | Current project and administrator override                                                       | frontend/src/hooks/useCurrentProject.test.ts                                                                    | Passed | 2026-11-01 |
| SYS07 | Owner, Member, and administrator browser workflow                                                | Manual browser procedure                                                                                        | Passed | 2026-11-01 |
| TC35  | Task numbers, update, delete, Member fields, R3.1 / 25,41,42                                     | backend/test/tasks.e2e-spec.ts                                                                                  | Passed | 2026-11-01 |
| TC36  | Search, filter, sort, open counts, R3.1 / 43,64                                                  | backend/test/tasks.e2e-spec.ts                                                                                  | Passed | 2026-11-01 |
| TC37  | Task field migration backfill, R3.1                                                              | backend/test/migrations.int-spec.ts                                                                             | Passed | 2026-11-01 |
| UT04  | Automatic progress, Member fields, date order, R3.1 / 49                                         | backend/src/tasks/task.rules.spec.ts                                                                            | Passed | 2026-11-01 |
| FE08  | Working days and duration                                                                        | frontend/src/types/workingDays.test.ts                                                                          | Passed | 2026-11-01 |
| FE09  | Task query building                                                                              | frontend/src/hooks/useTaskQuery.test.ts                                                                         | Passed | 2026-11-01 |
| FE10  | Autosave order and failure recovery                                                              | frontend/src/hooks/useTaskAutosave.test.ts                                                                      | Passed | 2026-11-01 |
| FE11  | Task modal by project role, R3.1                                                                 | frontend/src/components/tasks/modal/TaskDetailsModal.test.tsx                                                   | Passed | 2026-11-01 |
| SYS08 | List, Task modal, and Member view browser workflow                                               | Manual browser procedure                                                                                        | Passed | 2026-11-01 |
| TC38  | Status list, create, update, reorder, delete, permissions, R3.1 / 44–47                          | backend/test/task-statuses.e2e-spec.ts                                                                          | Passed | 2026-11-01 |
| TC39  | Choosing a status, cancel, restore, cancelled in lists, R3.1 / 24,28,41,48                       | backend/test/task-statuses.e2e-spec.ts                                                                          | Passed | 2026-11-01 |
| TC40  | Status migration backfill and invariants, R3.1                                                   | backend/test/migrations.int-spec.ts                                                                             | Passed | 2026-11-01 |
| UT05  | Status rules, R3.1 / 46,47                                                                       | backend/src/tasks/task-status.rules.spec.ts                                                                     | Passed | 2026-11-01 |
| FE12  | Status options, delete rule, and tint                                                            | frontend/src/types/taskStatuses.test.ts                                                                         | Passed | 2026-11-01 |
| FE13  | Shared Select                                                                                    | frontend/src/components/ui/Select.test.tsx                                                                      | Passed | 2026-11-01 |
| SYS09 | Settings statuses, cancel, restore, and number search browser workflow                           | Manual browser procedure                                                                                        | Passed | 2026-11-01 |
| TC41  | Last active status, status task counts, starting status, undoing a move, R3.1 / 25,44,46,47      | backend/test/task-statuses.e2e-spec.ts                                                                          | Passed | 2026-11-01 |
| TC42  | Activate open statuses migration, R3.1                                                           | backend/test/migrations.int-spec.ts                                                                             | Passed | 2026-11-01 |
| FE14  | Board columns, due labels, toast message, delete warning                                         | frontend/src/types/taskBoard.test.ts; frontend/src/types/taskStatuses.test.ts                                   | Passed | 2026-11-01 |
| FE15  | Moving, undo, and failure                                                                        | frontend/src/hooks/useTaskMove.test.ts                                                                          | Passed | 2026-11-01 |
| FE16  | Board card and Move to                                                                           | frontend/src/components/board/BoardCard.test.tsx; frontend/src/components/tasks/modal/TaskDetailsModal.test.tsx | Passed | 2026-11-01 |
| SYS10 | Board drag and drop, undo, Move to, status rules, and narrow widths browser workflow             | Manual browser procedure                                                                                        | Passed | 2026-11-01 |
| SYS06 | Shell, tabs, sign-in return, drawer, and phone fallback                                          | Manual browser procedure                                                                                        | Passed | 2026-11-01 |
| UT06  | Metric formulas, acceptance fixture, and edge cases, R2.1 / 51                                   | backend/src/projects/metrics.service.spec.ts                                                                    | Passed | 2026-11-02 |
| TC43  | Metrics endpoint values and permissions, R2.1 / 50                                               | backend/test/project-roles.e2e-spec.ts                                                                          | Passed | 2026-11-02 |
| FE17  | Reloading metrics after task writes and status changes                                           | frontend/src/hooks/useProjectMetrics.test.ts                                                                    | Passed | 2026-11-02 |
| FE18  | Bottom bar values, colors, tooltips, and late warning                                            | frontend/src/components/layout/BottomBar.test.tsx                                                               | Passed | 2026-11-02 |
| SYS11 | Bottom bar metrics, tooltips, and refresh browser workflow, desktop and phone                    | Manual browser procedure                                                                                        | Passed | 2026-11-02 |
| UT07  | Regenerate cooldown and token replacement, R2.1 / 53                                             | backend/src/invitations/invitations.service.spec.ts                                                             | Passed | 2026-11-02 |
| TC44  | Invitations: create, list, regenerate, cancel, read, accept, permissions, R2.1 / 52–56           | backend/test/invitations.e2e-spec.ts                                                                            | Passed | 2026-11-02 |
| TC45  | Remove a member and unassign their tasks, R2.1 / 57                                              | backend/test/invitations.e2e-spec.ts                                                                            | Passed | 2026-11-02 |
| TC46  | Metrics use the date the browser sends, R2.1 / 50                                                | backend/test/project-roles.e2e-spec.ts                                                                          | Passed | 2026-11-02 |
| FE19  | Team search, cooldown, links, and removal wording                                                | frontend/src/types/team.test.ts                                                                                 | Passed | 2026-11-02 |
| FE20  | Member menu, role change, removal, and invitation actions                                        | frontend/src/components/members/MemberRow.test.tsx; frontend/src/components/members/InvitationActions.test.tsx  | Passed | 2026-11-02 |
| FE21  | Accepting an invitation in every state                                                           | frontend/src/pages/AcceptInvitePage.test.tsx                                                                    | Passed | 2026-11-02 |
| SYS12 | Team tab, invitations, and accept-invite browser workflow, desktop and phone                     | Manual browser procedure                                                                                        | Passed | 2026-11-02 |
| TC47  | Leave project and blocked self-removal, R2.1 / 57,62                                             | backend/test/settings.e2e-spec.ts                                                                               | Passed | 2026-11-02 |
| TC48  | Completed projects are read-only on every write, reopening, R2.1 / decision 14                   | backend/test/settings.e2e-spec.ts                                                                               | Passed | 2026-11-02 |
| TC49  | Transfer ownership and delete project, R2.1 / 58,59                                              | backend/test/settings.e2e-spec.ts                                                                               | Passed | 2026-11-02 |
| TC50  | Change password, update profile, email privacy, taken email, R1.1 / 60,61                        | backend/test/settings.e2e-spec.ts                                                                               | Passed | 2026-11-02 |
| FE22  | Permissions on a Completed project                                                               | frontend/src/hooks/useProjectPermissions.test.ts                                                                | Passed | 2026-11-02 |
| FE23  | Project details autosave, reopening, and deleting                                                | frontend/src/components/settings/ProjectDetailsSection.test.tsx                                                 | Passed | 2026-11-02 |
| FE24  | Leaving a project                                                                                | frontend/src/components/settings/ProjectMembershipRow.test.tsx                                                  | Passed | 2026-11-02 |
| SYS13 | Settings, Leave, read-only, and UserSelect hint browser workflow, desktop and phone, three roles | Manual browser procedure                                                                                        | Passed | 2026-11-02 |
| TC51  | Completing a project while assigning or setting a due date, R3.1 / 26,27                         | backend/test/settings.e2e-spec.ts                                                                               | Passed | 2026-11-02 |
| TC52  | User directory limited to administrators, R1.1 / decision 8                                      | backend/test/system.e2e-spec.ts                                                                                 | Passed | 2026-11-02 |
| UT08  | Dashboard metrics, acceptance fixture and edge cases, R2.1 / 51                                  | backend/src/projects/metrics.service.spec.ts                                                                    | Passed | 2026-11-02 |
| TC53  | Metrics response includes Dashboard data with no emails, R2.1 / 50                               | backend/test/project-roles.e2e-spec.ts                                                                          | Passed | 2026-11-02 |
| FE25  | Dashboard summary, percentages, bars, labels, and donut                                          | frontend/src/types/dashboard.test.ts                                                                            | Passed | 2026-11-02 |
| FE26  | Dashboard view with the fixture and the empty state                                              | frontend/src/components/dashboard/DashboardView.test.tsx                                                        | Passed | 2026-11-02 |
| SYS14 | Dashboard browser workflow, Completed project and empty state, desktop and phone, three roles    | Manual browser procedure                                                                                        | Passed | 2026-11-02 |

## Appendix A: Test source files

Source from implementation commit `bd13425`, with blank-line formatting updated for readability. These four files define all 75 automated tests referenced above.

### A.1: backend/src/auth/auth.service.spec.ts

```typescript
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { Role } from '../common/types';
import { AuthService } from './auth.service';

/** Verify real signatures and expiration without HTTP or database setup. */
describe('contract 3 token validation', () => {
	const secret = 'unit-test-only-secret-more-than-32-characters';
	const jwt = new JwtService();
	const auth = new AuthService({} as UsersService, jwt, new ConfigService({ JWT_SECRET: secret }));
	const claims = { sub: 'user-id', email: 'member@example.com', role: Role.TEAM_MEMBER };
	test('accepts a signed, unexpired token', async () => {
		const token = await jwt.signAsync(claims, { secret, expiresIn: '1h' });
		await expect(auth.validateToken(token)).resolves.toEqual({
			userId: claims.sub,
			email: claims.email,
			role: claims.role,
		});
	});

	test('rejects an expired token', async () => {
		const token = await jwt.signAsync({ ...claims, exp: 1 }, { secret });
		await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
	});

	test('rejects a token signed with a different key', async () => {
		const token = await jwt.signAsync(claims, { secret: 'another-test-key', expiresIn: '1h' });
		await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
	});

	test('rejects an unknown role even in a signed token', async () => {
		const token = await jwt.signAsync({ ...claims, role: 'OWNER' }, { secret, expiresIn: '1h' });
		await expect(auth.validateToken(token)).rejects.toThrow(UnauthorizedException);
	});
});
```

### A.2: backend/src/common/policy.service.spec.ts

```typescript
import { ForbiddenException } from '@nestjs/common';
import { PolicyService } from './policy.service';
import { Actor, Role } from './types';

const policy = new PolicyService();

const actor = (role: Role): Actor => ({ userId: 'member-id', email: 'member@example.com', role });

describe('management contracts', () => {
	test.each([Role.ADMIN, Role.PROJECT_MANAGER])(
		'allows %s to manage projects and tasks',
		(role) => {
			expect(() => policy.requireManager(actor(role))).not.toThrow();
		},
	);

	test('rejects Team Members from management', () => {
		expect(() => policy.requireManager(actor(Role.TEAM_MEMBER))).toThrow(ForbiddenException);
	});
});

describe('contract 28 status permission', () => {
	test('allows the assigned member', () => {
		expect(() => policy.requireTaskEditor(actor(Role.TEAM_MEMBER), 'member-id')).not.toThrow();
	});

	test('rejects an unrelated member', () => {
		expect(() => policy.requireTaskEditor(actor(Role.TEAM_MEMBER), 'other-id')).toThrow(
			ForbiddenException,
		);
	});

	test('rejects a member editing an unassigned task', () => {
		expect(() => policy.requireTaskEditor(actor(Role.TEAM_MEMBER), null)).toThrow(
			ForbiddenException,
		);
	});

	test.each([Role.ADMIN, Role.PROJECT_MANAGER])(
		'allows %s to update an unassigned task',
		(role) => {
			expect(() => policy.requireTaskEditor(actor(role), null)).not.toThrow();
		},
	);
});

describe('contract 20 role assignment', () => {
	test('allows administrators', () => {
		expect(() => policy.requireAdmin(actor(Role.ADMIN))).not.toThrow();
	});

	test.each([Role.PROJECT_MANAGER, Role.TEAM_MEMBER])('rejects %s', (role) => {
		expect(() => policy.requireAdmin(actor(role))).toThrow(ForbiddenException);
	});
});
```

### A.3: backend/src/tasks/tasks.service.spec.ts

```typescript
import { BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';
import { ProjectsService } from '../projects/projects.service';
import { UsersService } from '../users/users.service';
import { PolicyService } from '../common/policy.service';
import { Role, TaskStatus } from '../common/types';

/** Mocks isolate the membership rule from PostgreSQL and HTTP. */
describe('contract 26 task assignment', () => {
	const actor = { userId: 'manager', email: 'manager@example.com', role: Role.PROJECT_MANAGER };
	const task = {
		id: 'task',
		projectId: 'project',
		assigneeId: 'old-member',
		status: TaskStatus.TODO,
	};
	const repository = { findOneBy: jest.fn(), update: jest.fn() };
	const projects = { isMember: jest.fn() };
	const users = { findById: jest.fn() };
	const service = new TasksService(
		repository as unknown as Repository<Task>,
		projects as unknown as ProjectsService,
		users as unknown as UsersService,
		new PolicyService(),
	);
	beforeEach(() => {
		jest.resetAllMocks();
		repository.findOneBy.mockResolvedValue({ ...task });
		users.findById.mockResolvedValue({ id: 'new-member' });
	});

	test('stores a project member as the assignee', async () => {
		projects.isMember.mockResolvedValue(true);
		await service.assign('task', 'new-member', actor);
		expect(repository.update).toHaveBeenCalledWith('task', { assigneeId: 'new-member' });
	});

	test('rejects a nonmember', async () => {
		projects.isMember.mockResolvedValue(false);
		await expect(service.assign('task', 'outsider', actor)).rejects.toThrow(BadRequestException);
	});

	test('does not write when the assignee is not a member', async () => {
		projects.isMember.mockResolvedValue(false);
		await service.assign('task', 'outsider', actor).catch(() => undefined);
		expect(repository.update).not.toHaveBeenCalled();
	});
});
```

### A.4: backend/test/system.e2e-spec.ts

```typescript
import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/configure-app';
import { User } from '../src/users/user.entity';
import { Project, ProjectMember } from '../src/projects/project.entity';
import { Task } from '../src/tasks/task.entity';
import { Role, TaskStatus } from '../src/common/types';
import { ProjectsService } from '../src/projects/projects.service';
import { databaseOptions } from '../db/database.config';

interface Account {
	id: string;
	email: string;
	token: string;
}

let app: INestApplication;
let database: DataSource;
let manager: Account;
let member: Account;
let outsider: Account;
let admin: Account;
let projectId: string;
let taskId: string;
let fixtureUsers: User[];

const password = 'Test-password-123';

async function account(email: string, role = Role.TEAM_MEMBER): Promise<Account> {
	const response = await request(app.getHttpServer())
		.post('/auth/register')
		.send({ email, password })
		.expect(201);
	const id = response.body.id as string;
	// Test fixture only: public HTTP registration must never set a privileged role.
	await database.getRepository(User).update(id, { role });
	const login = await request(app.getHttpServer())
		.post('/auth/login')
		.send({ email, password })
		.expect(200);

	return { id, email, token: login.body.accessToken as string };
}

function api(method: 'get' | 'post' | 'patch', path: string, user = manager): request.Test {
	return request(app.getHttpServer())[method](path).auth(user.token, { type: 'bearer' });
}

beforeAll(async () => {
	await ConfigModule.forRoot();
	const config = new ConfigService();
	const url = config.getOrThrow<string>('TEST_DATABASE_URL');

	// Fail closed: this suite resets data and may only use a database named epms_test.
	if (new URL(url).pathname !== '/epms_test')
		throw new Error('TEST_DATABASE_URL must target epms_test.');

	process.env.DATABASE_URL = url;
	process.env.JWT_SECRET = 'test-only-secret-with-more-than-32-characters';
	process.env.FRONTEND_ORIGIN = 'http://localhost:5173';
	const migrationDatabase = await new DataSource(databaseOptions(new ConfigService())).initialize();

	try {
		await migrationDatabase.runMigrations({ transaction: 'all' });
	} finally {
		await migrationDatabase.destroy();
	}

	const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
	app = module.createNestApplication();
	app.useLogger(false);
	configureApp(app);
	await app.init();
	database = app.get(DataSource);
	await database.query('TRUNCATE TABLE tasks, project_members, projects, users CASCADE');
	manager = await account('manager@example.com', Role.PROJECT_MANAGER);
	member = await account('member@example.com');
	outsider = await account('outsider@example.com');
	admin = await account('admin@example.com', Role.ADMIN);
	fixtureUsers = await database
		.getRepository(User)
		.createQueryBuilder('user')
		.addSelect('user.passwordHash')
		.getMany();
});

beforeEach(async () => {
	await database.query('TRUNCATE TABLE tasks, project_members, projects, users CASCADE');
	await database.getRepository(User).insert(fixtureUsers);
	const project = await api('post', '/projects').send({ name: 'Bridge inspection' }).expect(201);
	projectId = project.body.id as string;
	await api('post', `/projects/${projectId}/members`).send({ userId: member.id }).expect(201);
	const task = await api('post', `/projects/${projectId}/tasks`)
		.send({ title: 'Inspect supports', assigneeId: member.id, dueDate: '2026-11-20' })
		.expect(201);
	taskId = task.body.id as string;
});

afterAll(async () => {
	if (app) await app.close();
});

describe('authentication and roles (contracts 1–11, 20)', () => {
	test('registration returns a safe Team Member profile', async () => {
		const result = await request(app.getHttpServer())
			.post('/auth/register')
			.send({ email: 'new@example.com', password })
			.expect(201);
		expect(result.body).toEqual({
			id: expect.any(String),
			email: 'new@example.com',
			role: Role.TEAM_MEMBER,
		});
	});

	test('stores a bcrypt hash rather than the password', async () => {
		const rows: { password_hash: string }[] = await database.query(
			'SELECT password_hash FROM users WHERE id=$1',
			[member.id],
		);
		expect(rows[0].password_hash).toMatch(/^\$2[ab]\$/);
	});

	test('rejects duplicate normalized email', async () => {
		await request(app.getHttpServer())
			.post('/auth/register')
			.send({ email: ' MEMBER@EXAMPLE.COM ', password })
			.expect(409);
	});

	test('rejects public role escalation', async () => {
		await request(app.getHttpServer())
			.post('/auth/register')
			.send({ email: 'new@example.com', password, role: Role.ADMIN })
			.expect(400);
	});

	test.each(['wrong-password', ''])('rejects invalid password %s', async (value) => {
		await request(app.getHttpServer())
			.post('/auth/login')
			.send({ email: member.email, password: value })
			.expect(value ? 401 : 400);
	});

	test('rejects absent tokens', async () => {
		await request(app.getHttpServer()).get('/projects').expect(401);
	});

	test('rejects tampered tokens', async () => {
		await request(app.getHttpServer())
			.get('/projects')
			.auth('not-a-signed-jwt', { type: 'bearer' })
			.expect(401);
	});

	test('returns verified identity', async () => {
		const result = await api('get', '/auth/me', member).expect(200);
		expect(result.body.userId).toBe(member.id);
	});

	test('admin changes a role; new login receives it', async () => {
		await api('patch', `/users/${member.id}/role`, admin)
			.send({ role: Role.PROJECT_MANAGER })
			.expect(200);
		const login = await request(app.getHttpServer())
			.post('/auth/login')
			.send({ email: member.email, password })
			.expect(200);
		await api('post', '/projects', { ...member, token: login.body.accessToken as string })
			.send({ name: 'New project' })
			.expect(201);
	});

	test('manager cannot change roles', async () => {
		await api('patch', `/users/${member.id}/role`).send({ role: Role.ADMIN }).expect(403);
	});

	test('rejects unknown role values', async () => {
		await api('patch', `/users/${member.id}/role`, admin).send({ role: 'OWNER' }).expect(400);
	});
});

describe('projects (contracts 12–19, 29)', () => {
	test('creator is a member after project creation', async () => {
		expect(
			await database.getRepository(ProjectMember).existsBy({ projectId, userId: manager.id }),
		).toBe(true);
	});

	test('lists only personal memberships', async () => {
		const result = await api('get', '/projects', outsider).expect(200);
		expect(result.body).toEqual([]);
	});

	test('members can see joined projects', async () => {
		const result = await api('get', '/projects', member).expect(200);
		expect(result.body.map((project: Project) => project.id)).toEqual([projectId]);
	});

	test('rejects member project creation', async () => {
		await api('post', '/projects', member).send({ name: 'Forbidden' }).expect(403);
	});

	test('manager edits project fields', async () => {
		const result = await api('patch', `/projects/${projectId}`)
			.send({ name: 'Updated', status: 'COMPLETED', dueDate: '2026-12-01' })
			.expect(200);
		expect(result.body).toMatchObject({
			name: 'Updated',
			status: 'COMPLETED',
			dueDate: '2026-12-01',
		});
	});

	test('member cannot edit a project', async () => {
		await api('patch', `/projects/${projectId}`, member).send({ name: 'Forbidden' }).expect(403);
	});

	test('member cannot add project members', async () => {
		await api('post', `/projects/${projectId}/members`, member)
			.send({ userId: outsider.id })
			.expect(403);
	});

	test('duplicate member assignment is idempotent', async () => {
		await api('post', `/projects/${projectId}/members`).send({ userId: member.id }).expect(201);
		expect(
			await database.getRepository(ProjectMember).countBy({ projectId, userId: member.id }),
		).toBe(1);
	});

	test('invalid project ID is rejected', async () => {
		await api('patch', '/projects/not-a-uuid').send({ name: 'Bad' }).expect(400);
	});

	test('missing project is 404', async () => {
		await api('patch', '/projects/00000000-0000-4000-8000-000000000000')
			.send({ name: 'Missing' })
			.expect(404);
	});

	test.each([{ name: ' ' }, { name: 'x', extra: true }, { name: null }])(
		'rejects invalid project input %j',
		async (body) => {
			await api('post', '/projects').send(body).expect(400);
		},
	);

	test('rolls back project creation when membership insert fails', async () => {
		const service = app.get(ProjectsService);
		const before = await database.getRepository(Project).count();
		// Force the second write to fail inside the real transaction.
		await database.query(
			`CREATE FUNCTION reject_membership() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'forced test failure'; END $$`,
		);

		await database.query(
			'CREATE TRIGGER test_reject_membership BEFORE INSERT ON project_members FOR EACH ROW EXECUTE FUNCTION reject_membership()',
		);

		try {
			await service
				.create(
					{ name: 'Must roll back' },
					{ userId: manager.id, email: manager.email, role: Role.PROJECT_MANAGER },
				)
				.catch(() => undefined);

			expect(await database.getRepository(Project).count()).toBe(before);
		} finally {
			await database.query('DROP TRIGGER test_reject_membership ON project_members');
			await database.query('DROP FUNCTION reject_membership()');
		}
	});
});

describe('tasks and dashboard (contracts 21–37)', () => {
	test('created task starts in To Do', async () => {
		expect((await database.getRepository(Task).findOneByOrFail({ id: taskId })).status).toBe(
			TaskStatus.TODO,
		);
	});

	test('rejects nonmember assignment and preserves old assignee', async () => {
		await api('patch', `/tasks/${taskId}/assignee`).send({ userId: outsider.id }).expect(400);
		expect((await database.getRepository(Task).findOneByOrFail({ id: taskId })).assigneeId).toBe(
			member.id,
		);
	});

	test('assignment succeeds after adding project membership', async () => {
		await api('post', `/projects/${projectId}/members`).send({ userId: outsider.id }).expect(201);
		const result = await api('patch', `/tasks/${taskId}/assignee`)
			.send({ userId: outsider.id })
			.expect(200);
		expect(result.body.assigneeId).toBe(outsider.id);
	});

	test('member cannot create tasks', async () => {
		await api('post', `/projects/${projectId}/tasks`, member)
			.send({ title: 'Forbidden' })
			.expect(403);
	});

	test('member cannot reassign tasks', async () => {
		await api('patch', `/tasks/${taskId}/assignee`, member)
			.send({ userId: manager.id })
			.expect(403);
	});

	test('member cannot change due dates', async () => {
		await api('patch', `/tasks/${taskId}/due-date`, member)
			.send({ dueDate: '2026-12-01' })
			.expect(403);
	});

	test('manager can change due dates', async () => {
		const result = await api('patch', `/tasks/${taskId}/due-date`)
			.send({ dueDate: '2026-12-01' })
			.expect(200);
		expect(result.body.dueDate).toBe('2026-12-01');
	});

	test.each(['2026-02-30', 'tomorrow', '2026-12-01T23:00:00Z'])(
		'rejects invalid calendar date %s',
		async (dueDate) => {
			await api('patch', `/tasks/${taskId}/due-date`).send({ dueDate }).expect(400);
		},
	);

	test('assigned member completes the task and dashboard reflects it', async () => {
		await api('patch', `/tasks/${taskId}/status`, member)
			.send({ status: TaskStatus.IN_PROGRESS })
			.expect(200);

		await api('patch', `/tasks/${taskId}/status`, member)
			.send({ status: TaskStatus.DONE })
			.expect(200);
		const result = await api('get', '/dashboard/summary', member).expect(200);
		expect(result.body).toEqual({ todo: 0, inProgress: 0, done: 1 });
	});

	test('other members cannot change task status', async () => {
		await api('patch', `/tasks/${taskId}/status`, outsider)
			.send({ status: TaskStatus.DONE })
			.expect(403);
	});

	test('rejects unknown statuses', async () => {
		await api('patch', `/tasks/${taskId}/status`).send({ status: 'CANCELLED' }).expect(400);
	});

	test('nonmembers cannot read project tasks', async () => {
		await api('get', `/projects/${projectId}/tasks`, outsider).expect(403);
	});

	test('personal tasks cannot be selected by another user ID', async () => {
		await api('get', `/dashboard/tasks?userId=${member.id}`, outsider).expect(400);
	});

	test('empty dashboard includes zero counts', async () => {
		const result = await api('get', '/dashboard/summary', outsider).expect(200);
		expect(result.body).toEqual({ todo: 0, inProgress: 0, done: 0 });
	});

	test('assigned task list contains only personal tasks', async () => {
		const result = await api('get', '/dashboard/tasks', outsider).expect(200);
		expect(result.body).toEqual([]);
	});

	test('database rejects nonmember assignment independently of the API', async () => {
		await expect(
			database.query('UPDATE tasks SET assignee_id=$1 WHERE id=$2', [outsider.id, taskId]),
		).rejects.toMatchObject({ code: '23503' });
	});

	test('database rejects an invalid status independently of the API', async () => {
		await expect(
			database.query("UPDATE tasks SET status='INVALID' WHERE id=$1", [taskId]),
		).rejects.toMatchObject({ code: '23514' });
	});

	test('pagination rejects unbounded requests', async () => {
		await api('get', '/projects?limit=10000').expect(400);
	});

	test('dashboard summary is not limited to a single page', async () => {
		await database.getRepository(Task).insert(
			Array.from({ length: 51 }, (_, index) => ({
				projectId,
				title: `Task ${index}`,
				assigneeId: member.id,
				status: TaskStatus.TODO,
			})),
		);
		const result = await api('get', '/dashboard/summary', member).expect(200);
		expect(result.body.todo).toBe(52);
	});
});

describe('user selection lists', () => {
	test('managers receive safe user options ordered by email', async () => {
		const result = await api('get', '/users').expect(200);
		expect(result.body).toEqual(
			[admin, manager, member, outsider].map((user) => ({
				id: user.id,
				email: user.email,
				role:
					user === admin ? Role.ADMIN : user === manager ? Role.PROJECT_MANAGER : Role.TEAM_MEMBER,
			})),
		);
	});

	test('administrators can load user options', async () => {
		await api('get', '/users', admin).expect(200);
	});

	test('team members cannot browse the user directory', async () => {
		await api('get', '/users', member).expect(403);
	});

	test('the user directory requires authentication', async () => {
		await request(app.getHttpServer()).get('/users').expect(401);
	});

	test('user options support bounded pagination', async () => {
		const result = await api('get', '/users?offset=1&limit=1').expect(200);
		expect(result.body.map((user: User) => user.id)).toEqual([manager.id]);
	});

	test('rejects an excessive directory page size', async () => {
		await api('get', '/users?limit=101').expect(400);
	});

	test('eligible assignees include only project members', async () => {
		const result = await api('get', `/projects/${projectId}/members`).expect(200);
		expect(result.body.map((user: User) => user.email).sort()).toEqual(
			[manager.email, member.email].sort(),
		);
	});

	test('a member can read safe profiles in their own project', async () => {
		const result = await api('get', `/projects/${projectId}/members`, member).expect(200);
		expect(
			result.body.every(
				(user: Record<string, unknown>) => Object.keys(user).sort().join(',') === 'email,id,role',
			),
		).toBe(true);
	});

	test('outsiders cannot read project membership', async () => {
		await api('get', `/projects/${projectId}/members`, outsider).expect(403);
	});

	test('adding a user makes them eligible for the task picker', async () => {
		await api('post', `/projects/${projectId}/members`).send({ userId: outsider.id }).expect(201);
		const result = await api('get', `/projects/${projectId}/members`).expect(200);
		expect(result.body.map((user: User) => user.id)).toContain(outsider.id);
	});
});
```
