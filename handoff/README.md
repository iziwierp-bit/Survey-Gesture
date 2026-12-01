# Survey Gesture portal: front-end code

The approved portal design as clean files a developer can read, copy and run.

## Run it

Open `index.html` in a browser. There is nothing to install and nothing to build.

It also runs from any web server. Copy the folder as it is and keep `css/`, `js/`, `logo.png` and `mark.png`
next to `index.html`. To try that on your own computer:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

The page declares an empty tab icon (`<link rel="icon" href="data:," />`), so the browser asks the server for
nothing that is not in this folder. Put your own icon there.

## What it is, and what it is not

It is the front end: every page, style and interaction of the approved design, working with sample data.

It is not the finished system. It is not connected to a server, there is no login, nothing is saved or sent,
and every number is sample data. The two lists at the end of this file say what is not real and what the real
build still needs.

## What is in this folder

| Path                   | What it is                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `index.html`           | Markup only: the side menu and one `<section class="page" id="p-...">` for each page |
| `css/`                 | The styles, in eleven files                                                          |
| `js/`                  | The scripts, in twelve files                                                         |
| `design-tokens.json`   | Colours, glass values, shadow, fonts, corner sizes and breakpoints                   |
| `docs/data-model.md`   | The things the real system has to store, and how they relate                         |
| `docs/pages/`          | One guide for each page: what it shows, the data it needs, what each action must do  |
| `logo.png`, `mark.png` | The logo and the hand mark                                                           |
| `.prettierrc.json`     | The formatter setting this folder follows                                            |

## Styles

The files load in number order, and the order matters: a later file may refine a rule from an earlier one.
Do not reorder them.

| File                 | Holds                                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `01-tokens.css`      | The colour variables                                                                                                                    |
| `02-base.css`        | Page defaults, the font                                                                                                                 |
| `03-menu.css`        | The side menu                                                                                                                           |
| `04-page.css`        | Page frame, cards, buttons, chips, form controls                                                                                        |
| `05-dashboard.css`   | Dial, chart, key numbers, tables, lists, heat map, the cards built from the tablet flow                                                 |
| `06-survey-flow.css` | The step list and the tablet preview. QR and the wheel reuse these                                                                      |
| `07-qr-form.css`     | What the QR form adds: the phone preview                                                                                                |
| `08-wheel.css`       | The Wheel of Fortune store screen                                                                                                       |
| `09-stores.css`      | Locations, Divisions, Kiosks                                                                                                            |
| `10-customers.css`   | Customers                                                                                                                               |
| `11-shell.css`       | The frosted-glass look, the sticky toolbar, the main buttons, quick actions. It also sets the glass variables and the final card shadow |

## Scripts

Plain scripts in strict mode, no modules and no framework. They share one global scope, so they must load in
number order: each file may use what an earlier file declared. `11-start.js` runs last and draws every page.

| File                | Holds                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `00-sample-data.js` | `D`, the sample data for the dashboard: five locations and 48 days                         |
| `01-core.js`        | Small helpers, the icon set, the faces, tooltip texts, sample mixes for each tablet screen |
| `02-dashboard.js`   | `model()` works out every dashboard number; one `render...` function for each card         |
| `03-pages.js`       | The page list, the menu, moving between pages                                              |
| `04-survey-flow.js` | The step list and the working tablet preview                                               |
| `05-qr-form.js`     | The QR form builder and the working phone preview                                          |
| `06-wheel.js`       | The draw builder, the store screen, the spin, the sound                                    |
| `07-stores.js`      | Locations, divisions and kiosks, and their add forms                                       |
| `08-customers.js`   | The four ways to bring customers in, their panels, the list                                |
| `09-shell.js`       | The main buttons and quick actions (Ctrl K)                                                |
| `10-events.js`      | Clicks and keys shared by all pages, the chart hover, the tooltip                          |
| `11-start.js`       | Starts everything                                                                          |

### Names used in the scripts

The prototype was written compactly, so many names are short. Nothing was renamed, so that this folder could
be proved identical to the approved prototype. These are the names you meet most:

