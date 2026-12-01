# Survey Gesture admin portal: design prototype

A clickable prototype of the redesigned organization (admin) portal for Survey Gesture, the touchless
customer-feedback kiosk. It shows how the new portal should look and behave. **It is not production code and it
is not connected to any server.** Every number in it is sample data.

Use it to see the design, try the interactions, and plan the real build.

## Open it

1. Download this repository (Code > Download ZIP) and unzip it, or clone it.
2. Open `index.html` in a browser.

There is nothing to install and no build step. The only things loaded from the internet are two fonts from
Google Fonts: Manrope, and Aref Ruqaa for one Arabic line on the Wheel of Fortune.

It was checked in Chrome at these window sizes: 1440 x 720, 1280 x 720, 1024 x 720, 800 x 700, 390 x 844 and
320 x 640. Safari, Firefox and Edge have not been checked yet.

## What is in this repository

| File | What it is |
|---|---|
| `index.html` | The whole prototype: markup, styles, script and sample data in one file |
| `logo.png` | Survey Gesture logo, used in the side menu and on the tablet |
| `mark.png` | The hand mark alone, used on the tablet preview |
| `handoff/` | The same prototype split into readable files for developers, with the design values as JSON and a guide for each page. Start with `handoff/README.md` |

## Pages

The page is chosen by the name after `#` in the address, for example `index.html#wheel`.

| Menu group | Page | Address | Status |
|---|---|---|---|
| Results | Dashboard | `#dashboard` | Designed |
| Results | Customers | `#customers` | Designed. The four ways to bring customers in are explained, not connected |
| Collect feedback | Survey flow | `#survey-flow` | Designed, with a working tablet preview |
| Collect feedback | QR | `#qr` | Form builder designed, with a working phone preview. Inbox and QR codes tabs are placeholders |
| Collect feedback | Wheel of Fortune | `#wheel` | Draw builder designed, with a working store screen and sound. Winners tab designed. People tab is a placeholder |
| Stores | Kiosks | `#kiosk` | Designed. Adding a kiosk, changing its mode and resetting its password work on sample data |
| Stores | Locations | `#locations` | Designed. Adding a location works on sample data |
| Stores | Divisions | `#divisions` | Designed. Adding and removing a division work on sample data |
| Bottom of menu | Settings | `#portal-settings` | Placeholder |
| Bottom of menu | Support tickets | `#support` | Placeholder |

## How each page works

### Dashboard

Period and location change every number on the page. The numbers stay consistent: the locations add up to the
total, and the answers of each step add up to the customers who reached it. The lower sections open and close.

### Customers

One list of everyone the client can reach. Each mobile number is one customer.

- **Four ways to bring customers in**, shown as four tiles:
  1. *Tablets and QR forms.* Survey Gesture collects these by itself. Always on.
  2. *Upload a file.* Excel or CSV with name, mobile number and whether the customer agreed to offers. The
     system reads the file and shows what it found before anything is saved: rows read, customers added, and
     how many were left out as repeated numbers, wrong numbers or staff numbers.
  3. *POS or ERP.* The client names the system; the team sets the connection up with the client's IT team;
     customers then come in by themselves.
  4. *API.* An address, a key and the fields of a customer, for the client's own developers.
- A button on a tile opens a panel that walks through that way. In the prototype the file is a sample file, the
  request is not sent and the API key is a masked sample.
- **The list** can be narrowed by where the customer came from and searched by name. Mobile numbers are hidden.
- The total is the same number of people the Wheel of Fortune draws from.

To decide with the team: which POS and ERP systems get a ready connector, and the final shape of the API.

### Survey flow

The steps of the tablet survey in a list. Optional steps switch on and off and can be dragged into a new order;
a question and its answers can be edited. The tablet preview beside the list follows at once and can be played
like a customer in three modes: touch and camera, only touch, only camera.

### QR

A form a customer opens on their phone by scanning a QR code. It has two paths, Complaint and Feedback, each
with its own steps. The admin edits the steps in a list and tries the form on a phone preview. A complaint ends
with a ticket number; feedback ends with a thank-you.

### Wheel of Fortune

A lucky draw among the client's customers.

- **The draw** is set up in a step list: name, day and licence number; who is in it (tablet answers, QR forms,
  the uploaded list); the prizes and how many winners each has; the rules.
- **The store screen** plays on the tablet only. One tap starts the wheel. It turns for about 9 seconds while
  names from the whole list roll through a name window, then it stops on the winner. The winner card shows a
  first name, one letter and the last 4 digits of the mobile number. The full name, the full number and the
  winner's draw code are never shown.
