# Survey flow

Address: `#survey-flow`. Code: `js/04-survey-flow.js`, `css/06-survey-flow.css`, section `#p-survey-flow`.

## What it is for

The admin decides what the tablet asks, and tries it like a customer.

## On the page

Three columns on a laptop:

1. **The step list.** Every step of the tablet, in order. An optional step has a switch and can be dragged, or
   moved with the up and down buttons. Opening a step shows its question and answers for editing.
2. **The tablet preview.** A working tablet that follows the list at once. It can be played in three modes:
   touch and camera, only touch, only camera.
3. **What the system does.** A short note for the selected step.

## The steps

| Step                    | Can be switched off | Notes                                                                        |
| ----------------------- | ------------------- | ---------------------------------------------------------------------------- |
| Machine code            | No                  | Machine code and password, typed once for each tablet. Both come from Kiosks |
| Welcome                 | No                  | Raise a hand or tap to start                                                 |
| Visit type, Gender, Age | Yes                 | Can be reordered                                                             |
| Mobile number           | No                  | Fixed place. Consent tick. Can be skipped, and then no offer is sent         |
| AI picks the questions  | No                  | "Welcome back" for a returning customer, "Welcome" for a new one             |
| Emoji question          | Yes                 | Feeds the satisfaction score                                                 |
| Reason for not buying   | No                  | Stored as `PRICE`, `QUALITY`, `CHOICE` or `BRAND`                            |
| Follow-up question      | Yes                 | Changes with the reason                                                      |
| Product question        | Yes                 | Only for a returning customer the system recognises                          |
| Written comment         | Yes                 | Optional for the customer                                                    |
| Thank you               | No                  | Returns to Welcome after 5 seconds                                           |

## Data it needs

- The saved flow: the steps in order, each with on or off, its question and its answers.
- The follow-up question and answers for each reason code.
- For the product question: the returning customer's last product, with its name and picture.

## What each action must do

- **Edit, switch, reorder:** keep the change as a draft.
- **Publish:** send the draft to every tablet of the organization, and record who published and when.
- Text the admin types is escaped before it is shown, on the portal and on the tablet.

## The three answer modes

- Touch and camera: everything shows.
- Only touch: no hand icons and no hint.
- Only camera: no Back or Next.

## Not real in the prototype

Publishing only shows a message. A click stands for a raised hand. The camera is not used.
