<!--
SYNC IMPACT REPORT
- Version: 0.0.0 → 1.0.0
- Added Sections:
  - Core Principles
  - Governance
- Modified Principles:
  - N/A (Initial Creation)
- Removed Sections:
  - SECTION_2_NAME
  - SECTION_3_NAME
- Template Updates:
  - ⏳ .specify/templates/plan-template.md (Pending Update)
  - ✅ .specify/templates/spec-template.md (No update needed)
  - ✅ .specify/templates/tasks-template.md (No update needed)
- TODOs:
  - Set initial adoption date for RATIFICATION_DATE.
-->
# Directus Constitution

## Core Principles

### I. Unified Monorepo Architecture
The Directus project is a full-stack TypeScript monorepo managed with pnpm workspaces. It consists of a core API (`api`), a user-facing App (`app`), a JavaScript SDK (`sdk`), and numerous supporting packages (`packages/*`). This unified structure promotes code sharing and consistency.

### II. Standardized Technology Stack
All development must adhere to the prescribed technology stack to ensure consistency and maintainability.
- **Primary Language:** TypeScript with strict type checking.
- **Backend:** Node.js and Express.
- **Frontend:** Vue.js.
- **Database Layer:** Knex.js, supporting PostgreSQL, MySQL, MS SQL, OracleDB, and SQLite.
- **Environment:** Node.js version 22 and PNPM version 10 or greater are strictly enforced.

### III. Enforced Development Workflow
A consistent workflow is mandatory for all contributions.
- **Code Style:** All code MUST be formatted using Prettier (`pnpm format`).
- **Linting:** All code MUST pass ESLint checks (`pnpm lint`).
- **Testing:** New features and bug fixes MUST be accompanied by tests using Vitest.
- **Branching:** All work must be done on feature branches (e.g., `feature/my-new-feature`).

### IV. Strict Commit and Versioning Standards
Automated versioning and changelog generation rely on strict adherence to the following rules.
- **Commit Messages:** All commit messages MUST follow the **Conventional Commits** specification.
- **Changesets:** Any user-facing change requires a changeset to be generated via `pnpm changeset`. This is non-negotiable.

### V. Modular and Extensible Design
The architecture prioritizes modularity and extensibility.
- **Decoupling:** Packages within the monorepo should be as decoupled as possible.
- **API Design:** Business logic must be encapsulated in service classes, which are then consumed by controllers.
- **Extensibility:** New functionality should be designed as modular extensions where possible.

## Governance
This Constitution is the single source of truth for project principles and supersedes all other practices. All code reviews and contributions must verify compliance with this document. Amendments require a formal proposal, review, and an approved migration plan.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): Set initial adoption date. | **Last Amended**: 2025-12-14