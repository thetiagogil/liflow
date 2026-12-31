# Design

Calm, modern and clear: a white page on a softly coloured frame, with its content in light cards and blue as the main colour. Inside a module, its own colour takes the place of the blue, also in buttons and windows. Finanças is green and Corpo is teal. The login pages are a white card on light grey on a computer. Every page is designed for phone and computer.

## Pages

- **One menu at a time:** Liflow's own menu, on light blue, or the menu of the open module, on that module's tint. They slide in the same place, and the page never moves. A module's menu starts with the way back to Liflow.
- **Computer:** the menu is a sidebar, with Adicionar and the person at the end. Adicionar opens a window in the middle.
- **Phone:** the menu is a bottom bar, and the way back is on top. The + in the bar opens a window from the bottom.
- **Use the whole screen:** content fills the width, in columns when there is room.
- **Alignment:** pages of a menu start at the same height. Cards in a row end at the same height, with 16 px between them. Amounts and buttons end on the right edge.
- **Motion:** short and only where something changes place. None when the person asked their device for less.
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
| Corpo: Hoje          | What do I log for this day?                                  |
| Corpo: Peso          | How is my weight going?                                      |
| Corpo: Comida        | What have I been eating?                                     |
| Corpo: Treinos       | How much am I training?                                      |
| Corpo: Saúde         | How have I been feeling?                                     |
| The person's menu    | Account, modules on and off, and export                      |

## Components

- The same job is always done by the same component. A page places components and never restyles them.
- When a component can't do something, it gets a new option. There is no second copy.
- They are in `src/shared/components`, built on Base UI. A new one goes in this list and on the components page.

| Component       | Its job                                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`        | Does something. Looks: main, soft, plain, outline. Sizes: medium (44 px), large (56 px). With an address, it opens a page                                                                                          |
| `ConfirmButton` | Does what can't be undone, after asking in a window                                                                                                                                                                |
| `TextField`     | One line of text, with its label, hint, error and a small link                                                                                                                                                     |
| `SelectField`   | One choice from a list                                                                                                                                                                                             |
| `ChoiceField`   | One choice of two to five, all in sight                                                                                                                                                                            |
| `CheckboxField` | Something on or off, or one of a list where several can be on                                                                                                                                                      |
| `MoneyField`    | An amount in euros. Reads `18,60` and gives 1860 cents                                                                                                                                                             |
| `FormError`     | What went wrong with a whole form, above its button                                                                                                                                                                |
| `TextLink`      | A link in words that opens a page                                                                                                                                                                                  |
| `PageHeader`    | The title of a page, with its buttons at the end and a way back to the page it is inside of                                                                                                                        |
| `Card`          | A block of a page, on a soft background, plain or in a module's colour. Its title can open a page or have a total across from it. It can be filled with the colour, open a page as a whole, or stretch its content |
| `ListRow`       | One line of a list. With an address, the whole row opens a page. Can have a circle for to do or done, a box to tick, a picture, columns, a line that fills up, and buttons                                         |
| `Figure`        | A number, what it means and what to compare it with                                                                                                                                                                |
| `CardGrid`      | Cards side by side: two, or as many as fit                                                                                                                                                                         |
| `Figures`       | Holds every `Figure` of a page: two in a line on a phone, all in one on a computer                                                                                                                                 |
| `Tile`          | A small picture on its own colour, to tell things apart                                                                                                                                                            |
| `ShareBar`      | How big each part of a whole is, in colours                                                                                                                                                                        |
| `MonthButtons`  | Go to the month before, the one after, or this one                                                                                                                                                                 |
| `WeekButtons`   | Go to the week before, the one after, or back to today                                                                                                                                                             |
| `WeekDays`      | The seven days of a week in a line, with a check on the ones that have something                                                                                                                                   |
| `Dialog`        | A window over the page: from the bottom on a phone, centred on a computer                                                                                                                                          |
| `EmptyMessage`  | What a page or list shows while it has nothing in it, with or without a dashed box                                                                                                                                 |
| `PageMessage`   | What a whole page says when it is missing, broken or offline                                                                                                                                                       |
| `MenuList`      | Holds every `MenuLink` of a menu, with a shape that slides to the open one                                                                                                                                         |
| `MenuLink`      | One place in a menu: a row, or in the bar of a phone                                                                                                                                                               |
| `PersonMenu`    | The round initial of the person, which opens a small menu                                                                                                                                                          |
| `Icon`          | A small picture beside words                                                                                                                                                                                       |

To see them all in every state, run `npm run dev` and open http://localhost:3000/components after logging in. That page doesn't exist online.

## Texts

European Portuguese, short and plain, speaking to one person as "tu".
