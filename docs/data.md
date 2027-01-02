# Data

Everything is on Supabase. There is no database on the phone.

## Tables

- Everything that moves money is one row in `entries`. Splits, lists, repeats and imports point to it.
- Goals and habits belong to the whole app. Each can point to a module.
- A table is created in the phase that needs it, as an SQL file in `supabase/migrations`. Nobody changes tables by hand online.
- The same file says who may read and change the table. Every table shows a row only to its owner, with a test where a second user tries to get in.
- Changes are built and tested on the local database first, with made-up data. Then the same files go to the online project.

| Table               | One row is                                                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`          | How the app is set up for a person, with the modules they use. One that is off is hidden, and keeps its data                                                                            |
| `accounts`          | A place a person keeps money in, with what it had at the start. It is archived, never deleted                                                                                           |
| `categories`        | What money was spent on or where it came from. Everyone starts with ten. It is hidden, never deleted                                                                                    |
| `entries`           | Money that came in, went out or moved between two accounts, and what an investment won or lost: kind, cents, day, account, the other account, category and note                         |
| `quiet_days`        | A day the person said they spent nothing                                                                                                                                                |
| `balance_checks`    | A day an account was compared with the real one, and what was missing                                                                                                                   |
| `people`            | A name someone shares with. They have no login. It is hidden, never deleted                                                                                                             |
| `splits`            | The part of an expense that belongs to another person. What is left is yours                                                                                                            |
| `lists`             | A list of things with a name, the gifts of a year, or a trip with its days and budget. Expenses point to their trip                                                                     |
| `list_items`        | One thing in a list: who it is for, the planned cost, and what it cost, which is its expense or an amount written by hand                                                               |
| `repeats`           | A payment or income that comes back: amount, account, category, how often and its next date. It saves nothing by itself                                                                 |
| `budgets`           | The most a person wants to spend in a category each month                                                                                                                               |
| `goals`             | Something to reach by a date: money, a number of something, or only done or not. Its amounts are in hundredths, which are cents for money. It belongs to the whole app or to one module |
| `goal_moves`        | What was added to a goal, or taken back. For money, no account changes                                                                                                                  |
| `habits`            | What a person wants to do some times every week, on any day. It belongs to the whole app or to one module                                                                               |
| `habit_ticks`       | A day a habit was done                                                                                                                                                                  |
| `health_agreements` | The yes of a person to keep their health data: the day, which text they read, what they want to log, and on which days                                                                  |
| `weights`           | What a person weighed on a day, in grams                                                                                                                                                |
| `nights`            | A night, on the day the person woke up: the two hours, and how rested from 1 to 5                                                                                                       |
| `meals`             | What was eaten at one meal of a day                                                                                                                                                     |
| `workouts`          | Something trained on a day, with its minutes                                                                                                                                            |
| `pains`             | Where it hurt on a day, from 0 to 10                                                                                                                                                    |
| `medicines`         | Something taken on a day, with its hour. It is a record, never advice                                                                                                                   |
| `plan_items`        | Something a person wants to do every week: the days, the minutes when it is a workout, and from when until when it counts                                                               |
| `plan_ticks`        | Something of the plan that was done on a day, with the workout it logged                                                                                                                |
| `appointments`      | A visit to a doctor, a dentist or a lab, still to come or past: the day, the hour, who it is with and where                                                                             |
| `vaccines`          | A vaccine that was taken on a day, and when the next dose is due                                                                                                                        |
| `assistant_keys`    | The key that lets an assistant use the health data of a person: its fingerprint, the day they agreed, which text they read, and what it may do besides reading                          |

The view `habit_weeks` counts the days of each habit in each week, from Monday to Sunday. Two views add up the entries, so no total is ever stored: `account_balances` (what each account has today) and `monthly_totals` (each month, by kind and category). Two functions search them: `find_entries` gives the rows that match, and `total_entries` their count and sums. The view `person_balances` has what each person owes. `trip_totals` and `trip_balances` have the same for each trip: what it cost, your share and in full, and who owes what in it. An entry is always saved with its split by the function `save_entry`. What is bought from a list is saved with its expense by `buy_list_item`, so it never counts twice. `confirm_repeat` saves the entry of a repeat and moves it to its next date, and `skip_repeat` only moves it. `unskip_repeat` moves it back, unless it moved again since then. `coming_repeats` gives every date still to come.

## Money rules

1. Money is stored in whole cents, never decimals.
2. An account's balance uses the full amount paid, and counts only until today. A movement with a later date waits for its day. Spending uses only your share.
3. A payback clears a debt and is never income. If someone else paid, only your share counts and no account changes. It covers the debts of its own trip, then the oldest ones, and what is left counts for the next debt. When the two are even, everything before is settled. `open_debts` holds this rule.
4. Transfers and investment gains or losses are never income or expense.
5. When a split doesn't divide evenly, the extra cent is yours.
6. A save that touches several tables happens completely or not at all.
7. "Livre este mês" is what came in this month and the repeating income still to come, less what was spent, the repeating payments still to pay and what was set aside for goals. It says how much still has to come in, and shows only in a month with some income.

## Health data

Everything in the modules Fitness and Saúde is health data, so the two share one agreement.

1. Nothing is saved before the person agrees. The database refuses it: every body table points to `health_agreements`.
2. The box is never ticked for them, and the rest of the app works without it.
3. Taking it back, on the page Conta, deletes the agreement, and all the health data goes with it.
4. When what they agree to changes, the text in `pt.json` changes together with `textVersion` in `src/modules/body/agreement/domain/agreement.ts`. Who agreed before is asked again on the page that needs it, and until then the database refuses only what is new.
5. Each person chooses what they log. What they turn off is hidden, not deleted.
6. Each thing has its own days of the week, or none. Início asks for it only on those, until it is logged. A day that passed is not asked again.
7. A change to the weekly plan counts from today, and the days before stay as they were. A workout that is ticked is logged with it, completely or not at all. A day still to come can't be ticked.
8. Only the last dose of each vaccine says when the next one is due.

## Undo

What is saved in a window or deleted can be taken back for a short time. The request names itself with the `undoId` of `createClient`, and the database keeps each row that it changes as it was, in the schema `undo`. `undo_change` puts all of them back or none, and never writes over something newer.

1. Only the last change of each person is kept, until the next one or until it is undone. After an hour it can't be undone. Nobody can read it.
2. Taking back the agreement to health data deletes it too, and so does deleting the account.
3. What has no undo asks first: the account, the agreement, an assistant, a goal, a habit and a whole list.
4. A new table gets the trigger `keep_change` in its own file. A database test fails without it.

## Assistant

An assistant outside the app, such as a chat, can use the body logs. It connects to `/mcp` with the key of one person, over the Model Context Protocol. The code is in `src/modules/body/assistant`.

1. Sharing is a second agreement, on the page Conta. When its text changes, `textVersion` in `domain/abilities.ts` goes up.
2. The key is shown once. The database keeps only its fingerprint, and one key for each person.
3. A key always reads. The person chooses if it can also add, change and delete, and starts with none.
4. The database checks the key and what it may do, in the functions `read_body_logs` and `write_body_logs`. No other table or function opens with a key, and the app needs no secret value for it.
5. Adding never writes over a log. Several logs are written completely or not at all.
6. Deleting the key, or taking back the agreement to health data, stops it at once.
7. A key or a log is never written to the logs of the server.

## Database commands

They need Docker, for example OrbStack. The local database uses the ports 54720 to 54724, so it runs beside other projects.

| Command               | What it does                                                         |
| --------------------- | -------------------------------------------------------------------- |
| `npm run db:start`    | Starts the local database. The first time, it builds it too          |
| `npm run db:stop`     | Stops it and keeps its data                                          |
| `npm run db:status`   | Shows its addresses                                                  |
| `npm run db:new name` | Creates an empty SQL file for a change                               |
| `npm run db:reset`    | Builds the local database again from zero, with the example data     |
| `npm run db:test`     | Runs the database tests in `supabase/tests`                          |
| `npm run db:types`    | Writes the TypeScript types from the local database                  |
| `npm run db:push`     | Sends the new SQL files to the online project. Asks before it starts |

To look at the tables, open http://localhost:54723. Emails the app sends open at http://localhost:54724 and never leave the computer.

A person can take everything out and delete the account. `export_account` finds the tables by itself. `delete_account` deletes the login, and every table follows it. So a new table needs `owner_id` with `on delete cascade`, and a row in `supabase/tests/account.test.sql`, which fails without it.

The example people are `ana@example.com` and `rui@example.com`, both with the password `liflow-local`. They exist only on the computer. On the development server, the login page has a list that fills in the form with one of them. Ana has made-up examples of everything, and Rui has nothing, to see the empty pages. The browser tests make their own people and delete them.

After changing the database, run `db:reset`, `db:test` and `db:types`.

### Send it to the online project

Once per computer, log in with `npx supabase login` and choose the project with `npx supabase link`.

1. See what would be sent: `npm run db:push -- --dry-run`.
2. Send it: `npm run db:push`. The example data stays on the computer.

A file that was already sent never changes. A fix is a new file.

## Login

People log in with an email and a password. New accounts are closed. `src/proxy.ts` sends everyone without a session to the login page, and the database rules protect the data itself.

`supabase/config.jsonc` has the login settings of the local database only. The online project has the same ones, set by hand in the Supabase dashboard:

- New sign-ups are off.
- A password has at least 8 characters.
- The app's address, and its `/new-password` page as an allowed redirect.

## Private values

Git ignores every file that starts with `.env`.

| File                | What it holds                                                              |
| ------------------- | -------------------------------------------------------------------------- |
| `.env.local`        | The app's values for the local database                                    |
| `.env.local.hosted` | The same values for the online Supabase. Next.js doesn't read it by itself |
| `.env.database`     | `SUPABASE_DB_PASSWORD`, only for database commands in the terminal         |

The app's values are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. For the local database, `npm run db:status` shows both: the project URL and the publishable key.

A name that starts with `NEXT_PUBLIC_` ends up in the page, so it never holds a secret.
