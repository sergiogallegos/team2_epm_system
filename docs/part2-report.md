# Part 2 implementation report

EPMS implements the four subsystems defined in the Part 1 Software Design Document: Authentication and Users, Projects, Tasks, and Dashboard. This report describes the design, implementation, and verification of the current application.

## Project overview

The application manages engineering projects, project memberships, task assignments, deadlines, and progress. It supports three fixed roles: Admin, Project Manager, and Team Member. Users register once and can belong to multiple projects and receive multiple tasks. Each task belongs to one project and has at most one assignee.

The frontend uses a grayscale light theme. User selection is based on email dropdowns; UUIDs remain internal API identifiers. Project membership screens display current members and distinguish existing membership from users available to add.

## Solution design

The system uses React and TypeScript for the frontend, a NestJS REST API, and PostgreSQL accessed through TypeORM. Controllers handle HTTP requests, services implement business rules, and repositories handle persistence. DashboardService reads through ProjectsService and TasksService without modifying their data.

Design by Contract connects the CRC responsibilities to executable conditions. DTOs validate inputs, guards authenticate and authorize requests, services enforce business preconditions, and database constraints protect persistent invariants. The [contract register](design/contracts.md) maps all 37 Part 1 contracts to their implementations and includes a worked task-assignment example.

## Implementation

AuthService hashes passwords with bcrypt and issues signed JWTs with a one-hour expiration. New accounts receive the Team Member role. Administrators assign roles; a new login receives the updated role.

ProjectsService creates a project and its creator membership in one transaction. Membership is unique for each project/user pair. TasksService permits assignment only to members of the task's project. A composite foreign key enforces the same condition in PostgreSQL. Status updates are restricted to management roles or the assigned member.

The dashboard shows the signed-in user's projects, assigned tasks, and counts for To Do, In Progress, and Done. Lists are paginated; summary counts cover all assigned tasks. React forms display loading, error, success, and empty states.

A versioned migration creates the schema. An environment-configured seed creates the initial administrator without overwriting existing accounts. The application uses Node 26.12.1 and the main integration branch.

## Verification

The automated suite contains 18 unit tests and 57 HTTP/database tests. It covers token validation, role permissions, project visibility, membership, assignment, dates, statuses, safe user lists, database constraints, rollback, and dashboard counts. Formatting, lint, both builds, and all 75 tests passed locally and in [GitHub Actions](https://github.com/sergiogallegos/team2_epm_system/actions/runs/40549078636).

Browser checks covered sign-in, project/task creation, task completion, dashboard refresh, and email-based assignment controls. [Verification results](testing/results.md) record the environments and sample screenshots. [Implementation notes](review-notes.md) describe validation mechanisms, tooling coverage, and reference-document differences.

## Scope and limitations

The application provides local development setup for macOS and Windows. Verification was performed on macOS and a GitHub-hosted Ubuntu runner; Windows execution has not been verified. Browser tests are manual. Tokens remain in memory, so refreshing the page signs out. Existing tokens retain their original role until expiration. Password reset, email verification, account deletion, public hosting, Gantt views, chat, billing, and file uploads are outside the implemented scope.
