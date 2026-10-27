# Part 2 design and contracts

This implementation uses **Design by Contract (DbC)** as its CRC-to-code technique. The authority is the unchanged final [Part 1 SDD](../reference/part1/SDD_Team2_corrected.docx), particularly Sections 1.6 and 3.2–3.5. This addendum makes its conditions executable and records implementation choices. It does not claim PPP or Test-first were used. Writing tests after implementation is verification, not evidence of Test-first development.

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

Start with a CRC responsibility. Identify the input preconditions and resulting state promised by its SDD contract. Enforce structural conditions in DTOs and guards, business conditions in services, and durable invariants in database constraints. Verify postconditions using tests and returned state. A violated condition throws an explicit HTTP exception before a write; a multi-table operation uses a transaction.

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

- Contract 1: registration accepts validated email/password; the resulting user has a bcrypt hash and the fixed Team Member role. Safe projection prevents hashes from leaving the API. Duplicate email is guarded by a database unique constraint, including concurrent registration.
- Contract 16: saving a project and its creator membership is atomic. The integration test forces the membership insert to fail and verifies no orphan project remains.
- Contract 28: only management or the assigned member may update status. A transaction locks the task while checking its assignee, preventing authorization from racing with reassignment. Only TODO, IN_PROGRESS, and DONE are accepted.
- Contract 31: the returned summary has all three counts, including zeros, and covers every assigned task even when lists are paginated.

## Contract register

Numbers are the SDD's contract identifiers, not section numbers. Paths below are under `backend/src`. The HTTP/DB evidence is in `backend/test/system.e2e-spec.ts`; focused rule evidence is in the adjacent unit tests.

| ID  | SDD operation               | Implementation                                        | Enforced promise                           |
| --- | --------------------------- | ----------------------------------------------------- | ------------------------------------------ |
| 1   | Register user               | auth/auth.service.ts `register`                       | bcrypt, default member, safe response      |
| 2   | Authenticate user           | auth/auth.service.ts `login`                          | generic failure or one-hour signed JWT     |
| 3   | Validate token and role     | auth/auth.service.ts `validateToken`                  | signature, expiry, allowed role            |
| 4   | Register endpoint           | auth/auth.controller.ts `register`                    | validated input, 201                       |
| 5   | Login endpoint              | auth/auth.controller.ts `login`                       | validated input, 200                       |
| 6   | Current user endpoint       | auth/auth.controller.ts `getProfile`                  | verified identity only                     |
| 7   | Create user                 | users/users.service.ts `create`                       | unique email, safe projection              |
| 8   | Find user by email          | users/users.service.ts `findByEmail`                  | password hash selected only for login      |
| 9   | Find user by ID             | users/users.service.ts `findById`                     | safe profile or 404                        |
| 10  | Authenticate request        | auth/jwt-auth.guard.ts                                | protected by default, 401 on missing token |
| 11  | Authorize by role           | auth/roles.guard.ts                                   | role metadata, 403 on mismatch             |
| 12  | Create project endpoint     | projects/projects.controller.ts `createProject`       | management role, validated body            |
| 13  | Edit project endpoint       | projects/projects.controller.ts `updateProject`       | management role, valid UUID                |
| 14  | List projects endpoint      | projects/projects.controller.ts `getProjects`         | verified user's memberships                |
| 15  | Assign member endpoint      | projects/projects.controller.ts `addMember`           | management role, valid user UUID           |
| 16  | Create project              | projects/projects.service.ts `create`                 | project and creator membership atomic      |
| 17  | Edit project                | projects/projects.service.ts `update`                 | existing project, management actor         |
| 18  | List user projects          | projects/projects.service.ts `findAllForUser`         | membership-scoped paginated list           |
| 19  | Assign member               | projects/projects.service.ts `assignMember`           | existing user/project, no duplicate        |
| 20  | Assign role                 | users/users.service.ts `updateRole`                   | admin only, fixed enum, safe response      |
| 21  | Create task endpoint        | tasks/tasks.controller.ts `createTask`                | management, validated body                 |
| 22  | Assign task endpoint        | tasks/tasks.controller.ts `assignTask`                | management, target UUID                    |
| 23  | Due date endpoint           | tasks/tasks.controller.ts `setDueDate`                | management, calendar date                  |
| 24  | Status endpoint             | tasks/tasks.controller.ts `updateStatus`              | authenticated actor, allowed enum          |
| 25  | Create task                 | tasks/tasks.service.ts `create`                       | existing project, TODO, eligible assignee  |
| 26  | Assign task                 | tasks/tasks.service.ts `assign`                       | membership required, failure leaves state  |
| 27  | Set due date                | tasks/tasks.service.ts `setDueDate`                   | existing task, only due date updated       |
| 28  | Update task status          | tasks/tasks.service.ts `updateStatus`                 | management or assignee, row lock           |
| 29  | Check membership            | projects/projects.service.ts `isMember`               | true only for stored membership            |
| 30  | List assigned tasks         | tasks/tasks.service.ts `findAssignedTo`               | own tasks ordered by due date              |
| 31  | Count by status             | tasks/tasks.service.ts `countByStatus`                | all rows counted; missing statuses zero    |
| 32  | Dashboard projects endpoint | dashboard/dashboard.controller.ts `getMyProjects`     | request identity only                      |
| 33  | Dashboard tasks endpoint    | dashboard/dashboard.controller.ts `getMyTasks`        | request identity only                      |
| 34  | Dashboard summary endpoint  | dashboard/dashboard.controller.ts `getSummary`        | request identity only                      |
| 35  | My projects                 | dashboard/dashboard.service.ts `getMyProjects`        | delegates to ProjectsService               |
| 36  | My tasks                    | dashboard/dashboard.service.ts `getMyTasks`           | delegates to TasksService                  |
| 37  | My status summary           | dashboard/dashboard.service.ts `getTaskStatusSummary` | delegates to TasksService                  |

