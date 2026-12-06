# Spec: Alternatives Portal

What we're building, why, and the business rules behind it. This is the source of truth for scope. Work items live in Linear. If something isn't here, add it (via PR) before building it.

Everything below was confirmed in a recorded meeting with Alternatives: the first half of the scoping meeting, or the follow-up on November 18, 2026. Except where marked:

- _(recall)_: the client said it in the second half of the scoping meeting, which wasn't recorded. From the EM's memory. Treat as confirmed, but double-check anything that matters.
- _(notes)_: from the original handoff notes. Not confirmed with the client.
- _(assumption)_: our inference. Nobody said it.

Open questions are at the end of each section.

---

## 1. Goals and priorities

1. **Procurement.** Move the whole supply-ordering pipeline into the app, from request to signed payment packet, with more automation than today. Most grants end December 31, which is when ordering peaks. Miss that and the next window is late March or April.
2. **Resources.** One place for staff information, which lives scattered across Google Drive today. Useful, not urgent.

**Stopped: PAR.** Get every PAR signed on time, every period, with a record funders will accept. On November 18, 2026 the client asked us to stop: their executive team is vetting two outside tools for it. We told them we can pick it back up if those fall short. Section 3 and the PAR code stay as a record.

## 2. Who uses it

About 73 staff. Staff have a Google Workspace work email and will sign in with it. Summer participants may not have one; they don't order supplies.

| Role       | Who                    | Main jobs                                  |
| ---------- | ---------------------- | ------------------------------------------ |
| Employee   | All staff              | Request supplies, find resources           |
| Supervisor | Team leads             | Sign their team's supply requests          |
| Admin      | Operations and finance | Process orders; manage users and resources |

Roles are not fixed yet. The three above are a starting point. Procurement has two more jobs that may need their own roles: the front desk places the orders, and the director signs the VPR.

The PAR jobs left this table when PAR stopped: employees entered hours and signed their PARs, supervisors co-signed, and admins managed grants and allocations and tracked PARs.

Open: headcount per role (client is sending it); whether finance, the front desk, and the director are admins or their own roles.

---

## 3. PAR tool

> **Stopped on 2026-11-18.** The client's executive team is vetting two outside tools for PARs and asked us to stop. Nothing in this section is being built. It stays here, with the code in `src/lib/par/`, as a record in case the work comes back. Ask before starting any PAR work.

### 3.1 Terms

- **PAR (Personnel Activity Report).** One employee's work time for one PAR period, split across grants, signed. Funders require it as proof of where grant money went, and they audit it.
- **Grant.** Money from one funder for one purpose. About 33 are active.
- **Funder.** The foundation or agency behind a grant.
- **PAR period.** Semi-monthly: the 1st–15th and the 16th–last day of the month. 24 a year.
- **Pay period.** Biweekly. It does not line up with PAR periods; one pay period often spans two. The app never reports by pay period.
- **Allocation.** The percent of an employee's time budgeted to each grant, e.g. 10% / 10% / 80%. The finance director sets it by hand from what each grant contract promises (e.g. "serve 100 youth this year" becomes "2 hours a week"). Allocations change, but should hold for at least a quarter.
- **Grant cap.** _(notes)_ Paylocity limits how many grants one person can be allocated to. The notes give 6 as an example. The real number is unconfirmed.
- **Paylocity.** Alternatives' HR and payroll system. Most staff are exempt and don't enter hours there. Only PTO is tracked. So hours can't be pulled from Paylocity today.
- **Signature.** Must look like a wet signature: drawn with a mouse, finger, or stylus. A typed name or a checkbox does not count.

### 3.2 How it works today

1. Each employee gets a blank spreadsheet and the list of grants they're on.
2. They fill in hours per grant per day for the period, then sign and date it.
3. They send it to their supervisor, who signs and dates it.
4. Finance collects the signed copies.

The problem: employees submit late or not at all. That is the audit finding.

The form is a grid:

- Top: employee name, job title, period end date.
- Columns: each day of the period.
- Rows: one per grant, then rows for uncompensated time such as PTO.
- Cells: hours. A day's total should not exceed 8.
- Bottom: employee signature and date, supervisor signature and date.

Anonymized copies are in `docs/samples/`.

### 3.3 What we're building

1. Admin sets each employee's grants and percentages.
2. The app emails each employee when their PAR is due.
3. The employee enters the total hours they worked that period. Not per day.
4. The app spreads those hours across days and grants (rules in 3.4) and shows the finished PAR.
5. The employee signs. Their supervisor signs.
6. Admin sees every PAR for the period, who hasn't signed, sends reminders, and downloads PDFs.

Output format: mirror the current spreadsheet. Finance is checking whether funders require the exact layout. Plan: build the exact mirror and a cleaner version, let them choose.

