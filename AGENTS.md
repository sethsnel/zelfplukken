# AGENTS.md

The frontend is in `frontend/`; use its Astro configuration and package manifest rather than relying on generic starter-kit documentation.

## Repository context and workflow

- Read [current architecture](docs/architecture.md) and relevant local instructions before changing code. Check the actual code and manifests if documentation is outdated.
- For non-trivial features, create a short, feature-specific plan using [the planning convention](docs/plans/README.md) in the branch/worktree where the feature is implemented. Small, straightforward fixes do not need a separate plan.
- For consequential architectural choices, propose an [ADR](docs/adr/README.md). Only mark decisions Accepted after owner approval. Do not invent historical rationale.
- Keep documentation current when behavior, dependencies, interfaces, or architecture change. Record facts in architecture notes, lasting decisions in ADRs, and temporary implementation progress in feature plans.
- Use the existing package manager, follow the repository's verification instructions, and report checks actually run and any limitations. Never claim unexecuted tests passed.
- Do not commit credentials, private data, or production configuration values; verify changes using safe test data or fixtures. Avoid exposing sensitive information in plans and ADRs.
