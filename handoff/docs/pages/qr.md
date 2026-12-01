# QR

Address: `#qr`. Code: `js/05-qr-form.js`, `css/07-qr-form.css` (plus the shared step-list styles in
`css/06-survey-flow.css`), section `#p-qr`.

## What it is for

A form a customer opens on their own phone by scanning a QR code in the store. The client makes it with its
own questions. It is built like Survey flow: a step list, a live preview, and a note on what the system does.

## On the page

Tabs: **Form** (designed), **Inbox** and **QR codes** (placeholders).

The Form tab has the step list on the left, a working phone preview in the middle, and the note on the right.

## The two paths

The first step asks the customer to choose.

| Path      | Steps                                                                             | Ends with       |
| --------- | --------------------------------------------------------------------------------- | --------------- |
| Complaint | What it is about, what happened, name and mobile number                           | A ticket number |
| Feedback  | Emoji rating, the client's own questions, written comment, name and mobile number | A thank-you     |

The admin can switch optional steps off, edit questions and answers, and add own questions to the feedback
path. A feedback form keeps at least one question switched on. Feedback never uses complaint wording.

## Data it needs

- The saved form: both paths, each step with on or off, its question and its answers.
- For the Inbox, when built: submissions with path, answers, name, mobile number, the location and division of
  the QR code, and for a complaint its ticket number and status.
- For QR codes, when built: one code for each location or division, with a link and a printable image.

## What each action must do

- **Edit and publish:** as in Survey flow.
- **Customer sends a complaint:** save it, open a ticket marked with the location and division of the QR code,
  and show the customer the ticket number.
- **Customer sends feedback:** save it; the answers join the dashboard. No ticket is opened.
- The mobile number is checked as it is typed. A complaint sent without a number must not promise a call.
- A mobile number given here makes or updates a customer, with QR form as the source.

## Not real in the prototype

Nothing is sent. The ticket number is a sample. Inbox and QR codes are not designed yet.
