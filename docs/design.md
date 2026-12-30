# Design

Calm, modern and minimalist: a white page, thin lines, small corners and blue as the main colour. No boxes around content, except the login pages, which are a white card on light grey on a computer. Every page is designed for phone and computer.

## Pages

- **Computer:** a main sidebar that closes to icons when a module opens its own sidebar. The button Adicionar is in the main sidebar, and opens a window in the middle.
- **Phone:** a bottom bar. Inside a module it shows that module's pages and an arrow back. The + in the bar opens a window from the bottom.
- **Colours, text sizes and corners:** all in `src/app/globals.css`. Each module has its own colour there, for its lines and titles. Screens use only those.
- Only pages that already work are shown in the menus.
- Each page gets a final design with example data, and an OK, before it is built.

### What goes where

Each page answers one question. What doesn't answer it goes on another page.

| Page                 | Its question                                                 |
| -------------------- | ------------------------------------------------------------ |
| Início               | What about today? Never charts, budgets, history or settings |
| Finanças: Resumo     | How is my month going?                                       |
| Finanças: Movimentos | What did I spend?                                            |
| Finanças: Listas     | What do I want to buy?                                       |
| Finanças: Contas     | Where is my money?                                           |
| Conta                | What is mine here, and how do I take it with me?             |
| Finanças: Plano      | What repeats, and what are my limits?                        |
| Calendário           | What about the other days?                                   |
| Objetivos            | How are my goals and habits going?                           |
| The person's menu    | Account, modules on and off, and export                      |

## Components

- The same job is always done by the same component. A page places components and never restyles them.
- When a component can't do something, it gets a new option. There is no second copy.
- They are in `src/shared/components`, built on Base UI. A new one goes in this list and on the components page.

| Component       | Its job                                                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`        | Does something. Looks: main, soft, plain, outline. Sizes: medium (44 px), large (56 px). With an address, it opens a page                     |
| `ConfirmButton` | Does what can't be undone, after asking in a window                                                                                           |
| `TextField`     | One line of text, with its label, hint, error and a small link                                                                                |
| `SelectField`   | One choice from a list                                                                                                                        |
| `ChoiceField`   | One choice of two or three, all in sight                                                                                                      |
| `CheckboxField` | Something on or off                                                                                                                           |
| `MoneyField`    | An amount in euros. Reads `18,60` and gives 1860 cents                                                                                        |
| `FormError`     | What went wrong with a whole form, above its button                                                                                           |
| `TextLink`      | A link in words that opens a page                                                                                                             |
| `PageHeader`    | The title of a page, with its buttons at the end and a way back to the page it is inside of                                                   |
| `Card`          | A block of a page, with a line on top, plain or in a module's colour. Its title can open a page or have a total across from it                |
| `ListRow`       | One line of a list. With an address, the whole row opens a page. Can have an empty circle or a box to tick, a line that fills up, and buttons |
| `Figure`        | A number, what it means and what to compare it with                                                                                           |
| `MonthButtons`  | Go to the month before, the one after, or this one                                                                                            |
| `Dialog`        | A window over the page: from the bottom on a phone, centred on a computer                                                                     |
| `EmptyMessage`  | What a page or list shows while it has nothing in it, with or without a dashed box                                                            |
| `PageMessage`   | What a whole page says when it is missing, broken or offline                                                                                  |
| `MenuLink`      | One place in a menu: a row, only its icon, or in the bar of a phone                                                                           |
| `PersonMenu`    | The round initial of the person, which opens a small menu                                                                                     |
| `Icon`          | A small picture beside words                                                                                                                  |

To see them all in every state, run `npm run dev` and open http://localhost:3000/components after logging in. That page doesn't exist online.

## Texts

European Portuguese, short and plain, speaking to one person as "tu".
