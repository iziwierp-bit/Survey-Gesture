# Dashboard

Address: `#dashboard`. Code: `js/02-dashboard.js`, `css/05-dashboard.css`, section `#p-dashboard`.

## What it is for

The admin sees what customers told the tablets. Each card is the answers of one tablet step, and the small
label above a card title is the name of that step. Clicking the label opens the step in Survey flow.

## On the page

- A greeting, and one sentence that sums up the period.
- A sticky toolbar: period (this month, last 14 days, last 7 days), location (all, or one), notifications,
  export.
- "Needs attention": the few things worth acting on, most urgent first. Three show; the rest open on request.
- The tablet survey: how many customers reach each part.
- Reason for not buying, with the follow-up question of the chosen reason beside it.
- Emoji question: the share of Great and Good answers, and the same over time (a 3-day average).
- Visit type, gender and age.
- Mobile number: how many gave it, and how many ticked the offers box.
- Product question, written comments, and the locations ranked.

The lower sections open and close, and the page remembers which were open for this viewer.

## Data it needs

For the chosen period and location:

| Data                                                                                        | Used by                 |
| ------------------------------------------------------------------------------------------- | ----------------------- |
| Surveys started and finished, by day                                                        | Summary, chart, journey |
| Customers reaching each step                                                                | The tablet survey       |
| Count of each answer for each step                                                          | Every card              |
| Count of each reason code (`PRICE`, `QUALITY`, `CHOICE`, `BRAND`) and the follow-up answers | Reason and follow-up    |
| Mobile numbers given, consent ticks                                                         | Mobile number           |
| Returning customers recognised, product answers                                             | Product question        |
| Newest comments with location, time and emoji answer                                        | Written comment         |
| The same figures for each location                                                          | Locations ranking       |
| The previous period's figures                                                               | The change badges       |

## Rules

- Location figures add up to the total. The answers of a step add up to the customers who reached it.
- There is no walk-out count. Do not show a walk-out rate.
- Every non-obvious number has a tooltip with a short title and one sentence.
- The date shown in the prototype is fixed sample text.

## Not real in the prototype

Export, notifications and the language switch only show a message. All figures come from `D` in
`js/00-sample-data.js` and are worked out by `model()`.
