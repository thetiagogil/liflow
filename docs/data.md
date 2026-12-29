# Data

Everything is on Supabase. There is no database on the phone.

## Tables

- Everything that moves money is one row in `entries`. Splits, lists, repeats and imports point to it.
- Goals and habits belong to the whole app. Each can point to a module.
- A table is created in the phase that needs it, as an SQL file in `supabase/migrations`. Nobody changes tables by hand online.
- The same file says who may read and change the table. Every table shows a row only to its owner, with a test where a second user tries to get in.
- Changes are built and tested on the local database first, with made-up data. Then the same files go to the online project.

## Money rules

1. Money is stored in whole cents, never decimals.
2. An account's balance uses the full amount paid. Spending uses only your share.
3. A payback clears a debt and is never income. If someone else paid, only your share counts and no account changes.
4. Transfers and investment gains or losses are never income or expense.
5. When a split doesn't divide evenly, the extra cent is yours.
6. A save that touches several tables happens completely or not at all.

## Private values

| File            | Used by                             | In git |
| --------------- | ----------------------------------- | ------ |
| `.env.local`    | The app                             | no     |
| `.env.database` | Database commands in the terminal   | no     |
| `.env.example`  | People, to see the names. No values | yes    |

A name that starts with `NEXT_PUBLIC_` ends up in the page, so it never holds a secret.