Later, not now: pull hours from Paylocity if staff start entering time there.

### 3.4 Rules for splitting hours

1. **Period totals match the allocation.** For each grant, hours in the period = total hours × that grant's percent.
2. **Daily hours vary.** The auditors rejected the same split every day: "nobody works consistently the same amount of time per grant." A 10% grant on an 8-hour day must not be 1.6 hours every day. Some days more, some less, some zero.
3. **Daily cap.** All grants on one day total at most 8 hours.
4. **It adds up.** Split hours sum back to the total the employee entered, exactly.
5. **Per day only.** Hours are stored and reported per day, then rolled up into PAR periods. Never by pay period.

### 3.5 Worked example

Allocation: Grant A 10%, Grant B 10%, Grant C 80%.
Period: October 16–31, 2026. 11 working days. The employee enters 88 hours.

Period totals: A = 8.8, B = 8.8, C = 70.4.

A valid grid, first three days shown:

|           | Fri 16 | Mon 19 | Tue 20 | …   | Total |
| --------- | -----: | -----: | -----: | --- | ----: |
| Grant A   |      0 |    4.8 |    0.8 | …   |   8.8 |
| Grant B   |    2.4 |      0 |    1.6 | …   |   8.8 |
| Grant C   |    5.6 |    3.2 |    5.6 | …   |  70.4 |
| Day total |      8 |      8 |      8 | …   |    88 |

Invalid: 0.8 / 0.8 / 6.4 on every day. The totals match, but nothing varies.

### 3.6 Edge cases to test

- Month lengths: 28, 29, 30, 31. The second period ends on the last day.
- Allocations that don't sum to 100%.
- An allocation that changes mid-period.
- An employee who starts or leaves mid-period.
- Totals that aren't a multiple of 8, or that exceed 8 per working day.
- Rounding: the grid sums back to the entered total exactly.
- More grants than the cap allows.

### 3.7 Open questions

- Do funders require the exact current layout? Finance is checking.
- Is 8 hours a hard daily cap? Can hours land on weekends?
- Does the employee enter PTO separately, and does it appear on the PAR?
- Is the supervisor signature required by funders, or just current practice?
- Grant cap: is it real, and what is the number?
- How to handle an allocation that changes mid-period.
- Rounding precision: tenths of an hour, or finer?
- When exactly is a PAR late?

---

## 4. Procurement

The team and the client also call this "inventory". It is the same project. The app tracks orders, not stock.

### 4.1 Terms

Every order carries three codes. They are Alternatives' own and don't change by vendor.

- **Class.** Two digits. The department, e.g. 13 is operations.
- **Contract.** Three digits. The grant the purchase is charged to, e.g. 128.
- **GL code.** Five digits. The general ledger account, i.e. the kind of expense. 51-030 is supplies. Parking or entertainment would be different codes.

One request can charge different items to different grants. The paper form has one line for the codes, so today the employee has to say which item goes where. The client asked for codes per item.

And the forms. Anonymized copies are in `docs/samples/`.

- **Supply order form.** The paper form an employee fills out and a supervisor signs. Its printed title is "Office Supply Request Form", and that is what the client calls it.
- **Supply order request form.** The Google Form the signed paper form is uploaded to. Its responses land in a spreadsheet.
- **PO document.** Generated when the Google Form is submitted, with a PO number. Nothing else uses the document. The number is there so orders can be reconciled.
- **VPR (Vendor Payment Request).** The form operations fills out from the invoice after an order is delivered. The director must sign it. A manager may sign too.
- **Credit Card Charge Request.** Takes the VPR's place when the order was paid with the company card.
- **Packet.** Our word for the combined PDF: the VPR or credit card form, the vendor invoice, and the supply order form.
- **Master support form.** _(notes)_ The admin's combined view of every submitted order, with product numbers, used to place the purchases. Not planned; see 4.3.
- **Product number.** _(notes)_ The vendor's SKU for an item. Admin-only. Not planned; see 4.3.

### 4.2 How it works today

1. Employee fills out the supply order form: date, program, name, vendor (e.g. Amazon), a link to each item, quantity, and the three codes. Part of the form is for operations to fill in later. On the sample that is: processed by, order confirmation number, date processed, and prices.
2. Their supervisor signs it.
3. Employee or supervisor uploads the signed form to the request form, re-entering email, name, department, codes, vendor, and when they need it.
4. Submitting creates the PO document and sends a notification. The client listed who should get it: the front desk inbox, the HR inbox, the procurement lead, and an HR staff member. The first two are the must-haves.
5. The front desk opens the request and places the order.
6. When the order arrives, operations tells the requester to come pick it up.
7. Operations fills out the VPR from the invoice: invoice date, vendor, account number, submitted by, invoice number, description, amount, the codes each amount is charged to, who coded it, and the total. The director signs. For a company card order, the Credit Card Charge Request takes its place.
8. The invoice and the supply order form are attached to the VPR or credit card form. That is the packet.

