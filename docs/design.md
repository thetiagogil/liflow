# Design

Simple, playful and clear: each page starts with a block of colour that holds its title or its one main number, and the rest is in cards with a thin border on a white page. Blue is the main colour. Inside a module, its own colour takes the place of the blue, also in buttons and windows. Finanças is green, Fitness is teal and Saúde is raspberry, which is not the red of what deletes or fails. Every page is designed for phone and computer.

- **Curves:** buttons and fields are pills, pictures and days are circles, and blocks and windows have large round corners.
- **Bold only for titles and big amounts:** buttons and amounts in a row are medium, and the rest is regular.
- **Playful, not childish:** a round font, bright colours, and yellow only for the dot of a line.
- **Each part in its own card:** a title on the light colour of the page, and rows with a thin line between them. One card is one thing. Several things of the same kind, such as goals, lists or accounts, are rows of one card, one below the other, so that they are easy to compare. A row shows only what matters at first sight, and the rest is on the page it opens. Different things, such as on Início, have a card each, side by side when there is room. Only a long table, such as Movimentos, has its groups in one card, with a coloured row for each. A card is never inside another card.
- **Close together:** cards are 20 px apart, and what is in a row stays near its title.
- **One large number** at most on a page, and only when it answers the page.
- **A module that has to ask first** does it in a short window over the page where the person is. Closing it changes nothing.
- **The phone shows less:** what is not needed at first sight is in a window that its row opens.

## Pages

- **One menu at a time:** Liflow's own menu, on light blue, or the menu of the open module, on that module's tint. On a phone the bar is white and the row on top has the colour of the page. They slide in the same place, and the page never moves. A module's menu starts with the way back to Liflow.
- **Computer:** the menu is a sidebar, with Adicionar and the person at the end. Adicionar opens a window in the middle.
- **Phone:** the menu is a bottom bar with at most four places, two on each side of the round +. The other pages, and the modules, are in a window that Mais opens. The way back is on top. The + opens a window from the bottom.
- **As wide as its content:** a page with a lot on it fills the width, in columns when there is room. A page with little on it, such as a list, is on a computer a narrow sheet in the middle, which ends where its content ends.
- **Alignment:** the coloured tops of all pages start at the same height, and what is on them starts on the same line as what is below. On a computer the coloured top is as wide as the cards, with 12 px around all of it. Titles side by side are level. Amounts and buttons end on the right edge.
- **Motion:** short and only where something changes place. None when the person asked their device for less.
- **Colours, text sizes and corners:** all in `src/app/globals.css`. Each module has its own colour there, for its coloured top, buttons and titles. Screens use only those.
- Only pages that already work are shown in the menus.
- Each page gets a final design with example data, and an OK, before it is built.

### What goes where

Each page answers one question. What doesn't answer it goes on another page.

| Page                  | Its question                                                 |
| --------------------- | ------------------------------------------------------------ |
| Início                | What about today? Never charts, budgets, history or settings |
| Finanças: Resumo      | How is my month going?                                       |
| Finanças: Movimentos  | What did I spend?                                            |
| Finanças: Listas      | What do I want to buy?                                       |
| Finanças: Contas      | Where is my money?                                           |
| Conta                 | What is mine here, and how do I take it with me?             |
| Finanças: Plano       | What repeats, and what are my limits?                        |
| Calendário            | What about the other days?                                   |
| Objetivos             | How far is each goal?                                        |
| Hábitos               | What did I do this week?                                     |
| Fitness: Hoje         | What do I log for this day?                                  |
| Fitness: Plano        | What do I do today, and in the rest of the week?             |
| Fitness: Editar plano | What do I want to do each week, and on which days?           |
| Fitness: Peso         | How is my weight going?                                      |
| Fitness: Comida       | What have I been eating?                                     |
| Fitness: Treinos      | How much am I training?                                      |
| Saúde: Hoje           | How did I sleep, and what hurts or did I take on this day?   |
| Saúde: Bem-estar      | How have I been feeling?                                     |
| Saúde: Consultas      | When is my next appointment, and when was the last?          |
| Saúde: Vacinas        | Which vaccines do I have, and when is the next dose?         |
| Módulos               | Which parts of the app do I use?                             |
| The person's menu     | Account, modules, and the way out                            |

## Components

- The same job is always done by the same component. A page places components and never restyles them.
- When a component can't do something, it gets a new option. There is no second copy.
- They are in `src/shared/components`, built on Base UI. A new one goes in this list and on the components page.

