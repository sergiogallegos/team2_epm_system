| 40 (implemented) | Change member role | projects/projects.service.ts `updateMemberRole` | Owner, Manager, or admin; the Owner cannot be changed and no second Owner can be created | 2 || 39 (implemented) | Authorize by project role | common/policy.service.ts | denies by default; applies the permission matrix | 2 || 38 (implemented) | List project members | projects/projects.service.ts `listMembers` | member or admin; safe profiles with project role | 2 || 24, 28 (project-role authorization implemented) | Authorized by project role; accepts `statusId` or a category; applies contract 49; assigning CANCELLED requires Owner or Manager | 2–5 || 15, 17, 19 (implemented) | Authorized by project role; membership accepts a project role and a user ID or email (decision 29) | 2 || 12, 16 (12 and creator Owner implemented) | Any user can create a project; the creator becomes Owner; default statuses are created atomically | 2, 4 |# Part 2 design and contracts

This implementation uses **Design by Contract (DbC)** as its CRC-to-code technique. The authority is the unchanged final [Part 1 SDD](../reference/part1/SDD_Team2_corrected.docx), particularly Sections 1.6 and 3.2–3.5. This addendum makes its conditions executable and records implementation choices.

## Architecture

```mermaid
flowchart LR
  Browser[React pages] --> Controllers[NestJS controllers and DTO validation]
  Controllers --> Guards[JWT and role guards]
  Guards --> Services[Auth Users Projects Tasks services]
  Services --> DB[(PostgreSQL through TypeORM)]
  Dashboard[DashboardService] --> Projects[ProjectsService]
  Dashboard --> Tasks[TasksService]
  Tasks --> Projects
```

At runtime, Nest guards execute before controller invocation and DTO pipes validate handler arguments. Controllers then delegate to services. The graph groups the request boundary for readability. Feature modules export their services. Dashboard has no repositories and no write operations. Tasks asks ProjectsService about membership. TypeORM repositories are injected rather than manually instantiated.

## How the technique bridges CRC to code

Each CRC responsibility maps to a contract with input preconditions and a promised result. DTOs and guards enforce structural conditions, services enforce business conditions, and database constraints enforce persistent invariants. Tests verify postconditions and returned state. A violated condition throws an explicit HTTP exception before a write; a multi-table operation uses a transaction.

### Worked example for contract 26

CRC responsibility: **TasksService assigns tasks to project members**. Collaborators: UsersService, ProjectsService, and the Task repository.

Preconditions: the actor is Admin or Project Manager; task and target user exist; target user belongs to the task's project. Postcondition: only the task's assignee changes. Failure postcondition: a nonmember assignment returns 400 and preserves the old assignee. Invariant: an assigned task always references a membership in its own project.

The implementation in `backend/src/tasks/tasks.service.ts` follows that order:

```ts
this.policy.requireManager(actor);
const task = await this.findById(taskId);
await this.requireAssignee(task.projectId, userId);
await this.tasks.update(taskId, { assigneeId: userId });
return this.findById(taskId);
```

`requireAssignee` collaborates with `UsersService.findById` and `ProjectsService.isMember`. The `fk_tasks_assignee_membership` composite foreign key independently protects the invariant. `tasks.service.spec.ts` checks acceptance, rejection, and no write on rejection. `system.e2e-spec.ts` checks HTTP rejection and the unchanged database row. This is a complete CRC → contract → implementation → test example for the selected technique.

### Other contract examples

- Contract 1: registration accepts validated email/password; the resulting user has a bcrypt hash and no administrator access (decision 43). Safe projection prevents hashes from leaving the API. Duplicate email is guarded by a database unique constraint, including concurrent registration.
- Contract 16: saving a project and its creator membership is atomic. The integration test forces the membership insert to fail and verifies no orphan project remains.
- Contract 28: only management or the assigned member may update status. A transaction locks the task while checking its assignee, preventing authorization from racing with reassignment. Only TODO, IN_PROGRESS, and DONE are accepted.
- Contract 31: the returned summary has all three counts, including zeros, and covers every assigned task even when lists are paginated.

## Contract register

Numbers are the SDD's contract identifiers, not section numbers. Paths below are under `backend/src`. The HTTP/DB evidence is in `backend/test/system.e2e-spec.ts`; focused rule evidence is in the adjacent unit tests.

