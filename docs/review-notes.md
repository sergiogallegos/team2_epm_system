# Implementation notes

This document describes the implementation's validation mechanisms, coding conventions, and differences from the Part 1 references.

## Design alignment

The source implements the four subsystems and eleven CRC classes in the final SDD. The [contract register](design/contracts.md) maps all 37 contract IDs to methods. It defines input limits, optional assignees and dates, project statuses, supporting list endpoints, token lifetime, and pagination.

The application uses Node 26.12.1 and main as its integration branch. The original Part 1 documents are preserved in `docs/reference/part1/`.

## Implementation checks

| Area                | Mechanism                                                                     |
| ------------------- | ----------------------------------------------------------------------------- |
| Functional behavior | Contract mapping and positive/negative HTTP cases                             |
| Structure           | Feature modules, thin controllers, service-owned rules, injected repositories |
| Input validation    | DTO whitelist, unknown-field rejection, UUID/date/status validation           |
| Authentication      | Global JWT guard, signature verification, expiration checks                   |
| Authorization       | Role guard and service policy checks before writes                            |
| Membership          | Unique project/user key and project-scoped task assignment                    |
| Persistence         | Named foreign keys/checks, atomic project creation, rollback tests            |
| Error handling      | Explicit HTTP exceptions and sanitized unexpected errors                      |
| User interface      | Email dropdowns and loading/error/success/empty states                        |
| Data exposure       | Safe user projections without password hashes                                 |
| Query size          | Bounded list pages and indexed membership/assignee columns                    |
| Documentation       | Setup, contribution workflow, contract register, and test plan                |

## Coding conventions

Strict TypeScript, ESLint, and Prettier provide automated checks. ESLint covers core TypeScript rules, unused symbols, equality, maximum parameters, and React hook rules. Floating-promise, complexity, and import-cycle checks are not configured. ESLint enforces the 40-line function limit on frontend code, except for tests and four older files awaiting redesign, which are listed in `eslint.config.mjs`. Backend function length is checked in review.

Services use injected TypeORM repositories directly, consistent with the CRC cards. Bcrypt uses cost 12. JWT lifetime is one hour. The administrator seed is idempotent. Multer 2.5.0 is a transitive dependency override for the NestJS platform adapter's security patch; the application does not implement uploads.

## Reference-document differences

The final SDD contains eleven CRC classes and contracts 32–37 for the dashboard. Some notes in the submitted design checklist still refer to nine classes and an incomplete dashboard design.

The submitted code checklist contains 16 criteria, while its Summary tab counts 13 across four categories. Security, Error Handling, and Testing are present in the review sheet but omitted from that summary count.

Requirement IDs in the repository traceability matrix come from the submitted SCM plan. The separate SRS referenced by that plan is not included in the archived submission files.

## Corrected defect

The initial integration run found two project-list failures caused by a database column name used in TypeORM's joined pagination ordering. The query uses the entity property `project.createdAt`; the subsequent regression run passed.