| Component       | Its job                                                                                                                                                                                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`        | Does something. Looks: main, soft, plain, and red, for what deletes for good: soft to ask, full for the yes. Sizes: medium (44 px), large (56 px), round (58 px, for the + of a phone). With an address, it opens a page. When several have the same words, it says which one to screen readers                |
| `ConfirmButton` | Does what can't be undone, after a red yes in a window. For a page: a window has its own red button, see `Dialog`                                                                                                                                                                                              |
| `Question`      | The words and the two buttons before something that can't be undone. Used by `Dialog` and `ConfirmButton`                                                                                                                                                                                                      |
| `TextField`     | One line of text, or more when it grows, with its label, hint, error and a small link. The label is above it, or beside it for a page filled in little by little. Can be read-only                                                                                                                             |
| `SelectField`   | One choice from a list                                                                                                                                                                                                                                                                                         |
| `ChoiceField`   | One choice of two to five, all in sight, as a line of words or as circles beside the label. Can go back to none, with a second tap on the chosen one                                                                                                                                                           |
| `CheckboxField` | Something on or off, or one of a list where several can be on. A few letters in a circle when they stand side by side. Can have a detail below its label. Grey when it can't be changed                                                                                                                        |
| `WeekdaysField` | The days of a week as circles, where several can be on                                                                                                                                                                                                                                                         |
| `MoneyField`    | An amount in euros. Reads `18,60` and gives 1860 cents                                                                                                                                                                                                                                                         |
| `Fields`        | Puts fields in pairs where there is room for their values, or one below the other. Short ones, such as a day and an hour, are also in pairs on a phone                                                                                                                                                         |
| `NoteField`     | A note, which takes more lines when it is long                                                                                                                                                                                                                                                                 |
| `FormError`     | What went wrong with a whole form, above its button                                                                                                                                                                                                                                                            |
| `FormActions`   | The end of a form: what went wrong and its buttons, always in sight in a window                                                                                                                                                                                                                                |
| `TextLink`      | A link in words that opens a page, or another site in a new tab                                                                                                                                                                                                                                                |
| `PageHeader`    | The coloured top of a page: its title or its main number, its buttons, a way back to the page it is inside of, how much of it is done, and room for figures, a week or a line. It also says when the page is a narrow one                                                                                      |
| `Card`          | A block of a page: a title and its content. White with a thin border, with the title on a light colour. It can open a page, have a total or be only for screen readers. Its buttons are at the end                                                                                                             |
| `CardPart`      | A group of rows in a long table, such as a day: a coloured row with a title and a total, and its content                                                                                                                                                                                                       |
| `Block`         | The white of a card without a title, such as for a table                                                                                                                                                                                                                                                       |
| `ColumnNames`   | The names of the columns, above every `ListRow` with columns                                                                                                                                                                                                                                                   |
| `ModuleLink`    | A row for a module: its picture and name in its own colour, and its number. Opens it                                                                                                                                                                                                                           |
| `ListRow`       | One line of a list. It can open a page or a window. Can have a circle for to do or done, a box to tick, a picture, columns, a line that fills up, a detail in red, a value in green, a button, something below it, and a few small things to tick, such as days, which are beside the title when there is room |
| `TickRow`       | One line of a list that is ticked when it is done. It saves by itself, and says when it fails. Grey when it can't be changed                                                                                                                                                                                   |
| `Figure`        | A number and what it means, on a coloured top. What to compare it with is below it, or in a window that it opens                                                                                                                                                                                               |
| `CardGrid`      | Blocks side by side: two, or a wide and a narrow column. Or one below the other                                                                                                                                                                                                                                |
| `Figures`       | Holds every `Figure` of a page, side by side while they fit                                                                                                                                                                                                                                                    |
| `Tile`          | A round picture on its own colour, to tell things apart                                                                                                                                                                                                                                                        |
| `ShareBar`      | How big each part of a whole is, in colours                                                                                                                                                                                                                                                                    |
| `LineChart`     | A soft line of numbers over days, on a coloured top. A finger, the mouse or the keyboard reads each day                                                                                                                                                                                                        |
| `MonthButtons`  | Go to the month before, the one after, or this one                                                                                                                                                                                                                                                             |
| `WeekBar`       | The name of a week between its arrows, on a coloured top                                                                                                                                                                                                                                                       |
| `TodayButton`   | Goes back to today, beside the title, when another week is open                                                                                                                                                                                                                                                |
| `WeekDays`      | A `WeekBar` and its seven days as circles, with a lighter one for days that have something                                                                                                                                                                                                                     |
| `Dialog`        | A window over the page: from the bottom on a phone, centred on a computer. Its title and its buttons stay in sight while the rest scrolls. With something to delete, it has a red button: one thing goes at once and can be undone, and for what takes a lot with it, a question takes the place of the form   |
| `Notices`       | Says that something was saved or deleted, with a button to undo it. One at a time, at the bottom. A form uses `useSaveWithUndo`, a delete uses `deleteWithNotice`, and what saves by itself uses `showSaved` or `saveWithNotice`                                                                               |
| `EmptyMessage`  | What a page or list shows while it has nothing in it, with or without a card around it                                                                                                                                                                                                                         |
| `PageMessage`   | What a whole page says when it is missing, broken or offline                                                                                                                                                                                                                                                   |
| `MenuList`      | Holds every `MenuLink` of a menu, with a shape that slides to the open one                                                                                                                                                                                                                                     |
| `MenuLink`      | One place in a menu: a row, in the bar of a phone, or in the window of what has no room in the bar                                                                                                                                                                                                             |
| `PersonMenu`    | The round initial of the person, which opens a small menu                                                                                                                                                                                                                                                      |
| `Icon`          | A small picture beside words, or the sign of another company                                                                                                                                                                                                                                                   |

To see them all in every state, run `npm run dev` and open http://localhost:3000/components after logging in. That page doesn't exist online.

## Texts

European Portuguese, short and plain, speaking to one person as "tu". Neutral and professional: buttons name the action ("Adicionar", "Guardar"), instructions use "Introduz" and "Adiciona", and errors say what failed and what to do. The app never speaks as a person ("Percebi", "Não conseguimos"). A date in a row of a list is short ("qua, 30 dez"), and a date in a title is in full.
