# Survey Gesture admin portal: design prototype

A clickable prototype of the redesigned organization (admin) portal for Survey Gesture, the touchless
customer-feedback kiosk. It shows how the new portal should look and behave. **It is not production code and it
is not connected to any server.** Every number in it is sample data.

Use it to see the design, try the interactions, and plan the real build.

## Open it

1. Download this repository (Code > Download ZIP) and unzip it, or clone it.
2. Open `index.html` in a browser.

There is nothing to install and no build step. The only thing loaded from the internet is the Manrope font from
Google Fonts.

It was checked in Chrome at these window sizes: 1440 x 720, 1440 x 660, 1280 x 720, 1024 x 720, 768 x 900,
390 x 844 and 320 x 640. Safari, Firefox and Edge have not been checked yet.

## What is in this repository

| File | What it is |
|---|---|
| `index.html` | The whole prototype: markup, styles, script and sample data in one file |
| `logo.png` | Survey Gesture logo, used in the side menu |
| `mark.png` | The hand mark alone, used on the tablet preview |

## Pages

The page is chosen by the name after `#` in the address, for example `index.html#survey-flow`.

| Menu group | Page | Address | Status |
|---|---|---|---|
| Results | Dashboard | `#dashboard` | Designed |
| Results | Customers | `#customers` | Placeholder, next in line |
| Collect feedback | Survey flow | `#survey-flow` | Designed, with a working tablet preview |
| Collect feedback | QR | `#qr` | Placeholder, next in line |
| Collect feedback | Wheel of Fortune | `#wheel` | Simple preview with sample prizes |
| Stores | Kiosks | `#kiosk` | Designed, the controls only show a message |
| Stores | Locations | `#locations` | Designed |
| Stores | Divisions | `#divisions` | Placeholder |
| Bottom of menu | Settings | `#portal-settings` | Placeholder |
| Bottom of menu | Support tickets | `#support` | Placeholder |

## What works

- **Dashboard filters.** Period and location change every number on the page. The numbers stay consistent:
  the locations add up to the total, and the answers of each step add up to the customers who reached it.
- **Quick actions.** Press Ctrl K (Command K on a Mac) or click Search in the menu. Type to find a page, a
  location, a tablet step or an action. Arrow keys, Enter and Esc work.
- **Folded details.** The lower dashboard sections open and close, and the page remembers which ones were open
  (browser `localStorage`, key `sg.ui`).
- **Survey flow.** Switch optional steps on or off, drag them into a new order, and edit a question and its
  answers. The tablet preview and the dashboard labels follow at once. Changes live only in the open page.
- **Tablet preview.** Play the survey like a customer in three modes: touch and gesture, touch only, gesture
  only. The screens follow the Figma page "Final UI Design".
- **Hover help.** Most numbers and labels explain themselves in a tooltip.

## What is not real

- **Data.** Sample figures for five locations and 48 days are stored inside the page (the `D` object in the
  script). "Sample Company", the product names and the customer comments are invented.
- **Buttons that send or save.** Export, Publish changes, Add kiosk and the language switch only show a short
  message.
- **Login, users and permissions.** There are none.
- **Arabic.** Not built yet. It comes after the English design is approved, and it needs a right-to-left layout.

## How to read `index.html`

The file is written compactly, for fast design changes: short names and long lines. Treat it as a reference for
design and behaviour, not as code to deploy.

- **Styles** are at the top. Colours, shadows and the glass look are CSS variables in the two `:root` rules.
  The font is Manrope.
- **Markup** has one `<section class="page" id="p-...">` per page.
- **Script**: `D` holds the sample data, `S` the current filters, and `model()` works out every dashboard number
  for the chosen period and location. Each dashboard part has its own `render...` function. The survey steps are
  in `FLOW.steps`. Text that an admin can type is escaped before it is shown.

## What the real build still needs

- An API for the data each page shows, and the rules for each number
- Login, user roles and permissions
- Saving: survey changes, kiosk set-up, exports
- Arabic with right-to-left layout
- Tests in the team's own stack, a security review, and checks in Safari, Firefox and Edge

## What comes next

The design is still being reviewed page by page. When it is approved, this repository gets the hand-off version:
readable code split into files, the design values as a JSON file, and a short guide for each page that lists the
data it needs.

## Ownership

This repository is shared for review by the Survey Gesture team. It is not open source.
