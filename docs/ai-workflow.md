# A small spec-driven workflow for AI assistance

Use this as an optional working method alongside Design by Contract. The course bridging technique remains DbC. Spec-driven work makes the requested behavior explicit before asking an AI assistant to change code; it does not remove the author's responsibility to understand and review the result.

1. Read the final SDD contract and open a GitHub issue. State the requirement ID, preconditions, postconditions, failure behavior, and affected files.
2. Write acceptance examples: one successful request, one rejected request, and the state that must remain unchanged on rejection.
3. Ask for one small implementation using the existing classes and stack. Include constraints such as no new framework, no unrelated refactor, and no invented requirements.
4. Read the diff yourself. Explain the code to a teammate. Check that permission rules are enforced on the server and errors leave state consistent.
5. Run `npm run check` and `npm run test:integration`. Test the browser scenario when UI changes.
6. Link tests and the contract in the PR. Disclose the assistance used and what you verified. A human teammate reviews the code before merging into main.

Example request:

> Implement SDD contract 26 for R3.1. Use TasksService, ProjectsService.isMember, and UsersService.findById. Require a management actor, an existing task and user, and membership in the task's project. On success update only assigneeId. On nonmembership return 400 and leave the prior assignee unchanged. Preserve the existing stack and styles. Include positive, negative, and no-write-on-failure tests. Do not change permissions or add endpoints.

For this initial implementation, AI assistance was used to inspect the supplied references, draft code and documentation, run tests, and fix observed failures. Team review and approval have not been represented as completed. Do not claim Test-first development: these tests were written during implementation rather than before every production change. Check the course's AI-use policy and record the actual team process in the final report.
