# Feature plans

Use `docs/plans/<feature-slug>.md` in the feature's own branch/worktree for non-trivial changes. Each parallel feature has its own plan; do not make a single global `plan.md` a shared coordination bottleneck. A worktree is a separate working directory for its branch.

Keep the plan lightweight and update its checkboxes as implementation progresses. Commit it to the feature branch when review, continuity or handoff would benefit. Small, straightforward changes do not require a separate plan.

At completion, remove the temporary plan before merge, or explicitly archive it in `docs/plans/archive/` when its history has lasting value. Move durable architectural decisions into ADRs and verified architecture changes into the architecture document. Do not store sensitive data, credentials or private details.

## Template

```markdown
# Feature name

## Goals
- ...

## Non-goals
- ...

## Steps
- [ ] Investigate and confirm assumptions
- [ ] Implement the agreed change
- [ ] Verify acceptance criteria and update documentation

## Acceptance criteria
- ...

## Verification evidence
- Commands/checks run and actual results; note anything not verified.

## Open questions
- ...
```
