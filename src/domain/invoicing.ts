import { calculateLine, calculateTotals, unitNetCents } from './pricing'
import { DEFAULT_INVOICE_RULES } from './types'
import type { CartItem, Invoice, InvoiceLine, InvoiceRules, Order, Product } from './types'

interface PendingItem extends CartItem {
  index: number
  unitAmount: number
}

interface OpenInvoice {
  capacity: number
  quantities: Map<number, number>
}

const toUnitAmount = (product: Product): number =>
  unitNetCents(product) * (100 + product.vatRate)

export const exceedsInvoiceLimit = (
  product: Product,
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
): boolean => toUnitAmount(product) > rules.maxInvoiceTotalCents * 100

const mergeItems = (items: CartItem[]): CartItem[] => {
  const merged = new Map<string, CartItem>()
  for (const item of items) {
    if (item.quantity <= 0) continue
    const existing = merged.get(item.product.id)
    merged.set(item.product.id, {
      product: item.product,
      quantity: (existing?.quantity ?? 0) + item.quantity,
    })
  }
  return [...merged.values()]
}

const buildInvoice = (lines: InvoiceLine[]): Omit<Invoice, 'number'> => ({
  lines,
  ...calculateTotals(lines),
})

export const splitIntoInvoices = (
  items: CartItem[],
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
): Invoice[] => {
  const maxAmount = rules.maxInvoiceTotalCents * 100
  const pending: PendingItem[] = mergeItems(items).map((item, index) => ({
    ...item,
    index,
    unitAmount: toUnitAmount(item.product),
  }))

  const invoices: Omit<Invoice, 'number'>[] = []

  for (const item of pending.filter((p) => p.unitAmount > maxAmount)) {
    for (let i = 0; i < item.quantity; i++) {
      invoices.push(buildInvoice([calculateLine(item.product, 1)]))
    }
  }

  const regular = pending
    .filter((p) => p.unitAmount <= maxAmount)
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
        bin = { capacity: maxAmount, quantities: new Map() }
        bins.push(bin)
      }

      const quantity = room(bin)
      bin.quantities.set(item.index, (bin.quantities.get(item.index) ?? 0) + quantity)
      bin.capacity -= quantity * item.unitAmount
      remaining -= quantity
    }
  }

  for (const bin of bins) {
    const lines = [...bin.quantities]
      .sort(([a], [b]) => a - b)
      .map(([index, quantity]) => calculateLine(pending[index].product, quantity))
    invoices.push(buildInvoice(lines))
  }

  return invoices.map((invoice, i) => ({ ...invoice, number: i + 1 }))
}

export const createOrder = (
  id: string,
  items: CartItem[],
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
): Order => {
  const invoices = splitIntoInvoices(items, rules)
  return {
    id,
    items: mergeItems(items),
    invoices,
    ...calculateTotals(invoices),
  }
}