- **The system picks every winner**, with the same chance for each person. Nobody, the admin included, can
  choose or change a winner. In the real build the pick must run on the server.
- **Sound** (a tick for each name, a chime for the winner) is made in the browser with Web Audio and can be
  switched off in the Wheel step.
- The message on the winner card and the Arabic line under it can be changed by the admin.
- **The Winners tab** lists the winners of the draw in the order the wheel picked them: first name and one
  letter, the last 4 digits of the mobile number, the prize, the time of the pick, whether the message was sent
  and whether the prize was collected. It is read only. In the prototype the rows come from the spins of the
  test run, and nothing is sent or collected.

### Locations, Divisions and Kiosks

A location is a branch or a city. A division is a part of a location: a store, a floor or a department. A
kiosk is one tablet, and it sits in one division.

- **Locations.** The list with results for each location. *Add location* asks for a name.
- **Divisions.** Listed under their location, with their kiosks and the surveys finished this month. *Add
  division* asks for the location and a name. The same name twice in one location is refused. A division that
  holds kiosks cannot be removed.
- **Kiosks.** One card for each tablet: location, division, status, machine code, how customers answer, surveys
  finished. *Add kiosk* asks for the location, the division, a name and how customers answer. The system then
  makes a machine code and a password. The password is shown once; the installer types both on the tablet's
  first screen. Until the tablet signs in, the kiosk shows as waiting. *Reset password* gives a new password,
  shown once. *Change mode* changes how customers answer on that tablet.

What the admin adds lives only in the open page and has no answers yet.

### Quick actions

Press Ctrl K (Command K on a Mac) or click Search in the menu. Type to find a page, a location, a tablet step
or an action. Arrow keys, Enter and Esc work.

## What is not real

- **Data.** Sample figures for five locations and 48 days are stored inside the page (the `D` object in the
  script). "Sample Company", the customers, the product names and the comments are invented.
- **Saving and sending.** Nothing is saved or sent. Export, Publish changes, file upload, the POS or ERP
  request, WhatsApp messages and the language switch only show a short message.
- **Codes and passwords.** Machine codes, kiosk passwords and the API key are samples.
- **The camera.** A click stands for a raised hand in the tablet preview.
- **Login, users and permissions.** There are none.
- **Arabic.** Not built yet, apart from one line on the winner card. It comes after the English design is
  approved, and it needs a right-to-left layout and a review by a native speaker.

## How to read `index.html`

The file is written compactly, for fast design changes: short names and long lines. Treat it as a reference for
design and behaviour, not as code to deploy.

- **Styles** are at the top. Colours, shadows and the glass look are CSS variables in the two `:root` rules.
  The font is Manrope.
- **Markup** has one `<section class="page" id="p-...">` per page.
- **Script.** `D` holds the sample data and `S` the dashboard filters; `model()` works out every dashboard
  number. Each page keeps what is chosen on it in one object: `FLOW` (survey flow), `QRF` (QR form), `WH`
  (Wheel of Fortune), `ST` (locations, divisions, kiosks) and `CU` (customers). Each part of a page has its own
  `render...` function. Text that an admin can type is escaped before it is shown.

## What the real build still needs

- An API for the data each page shows, and the rules for each number
- Login, user roles and permissions
- Saving: survey and QR form changes, draws and their winners, locations, divisions and kiosks
- The draw on the server: a secure random pick, saved with the list it was made from
- Connectors for the customer data: file import, the POS and ERP systems to support, and the API
- Sending messages by WhatsApp, with the customer's consent
- Arabic with right-to-left layout
- Tests in the team's own stack, a security review, and checks in Safari, Firefox and Edge

## The hand-off version

`handoff/` holds the same prototype as clean code: separate style and script files, formatted, with no long
lines. Open `handoff/index.html` and it runs. It also has `design-tokens.json` (colours, glass values, fonts,
corner sizes, breakpoints), a data model, a guide for each page that lists the data it needs and what each
action must do, and its own README that says how to run it, how to use it and how it was checked. The design
is unchanged: it was compared with `index.html` on every page.

`index.html` in the root stays the single-file version for a quick look. From now on the design changes in
`handoff/` first, and the single file is built from it.

## What comes next

Five parts are still placeholders: Settings, Support tickets, the QR Inbox and QR codes tabs, and the Wheel's
People tab. Arabic comes after the English design is approved.

## Ownership

This repository is shared for review by the Survey Gesture team. It is not open source.
