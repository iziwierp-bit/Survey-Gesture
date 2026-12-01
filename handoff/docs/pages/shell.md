# Menu, quick actions and shared parts

Code: `js/03-pages.js`, `js/09-shell.js`, `js/10-events.js`, `css/03-menu.css`, `css/04-page.css`,
`css/11-shell.css`.

## Side menu

| Group            | Pages                                    |
| ---------------- | ---------------------------------------- |
| Results          | Dashboard, Customers                     |
| Collect feedback | Survey flow, QR, Wheel of Fortune        |
| Stores           | Kiosks, Locations, Divisions             |
| Bottom           | Settings, Support tickets (placeholders) |

The active item carries the logo gradient as a marker. Below 900 px wide the menu becomes a drawer opened from
a menu button. The account block at the bottom shows the organization name and the role.

The page is chosen by the name after `#` in the address, so every page has its own link and the browser's Back
button works.

## Quick actions

Ctrl K (Command K on a Mac), or Search in the menu. Type to find a page, a location, a period, a tablet step
or an action. Arrow keys move, Enter chooses, Esc closes. Focus returns to where it was.

## Shared parts

- **Tooltip.** Anything not obvious explains itself on hover or keyboard focus: a short title and one sentence.
  The tooltip is built from text, never from HTML, because its words can come from labels an admin typed.
- **Toast.** A short message at the bottom for actions that are not connected in the prototype.
- **Main buttons.** The words change on hover to say what the click achieves, and the icon moves in a loop.
- **Sample data badge.** Every page that shows sample figures says so.
- **Reduced motion.** All movement is switched off or shortened when the visitor's system asks for it.

## Placeholders still to design

Settings, Support tickets, the QR Inbox and QR codes tabs, and the Wheel's People tab.
