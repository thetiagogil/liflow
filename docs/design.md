# Design

Calm, modern and minimalist: a white page, thin lines, small corners and blue as the main colour. No boxes around content, except the login pages, which are a white card on light grey on a computer. Every page is designed for phone and computer.

## Pages

- **Computer:** a main sidebar that closes to icons when a module opens its own sidebar. Adding opens a window in the middle.
- **Phone:** a bottom bar. Inside a module it shows that module's pages and an arrow back.
- **Colours, text sizes and corners:** all in `src/app/globals.css`. Each module has its own colour there, for its lines and titles. Screens use only those.
- Only pages that already work are shown in the menus.
- Each page gets a final design with example data, and an OK, before it is built.

## Components

- The same job is always done by the same component. A page places components and never restyles them.
- When a component can't do something, it gets a new option. There is no second copy.
- They are in `src/shared/components`, built on Base UI. A new one goes in this list and on the components page.

| Component      | Its job                                                                        |
| -------------- | ------------------------------------------------------------------------------ |
| `Button`       | Does something. Looks: main, soft, plain. Sizes: medium (44 px), large (56 px) |
| `TextField`    | One line of text, with its label, hint, error and a small link                 |
| `MoneyField`   | An amount in euros. Reads `18,60` and gives 1860 cents                         |
| `FormError`    | What went wrong with a whole form, above its button                            |
| `TextLink`     | A link in words that opens a page                                              |
| `Card`         | A block of a page, with a line on top, plain or in a module's colour           |
| `ListRow`      | One line of a list. With an address, the whole row opens a page                |
| `Dialog`       | A window over the page: from the bottom on a phone, centred on a computer      |
| `EmptyMessage` | What a page or list shows while it has nothing in it                           |
| `Icon`         | A small picture beside words                                                   |

To see them all in every state, run `npm run dev` and open http://localhost:3000/components after logging in. That page doesn't exist online.

## Texts

European Portuguese, short and plain, speaking to one person as "tu".
