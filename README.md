# Invoice Checkout

A checkout simulator built with React and TypeScript. The customer adds products to a cart and checks out. The app then calculates the order's subtotal, VAT and total, and splits the order into invoices that follow the government rules below.

## Rules

- An invoice total can't go over **$500**, VAT included.
- A product whose price is over $500 goes on its **own invoice**, one unit per invoice. The price is checked with VAT included, so a $450 product with 22% VAT ($549) also counts.
- The same product can appear **at most 50 times** on one invoice. Extra units go on other invoices.
- Discounts are per unit and are subtracted before VAT. Every product has its own VAT rate.

## Features

- Product catalog with search, discounts and VAT rates
- Cart with quantity controls and live subtotal, VAT and total
- "Load PDF scenario" button that fills the cart with the order from the task: 22 products, 1,620 units
- Checkout in three steps: Shop → Review → Invoices
- Invoices in the same format as the task example, print-friendly
- Responsive layout, with a checkout bar at the bottom of the screen on mobile

## Getting started

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Script | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm test` | Run the tests once |
| `npm run test:watch` | Run the tests in watch mode |
| `npm run lint` | Run ESLint |

## How the calculation works

For each line:

```
net   = quantity × (price − discount)
vat   = net × vat rate
total = net + vat
```

Every amount is stored as a whole number of ten-thousandths of a dollar, so $2.40 is `24000`. Prices are whole cents and VAT rates are whole percentages, so VAT always comes out as a whole number in this unit, even when it's a fraction of a cent (8% of $0.91 is 7.28 cents). All the maths, including the $500 check, is exact whole-number arithmetic, and amounts are only rounded when displayed.

Order totals are shown rounded to cents ($1,097.42). Invoice tables use the task's format, `12.5 + 1 = 13.5`, with at most 3 decimals, cut off the same way as the task example (61.8398 is shown as 61.839).

## Invoice splitting algorithm

The algorithm lives in [`src/domain/invoicing.ts`](src/domain/invoicing.ts):

1. Cart lines for the same product are merged.
2. Every unit of a product over $500 gets its own invoice.
3. The other products are sorted by unit price, **cheapest first**.
4. Each product goes on the first invoice that still has room under $500 and has fewer than 50 of that product, taking as many units as fit. A new invoice is opened only when no existing invoice has room.
5. Lines on each invoice keep the cart order, and invoices are numbered 1, 2, 3…

**Why cheapest first?** With the most expensive products first, the task scenario needed 20 invoices. The expensive products filled every invoice to almost $500. The 398 plastic bags and 240 bottles of water then needed several invoices each because of the 50 limit, so they ended up on nearly empty extra invoices. Placing the cheap products first spreads them across invoices early, and the expensive ones fill the remaining space.

### Task scenario result

| | |
|---|---|
| Subtotal | $5,763.86 |
| VAT | $1,097.42 |
| Total | $6,861.28 |
| Invoices | 13 |

The TV is alone on invoice 1 ($927.20). The other 12 invoices are between $483.12 and $499.56. That's the minimum possible: without the TV, the order is $5,934.08, which needs at least 12 invoices of $500.

The task text says the customer buys 1,342 products, but the listed quantities add up to 1,620. The app uses the listed quantities.

## Project structure

```
src/
  domain/      pricing, invoice splitting and money formatting (plain TypeScript, no React)
  data/        product catalog and the task scenario
  state/       cart reducer and context
  components/  UI: catalog, cart, checkout steps, order review, invoice tables
  test/        test setup and helpers
```

## Tests

`npm test` runs 151 tests with Vitest and React Testing Library:

- The three example invoices from the task are reproduced exactly, line by line, both in the calculation and in the rendered invoice table.
- Each rule is tested on its own, including edge cases: exactly $500, VAT pushing a product over $500, duplicate cart lines, free products, and invalid quantities or rules, which are rejected.
- The full task scenario: 13 invoices, the TV alone, water split into lines of at most 50, and invoice totals adding up exactly to the order totals.
- 500 random carts are checked against every rule.
- Cart actions and quantity input: only whole numbers from 1 to 9,999 are accepted, so input like `1e3` is rejected.
- The UI flow: add to cart, edit quantities, check out, place orders, and go back from review.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, Vitest and React Testing Library.
