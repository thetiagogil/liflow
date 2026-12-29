# Architecture

Liflow has a **common space** (Home, calendar, goals, menus, settings) and **modules** (finance first, body later).

## What may import what

- A module never imports another module.
- The common space reads modules. A module never imports the common space.
- Everything may import `src/shared` and the texts in `src/messages`. `src/shared` imports only the texts.
- `src/platform` imports only `src/shared` and the texts.
- Nothing imports `src/app`.

The lint check enforces this. The rule is in `eslint-borders.mjs`.

Each module tells the app its name, colour, pages and list for Home in one file, `src/modules/<module>/module.ts`. A new module is a new folder and one line in the module list.

## Where code goes

A folder is created only when it has something in it.

| I am writing                                     | It goes in                      |
| ------------------------------------------------ | ------------------------------- |
| A page address                                   | `src/app`                       |
| A finance feature                                | `src/modules/finance/<feature>` |
| A money rule several features use                | `src/modules/finance/shared`    |
| The common space, or something for the whole app | `src/features/<feature>`        |
| A connection to an outside service               | `src/platform`                  |
| A button, field or window                        | `src/shared/components`         |
| Language and time zone                           | `src/shared/i18n`               |
| App texts                                        | `src/messages`                  |
| Tables and database rules                        | `supabase/migrations`           |
| Browser tests                                    | `e2e`                           |
| Why something was decided                        | `docs/decisions`                |

Inside a feature only these names are used: `components`, `server` (reads), `actions` (saves), `domain` (rules without screens), `utils` and `types.ts`.

Code and folders are in English. A file in `src/app` stays thin: it shows a component from a feature or a module.

## Server

The app runs on Vercel, with login and data on Supabase. Use nothing that only works on Vercel, so the app can move.