| ID  | SDD operation               | Implementation                                        | Enforced promise                                       |
| --- | --------------------------- | ----------------------------------------------------- | ------------------------------------------------------ |
| 1   | Register user               | auth/auth.service.ts `register`                       | bcrypt, default member, safe response                  |
| 2   | Authenticate user           | auth/auth.service.ts `login`                          | generic failure or one-hour signed JWT                 |
| 3   | Validate token and role     | auth/auth.service.ts `validateToken`                  | signature, expiry, boolean admin claim (decision 43)   |
| 4   | Register endpoint           | auth/auth.controller.ts `register`                    | validated input, 201                                   |
| 5   | Login endpoint              | auth/auth.controller.ts `login`                       | validated input, 200                                   |
| 6   | Current user endpoint       | auth/auth.controller.ts `getProfile`                  | verified identity only                                 |
| 7   | Create user                 | users/users.service.ts `create`                       | unique email, safe projection                          |
| 8   | Find user by email          | users/users.service.ts `findByEmail`                  | password hash selected only for login                  |
| 9   | Find user by ID             | users/users.service.ts `findById`                     | safe profile or 404                                    |
| 10  | Authenticate request        | auth/jwt-auth.guard.ts                                | protected by default, 401 on missing token             |
| 11  | Authorize by role           | auth/admin.guard.ts                                   | admin-only metadata, 403 otherwise (decision 43)       |
| 12  | Create project endpoint     | projects/projects.controller.ts `createProject`       | management role, validated body                        |
| 13  | Edit project endpoint       | projects/projects.controller.ts `updateProject`       | management role, valid UUID                            |
| 14  | List projects endpoint      | projects/projects.controller.ts `getProjects`         | verified user's memberships                            |
| 15  | Assign member endpoint      | projects/projects.controller.ts `addMember`           | management role, valid user UUID                       |
| 16  | Create project              | projects/projects.service.ts `create`                 | project and creator membership atomic                  |
| 17  | Edit project                | projects/projects.service.ts `update`                 | existing project, management actor                     |
| 18  | List user projects          | projects/projects.service.ts `findAllForUser`         | membership-scoped paginated list                       |
| 19  | Assign member               | projects/projects.service.ts `assignMember`           | global admin only; existing user/project, no duplicate |
| 20  | Assign role                 | users/users.service.ts `updateAdmin`                  | admin only, boolean, not yourself, safe response       |
| 21  | Create task endpoint        | tasks/tasks.controller.ts `createTask`                | management, validated body                             |
| 22  | Assign task endpoint        | tasks/tasks.controller.ts `assignTask`                | management, target UUID                                |
| 23  | Due date endpoint           | tasks/tasks.controller.ts `setDueDate`                | management, calendar date                              |
| 24  | Status endpoint             | tasks/tasks.controller.ts `updateStatus`              | authenticated actor, allowed enum                      |
| 25  | Create task                 | tasks/tasks.service.ts `create`                       | existing project, TODO, eligible assignee              |
| 26  | Assign task                 | tasks/tasks.service.ts `assign`                       | membership required, failure leaves state              |
| 27  | Set due date                | tasks/tasks.service.ts `setDueDate`                   | existing task, only due date updated                   |
| 28  | Update task status          | tasks/tasks.service.ts `updateStatus`                 | management or assignee, row lock                       |
| 29  | Check membership            | projects/projects.service.ts `isMember`               | true only for stored membership                        |
| 30  | List assigned tasks         | tasks/tasks.service.ts `findAssignedTo`               | own tasks ordered by due date                          |
| 31  | Count by status             | tasks/tasks.service.ts `countByStatus`                | all rows counted; missing statuses zero                |
| 32  | Dashboard projects endpoint | dashboard/dashboard.controller.ts `getMyProjects`     | request identity only                                  |
| 33  | Dashboard tasks endpoint    | dashboard/dashboard.controller.ts `getMyTasks`        | request identity only                                  |
| 34  | Dashboard summary endpoint  | dashboard/dashboard.controller.ts `getSummary`        | request identity only                                  |
| 35  | My projects                 | dashboard/dashboard.service.ts `getMyProjects`        | delegates to ProjectsService                           |
| 36  | My tasks                    | dashboard/dashboard.service.ts `getMyTasks`           | delegates to TasksService                              |
| 37  | My status summary           | dashboard/dashboard.service.ts `getTaskStatusSummary` | delegates to TasksService                              |

## Explicit decisions and clarifications

1. **Runtime and branch:** the application uses Node 26.12.1 and main as its integration branch. These replace the Node 22/24 and develop references in Part 1. The archived submission documents remain unchanged.
2. **Scope:** all four designed subsystems are implemented. Dashboard was planned for the second increment and is included here. Optional Gantt, chat, reporting enhancements, and integrations remain excluded.
3. **Validation detail:** names/titles contain non-whitespace characters and have at most 120 characters; descriptions have at most 2,000; email is normalized to lowercase and limited to 254; registration passwords have at least 8 characters and at most 72 UTF-8 bytes because bcrypt has that byte limit. These limits were not specified numerically in Part 1.
4. **Dates:** use PostgreSQL DATE and `YYYY-MM-DD` strings to avoid timezone shifts. Past dates remain valid; Part 1 does not forbid overdue work. Assignee and due date are optional at creation, following contract 25 even though the overview describes every task having both.
5. **Project status:** ACTIVE and COMPLETED make the SDD's unspecified project status flags concrete. Task statuses are the fixed three designed values; no sequential transition restriction is invented.
6. **Authorization:** the SDD allows management roles to edit projects/tasks without requiring ownership. The implementation preserves this. Personal lists are membership-filtered even for admins. Team Members update only their assigned tasks. The additional project-task read endpoint requires membership.
7. **Role lifetime:** existing JWTs retain their original role until expiry, up to one hour. Users sign in again after a role change. Immediate revocation is not implemented because Part 1 explicitly trusts the token's role.
8. **Supporting adapters:** `PATCH /users/:id/admin` exposes contract 20 (decision 43). `GET /projects/:projectId/tasks` supplies the project screen's task list. Email dropdowns replace UUID entry. `GET /users` provides paginated safe profiles to global Admins only (amended in Phase 8, decision 41). `GET /projects/:id/members` provides eligible assignees to management or members of that project. The API still receives UUIDs internally. No password hashes are exposed; no schema change is needed.
9. **API spelling/types:** `/tasks/:id/due-date` resolves the SDD's route containing a space. Typed `Actor` and `SafeUser` replace illustrative `any` signatures. Service mutations receive the actor to enforce permission before writes.
10. **Data:** schema changes use TypeORM migrations, never automatic synchronization. Named keys/checks and a composite assignment foreign key protect invariants. Project/membership creation is transactional. Duplicate memberships are idempotent.
11. **Lists:** bounded pagination adds optional `offset` and `limit` query parameters (default 0/50, maximum 100). Summary counts cover the full dataset.
12. **Local runtime:** HTTP is limited to loopback for local development; public deployment requires HTTPS. Tokens are in React memory and page refresh signs out. The seed creates only an initial admin and preserves existing accounts.

## Redesign decisions and contracts (Phase 0)

