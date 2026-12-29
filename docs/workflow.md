# Workflow

1. **Issue.** Each piece of work is a GitHub issue with a `type:` and an `area:` label. Each phase is a milestone.
2. **Branch.** One issue, one branch, from an up-to-date `main`.
3. **Commits.** One line: `type(scope): message`, such as `feat(finance): add accounts`. Issue numbers go in a `Refs: #1` line below.
4. **Pull request.** Same style of title, one or two sentences on what changed, the issue, and how to try it. The owner reviews and merges.

Every bug fix adds a test that failed before the fix. Money rules are tested first.
