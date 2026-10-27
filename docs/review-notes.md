# Implementation review notes

This is an AI-assisted self-review and a guide for the team's independent review, not evidence that a teammate has approved the code. The original checklists remain unchanged in `docs/reference/part1/`. Review against the final source diff and record the actual reviewer, date, PR, findings, and disposition.

## Design checklist findings

The four subsystems and eleven CRC classes are implemented under their submitted names. The complete contract register maps all 37 IDs to methods. Validation limits, optional dates/assignments, status values, two supporting routes, token-role lifetime, and pagination are explicit in the design addendum. The original review workbook has stale references to nine classes and pending dashboard contracts. Confirm the SRS IDs, since the separate SRS was not supplied. Node and branch conventions have been updated at the user's request; retain the originals as references.

## Code checklist coverage

| Original criterion                           | Evidence or review question                                                                                                  |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Does code do what it is supposed to?         | Contract register and positive/negative HTTP tests; independently repeat SYS01                                               |
| Can it be simplified?                        | One small feature module per subsystem; safe management-only user picker; no state library or extra UI framework             |
| Dynamic or hardcoded?                        | Data comes from PostgreSQL; fixed roles/statuses are designed constants; secrets come from ConfigService                     |
| Maintainable?                                | Thin controllers, service-owned rules, injected TypeORM repositories, typed DTOs                                             |
| Unexpected behavior?                         | Rejection tests, null/unknown-field checks, missing IDs, no-write-on-rejection                                               |
| Cases where it may fail?                     | DB connection loss and expired sessions produce errors; no immediate role-token revocation; public deployment not configured |
| Easy to read?                                | Named feature folders, public operation contract comments, Prettier; reviewer should assess long React render functions      |
| What can be adjusted?                        | DTO limits, role policy, UI components, migrations through reviewed changes                                                  |
| Appropriate structure?                       | Dashboard reads services, Tasks asks Projects for membership, feature modules export services                                |
| Language style?                              | Strict TypeScript, ESLint, formatter, typed return values; entity/decorator boilerplate is explicit                          |
| Well documented?                             | Setup, contribution instructions, contract register, test plan, and source comments                                          |
| Complexity?                                  | List queries are bounded; membership uses composite key; task list has assignee/due-date index                               |
| Complexity as inputs grow?                   | Summary scans a user's assignments; pagination limits response size; no load benchmark has been claimed                      |
| Validate input/authentication/authorization? | Global JWT guard, role guard, policy checks, DTO whitelist/forbid, SQL constraints                                           |
| Handle errors/invalid input?                 | HTTP exceptions; sanitized unexpected errors; React pending/error/success states                                             |
| Unit tests for rules/edge cases?             | Permission matrix and task assignment mocks; additional real-DB/HTTP coverage                                                |

The original code-checklist Summary tab counts only 13 items across four categories even though the review sheet contains 16, including Security, Error Handling, and Testing. Team reviewers must cover all 16; do not rely on that summary's percentage as proof of completion.

## Coding-standard qualifications

Tool versions and formatting follow the supplied standard except the explicitly requested Node update. The source uses TypeORM repositories directly, as the CRC cards describe; it does not add wrapper repository classes that merely forward calls. ESLint enforces core TypeScript rules, unused symbols, equality, maximum parameters, and hook rules; the standard's floating-promise, complexity, import-cycle, and function-length checks are not all configured yet. Review these manually. React render functions exceed the aspirational 40-line target because fields and markup are kept explicit. Avoid claiming full automated enforcement of the entire standard.

The user requested email dropdowns for membership, task assignment, and role changes. UUIDs are now internal. The directory is restricted to management and task options contain only project members. DTOs enforce external structural preconditions; internal callers are typed and must honor them. Bcrypt cost is 12, JWT lifetime is one hour, and the initial admin seed is idempotent. The optional Multer override is a compatible security patch for NestJS's transitive dependency, not an application upload feature.

## Observed defect and correction

The first integration run found that the project list's joined pagination used a database column name where TypeORM required its entity property. Two list tests failed with HTTP 500. The query now orders by `project.createdAt`; the complete suite passed afterward. This is actual test evidence, not a fabricated review finding.

## Human review record

Reviewer/date/PR: pending. CCB/DBA review links: pending. Accepted deviations: pending team review. No remote branch protection, PR approval, or baseline tag is asserted by this document.
