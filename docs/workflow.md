# Workflow

1. **Issue.** Each piece of work is a GitHub issue with a `type:` and an `area:` label. Each phase is a milestone.
2. **Branch.** One issue, one branch, from an up-to-date `main`.
3. **Commits.** One line: `type(scope): message`, such as `feat(finance): add accounts`. Issue numbers go in a `Refs: #1` line below.
4. **Pull request.** Same style of title, one or two sentences on what changed, the issue, and how to try it. The owner reviews and merges.

## Checks

GitHub runs 6 checks on every pull request, one after the other: format, lint, types, unused code, unit tests and the build. Run them on the computer with `npm run check` before pushing. The lint check also stops imports that `docs/architecture.md` does not allow.

## Tests

Browser tests are in `e2e`. They open the built app on a phone and a computer size, with the local database. Run them with `npm run db:start` and then `npm run test:e2e` when a change touches a page. The first time, get the browser with `npx playwright install chromium`. GitHub doesn't run them. A test that writes uses `person` from `e2e/person.ts`, someone new who goes away after it.

Every bug fix adds a test that failed before the fix. Money rules are tested first.

## Online

The app runs on Vercel, in Paris like the database. `vercel.json` says where, and what is deployed.

- Only `main` is deployed by itself. Other branches and pull requests make no deployment.
- To see a branch online, make a preview by hand with `npx vercel`.
- Vercel needs two values, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. See `docs/data.md`.
- New tables go online with `npm run db:push`, and before the code that uses them. `npm run db:push -- --dry-run` shows what would go.
