Replace everything in docs/intent.md with the text below. Then read it with docs/TECH_STACK.md and ask me about anything unclear, at most three questions. Update docs/intent.md with my answers.

# Intent: the Accountable MVP

## Problem

A small business keeps track of its customers and sales in spreadsheets, inboxes and people's heads. Nobody can see at a glance which companies we deal with, who our contacts are or what's in the sales pipeline.

## Proposed outcome

Accountable is a business management system that starts as a sales CRM. This first version, the MVP, is a simple sales CRM for one person, running on their own computer. It should look clean and professional.

### Four pages

A navigation bar at the top links to four pages:

- **Dashboard**, the landing page: three figures (the number of open deals, the value of the open pipeline and the revenue won this month), a bar chart of the open pipeline's value by stage, and a bar chart of the revenue won in each of the last six months.
- **Organizations**: a table of the companies we do business with.
- **Contacts**: a table of the people we deal with.
- **Deals**: a table of the potential sales.

Each table lists its records, newest first, with an Add button that opens a short form for a new record.

### Three kinds of record

- **Organization**: name, industry and website.
- **Contact**: name, email, the organization they belong to, and a status (lead, qualified or customer).
- **Deal**: name, the organization it's with, its stage (New, Qualified, Proposal, Negotiation, Won or Lost), its value in US dollars, and its expected or actual close date.

### Sample data

Accountable comes with sample data, so every page has something on it the first time it starts: about ten organizations, twenty contacts and twenty deals across every stage, including deals won in each of the last six months.

### Look and feel

The look follows Accountable's brand guidelines. The MVP is light mode, designed for a laptop or desktop screen.

## Affected users and systems

- One salesperson, using Accountable on their own computer.
- No other systems are involved yet.

## Constraints

- The technology in docs/TECH_STACK.md, kept as simple as possible.
- It runs locally with npm run dev and needs no internet connection to use.
- Every record added is still there after a refresh and after a restart.
- npm run seed resets the data to the sample data.
- The tests are a few backend unit tests, a few frontend unit tests and one end-to-end test that opens each page.
- Not in the MVP: editing or deleting records, a page for each record, search, sorting or filters, a pipeline board, activities or follow-ups, sign-in, dark mode or a layout for phones.

## Success criteria

1. npm run dev starts Accountable, and the browser shows the dashboard with sample data on every page.
2. An organization, a contact and a deal can each be added from their page, and each one is still there after a refresh and a restart.
3. The dashboard's figures and charts match the data, and they change when a deal is added.
4. npm test passes.
5. Every page looks clean and follows the brand.

## Open questions

- Editing records, a pipeline board, sign-in and sharing Accountable with the team come later.