This section is the authority for the UI redesign, including the [UI and behavior specification](#ui-and-behavior-specification) below. Everything in it was approved on 2026-11-01 and is **planned** unless marked implemented: a phase marks a row when its code and tests land. Until then, the sections above describe the running system. The Part 1 documents stay unchanged, and this addendum amends them.

Phases 1–6 are must-have. Phases 7–9 are stretch and can be cut independently.

### Decisions

13. **Two role layers:** global roles (ADMIN, PROJECT_MANAGER, TEAM_MEMBER) stay on `users` and in the JWT (replaced by an administrator flag in decision 43). A project role (OWNER, MANAGER, MEMBER) is added to `project_members` and read on each request, so changes apply immediately. This amends SDD assumption 1.6 and supersedes decision 7 for project permissions. Project routes no longer use `@Roles`; the policy service denies by default.
14. **Project permissions:** see the matrix below. Each project has exactly one Owner. Managers can change settings. A Completed project is read-only on the server until it is set back to Active: every write to the project or its contents returns 409 after the usual 404 and 403 answers, for everyone including administrators. That covers details, preferences, tasks, statuses, invitations (creating, regenerating, cancelling, and accepting), members (adding, changing, removing, leaving), transfer, and delete. `PATCH /projects/:id` with only `{ "status": "ACTIVE" }` is the one write allowed, for Owners, Managers, and administrators. Reads and a user's own account changes are unaffected. A pending invitation link stays valid and works again after reopening. This supersedes decision 6.
15. **Project creation:** any user can create a project and becomes its Owner. As a result, PROJECT_MANAGER and TEAM_MEMBER have identical rights. Both remain to preserve the SDD's three-role model and contracts 3, 11, and 20. Superseded by decision 43.
16. **Administrator override:** ADMIN passes project role checks when using a project URL directly. Personal lists stay membership-filtered (contract 18).
17. **Project status:** ACTIVE and COMPLETED only, as in decision 5. A `ProjectStatus` enum replaces the plain string. No data migration is needed.
18. **Custom statuses:** `tasks.status` stays as the category and `tasks.status_id` is added. `task_statuses` has `UNIQUE (project_id, id, category)`, and `tasks` has a foreign key on `(project_id, status_id, status)` with `ON UPDATE CASCADE`. A task therefore cannot reference another project's status or hold the wrong category. Contracts 30 and 31 need no join. This amends the SDD's exclusion of custom workflows.
19. **Routing:** `/projects/:id/list`, `/board`, `/team`, and `/dashboard`; `/projects/:id` redirects to `/list`. `/signin`, `/signup`, and `/invite/:token` are public. Settings is modal state with no route.
20. **Retained features:** My work lives at `/my-work` for contracts 32–37, linked at the top of the sidebar. It uses the Dashboard's layout for your own tasks across every project: key figures (open, in progress, overdue, due in 7 days, done), Needs attention (your overdue and due-soon tasks, with their project), the status donut, your open tasks by due date, and your projects with your role, your open tasks there, and each project's health. Opening a task goes to its project's List with the Task modal open, because the modal needs that project's statuses and members. `/`, where signing in lands, opens the first project's List (the oldest project, first in the sidebar), or shows "Create your first project" when the user has none; a return path after a refresh still wins, unless it's a project the newly signed-in user can't open, such as the previous account's on a shared computer; then `/` opens their own first project instead of "Project not found". An administrator-only Users section in Settings keeps contract 20. Both are outside the redesigned project screens and are needed for R4.1 and R1.1.
21. **Session:** the token stays in memory as in decision 12. After a refresh, signing in returns the user to the same URL.
22. **Member editing:** any project member, or an administrator, creates and edits any task, every field included, and cancels or restores it, whoever it is assigned to. Only deleting a task is limited to Owners, Managers, and administrators. Completed projects stay read-only for everyone.
23. **Invitations:** v1 has no email delivery. Owners and Managers copy a link. Resend becomes regenerate and copy, with a 60-second cooldown. Links expire after 7 days, and a cancelled email can be invited again. Acceptance always requires the token and a matching account email, because registered emails are not verified. The in-app pending invitations list is excluded.
24. **Task numbers:** `#N` comes from a row-locked per-project counter. Numbers are never reused.
25. **Metrics:** computed on the server by pure functions with an injected clock, and returned by one endpoint for the bottom bar and dashboard. SPI is 1 when planned progress is 0. PROY is empty when progress is 0 or no dates exist. Done counts as 100% and Cancelled is excluded. Formulas and the acceptance fixture are under [Metrics](#metrics).
26. **Deferred from v1:** task images, profile photos, invitation email delivery, active sessions, forgot password, email verification, account deletion, language preferences (themes arrived in decision 45), privacy document links, a restore-default-statuses action, and, as a v2 idea, a notification icon in the top bar, which needs its behavior defined first.
27. **Frontend tests:** Vitest covers hooks and pure logic and runs from `npm test`. Browser flows stay manual.
28. **Styling:** Tailwind CSS v4 through its Vite plugin. Design tokens (colors, IBM Plex fonts, radii) live in the Tailwind theme, so classes use names such as `bg-primary` and never raw hex values. The default color palette is removed, so only named tokens exist as color classes. `style.css` holds only resets and fonts. `prettier-plugin-tailwindcss` orders classes, including inside the `cx` helper. A long or repeated class list becomes a small component.

29. **Adding members:** invitations replace the add-member form (decision 37). `POST /projects/:id/members` remains for contract 19 as an API-only route for global administrators, who are the only people allowed to add someone without an invitation or their consent. No screen calls it, an Owner or Manager gets 403, and it accepts only a user ID, so it cannot test whether an email is registered. The user directory is limited to global Admins (decision 41), because any user can create a project and opening it would expose every email. `POST /auth/register` still reports a duplicate email; that is outside this decision.

30. **Sidebar role:** the sidebar footer shows the user's role in the open project (Owner, Manager, or Member). It is hidden with no project open, and shows Admin for an administrator viewing a project without membership.
31. **List queries:** List and Board load every bounded page of a project's tasks. Search matches titles and task numbers, so 12 and #12 both find task 12. Sorting and filtering run on the server, so the task count reflects the current filter. Contract 49 applies from Phase 3, because the Task modal changes status.
32. **Interim screens:** until their phases arrive, the Team tab holds the member tools and the Settings modal holds the project details form. Show cancelled and Cancel task arrive in Phase 4.

33. **Choosing statuses:** pickers offer active statuses plus the task's current one. Active cancelled statuses are listed last: choosing one cancels the task, and choosing another status on a cancelled task restores it. The Task modal keeps Restore task for cancelled tasks, which returns the previous status; there is no Cancel task button. Cancelled tasks are left out of My work, its counts, and open-task counts.
34. **Status details:** names are limited to 40 characters and need not be unique. A status cannot be turned off or deleted while it is the default, and a category must keep at least one status. A category request (contract 24) uses that category's first active status, or its first status if none is active. Members can open Settings but its controls are locked. Settings lists only sections that exist. Project details keep their Save button until the remaining Settings arrive.

35. **Keeping statuses usable:** To Do, In Progress, and Done must each keep an active status, so the last active one cannot be turned off, moved, or deleted, and a migration repairs older data. Cancelled is exempt. The server owns the rule, and Settings shows its refusal on the row. Deleting a status that holds tasks first asks to confirm, naming how many move and where; an empty status deletes immediately. The list response (contract 44) includes each status's task count, reloaded when the section opens.
36. **Moving on the Board:** drag uses the move toast with Undo; the Task modal changes status through its Status menu and has no Move to picker. A card moves at once and the server sets progress; a failed move shows the server's message and reloads. Undo is not offered when the previous status has since been turned off. Turned-off columns take no drops or new tasks. A column's Create task starts in that status, and New task starts in the default. Cards show the due date, red when overdue, and the duration in working days; they no longer show days left or estimated hours. The progress border uses the status's own color. Touch drags start after a 400ms press, and the board scrolls when a card nears its edge.

37. **Invitation details:** a token is shown only when a link is created, and only its SHA-256 hash is stored, so a lost link is regenerated rather than shown again. Regenerating renews the 7 days. An accepted invitation leaves the table; an expired one stays Pending with a "Link expired" note until it is regenerated; inviting a cancelled email again replaces the cancelled row. The public read never says whether the email has an account, because anyone who creates an invitation could then test any email, so the page offers both sign-up and sign-in. Someone already in the project keeps their role when accepting.

38. **Registering a taken email, accepted risk:** `POST /auth/register` returns 409 for a registered email, so anyone can test whether an email has an account. This is accepted for v1. A generic response only works if the real owner is told by email, and email delivery and verification are deferred (decision 26); without them, someone with a typo or an existing account would get no way forward, and invitation sign-up relies on this answer. Login already answers with the same message, though it responds faster when no account exists, and no other public route reveals an account. **Fix when email delivery ships:** always answer "check your inbox", and email the owner of a taken address. Rate limiting would also slow bulk testing and is not in place.
39. **Leaving and self-removal:** Leave project (contract 62) is the only way to remove yourself. `DELETE /projects/:id/members/:userId` on your own ID returns 400 for everyone. A project has exactly one Owner, so "the last Owner" and "the Owner" are the same person: they must transfer ownership before leaving.
40. **Account details:** email stays read-only because it is unverified and invitations are matched against it. Changing a password does not end existing sessions, because tokens are stateless; they expire within an hour. Settings also opens from the account menu at the bottom of the sidebar, so account sections and Users work without an open project.
41. **Email privacy:** with `show_email` off, `GET /projects/:id/members` returns a null email to other Members; Owners, Managers, and administrators still see it, and everyone sees their own. `GET /users` (decision 8) is limited to global Admins, who need it for Users; anyone else gets 403, so only administrators can list every email.

42. **Dashboard details:** the Dashboard shows its empty state only when no non-cancelled task has a start date, a due date, and an assignee, so one complete task is enough. The status donut groups by category, with plain rounding beside the counts. The summary uses singular or plural as needed. "Updated" shows when the metrics were calculated; the page reloads after your own task and status changes, and other people's changes are not pushed. Planned finish is the latest due date. Workload lists every member, even with no open tasks, plus an Unassigned row when it has tasks, with bars scaled to the most hours shown. A Needs attention row opens the Task modal, which is read-only on a Completed project. On phones the cards stack and the KPIs wrap.

43. **Administrator flag:** after decision 15, global Project Manager and Team Member had identical rights, so the global role becomes `users.is_admin` (default false) and the JWT carries `isAdmin` instead of `role`. A user who isn't an administrator has rights only through their project roles; outside a project every user is the same. Registration never grants it, and only an administrator changes it, through `PATCH /users/:id/admin` with `{ "isAdmin": boolean }`, never for themselves (400), so an administrator can't lock themselves out. Tokens without a boolean `isAdmin` claim are rejected, so everyone signs in again after the migration. This amends SDD assumption 1.6 and contracts 1, 3, 11, and 20, and supersedes the role part of decisions 13 and 15. The Settings section is named Users and shows an Administrator switch per user. The account menu (name, email, Settings, Log out) moves from the top bar to the user row at the bottom of the sidebar, which shows only the user's name.

44. **First and last name:** names are entered and stored as `users.first_name` and `users.last_name`, both required and at most 60 characters on sign-up, accept-invite sign-up, and Account; `users.full_name` is removed. Responses keep a read-only `fullName`, built as "First Last", which every screen uses for display, avatars, and sorting. `PATCH /users/me` takes `firstName` and `lastName`, trims them, and rejects a blank part or a `fullName`. Existing names split at the first space; a one-word name keeps an empty last name until its owner adds one in Account, so the database requires only the first name. The welcome greeting uses the first name. This amends contracts 1, 4, 6, 7, and 61. A single name field suits names that don't split into first and last, and was weighed and set aside in favor of structured parts.

45. **Theme preference:** Settings > Your account > Preferences offers five themes: White (the default), Bone, Dark, Deep Focus, and Sage. The choice is stored on the account as `users.theme` and returned in `GET /auth/me`, so it follows the user to any browser; `PATCH /users/me` takes `theme`. It applies at once and is restored if saving fails. Themes redefine the color tokens in `frontend/src/styles/themes.css` for the element with `data-theme` and its contents; the app sets it on `<html>`, and each preview sets its own. Backgrounds use the `card` token, which themes change; `white` stays white for text on colored fills. Signed out, the page is White. The same section shows Language with English only; translation stays deferred (decision 26).

Decisions 13–18, 21–25, 29–45 are implemented.

### Project permissions

| Action                                         | Owner | Manager | Member | Global Admin |
| ---------------------------------------------- | ----- | ------- | ------ | ------------ |
| Delete project, transfer ownership             | Yes   | No      | No     | Yes          |
| Settings, statuses, members, invitations       | Yes   | Yes     | No     | Yes          |
| Add a member directly by user ID (API only)    | No    | No      | No     | Yes          |
| Create, edit, assign, cancel, and delete tasks | Yes   | Yes     | No     | Yes          |
| Status and progress of own task                | Yes   | Yes     | Yes    | Yes          |
| View project                                   | Yes   | Yes     | Yes    | Yes          |
| Grant administrator access                     | No    | No      | No     | Yes          |

### Data migrations

| Phase | Change                                                                                 | Existing data                                                                                                                        |
| ----- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | `users.full_name`                                                                      | Email local part, then NOT NULL                                                                                                      |
| 2     | `project_members.role`; drop `projects.manager_id`; one Owner per project              | `manager_id` becomes OWNER, added as a member if missing; other global ADMIN or PROJECT_MANAGER become MANAGER; others become MEMBER |
| 3     | Task number, priority, start date, progress, hours; unique `(project_id, task_number)` | Numbered per project by `created_at, id`; MEDIUM; progress DONE 100, IN_PROGRESS 25, TODO 0                                          |
| 4     | `task_statuses`, `tasks.status_id`, `tasks.prev_status_id`; allow CANCELLED            | Four default statuses per project; tasks linked by category                                                                          |
| 7     | `project_invitations`                                                                  | None                                                                                                                                 |
| 8     | Project progress bar settings; `users.show_email`                                      | Defaults                                                                                                                             |
| 9+    | `users.is_admin`; drop `users.role` (decision 43)                                      | ADMIN becomes true; PROJECT_MANAGER and TEAM_MEMBER become false                                                                     |
| 9+    | `users.first_name`, `users.last_name`; drop `users.full_name` (decision 44)            | Split at the first space; a one-word name gets an empty last name                                                                    |
| 9+    | `users.theme` (decision 45)                                                            | WHITE                                                                                                                                |

### Amended contracts

| ID                         | Amendment                                                                                                                                                          | Phase |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| 1, 4, 6, 7 (implemented)   | Registration requires a first and last name (decision 44); safe profiles include them                                                                              | 1     |
| 18, 35 (implemented)       | Project lists include each project's member count                                                                                                                  | 1     |
| 12, 16 (implemented)       | Any user can create a project; the creator becomes Owner; default statuses are created atomically                                                                  | 2, 4  |
| 15, 17, 19                 | Authorized by project role; membership accepts a project role                                                                                                      | 2     |
| 21–23, 25–27 (implemented) | Authorized by project role; due date must be on or after start date; numbering applies at creation; starts in the default or a chosen active, non-cancelled status | 2–4   |
| 24, 28 (implemented)       | Authorized by project role; accepts `statusId` or a category; applies contract 49; assigning CANCELLED requires Owner or Manager                                   | 2–4   |
| 1, 3, 11, 20 (implemented) | The global role becomes an administrator flag (decision 43)                                                                                                        | 9+    |

### New contracts

| ID               | Operation                     | Planned implementation                              | Enforced promise                                                                                                                                                        | Phase |
| ---------------- | ----------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| 38               | List project members          | projects/projects.service.ts `listMembers`          | member or admin; safe profiles with project role                                                                                                                        | 2     |
| 39               | Authorize by project role     | common/policy.service.ts                            | denies by default; applies the permission matrix                                                                                                                        | 2     |
| 40               | Change member role            | projects/projects.service.ts `updateMemberRole`     | Owner or Manager; cannot create a second Owner                                                                                                                          | 2     |
| 41 (implemented) | Update task                   | tasks/tasks.service.ts `update`                     | row lock; any member may edit (decision 22); atomic status and progress; due date on or after start date                                                                | 3     |
| 42 (implemented) | Delete task                   | tasks/tasks.service.ts `remove`                     | Owner, Manager, or admin; number is not reused                                                                                                                          | 3     |
| 43 (implemented) | Search project tasks          | tasks/tasks.service.ts `findForProject`             | member or admin; bounded page; allowed sort fields only; literal title search                                                                                           | 3     |
| 44 (implemented) | List task statuses            | tasks/task-statuses.service.ts `findForProject`     | member or admin; ordered by category, then position; includes task counts                                                                                               | 4     |
| 45 (implemented) | Create task status            | tasks/task-statuses.service.ts `create`             | Owner, Manager, or admin; valid category and color                                                                                                                      | 4     |
| 46 (implemented) | Update task status            | tasks/task-statuses.service.ts `update`, `move`     | default stays on; category change updates tasks atomically; a category keeps one status; To Do, In Progress, and Done keep one active                                   | 4     |
| 47 (implemented) | Delete task status            | tasks/task-statuses.service.ts `remove`             | not default, last in category, or last active in an open category; tasks and restore targets move atomically                                                            | 4     |
| 48 (implemented) | Cancel or restore task        | tasks/tasks.service.ts `cancel`, `restore`          | Owner, Manager, or admin; restore returns to the previous status                                                                                                        | 4     |
| 49 (implemented) | Calculate automatic progress  | tasks/task.rules.ts `nextProgress`                  | pure function; rules below                                                                                                                                              | 3     |
| 50 (implemented) | Project metrics endpoint      | projects/projects.controller.ts `getProjectMetrics` | member or admin; read-only; one response for the bottom bar and Dashboard                                                                                               | 6     |
| 51 (implemented) | Calculate project metrics     | projects/metrics.service.ts                         | pure functions; formulas under Metrics; decision 25                                                                                                                     | 6     |
| 52 (implemented) | Create invitation             | invitations/invitations.service.ts `create`         | Owner or Manager; one pending per email; stores a token hash                                                                                                            | 7     |
| 53 (implemented) | Regenerate invitation link    | invitations/invitations.service.ts `regenerate`     | old token stops working; 60-second cooldown                                                                                                                             | 7     |
| 54 (implemented) | Cancel invitation             | invitations/invitations.service.ts `cancel`         | Owner or Manager; link stops working                                                                                                                                    | 7     |
| 55 (implemented) | Read invitation by token      | invitations/invitations.service.ts `findByToken`    | public; generic failure for invalid links                                                                                                                               | 7     |
| 56 (implemented) | Accept invitation             | invitations/invitations.service.ts `accept`         | valid token and matching email; atomic join                                                                                                                             | 7     |
| 57 (implemented) | Remove project member         | projects/projects.service.ts `removeMember`         | their tasks are unassigned atomically; Owner cannot be removed; not yourself (decision 39)                                                                              | 7     |
| 58 (implemented) | Transfer ownership            | projects/projects.service.ts `transferOwnership`    | Owner or admin; existing member; atomic swap                                                                                                                            | 8     |
| 59 (implemented) | Delete project                | projects/projects.service.ts `remove`               | Owner or admin; all project data removed atomically                                                                                                                     | 8     |
| 60 (implemented) | Change password               | auth/auth.service.ts `changePassword`               | current password required; hash never returned                                                                                                                          | 8     |
| 61 (implemented) | Update profile                | users/users.service.ts `updateProfile`              | own profile only; safe response; first and last name (decision 44)                                                                                                      | 8     |
| 62 (implemented) | Leave project                 | projects/projects.service.ts `leave`                | Owner cannot leave; the only way to remove yourself; own tasks are unassigned atomically                                                                                | 8     |
| 63 (implemented) | Read a project                | projects/projects.service.ts `findOne`              | member or admin; includes member count and the requesting role                                                                                                          | 2     |
| 64 (implemented) | Count open tasks per assignee | tasks/tasks.service.ts `countOpenByAssignee`        | member or admin; excludes Done; null counts unassigned                                                                                                                  | 3     |
| 65 (implemented) | Count tasks per assignee      | tasks/tasks.service.ts `countByAssignee`            | member or admin; every status, Cancelled only with `includeCancelled=true`; null counts unassigned; feeds the List and Board member filter so its counts match the rows |

### Contract 49: automatic progress

Precondition: `progress` is 0–100 and the status category is changing. Postcondition: returns the new progress. No data is changed by this function.

| New category | Result                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| TODO         | 0                                                                                                          |
| IN_PROGRESS  | 75 when the previous category is DONE or progress is 100 (rework); otherwise the higher of progress and 25 |
| DONE         | 100                                                                                                        |
| CANCELLED    | Unchanged                                                                                                  |

Undo sends the previous status and progress together through contract 41, so this function is not applied to an explicit progress value.

### UI and behavior specification

This is the complete product behavior for the redesign. Dates shown to users use the `Nov 13` format; working days are Monday to Friday with no holiday calendar, counting both end dates.

#### Design tokens

These are defined in the Tailwind theme (decision 28), in `frontend/src/styles/tokens.css`, which also holds the supporting neutrals, radii, shadows, and layout sizes. Fonts are IBM Plex Sans for the UI and IBM Plex Mono for formulas and IDs.

| Token                   | Value                                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Primary                 | `#0070C9`; tint `#EEF5FB`; border `#B9D3EA`                                                                      |
| Text, muted, faint      | `#333333`, `#737373`, `#A6ADB4`                                                                                  |
| Border, surface         | `#E6E6E6`, `#F5F7F9`                                                                                             |
| Status                  | To Do `#A6ADB4`, In Progress `#0070C9`, Done `#12A150`, Cancelled `#D92D3F`                                      |
| Status badge            | 4px radius; status color at 12% alpha as background, 50% alpha as border; text `#333333`                         |
| Success                 | text `#00733A`; background `#E5F6EC`; border `#B5E2C6`                                                           |
| Warning                 | text `#B54708`; background `#FFF4E5`                                                                             |
| Danger, overdue         | text `#B42318`; background `#FDF0F1`; border `#F6C9CE`; overdue date `#D92D3F`                                   |
| Toast                   | background `#1F2933`; action `#7CC4FA`                                                                           |
| Priority High, Low pill | Danger and Success colors; Medium has no pill                                                                    |
| Priority chart bars     | High `#C4320A`, Medium `#B54708`, Low `#00733A`                                                                  |
| Role badge              | Owner `#5B32A8` on `#F3EEFC`, border `#D9CBF2`; Manager Primary; Member `#4D5560` on `#F5F5F5`, border `#DDDDDD` |
| Avatar                  | `#0070C9` on `#E3ECF5`; unassigned is a dashed `#C5CCD3` circle showing `–`                                      |

#### Layout

- White top bar, 56px: logo and EPMS, project avatar and name, tabs (List, Board, Dashboard, Team, Settings). A notification icon is a v2 idea (decision 26).
- Left sidebar, 256px, collapsible to 64px: a My work link at the top (decision 20), then project cards with avatar, name, and member count; a New project card; the current user's name at the bottom, which opens the account menu (name, email, Settings, Log out).
- Bottom project bar, 40px, under the main content only: task date range with a calendar icon (`NO DATES` when empty), a wide PP bar, DG with a status-colored dot and a percent sign, SPI with a trend arrow (up when 1.00 or more, down otherwise), and PROY in a badge with a calendar icon.
- Every bottom bar item shows a white card tooltip on hover or focus, with a `help` cursor: a title, a description, and a formula when one applies. DG and SPI are green when on or ahead of plan and red when behind. The PROY tooltip adds "Later than the project due date." when that applies, and the badge turns red. The date range tooltip adds the full start and end dates.

| Item  | Tooltip title                    | Description                                               | Formula                                  |
| ----- | -------------------------------- | --------------------------------------------------------- | ---------------------------------------- |
| Dates | Project duration                 | From the earliest task start to the latest task due date. | —                                        |
| PP    | Weighted Progress (PP)           | Real progress, weighting each task by its duration.       | Σ (Progress × Duration) / Total Duration |
| DG    | Global Deviation (DG)            | % difference between actual and planned progress.         | Actual % − Planned %                     |
| SPI   | Schedule Performance Index (SPI) | Schedule efficiency. Above 1.00 means ahead of schedule.  | Earned Value (EV) / Planned Value (PV)   |
| PROY  | Projected End (PROY)             | Estimated finish date at the current pace.                | Today + (Remaining Work / SPI)           |

#### Tasks

- A task is shown as `#N` with no project key. Fields: title, assignee, status, priority, start, due, estimated hours, progress, description.
- Priority is Low, Medium, or High, default Medium. Lists and cards show only Low and High; the Task modal and dashboard show all three.
- List and Board share a toolbar: New task, search, and a searchable multi-select member filter that includes Unassigned, a "You" tag, and open-task counts.
- List columns: `#`, Task, Assignee, Status, Start, Due, Duration, Progress. Headers sort; the default is `#` ascending. There are no status filter tabs and no priority or estimate columns. Show cancelled is checked by default; cancelled tasks appear struck through and are hidden when it is unchecked. The table scrolls inside the page with a sticky header; its footer row has Create task on the left and the total count on the right. Progress bars are short (at most 60px), as thick as the bottom bar's, in status colors unless the project picked one bar color. The status picker is a menu card, not a native select: each status shows as its own tinted chip, the current one has a blue left bar, and Owners, Managers, and administrators get Manage statuses at the bottom, which opens Settings at Statuses. Create task adds a row inline: Enter adds, Esc cancels.
- Creating a task from the List or Board while exactly one member is selected in the member filter assigns it to that member; Unassigned or several selections leave it unassigned.
- Board card: `#N`, title, assignee, priority, due date, duration in working days. Progress is a status-colored bottom border whose length is the progress percentage. The column header has a colored dot, name, count, and add button.
- Clicking a List row or Board card opens the same Task modal. It autosaves and shows "All changes saved"; Esc closes it. The modal has title, assignee, status, priority, description, progress slider, start, due, duration, and estimate. Changing duration moves the due date; start defaults to today. Due before start shows "Due date must be on or after the start date."
- Any member cancels through the Status menu and sees Restore task on a cancelled task. Owners and Managers also see Delete with a confirmation: "Delete this task permanently? This can't be undone." Restoring returns the previous status.
- Members see a lock icon on locked fields. On their own task the banner reads "You're a Member. On tasks assigned to you, you can change the status and progress." On another task it reads "This task is assigned to [name]. As a Member you can view it, but not change it."
- Overdue means due before today and category not DONE or CANCELLED. Overdue dates are red.

#### Board drag and drop

Dragging starts after 5px. The card stays fully opaque while following the cursor, tilted 2 degrees with a shadow. The cursor is `grab` on hover and `grabbing` while dragging. The target column shows a dashed Primary border and tint. A move shows a toast with Undo for 4.5 seconds, for example "#3 moved to Done · progress set to 100%". Clicks immediately after a drag do not open the modal.

#### Statuses

- Each project starts with To Do (TODO), In Progress (IN_PROGRESS), Done (DONE), and Cancelled (CANCELLED) in the status colors. To Do is the default for new tasks.
- Settings › Task statuses manages name, color, category, active toggle, default, and order within a category. New statuses start as "New status", IN_PROGRESS, `#7A8794`, active.
- The default status must be active and cannot be cancelled or deleted. The last status in a category cannot be deleted, and To Do, In Progress, and Done each keep an active status. Deleting a status moves its tasks to the first status of the same category.
- Turned-off statuses are hidden from pickers; tasks using them keep them.
- The board has one column per non-cancelled status, ordered by category then Settings order. An inactive status keeps a column only while it holds tasks. The board scrolls horizontally when needed.

| Category    | Label       | Description                                                |
| ----------- | ----------- | ---------------------------------------------------------- |
| TODO        | Not started | Counts as backlog. Work on the task hasn't begun.          |
| IN_PROGRESS | In progress | Work is underway. Drives progress tracking.                |
| DONE        | Done        | Closes the task and sets progress to 100%.                 |
| CANCELLED   | Cancelled   | Stopped for good. Hidden from the board, kept for history. |

#### Settings

Settings opens only as a modal from the Settings tab, with no route, and autosaves with no Save button ("Changes save automatically"). Locked actions are visibly disabled.

- **Who sees project sections:** Project details, Preferences, and Task statuses appear only to Owners, Managers, and administrators, including on a Completed project so it can be reopened. Members see only the account sections, and Settings opens at Account for them.
- **Project details:** name (required, 120 limit with counter, "A project needs a name."), description (2,000 limit with counter), Active or Completed, optional due date with Clear. Completed hint: "Completed projects are read-only until set back to Active." A Completed project shows a read-only banner on every tab, with Set back to Active for Owners, Managers, and administrators.
- **Delete project:** Owner or administrator (contract 59). Warns that all tasks and history are permanently deleted. The user must type the exact project name; the action is irreversible and lands on the project list.
- **Preferences:** task progress bar color, either status colors or one project color (`#0070C9`, `#00733A`, `#6941C6`, `#C4320A`, `#333333`); applies to everyone on the project. Transfer ownership to a current member with confirmation; the old Owner becomes a Manager, and only the new Owner or an administrator can transfer it back.
- **Task statuses:** as above.
- **Account:** first and last name (decision 44), email (read-only, decision 40), member since, change password (current, new, confirm; at least 8 characters; "Passwords don't match."), Log out.
- **Projects & members:** project count, open tasks assigned to you, and each project with role and Leave. "Owners can't leave." Nobody can leave a Completed project until it is reopened. A Manage members link opens Team for Owners and Managers.
- **Preferences (account):** Language (English only for now) and Theme: White, "Crisp, bright and neutral."; Bone, "Warm off-white that softens glare."; Dark, "Soft charcoal for low-light work."; Deep Focus, "Quiet navy built for sustained concentration."; Sage, "Calm green neutrals for relaxed daytime focus." (decision 45).
- **Privacy:** "Show my email to project members." When off, teammates see only the name; Owners and Managers can still see it.
- **Users:** administrator only; an Administrator switch per user, off for your own row (decision 43). It replaces the role form on My work.

#### Team and invitations

- Members table: user (avatar, name, "You" tag, email), project role, open tasks, and a menu with Change project role and Remove from project. Search by name or email.
- Role descriptions: Owner, "Has full control, including deleting the project and transferring ownership." Manager, "Manages tasks, statuses, members, and settings." Member, "Works on assigned tasks and updates their status."
- Removal confirmation: "They'll lose access to [project]. [n] open task(s) assigned to them will become unassigned. Their account stays active." The Owner cannot be removed; transfer ownership first.
- Invite by one email with role Manager or Member. Errors: "Enter a valid email address, like name@example.com.", "This person is already a member of the project.", "An invitation is already pending for this email. Use the Invitations table."
- Invitations table: email, last link created, role, status (Pending or Cancelled), and actions. Regenerate shows "Regenerate in 0:45" during its cooldown; Cancel stops the link; a cancelled row offers Invite again.
- Accepting a link shows the project, inviter, and role. The page offers both ways in, with the invited email fixed: sign up with first name, last name, password, and confirmation, or sign in to join. Success: "You're in. You joined [project] as a [role]." Invalid link: "This invitation is no longer valid. It expired, was cancelled, or was replaced. Ask the person who invited you to send you a new invitation."

#### Sign-in and sign-up

- Sign-in: centered card on the surface color with logo, "Welcome back", "Sign in to continue", email, password with show and hide, Sign in, and a Sign up link.
- Sign-up: email, first name, last name, password, confirmation. "Password needs at least 8 characters." The submit button stays disabled until the form is valid.
- With no projects after sign-up: "Welcome to EPMS, [first name]", offering "Create a project" (you'll be the Owner) or "Join a team" (ask an owner for an invitation, with Copy my email).

#### Empty states

| Screen           | Title                     | Text                                                                                         | Action                   |
| ---------------- | ------------------------- | -------------------------------------------------------------------------------------------- | ------------------------ |
| No projects      | Create your first project | Projects hold your tasks, board and team. You'll be the Owner.                               | New project              |
| List, no tasks   | No tasks yet              | Add the first task for [project]. You can set dates, assignee and priority after.            | New task                 |
| List, no matches | No tasks match "[query]"  | Try another word or clear the filters.                                                       | Clear search and filters |
| Board column     | Nothing here yet          | Drop tasks here.                                                                             | Create task              |
| Dashboard        | Not enough data yet       | Health, progress and workload appear once tasks have start dates, due dates and an assignee. | Go to List               |
| Team, only you   | You're the only member    | Invite people with a link. They join as a Member or Manager.                                 | Invite user              |

#### Metrics

Metrics exclude cancelled tasks. Progress is the task's value, except that DONE always counts as 100.

| Metric            | Calculation                                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Duration (weight) | Working days from start to due; 1 when either date is missing or due is before start                                                                                                  |
| Task planned      | 0 with missing dates or before start; 1 from the due date on; otherwise working days from start through yesterday ÷ duration                                                          |
| PP (Actual %)     | Σ(Progress × Duration) ÷ Σ Duration, rounded to a whole number                                                                                                                        |
| Planned %         | Σ(Task planned × 100 × Duration) ÷ Σ Duration, rounded to a whole number                                                                                                              |
| DG                | PP − Planned %                                                                                                                                                                        |
| SPI               | PP ÷ Planned %, using the rounded values; 1 when Planned % is 0; shown to two decimals                                                                                                |
| PROY              | Span = working days from earliest start to latest due. Remaining = ⌈Span × (1 − PP ÷ 100) ÷ SPI⌉. Result = today plus Remaining working days. Empty when PP is 0 or dates are missing |
| Health            | 100 − max(0, Planned % − PP) − 10 × overdue tasks, clamped to 0–100                                                                                                                   |
| Health label      | 80 or more HEALTHY; 50 or more AT RISK; otherwise CRITICAL                                                                                                                            |
| Due in 7 days     | Open tasks due from today through 7 days ahead                                                                                                                                        |
| Unassigned        | Open tasks with no assignee                                                                                                                                                           |
| Workload          | Per person: open tasks, and Σ(Estimated hours × (1 − Progress ÷ 100)), rounded                                                                                                        |
| Needs attention   | Open tasks that are overdue, due within 7 days, or unassigned, ordered by due date                                                                                                    |

Calculation details:

- `GET /projects/:id/metrics?today=YYYY-MM-DD` returns `{ pp, planned, dg, spi, proy, health, startDate, endDate }`. `today` is optional, and any other format is rejected with 400. `spi` is rounded to two decimals, `proy` is a calendar date or null, and `startDate` and `endDate` are the bottom bar's task date range, or null unless both exist and are in order. Health label and the remaining metrics above arrive with the dashboard.
- Working days are Monday to Friday and count both end dates. A duration is at least 1, so a weekend-only task still counts. Today is the browser's calendar date, sent as `today`, so the bar agrees with the List about overdue tasks; without it, the server's date is used. It only changes what the caller is shown, so any valid date is accepted.
- With no tasks, or only cancelled ones: PP 0, Planned 0, DG 0, SPI 1, PROY null, Health 100. With no dates, every task weighs 1, Planned is 0, and PROY is null. With every task at 0%, SPI is 0 once work is planned and PROY is null.
- PROY uses the unrounded PP ÷ Planned % ratio, in whole-number arithmetic so that floating-point error cannot add a day.
- The same response adds the Dashboard's data: `hasEnoughData`, `healthLabel`, `overdue`, `dueIn7Days`, `unassigned`, `statusCounts`, `priorityCounts`, `workload`, `needsAttention`, and `updatedAt`. Workload uses names only, so no email privacy choice applies. With no estimated hours, a task counts as open with 0 hours left. A Needs attention row gives one reason, most urgent first: overdue, due within 7 days, then unassigned.
- For the fixture: durations 15, 8, 8, 5, 6, 5, 5 total 52. PP = 2,440 ÷ 52 = 47. Planned = 2,400 ÷ 52 = 46. Span = 25, Remaining = ⌈25 × 0.53 ÷ (47 ÷ 46)⌉ = 13, and 13 working days after 2026-11-01 is 2026-11-18. Health = 100 − 0 − 10 × 1 = 90.

"Open" means category TODO or IN_PROGRESS. The dashboard summary reads: "The project is [PP]% complete and [n]% ahead of plan, with [n] overdue tasks and [n] unassigned tasks." It uses "behind plan" or "on plan" as appropriate.

**Acceptance fixture** for 2026-11-01:

| #   | Task                           | Assignee        | Category    | Start      | Due        | Progress | Priority | Hours |
| --- | ------------------------------ | --------------- | ----------- | ---------- | ---------- | -------- | -------- | ----- |
| 1   | Inspect bearing pads on pier 3 | Javier Aguilar  | IN_PROGRESS | 2026-10-26 | 2026-11-13 | 60       | High     | 16    |
| 2   | Load-rating calculations       | Marco Gutiérrez | TODO        | 2026-11-09 | 2026-11-18 | 0        | Medium   | 12    |
| 3   | Deck core samples              | Areli Chacón    | DONE        | 2026-10-19 | 2026-10-28 | 100      | Medium   | 8     |
| 4   | Draft audit summary            | Unassigned      | TODO        | 2026-11-16 | 2026-11-20 | 0        | Low      | 6     |
| 5   | Check expansion joints         | Marco Gutiérrez | IN_PROGRESS | 2026-10-20 | 2026-10-27 | 40       | High     | 4     |
| 6   | Upload inspection photos       | Areli Chacón    | TODO        | 2026-11-04 | 2026-11-10 | 0        | Low      | 2     |
| 7   | Scour assessment at abutments  | Marco Gutiérrez | DONE        | 2026-10-19 | 2026-10-23 | 100      | High     | 6     |

Expected: PP 47, Planned 46, DG +1, SPI 1.02, PROY 2026-11-18, Health 90 (HEALTHY), 1 overdue, 1 unassigned, 0 due in 7 days.

The dashboard is the last phase and shows: health score with the progress bar and planned-today marker; KPIs (planned finish, deviation, SPI, overdue, due in 7 days, unassigned); status donut; workload; needs attention; open tasks by priority. Implement the bottom bar first.

#### Responsive behavior

Version 1 is designed and tested at 1280px or wider. Smaller screens must not break:

- Below 1024px: the sidebar becomes a slide-out drawer.
- Below 768px: List renders as stacked cards; Board shows one column per view with horizontal scroll; Task and Settings modals go full-screen; the bottom bar shows status, due date, and PP, with a tap to expand the rest.
- Touch: drag and drop uses a long press, and the Task modal's Status menu changes status.
- Minimum tap target is 44px.

## Reference basis

The final SDD defines eleven CRC classes and contracts 1–37. Requirement IDs are taken from the submitted SCM plan's traceability table. The separate SRS referenced by the SCM plan is not included in the archived Part 1 files.
