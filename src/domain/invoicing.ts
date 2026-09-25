import { toMoney } from './money'
import { calculateLine, calculateLines, calculateTotals, unitTotal } from './pricing'
import type { CartItem, Invoice, InvoiceRules, LineItem, Money, Order, Product } from './types'

export const DEFAULT_INVOICE_RULES: InvoiceRules = {
  maxInvoiceTotal: toMoney(500),
  maxQuantityPerLine: 50,
}

interface PendingItem extends CartItem {
  index: number
  unitAmount: Money
}

interface OpenInvoice {
  capacity: Money
  quantities: Map<number, number>
}

export const exceedsInvoiceLimit = (
  product: Product,
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
): boolean => unitTotal(product) > rules.maxInvoiceTotal

const mergeItems = (items: CartItem[]): CartItem[] => {
  const merged = new Map<string, CartItem>()
  for (const { product, quantity } of items) {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new RangeError(`Invalid quantity ${quantity} for "${product.name}"`)
    }
    if (quantity === 0) continue
    merged.set(product.id, {
      product,
      quantity: (merged.get(product.id)?.quantity ?? 0) + quantity,
    })
  }
  return [...merged.values()]
}

const assertValidRules = ({ maxQuantityPerLine }: InvoiceRules) => {
  if (!Number.isInteger(maxQuantityPerLine) || maxQuantityPerLine < 1) {
    throw new RangeError(`maxQuantityPerLine must be a positive integer, got ${maxQuantityPerLine}`)
  }
}

export const splitIntoInvoices = (
  items: CartItem[],
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
): Invoice[] => {
  assertValidRules(rules)
  const pending: PendingItem[] = mergeItems(items).map((item, index) => ({
    ...item,
    index,
    unitAmount: unitTotal(item.product),
  }))

  const groups: LineItem[][] = []

  for (const item of pending.filter((p) => exceedsInvoiceLimit(p.product, rules))) {
    for (let i = 0; i < item.quantity; i++) {
      groups.push([calculateLine(item.product, 1)])
    }
  }

  const regular = pending
    .filter((p) => !exceedsInvoiceLimit(p.product, rules))
    .sort((a, b) => a.unitAmount - b.unitAmount)

  const bins: OpenInvoice[] = []

  for (const item of regular) {
    let remaining = item.quantity
    while (remaining > 0) {
      const room = (bin: OpenInvoice) => {
        const onInvoice = bin.quantities.get(item.index) ?? 0
        const fits = item.unitAmount === 0 ? remaining : Math.floor(bin.capacity / item.unitAmount)
        return Math.min(remaining, rules.maxQuantityPerLine - onInvoice, fits)
      }

      let bin = bins.find((b) => room(b) > 0)
      if (!bin) {
        bin = { capacity: rules.maxInvoiceTotal, quantities: new Map() }
        bins.push(bin)
      }

      const quantity = room(bin)
      bin.quantities.set(item.index, (bin.quantities.get(item.index) ?? 0) + quantity)
      bin.capacity -= quantity * item.unitAmount
      remaining -= quantity
    }
  }

  for (const bin of bins) {
    groups.push(
      [...bin.quantities]
        .sort(([a], [b]) => a - b)
        .map(([index, quantity]) => calculateLine(pending[index].product, quantity)),
    )
  }

  return groups.map((lines, index) => ({ number: index + 1, lines, ...calculateTotals(lines) }))
}

export const createOrder = (
  id: string,
  items: CartItem[],
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
): Order => {
  const lines = calculateLines(mergeItems(items))
  return { id, lines, invoices: splitIntoInvoices(items, rules), ...calculateTotals(lines) }
}