## Explicit decisions and clarifications

1. **Authorized updates:** Node 26.12.1 replaces the inconsistent Node 22/24 references. Feature branches target main; there is no develop branch. Sergio requested both on 2026-10-27. Preserve the original submitted documents and include these changes in the team's review record.
2. **Scope:** implement all four designed subsystems. Dashboard was planned for the second increment and is included here. Optional Gantt, chat, reporting enhancements, and integrations remain excluded.
3. **Validation detail:** names/titles contain non-whitespace characters and have at most 120 characters; descriptions have at most 2,000; email is normalized to lowercase and limited to 254; registration passwords have at least 8 characters and at most 72 UTF-8 bytes because bcrypt has that byte limit. These limits were not specified numerically in Part 1.
4. **Dates:** use PostgreSQL DATE and `YYYY-MM-DD` strings to avoid timezone shifts. Past dates remain valid; Part 1 does not forbid overdue work. Assignee and due date are optional at creation, following contract 25 even though the overview describes every task having both.
5. **Project status:** ACTIVE and COMPLETED make the SDD's unspecified project status flags concrete. Task statuses are the fixed three designed values; no sequential transition restriction is invented.
6. **Authorization:** the SDD allows management roles to edit projects/tasks without requiring ownership. The implementation preserves this. Personal lists are membership-filtered even for admins. Team Members update only their assigned tasks. The additional project-task read endpoint requires membership. Changing to owner-scoped management requires a reviewed design update.
7. **Role lifetime:** existing JWTs retain their original role until expiry, up to one hour. Users sign in again after a role change. Immediate revocation is not implemented because Part 1 explicitly trusts the token's role.
8. **Supporting adapters:** `PATCH /users/:id/role` exposes contract 20. `GET /projects/:projectId/tasks` supplies the project screen's task list. At the user's request, email dropdowns replace UUID entry. `GET /users` provides paginated safe profiles to Admin/Project Manager only. `GET /projects/:id/members` provides eligible assignees to management or members of that project. The API still receives UUIDs internally. No password hashes are exposed; no schema change is needed.
9. **API spelling/types:** `/tasks/:id/due-date` resolves the SDD's route containing a space. Typed `Actor` and `SafeUser` replace illustrative `any` signatures. Service mutations receive the actor to enforce permission before writes.
10. **Data:** schema changes use TypeORM migrations, never automatic synchronization. Named keys/checks and a composite assignment foreign key protect invariants. Project/membership creation is transactional. Duplicate memberships are idempotent.
11. **Lists:** bounded pagination adds optional `offset` and `limit` query parameters (default 0/50, maximum 100). Summary counts cover the full dataset.
12. **Local runtime:** HTTP is limited to loopback for local development; public deployment requires HTTPS. Tokens are in React memory and page refresh signs out. The seed creates only an initial admin and preserves existing accounts.

## Design review findings for the team

The source checklist contains stale notes saying there are nine CRC classes and that dashboard contracts are pending, although the final SDD includes eleven named CRC classes and contracts 32–37. Review the actual final SDD, not those stale notes. The SDD mixes generic preconditions with concrete algorithms; this addendum records the missing executable detail above. The separate SRS referenced by the SCM plan was not present in the final submission folder, so requirement IDs are taken from the SCM traceability table and need team confirmation against the SRS.
