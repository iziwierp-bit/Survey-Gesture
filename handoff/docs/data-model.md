# Data model

What the real system has to store so the portal can show what the prototype shows. Field names are
suggestions; the meaning is what matters. Everything belongs to one organization (the client), and one client
must never see another client's data.

## How the things relate

```
Organization
 ├─ Location            a branch or a city
 │   └─ Division        a store, a floor or a department inside a location
 │       └─ Kiosk       one tablet
 ├─ Customer            one mobile number = one customer
 ├─ SurveyFlow          the tablet steps and their settings
 │   └─ SurveyResponse  one customer's run through the tablet
 ├─ QRForm              the phone form, with a complaint path and a feedback path
 │   └─ QRSubmission    one form sent; a complaint also opens a Ticket
 └─ Draw                one Wheel of Fortune draw
     ├─ Prize
     └─ Winner
```

## Location, Division, Kiosk

| Thing    | Fields                                                                                                                                                                                          |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Location | id, name, short code (three letters, unique in the organization)                                                                                                                                |
| Division | id, location, name (unique inside its location)                                                                                                                                                 |
| Kiosk    | id, division, name, machine code, password (stored hashed, shown once), answer mode (touch and camera, only touch, only camera), status (waiting for first sign-in, online, offline), last seen |

A division that still holds kiosks cannot be removed.

## Customer

| Field                          | Notes                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| id                             |                                                                                         |
| mobile                         | With the country code. The unique key: the same number is always the same customer      |
| name                           | May be empty for a tablet answer                                                        |
| source                         | tablet, QR form, uploaded file, POS or ERP, API. Keep the first source and the date     |
| agreed_to_offers               | True only if the customer ticked the box. Offers and WhatsApp messages go only to these |
| location                       | Where they were first seen, when known                                                  |
| visits, last_seen, last_answer | For the list                                                                            |
| last_purchase                  | Only when it comes from a POS, an ERP or the API                                        |

The portal never shows a full mobile number in a list: `05•• ••• 8174`.

## Survey flow and responses

A flow is an ordered list of steps. Each step has an id, a kind, whether it is switched on, whether it is
locked, its question, and its answers when it has any.

The steps in the prototype, in order: machine code, welcome, visit type, gender, age, mobile number, "AI picks
the questions", emoji question, reason for not buying, follow-up question, product question, written comment,
thank you. Visit type, gender and age can be switched off or reordered. The mobile number keeps its place.

A response stores: kiosk, time started and finished, the last step reached, the answer to each step, the
customer when a number was given, and the consent tick.

The reason for not buying is stored as a fixed code: `PRICE`, `QUALITY`, `CHOICE`, `BRAND`. The follow-up
question and the offer depend on it.

Everyone who uses the survey counts as a non-buyer captured. There is no walk-out count, so never show a
walk-out rate.

## QR form

One form with a start step and two paths.

- **Complaint:** what it is about, what happened, name and mobile number, then a ticket number.
- **Feedback:** emoji rating, the client's own questions, written comment, name and mobile number, then a
  thank-you. Feedback never uses complaint wording.

A submission stores: the QR code it came from (which gives the location and division), the path, the answers,
name, mobile number and the consent tick. A complaint opens a ticket with a number and a status.

## Draw (Wheel of Fortune)

| Thing  | Fields                                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Draw   | id, name, day and time, licence number, sources included (tablet answers, QR forms, uploaded list), rules, winner message in English and Arabic, status |
| Prize  | draw, name, number of winners, order                                                                                                                    |
| Entry  | draw, customer, private draw code                                                                                                                       |
| Winner | draw, prize, customer, time picked, the list snapshot the pick was made from                                                                            |

Rules that must hold in the real build:

- The server picks each winner with a secure random pick, the same chance for every person.
- Nobody can choose or change a winner, the admin included.
- Each mobile number is in a draw once and wins at most one prize.
- The store screen shows a first name, one letter and the last four digits only. The draw code is never shown
  on a screen; the winner gets it by WhatsApp.

## Dashboard numbers

The dashboard needs, for each location and each day: surveys started and finished, the answers to each step,
the count of each reason code, numbers given, consent ticks, and returning customers recognised. Every card is
one tablet step. Location figures must add up to the total, and the answers of a step must add up to the
customers who reached it.
