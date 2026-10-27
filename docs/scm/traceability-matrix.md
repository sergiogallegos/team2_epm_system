# Requirement traceability

Requirement IDs come from the final SCM plan's table. The separately referenced SRS was not in the provided final submission; verify these IDs against it before baseline approval. All paths are repository-relative. The full 37-contract mapping is in [contracts](../design/contracts.md).

| ID   | Scope                                 | SDD contracts | Code                                                                                     | Verification                                                                 | Planned baseline |
| ---- | ------------------------------------- | ------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------- |
| R1.1 | Registration, login, roles            | 1–11, 20      | backend/src/auth, backend/src/users, frontend/src/pages/LoginPage.tsx, DashboardPage.tsx | policy.service.spec.ts; system.e2e-spec.ts authentication/roles group        | BL2              |
| R2.1 | Create/edit/list projects; membership | 12–19, 29     | backend/src/projects; frontend/src/pages/ProjectPage.tsx, DashboardPage.tsx              | system.e2e-spec.ts projects group; rollback test                             | BL2              |
| R3.1 | Tasks, assignments, dates, statuses   | 21–28         | backend/src/tasks; frontend/src/components/TaskCard.tsx; ProjectPage.tsx                 | tasks.service.spec.ts; policy.service.spec.ts; system.e2e-spec.ts task group | BL2              |
| R4.1 | Own projects/tasks and status summary | 30–37         | backend/src/dashboard; frontend/src/pages/DashboardPage.tsx                              | system.e2e-spec.ts dashboard cases; browser screenshots                      | BL3              |

Baseline labels above are planned traceability targets, not tags or approvals created by this implementation. Database invariants supporting all rows live in `backend/db/1793059200000-initial-schema.ts`. CI verifies builds, style, unit tests, and HTTP/PostgreSQL cases. The local browser evidence is a separate system-level check.
