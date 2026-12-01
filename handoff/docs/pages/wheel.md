# Wheel of Fortune

Address: `#wheel`. Code: `js/06-wheel.js`, `css/08-wheel.css`, section `#p-wheel`.

## What it is for

A lucky draw among the client's customers. The admin sets it up in the portal. The wheel itself plays only on
the store tablet, which may be connected to a TV.

## On the page

Tabs: **Draw** (designed), **People** and **Winners** (placeholders).

The Draw tab has a step list on the left, a working store screen in the middle, and a note on the right.

| Group | Step | What the admin sets |
|---|---|---|
| The draw | Draw details | Name, day and time, licence number |
| The draw | People | Which sources are in: tablet answers, QR forms, the uploaded list |
| The draw | Prizes and winners | Each prize and how many winners it has. The last prize in the list is drawn first |
| The draw | Rules | Whether a person may win only once, and whether past winners may join |
| The store screen | Waiting screen | Shown before the draw is live |
| The store screen | Wheel | Sound on or off |
| The store screen | Winner announcement | The message in English and the Arabic line under it |
| The store screen | Winners board | Every prize with its winner, the top prize first |
| After the draw | Tell the winner | The winner gets a WhatsApp message with the prize, the store, their draw code and the last day to collect. The cashier scans the code |
| After the draw | Draw again | Off by default. A prize not collected in 7 days goes back on the wheel for a new spin |

## The store screen

- One tap starts the wheel. There is no hand gesture and no camera on this screen.
- The wheel turns for about 9 seconds. It carries no names. Names from the whole list roll through a frosted
  name window, fast at first and slower near the end, so nobody thinks only a few people are in the draw.
- It stops on the winner. The winner card shows a first name, one letter and the last four digits of the
  mobile number. Long first names are shortened.
- Confetti falls once when the card opens. A tick sounds for each name and a chime for the winner.

## Data it needs

- The saved draw, its prizes and its rules.
- The number of people in the draw from each source.
- For the store screen: a stream of display names from the whole list, and each winner as the server picks it.
- For People and Winners, when built: the entries, and the winners with prize and time.

## Rules for the real build

- **The server picks every winner** with a secure random pick, the same chance for each person. The prototype
  picks in the browser; that is for the preview only.
- Nobody can choose or change a winner, the admin included.
- Each mobile number is in the draw once.
- The full name, the full number and the draw code never appear on a screen.
- Save each pick with the list it was made from, so a result can be checked later.
- Any change to the people, the prizes or the rules starts a new test run in the preview.

## Not real in the prototype

The people are sample names. The sound is made in the browser with Web Audio, so there are no sound files.
Nothing is saved and no message is sent.
