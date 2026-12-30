# Liflow

One app for your life, made of modules. Finance comes first.

## Start it

You need [Node.js](https://nodejs.org) 22.12 or newer, and Docker for the local database.

```bash
npm install
npm run db:start
npm run dev
```

Before the first `npm run dev`, create `.env.local` with the two values from [Data](docs/data.md#private-values). Git ignores it.

Open http://localhost:3000 and log in with the [example person](docs/data.md#database-commands).

## Commands

| Command            | What it does                                |
| ------------------ | ------------------------------------------- |
| `npm run dev`      | Starts the app and reloads it as you change |
| `npm run check`    | Runs the same 6 checks as GitHub            |
| `npm run test:e2e` | Runs the browser tests                      |
| `npm run format`   | Fixes the format of every file              |
| `npm run build`    | Builds the app as it runs online            |
| `npm run start`    | Runs that build on the computer             |

The database has its own commands. They are in [Data](docs/data.md#database-commands).

## Read more

- [Architecture](docs/architecture.md): where each piece of code goes
- [Data](docs/data.md): tables, money rules and private values
- [Design](docs/design.md): the look and the pages
- [Workflow](docs/workflow.md): how a change gets made