| Name             | Meaning                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `$`, `$$`        | Find one element, find all elements                                                                 |
| `D`              | Sample data. `D.locs` locations, `D.R` and `D.S` daily series, `D.fb` comments, `D.devices` tablets |
| `L`              | The locations list used by the pages                                                                |
| `S`              | Dashboard filters: page, period (`win`), location (`loc`), chosen reason                            |
| `FLOW`           | Survey flow: the steps, the tablet's current step, the answers given in the preview                 |
| `QRF`            | QR form: the steps of both paths, the phone's current step                                          |
| `WH`             | Wheel of Fortune: the draw, the prizes, the rules, the state of the store screen                    |
| `WSRC`           | Where the people in the draw come from, with the sample counts. Customers uses the same counts      |
| `ST`             | Stores: locations, divisions, kiosks, the open add form                                             |
| `CU`             | Customers: the open panel, the list filter, the search, the POS or ERP request                      |
| `IC`, `ic()`     | The icons, and the function that draws one                                                          |
| `esc()`          | Escapes text an admin typed before it is shown. Keep this rule in the real build                    |
| `go()`, `show()` | Change the page                                                                                     |
| `toast()`        | The short message at the bottom                                                                     |

In a step list, `g` is the group a step belongs to, `lock` means it cannot be switched off, `on` means it is
switched on, `n` is its name and `q` its question.

### How the code is written

- **Formatting.** Everything follows Prettier at a print width of 110 (`.prettierrc.json`).
  `npx prettier --check .` passes.
- **No leftovers.** The scripts have no unused and no undefined names (ESLint `no-unused-vars` and `no-undef`,
  with the twelve files checked as the one program they are).
- **Markup built in a script** is written as short pieces joined with `+`, cut in front of a tag, so one line
  holds one run of markup. Keep it as pieces. A string that runs over several lines would put line breaks
  between the elements, and those can show as gaps on the page.

## Using it in your own project

Two ways, and the choice is yours:

1. **Keep this front end.** Serve the folder from your server and replace the sample data with calls to your
   API. `js/00-sample-data.js` holds the dashboard sample. Each page guide in `docs/pages/` lists the data
   that page needs and what each action must do.
2. **Rebuild it in your framework.** Reuse `css/` as it is: the class names are the design system. Take the
   markup from `index.html` and from the `render...` functions, the colours and sizes from
   `design-tokens.json`, and compare your pages with this folder side by side at 1440 x 720, 1024 x 720 and
   390 x 844.

Either way, start with `docs/data-model.md`.

## How this folder was checked

- **Against the approved prototype.** The prototype is one compact file. This folder was made by cutting that
  file at its section comments and formatting the result. The two were compared in Chrome on all ten pages at
  1440 x 720, 1024 x 720 and 390 x 844: the markup, the visible text and the position, size and style of every
  visible element are the same. The only line added since is the empty tab icon in the head of `index.html`.
- **After cleaning.** Long lines were then cut and comments wrapped. Every script was compared with its
  version before cleaning, statement by statement: the same code and the same text. In the style sheets only
  comments changed. The one-file build made from this folder gives the same picture as the approved
  prototype on all ten pages and on the Wheel's Winners tab, at 1440 x 720 and 390 x 844: no pixel is off by
  more than one step in 255.
- **Behaviour.** 321 automated browser checks of the pages pass on this folder. The tests are kept with the
  design files.

## What is not real

- **Data.** Sample figures for five locations and 48 days. "Sample Company", the customers, the product names
  and the comments are invented.
- **Saving and sending.** Nothing is saved or sent. Export, Publish changes, file upload, the POS or ERP
  request, WhatsApp messages and the language switch only show a short message.
- **Codes and passwords.** Machine codes, kiosk passwords and the API key are samples.
- **The camera.** A click stands for a raised hand in the tablet preview.
- **Login, users and permissions.** There are none.
- **Arabic.** Not built yet, apart from one line on the winner card. It comes after the English design is
  approved, and it needs a right-to-left layout and a review by a native speaker.

## What the real build still needs

- An API for the data each page shows, and the rules for each number
- Login, user roles and permissions
- Saving: survey and QR form changes, draws and their winners, locations, divisions and kiosks
- The draw on the server: a secure random pick, saved with the list it was made from
- Connectors for the customer data: file import, the POS and ERP systems to support, and the API
- Sending messages by WhatsApp, with the customer's consent
- Arabic with right-to-left layout
- Tests in the team's own stack, a security review, and checks in Safari, Firefox and Edge
