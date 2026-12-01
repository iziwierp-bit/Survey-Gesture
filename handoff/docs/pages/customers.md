# Customers

Address: `#customers`. Code: `js/08-customers.js`, `css/10-customers.css`, section `#p-customers`.

## What it is for

One list of everyone the client can reach, and the four ways to bring customers into it. Each mobile number is
one customer, however many ways they arrive.

## On the page

**Where do your customers come from?** Four tiles, each with a status chip and a count:

| Tile                 | Status in the prototype                            | Button                        |
| -------------------- | -------------------------------------------------- | ----------------------------- |
| Tablets and QR forms | On, always                                         | None                          |
| Upload a file        | Uploaded                                           | Upload a file                 |
| POS or ERP           | Not connected, then "Being set up" after a request | Connect, then See the request |
| API                  | Not connected                                      | Open the API details          |

A button opens a panel under the tiles that walks through that way. Esc or the close button shuts it and gives
the focus back to the button that opened it.

**Who are they?** A table: customer, mobile (hidden except the last four digits), came from, location, visits,
last seen, offers by WhatsApp (yes or no), last answer. It can be narrowed by source (All, Tablet, QR form,
Your file) and searched by name.

## Data it needs

- For each source: whether it is connected, and how many customers it has brought.
- The customer list, paged, with a source filter and a name search done on the server. Fields are in
  `docs/data-model.md` under Customer.
- The total. It must be the same number of people the Wheel of Fortune draws from.

## What each action must do

**Upload a file**

1. Accept Excel or CSV with name, mobile number and "agreed to offers".
2. Read the file and show what was found before anything is saved: rows read, customers to add, and how many
   were left out as repeated numbers, wrong numbers or staff numbers.
3. Save only after the admin confirms.

**POS or ERP**

1. The admin picks the kind of system (POS, ERP, online store, another system) and names it.
2. A request goes to the Survey Gesture team, who set the connection up with the client's IT team.
3. The tile shows "Being set up" until customers start arriving, then its count.
4. Fields brought for each customer: name, mobile number, agreed to offers, last purchase.

**API**

- Show the address, the fields (`name`, `mobile` with the country code, `agreed_to_offers`, last purchase) and
  an API key. A real key is made when the system is live and is shown once.

## Rules

- The mobile number is the key. A number that already exists updates that customer and is not added twice.
- Never show a full mobile number in the list.
- Offers go only to customers who agreed.
- A customer from a file has no location, visits or answers until they use a tablet or a QR form.

## To decide with the team

Which POS and ERP systems get a ready connector, and the final shape of the API.

## Not real in the prototype

The file is a sample file, the request is not sent, the API key is a masked sample, and the list has twelve
sample people.
