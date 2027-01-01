# Architecture

Liflow has a **common space** (Home, calendar, goals, menus, settings) and **modules** (finance, fitness and health). Fitness and health share the folder `src/modules/body`, because they share one agreement.

## What may import what

- A module never imports another module.
- The common space reads modules. A module never imports the common space.
- Everything may import `src/shared`. `src/shared` imports none of the others.
- `src/platform` imports only `src/shared`.
- Nothing imports `src/app`.

The lint check enforces this. The rule is in `eslint-borders.mjs`.

Each module tells the app its name, colour, icon, pages, what it gives to Início, such as a plan to tick, and to the calendar, its files to save, its card on the page Conta, the pages a person turned off, what it asks in a window before it opens, and what it puts in the add window in one file, `src/modules/<module>/module.ts`. The type is in `src/shared/module.ts`. A new module is a new folder and one line in the module list, `src/features/shell/domain/modules.ts`. The menus and Início need nothing else. A person can turn it off, so its name is also in the check of `profiles.modules`, and its layout in `src/app` calls `requireModule`. The pages of the common space in the main menu are in `src/features/shell/domain/common-pages.ts`. Its texts, colour and page addresses go where the table below says.

## Where code goes

A folder is created only when it has something in it.

| I am writing                                     | It goes in                      |
| ------------------------------------------------ | ------------------------------- |
| A page address                                   | `src/app`                       |
| A finance feature                                | `src/modules/finance/<feature>` |
| A fitness or health feature                      | `src/modules/body/<feature>`    |
| A money rule several features use                | `src/modules/finance/shared`    |
| The common space, or something for the whole app | `src/features/<feature>`        |
| A connection to an outside service               | `src/platform`                  |
| A button, field or window                        | `src/shared/components`         |
| A colour, text size or corner                    | `src/app/globals.css`           |
| App texts, language and time zone                | `src/shared/i18n`               |
| Tables and database rules                        | `supabase/migrations`           |
| Browser tests                                    | `e2e`                           |
| Why something was decided                        | `docs/decisions`                |

Inside a feature only these names are used: `components`, `server` (reads), `actions` (saves), `domain` (rules without screens), `utils` and `types.ts`.

Code and folders are in English. A file in `src/app` stays thin: it shows a component from a feature or a module.

## Server

The app runs on Vercel, with login and data on Supabase. Use nothing that only works on Vercel, so the app can move.
