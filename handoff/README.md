# Hand-off version

The same prototype as `index.html` in the repository root, split into files a developer can read.

**Nothing in the design changed.** This folder was made by cutting the single prototype file at its section
comments and formatting the result. It was then compared with the original in Chrome on all ten pages at
1440 x 720, 1024 x 720 and 390 x 844: the markup, the visible text and the position, size and style of every
visible element are the same.

It is still a prototype. Read it to learn the design and the behaviour, then build the real portal in your own
stack. It is not connected to a server, and every number in it is sample data.

## Open it

Open `handoff/index.html` in a browser. No install and no build step. Keep the folder together: the page loads
its styles from `css/` and its scripts from `js/`.

## What is in this folder

| Path | What it is |
|---|---|
| `index.html` | Markup only: the side menu and one `<section class="page" id="p-...">` for each page |
| `css/` | The styles, in eleven files |
| `js/` | The scripts, in twelve files |
| `design-tokens.json` | Colours, glass values, shadow, fonts, corner sizes and breakpoints |
| `docs/data-model.md` | The things the real system has to store, and how they relate |
| `docs/pages/` | One guide for each page: what it shows, the data it needs, what each action must do |
| `logo.png`, `mark.png` | The logo and the hand mark |

## Styles

The files load in number order, and the order matters: a later file may refine a rule from an earlier one.
Do not reorder them.

| File | Holds |
|---|---|
| `01-tokens.css` | The colour variables |
| `02-base.css` | Page defaults, the font |
| `03-menu.css` | The side menu |
| `04-page.css` | Page frame, cards, buttons, chips, form controls |
| `05-dashboard.css` | Dial, chart, key numbers, tables, lists, heat map, the cards built from the tablet flow |
| `06-survey-flow.css` | The step list and the tablet preview. QR and the wheel reuse these |
| `07-qr-form.css` | What the QR form adds: the phone preview |
| `08-wheel.css` | The Wheel of Fortune store screen |
| `09-stores.css` | Locations, Divisions, Kiosks |
| `10-customers.css` | Customers |
| `11-shell.css` | The frosted-glass look, the sticky toolbar, the main buttons, quick actions. It also sets the glass variables and the final card shadow |

## Scripts

Plain scripts, no modules and no framework. They share one global scope, so they must load in number order:
each file may use what an earlier file declared. `11-start.js` runs last and draws every page.

| File | Holds |
|---|---|
| `00-sample-data.js` | `D`, the sample data for the dashboard: five locations and 48 days |
| `01-core.js` | Small helpers, the icon set, the faces, tooltip texts, sample mixes for each tablet screen |
| `02-dashboard.js` | `model()` works out every dashboard number; one `render...` function for each card |
| `03-pages.js` | The page list, the menu, moving between pages |
| `04-survey-flow.js` | The step list and the working tablet preview |
| `05-qr-form.js` | The QR form builder and the working phone preview |
| `06-wheel.js` | The draw builder, the store screen, the spin, the sound |
| `07-stores.js` | Locations, divisions and kiosks, and their add forms |
| `08-customers.js` | The four ways to bring customers in, their panels, the list |
| `09-shell.js` | The main buttons and quick actions (Ctrl K) |
| `10-events.js` | Clicks and keys shared by all pages, the chart hover, the tooltip |
| `11-start.js` | Starts everything |

### Names used in the scripts

The prototype was written compactly, so many names are short. The split did not rename anything, so that it
could be proved identical to the original. These are the ones you meet most:

| Name | Meaning |
|---|---|
| `$`, `$$` | Find one element, find all elements |
| `D` | Sample data. `D.locs` locations, `D.R` and `D.S` daily series, `D.fb` comments, `D.devices` tablets |
| `L` | The locations list used by the pages |
| `S` | Dashboard filters: page, period (`win`), location (`loc`), chosen reason |
| `FLOW` | Survey flow: the steps, the tablet's current step, the answers given in the preview |
| `QRF` | QR form: the steps of both paths, the phone's current step |
| `WH` | Wheel of Fortune: the draw, the prizes, the rules, the state of the store screen |
| `WSRC` | Where the people in the draw come from, with the sample counts. Customers uses the same counts |
| `ST` | Stores: locations, divisions, kiosks, the open add form |
| `CU` | Customers: the open panel, the list filter, the search, the POS or ERP request |
| `IC`, `ic()` | The icons, and the function that draws one |
| `esc()` | Escapes text an admin typed before it is shown. Keep this rule in the real build |
| `go()`, `show()` | Change the page |
| `toast()` | The short message at the bottom |

In a step list, `g` is the group a step belongs to, `lock` means it cannot be switched off, `on` means it is
switched on, `n` is its name and `q` its question.

## Building the real portal from this

1. Read `docs/data-model.md`, then the guide of the page you are building.
2. Take colours and sizes from `design-tokens.json`.
3. Rebuild the page in your stack and compare it with this folder side by side at the sizes listed above.
4. Everything marked "sample" or "not connected" in a page guide needs a real endpoint.

The list of what the real build still needs (login, saving, the draw on the server, connectors, WhatsApp,
Arabic, tests and a security review) is in the README in the repository root.
