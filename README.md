# Invoice Checkout

A React + TypeScript checkout simulator. Customers add products to a cart, check out, and the order is split into invoices that follow these rules:

- No invoice may exceed **$500** (VAT included), unless a single product costs more than $500. That product then gets its own invoice.
- The same product may appear **at most 50 times** on one invoice.
- Per-product discounts and VAT rates are applied.

## Getting started

```bash
npm install
npm run dev
```

> Work in progress. The full documentation is added as the project evolves.
