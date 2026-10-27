# Part 2 implementation report draft

This draft records the implementation prepared on 2026-10-27. Team review, final acceptance, actual sprint data, and retrospective statements must be completed by the team before submission.

## Project explanation

EPMS is a web application for engineering teams to manage projects, membership, task assignments, due dates, and progress. It provides fixed Admin, Project Manager, and Team Member roles and a personal dashboard. Optional Gantt, billing, chat, and file-management features are excluded.

## Solution design

The implementation follows the submitted React/NestJS/PostgreSQL/TypeORM architecture and CRC classes. Design by Contract was selected because the final Part 1 SDD already describes 37 operations with preconditions and postconditions. DTOs and guards enforce request conditions, services enforce business rules, and database constraints preserve invariants. The [design addendum](design/contracts.md) includes all mappings and a worked task-assignment example. It also records the user's Node 26.12.1 and main-branch decisions and the assumptions needed to make the SDD executable.

## Implementation

Controllers delegate to the named AuthService, UsersService, ProjectsService, TasksService, and DashboardService classes. Project creation and creator membership share a transaction. Tasks can reference only a membership in their own project. The dashboard composes read-only service queries. React pages use a shared HTTP client and a small reusable form component, with explicit loading/error/empty states. A migration defines named database constraints, and an environment-driven seed creates the initial administrator. CI runs formatting, lint, both builds, unit tests, and real PostgreSQL/HTTP tests.

## Reviews

The implementation was checked against the final submitted design, coding standards, and checklist criteria. [Review notes](review-notes.md) identify evidence, original checklist inconsistencies, and qualifications. This was AI-assisted self-review; it is not a completed team code review. Add actual reviewers, dates, PR links, checklist results, and the disposition of each finding here after independent review.

## Testing

The [test plan](testing/test-plan.md) follows the supplied template structure. Unit tests isolate permissions and membership assignment. Integration tests use actual migrations and PostgreSQL constraints, including rollback and unchanged-state cases. HTTP tests cover positive and rejected requests through the real application. Browser testing verified manager sign-in, project/task creation, task completion, and dashboard refresh. See [results and sample screenshots](testing/results.md) for precise executed checks and pending OS/team acceptance. Do not replace pending acceptance with a claim that every browser workflow was tested.

## Sprint retrospection

Complete this section together after the sprint. Do not submit these prompts as retrospective findings.

- What went well? Give a concrete example from the team's actual work.
- What needs improvement? Identify an observed coordination, design, review, or testing problem.
- What did the team learn? Explain one lesson each member can demonstrate in the source or tests.
- What are the next action items? Assign an owner and deadline to each agreed improvement.

Also reconcile planned versus actual hours in the course sprint schedule. Generated estimates are not historical monitoring data.
