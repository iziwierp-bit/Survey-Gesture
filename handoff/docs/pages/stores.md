# Locations, Divisions and Kiosks

Addresses: `#locations`, `#divisions`, `#kiosk`. Code: `js/07-stores.js`, `css/09-stores.css`, sections
`#p-locations`, `#p-divisions`, `#p-kiosk`.

A location is a branch or a city. A division is a part of a location: a store, a floor or a department. A
kiosk is one tablet, and it sits in one division.

## Locations

- The list with the results of each location. Clicking a row shows only that location on the dashboard.
- **Add location** asks for a name. The same name twice is refused. The system makes a three-letter code.

## Divisions

- Listed under their location, with their kiosks and the surveys finished this month.
- **Add division** asks for the location and a name. The same name twice in one location is refused.
- **Remove** is refused while the division still holds kiosks.

## Kiosks

One card for each tablet: location, division, status, machine code, how customers answer, surveys finished.

- **Add kiosk** asks for the location, the division, a name and how customers answer. The system then makes a
  machine code and a password.
- The password is shown once. The installer types the machine code and the password on the tablet's first
  screen. Until the tablet signs in, the kiosk shows "Waiting for the tablet".
- **Reset password** gives a new password, shown once.
- **Change mode** changes how customers answer on that tablet: touch and camera, only touch, only camera.

## Data they need

| Page      | Data                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------- |
| Locations | Each location with its results for the period, its kiosks and how many are online                  |
| Divisions | Each division with its location, its kiosks, and surveys finished this month                       |
| Kiosks    | Each kiosk with location, division, status, machine code, answer mode, surveys finished, last seen |

## Rules for the real build

- Store kiosk passwords hashed. Show a new password once and never again.
- A kiosk signs in with its machine code and password, and then acts only for its own organization.
- Open add forms close with Esc and give the focus back to the button that opened them.

## Not real in the prototype

What the admin adds lives only in the open page and has no answers yet. Codes and passwords are samples.
