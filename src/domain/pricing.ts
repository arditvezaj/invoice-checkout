import type { CartItem, InvoiceLine, Product, Totals } from './types'

export const unitNetCents = (product: Product): number =>
  product.priceCents - product.discountCents

export const unitTotalCents = (product: Product): number =>
  (unitNetCents(product) * (100 + product.vatRate)) / 100

export const calculateLine = (product: Product, quantity: number): InvoiceLine => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new RangeError(`Quantity must be a positive integer, got ${quantity}`)
  }
  if (product.discountCents < 0 || product.discountCents > product.priceCents) {
    throw new RangeError(`Invalid discount for product "${product.name}"`)
  }

  const subtotalCents = quantity * unitNetCents(product)
  const vatCents = (subtotalCents * product.vatRate) / 100

  return {
    product,
    quantity,
    subtotalCents,
    vatCents,
    totalCents: subtotalCents + vatCents,
  }
}

export const calculateTotals = (lines: Totals[]): Totals =>
  lines.reduce<Totals>(
    (acc, line) => ({
      subtotalCents: acc.subtotalCents + line.subtotalCents,
      vatCents: acc.vatCents + line.vatCents,
      totalCents: acc.totalCents + line.totalCents,
    }),
    { subtotalCents: 0, vatCents: 0, totalCents: 0 },
  )

export const calculateCartTotals = (items: CartItem[]): Totals =>
  calculateTotals(items.map((item) => calculateLine(item.product, item.quantity)))