Where the packet goes is open (see 4.4).

_(recall)_ The first meeting put a review and the director's VPR signature before the order was placed. The recorded walkthrough has the order placed first and the VPR after delivery. We follow the recording.

_(notes)_ The handoff notes describe the flow differently: the supervisor fills out the order form, it rolls into the master support form, and an admin reviews it with product numbers. The notes ask that the employee-facing form show only item descriptions, with product numbers kept admin-side. Both meetings showed employees pasting vendor links instead.

### 4.3 What we're building

An order tracker. Each request is one record that moves through the steps of 4.2, all in the app:

1. Employee submits a request: vendor, when they need it, and for each item a link, a quantity, and the three codes.
2. Supervisor signs it in the app.
3. The app gives the request a PO number and notifies the people listed in 4.2 step 4.
4. The front desk places the order with the vendor.
5. The order arrives and the requester is told to pick it up.
6. Operations fills out the VPR in the app, or the Credit Card Charge Request for a card order. The director signs the VPR.
7. The vendor invoice is attached. The app produces the packet.
8. Admin sees every order and where it is in the flow. The requester sees their own.

The PDFs the app produces keep the layout of today's forms.

Items are vendor links. Decided 2026-12-06: no catalog, no product numbers, no stock counts.

_(assumption)_ Someone marks steps 4 and 5 done in the app by hand. Who does it, and how the requester is told, is open.

### 4.4 Open questions

- _(recall, unsure)_ Does the packet go to the funder? Where is it kept?
- Is there any approval between the supervisor's signature and placing the order? The recorded walkthrough had none.
- PO number: what format, and does the app carry on the current sequence?
- Who marks an order as placed and as delivered? How is the requester told it arrived?
- When does a manager sign the VPR as well as the director?
- Card orders: the sample Credit Card Charge Request says the manager and cardholder approve before the purchase. The client described the form as taking the VPR's place after delivery. Which is it, and who decides an order goes on the card?
- Do an order's class and contract map straight to the VPR's program and grant? The samples suggest so.
- Budget limits per order or per grant?
- How many orders a month?

---

## 5. Resources

- _(recall)_ All staff information lives in Google Drive today. They want a better central place and a better way to share information.
- _(recall)_ The director gave us free rein on how to build it.
- _(notes)_ A page of internal links, forms, and documents, grouped by category, that admins can edit.

Open: what moves out of Drive and what just gets linked; who edits it; whether it's the app's home page.

---

## 6. Cross-cutting

- Sign in with Google Workspace, limited to Alternatives accounts. That takes a setup step in their Google admin console.
- IT is an outside vendor, on site Thursdays. We have a contact there, who takes questions to their team and answers by email.
- Alternatives wants the app on its own domain eventually, e.g. a `portal` subdomain. Nobody at the November 18 meeting knew who hosts their website or controls DNS.
- Hosting is Vercel and Supabase. We aim for the free tiers. The client is fine with about $20 a month if it comes to that, and wants it as low as possible.
- _(notes)_ Works on phones as well as desktop.
- _(notes)_ Non-technical staff do routine admin without a developer.

Open, all with IT: a test account for sign-in; who controls DNS and whether a subdomain is allowed; whether the IT vendor can look after the Vercel and Supabase accounts after handoff.

Also open: who maintains the app after handoff.

## 7. Out of scope

- Paylocity integration. Possible later.
- Any payroll calculation. Paylocity stays the source of truth for pay.
- Buying from vendors inside the app.
- Stock tracking and an item catalog. The app tracks orders, not what is on the shelf.
- The PAR tool. Stopped; see section 3.

## 8. Changelog

| Date       | Change                                                                                                                                                                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-10-08 | Initial draft from handoff notes                                                                                                                                                                                                                               |
| 2026-10-25 | Rewritten from the recorded half of the scoping meeting. Folded in DOMAIN.md. Dropped requirement IDs and statuses; Linear tracks work items                                                                                                                   |
| 2026-10-25 | Added the unrecorded half of the meeting from the EM's recall, the handoff notes on procurement and the grant cap, and labeled our assumptions. Confirmed the VPR and put the combined PDF in scope                                                            |
| 2026-12-06 | From the recorded November 18 meeting: PAR stopped and marked. Procurement flow rewritten: order first, VPR after delivery, codes per item, PO number, credit card form, packet. IT and hosting notes added. Decided: order tracker only, no catalog, no stock |
