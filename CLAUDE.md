# EPMS redesign

NestJS, TypeORM, and PostgreSQL backend with a React and Vite frontend. The UI is being redesigned. [docs/design/contracts.md](docs/design/contracts.md) is the authority: decisions 13–42, contracts 38–64, and the UI and behavior specification (tokens, layout, rules, metric formulas, copy).

## Process

- Do not commit or push. Make changes locally; the user reviews and commits. Branches are fine.
- All commit messages reference the redesign issue: `type(scope): description (#1)`.
- CCB and DBA reviews are skipped for now.
- Keep diffs minimal and follow `docs/reference/part1/Coding Standards Document.docx` and `CONTRIBUTING.md`.
- Each phase is a vertical slice and ends green on `npm run check` and `npm run test:integration`.

## Phases

Must-have:

1. Visual system, shell, routes, full name, sign-in and sign-up
2. Project roles and policy
3. Task fields, List, Task modal
4. Custom statuses, Settings modal, cancel and restore
5. Board, drag and drop, automatic progress, undo
6. Metrics endpoint and bottom bar

Stretch:

7. Team, invitations, accept-invite
8. Remaining Settings, transfer ownership, delete project
9. Dashboard (5d)

Phases 0 through 9 are complete. Update this line as phases finish.

## Key decisions

- **Roles:** the only global distinction is `users.is_admin`, also in the JWT (decision 43); everyone else's rights come from project roles. Project roles (OWNER, MANAGER, MEMBER) live on `project_members`, are read per request, and are enforced by the policy service; `@AdminOnly` covers only administrator routes. One Owner per project. ADMIN can override through direct URLs; personal lists stay membership-filtered.
- **Project creation:** any user can create a project and becomes its Owner.
- **Adding members:** through invitations. `POST /projects/:id/members` remains for contract 19 as an API-only route for global admins; Owners and Managers get 403. It takes a user ID only; no screen calls it, and none should.
- **Project status:** ACTIVE and COMPLETED only. Completed is read-only on the server: every project write returns 409 (decision 14), checked with `ProjectsService.requireWritable`, which any new write must call. Reopening with only `{ status: ACTIVE }` is the one write allowed.
- **Leaving:** Leave project is the only way to remove yourself; the Owner must transfer first.
- **Registering a taken email:** returning 409 is an accepted risk until email delivery exists (decision 38).
- **Custom statuses:** `tasks.status` is the category and `tasks.status_id` is the status. A composite foreign key on `(project_id, status_id, status)` with `ON UPDATE CASCADE` keeps them consistent.
- **Status rules:** To Do, In Progress, and Done each keep an active status. Deleting a status with tasks asks first.
- **Cancelling:** only through Cancel task and Restore task (Owner, Manager, admin). Pickers leave out cancelled statuses, and cancelled tasks stay out of personal lists and counts.
- **Selects:** use `frontend/src/components/common/Select.tsx`, never a bare `<select>`.
- **Loading data:** use `frontend/src/hooks/useLoad.ts` (wrap the load in `useCallback`) rather than a hand-written effect; it ignores stale replies and keeps current data on screen while reloading. Return a stable empty constant, not a fresh `[]`, while data is loading.
- **Automatic progress:** TODO 0; IN_PROGRESS 75 when coming from DONE or 100% (rework), otherwise at least 25; DONE 100; CANCELLED unchanged.
- **Task numbers:** a row-locked per-project counter; numbers are never reused.
- **Routes:** `/projects/:id/list|board|team|dashboard`. Settings is a modal with no route. `/` is a My work page. Users is an administrator-only Settings section.
- **Session:** the token stays in memory; signing in after a refresh returns to the same URL.
- **Member editing:** only the status and progress of their own tasks.
- **Invitations:** copy-link only. Acceptance requires the token and a matching email. Only a token hash is stored, and the public read never says whether an email has an account.
- **Metrics:** pure, unit-tested server functions with an injected clock, returned by one endpoint for the bottom bar and Dashboard.
- **Deferred:** task images, profile photos, email delivery, active sessions, forgot password, email verification, account deletion, language (themes are done, decision 45), privacy document links, a notification icon (v2 idea).
- **Styling:** Tailwind CSS v4 with the Vite plugin. Tokens live in the Tailwind theme (`frontend/src/styles/tokens.css`), so classes use names such as `bg-primary`, never raw hex. Backgrounds use `bg-card`, not `bg-white`, so themes (`frontend/src/styles/themes.css`) can change them. `style.css` holds only resets and fonts. `prettier-plugin-tailwindcss` orders classes, including inside `cx`. Extract a small component (see `frontend/src/components/common/`) when a class list gets long or repeats. Desktop-first at 1280px or wider, using `max-lg:` and `max-md:` for the documented responsive fallbacks.
