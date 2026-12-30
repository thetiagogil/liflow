# Liflow

One app for your life, made of modules. Finance comes first.

## Start it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The app needs no private values yet. [Data](docs/data.md#private-values) lists the files for them. Git ignores them all.

## Commands

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `npm run dev`    | Starts the app and reloads it as you change |
| `npm run check`  | Runs the same 6 checks as GitHub            |
| `npm run format` | Fixes the format of every file              |
| `npm run build`  | Builds the app as it runs online            |
| `npm run start`  | Runs that build on the computer             |

The database has its own commands. They are in [Data](docs/data.md#database-commands).

## Read more

- [Architecture](docs/architecture.md): where each piece of code goes
- [Data](docs/data.md): tables, money rules and private values
- [Design](docs/design.md): the look and the pages
- [Workflow](docs/workflow.md): how a change gets made
