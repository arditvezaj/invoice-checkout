import type { CartItem, LineItem, Money, Product, Totals } from './types'

const vatOf = (net: Money, vatRate: number): Money => Math.round((net * vatRate) / 100)

export const unitNet = (product: Product): Money => product.price - product.discount

export const unitTotal = (product: Product): Money => {
  const net = unitNet(product)
  return net + vatOf(net, product.vatRate)
}

export const calculateLine = (product: Product, quantity: number): LineItem => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new RangeError(`Quantity must be a positive integer, got ${quantity}`)
  }
  if (product.discount < 0 || product.discount > product.price) {
    throw new RangeError(`Invalid discount for product "${product.name}"`)
  }

  const subtotal = quantity * unitNet(product)
  const vat = vatOf(subtotal, product.vatRate)

  return { product, quantity, subtotal, vat, total: subtotal + vat }
}

export const calculateLines = (items: CartItem[]): LineItem[] =>
  items.map((item) => calculateLine(item.product, item.quantity))

export const calculateTotals = (lines: Totals[]): Totals =>
  lines.reduce<Totals>(
    (acc, line) => ({
      subtotal: acc.subtotal + line.subtotal,
      vat: acc.vat + line.vat,
      total: acc.total + line.total,
    }),
    { subtotal: 0, vat: 0, total: 0 },
  )
