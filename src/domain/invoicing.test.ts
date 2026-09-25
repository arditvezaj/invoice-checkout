import { describe, expect, it } from 'vitest'
import { PRODUCTS, SCENARIO_CART } from '../data/products'
import { cartOf, productById } from '../test/helpers'
import {
  createOrder,
  DEFAULT_INVOICE_RULES,
  exceedsInvoiceLimit,
  splitIntoInvoices,
} from './invoicing'
import { formatAmount, toMoney } from './money'
import { calculateLines, calculateTotals } from './pricing'
import type { CartItem, Invoice, InvoiceRules, LineItem, Product } from './types'

const expectValidInvoices = (
  items: CartItem[],
  invoices: Invoice[],
  rules: InvoiceRules = DEFAULT_INVOICE_RULES,
) => {
  const ordered = new Map<string, number>()
  for (const { product, quantity } of items) {
    if (quantity > 0) ordered.set(product.id, (ordered.get(product.id) ?? 0) + quantity)
  }
  const invoiced = new Map<string, number>()

  invoices.forEach((invoice, index) => {
    expect(invoice.number).toBe(index + 1)
    expect(invoice.lines.length).toBeGreaterThan(0)

    const ids = invoice.lines.map((line) => line.product.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const line of invoice.lines) {
      expect(line.quantity).toBeGreaterThan(0)
      expect(line.quantity).toBeLessThanOrEqual(rules.maxQuantityPerLine)
      invoiced.set(line.product.id, (invoiced.get(line.product.id) ?? 0) + line.quantity)
    }

    if (invoice.lines.some((line) => exceedsInvoiceLimit(line.product, rules))) {
      expect(invoice.lines).toHaveLength(1)
      expect(invoice.lines[0].quantity).toBe(1)
    } else {
      expect(invoice.total).toBeLessThanOrEqual(rules.maxInvoiceTotal)
    }

    expect(invoice).toMatchObject(calculateTotals(invoice.lines))
  })

  expect(invoiced).toEqual(ordered)
}

const pdfLine = (line: LineItem) =>
  `${formatAmount(line.subtotal)} + ${formatAmount(line.vat)} = ${formatAmount(line.total)}`

const pdfTotals = (invoice: Invoice) =>
  [invoice.subtotal, invoice.vat, invoice.total].map((amount) => formatAmount(amount))

const product = (overrides: Partial<Product>): Product => ({
  id: 'custom',
  name: 'Custom',
  price: toMoney(1),
  discount: 0,
  vatRate: 0,
  unit: 'piece',
  ...overrides,
})

const seededRandom = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32
  return seed / 2 ** 32
}

describe('DEFAULT_INVOICE_RULES', () => {
  it('matches the government rules', () => {
    expect(DEFAULT_INVOICE_RULES).toEqual({ maxInvoiceTotal: toMoney(500), maxQuantityPerLine: 50 })
  })
})

describe('exceedsInvoiceLimit', () => {
  it('compares the unit price including VAT with the $500 limit', () => {
    expect(exceedsInvoiceLimit(productById('tv'))).toBe(true)
    expect(exceedsInvoiceLimit(productById('lotion'))).toBe(false)
  })

  it('counts VAT, so $450 + 22% VAT is over the limit', () => {
    expect(exceedsInvoiceLimit(product({ price: toMoney(450), vatRate: 22 }))).toBe(true)
  })

  it('does not treat exactly $500 as over the limit', () => {
    expect(exceedsInvoiceLimit(product({ price: toMoney(500) }))).toBe(false)
  })

  it('uses the given rules', () => {
    const rules = { maxInvoiceTotal: toMoney(10), maxQuantityPerLine: 50 }
    expect(exceedsInvoiceLimit(productById('lotion'), rules)).toBe(true)
  })
})

describe('PDF example invoices', () => {
  it('reproduces invoice 1', () => {
    const invoices = splitIntoInvoices(
      cartOf([
        ['water', 50],
        ['chips', 38],
        ['coca-cola', 50],
        ['chocolate', 38],
        ['hand-soap', 50],
        ['fish', 9],
        ['humus', 4],
        ['bananas', 1],
      ]),
    )
    expect(invoices).toHaveLength(1)
    expect(invoices[0].lines.map(pdfLine)).toEqual([
      '12.5 + 1 = 13.5',
      '91.2 + 7.296 = 98.496',
      '20 + 3.6 = 23.6',
      '47.5 + 10.45 = 57.95',
      '189 + 15.12 = 204.12',
      '74.7 + 13.446 = 88.146',
      '10.64 + 1.915 = 12.555',
      '1.25 + 0.275 = 1.525',
    ])
    expect(pdfTotals(invoices[0])).toEqual(['446.79', '53.102', '499.892'])
  })

  it('reproduces invoice 2 with the TV alone', () => {
    const invoices = splitIntoInvoices(cartOf([['tv', 1]]))
    expect(invoices).toHaveLength(1)
    expect(invoices[0].lines.map(pdfLine)).toEqual(['760 + 167.2 = 927.2'])
    expect(pdfTotals(invoices[0])).toEqual(['760', '167.2', '927.2'])
  })

  it('reproduces invoice 3', () => {
    const invoices = splitIntoInvoices(
      cartOf([
        ['water', 50],
        ['coca-cola', 27],
        ['hand-soap', 42],
        ['fish', 30],
        ['bananas', 5],
      ]),
    )
    expect(invoices).toHaveLength(1)
    expect(invoices[0].lines.map(pdfLine)).toEqual([
      '12.5 + 1 = 13.5',
      '10.8 + 1.944 = 12.744',
      '158.76 + 12.7 = 171.46',
      '249 + 44.82 = 293.82',
      '6.25 + 1.375 = 7.625',
    ])
    expect(pdfTotals(invoices[0])).toEqual(['437.31', '61.839', '499.149'])
  })
})

describe('splitIntoInvoices', () => {
  it('returns no invoices for an empty cart', () => {
    expect(splitIntoInvoices([])).toEqual([])
  })

  it('ignores items with zero quantity', () => {
    expect(splitIntoInvoices(cartOf([['water', 0]]))).toEqual([])
  })

  it('puts a product over $500 on its own invoice', () => {
    const items = cartOf([
      ['water', 10],
      ['tv', 1],
      ['chips', 5],
    ])
    const invoices = splitIntoInvoices(items)
    expect(invoices).toHaveLength(2)
    expect(invoices[0].lines.map((line) => line.product.id)).toEqual(['tv'])
    expectValidInvoices(items, invoices)
  })

  it('gives every unit of a product over $500 its own invoice', () => {
    const invoices = splitIntoInvoices(cartOf([['tv', 3]]))
    expect(invoices.map((invoice) => invoice.lines.map((line) => line.quantity))).toEqual([
      [1],
      [1],
      [1],
    ])
  })

  it('splits 100 units of the same product into two invoices of 50', () => {
    const invoices = splitIntoInvoices(cartOf([['water', 100]]))
    expect(invoices.map((invoice) => invoice.lines[0].quantity)).toEqual([50, 50])
  })

  it('never goes over $500 per invoice', () => {
    const items = cartOf([['lotion', 205]])
    const invoices = splitIntoInvoices(items)
    expect(invoices).toHaveLength(7)
    expectValidInvoices(items, invoices)
  })

  it('allows an invoice of exactly $500', () => {
    const invoices = splitIntoInvoices([{ product: product({ price: toMoney(500) }), quantity: 2 }])
    expect(invoices.map((invoice) => invoice.total)).toEqual([toMoney(500), toMoney(500)])
  })

  it('merges duplicate cart lines of the same product', () => {
    const invoices = splitIntoInvoices(
      cartOf([
        ['water', 30],
        ['water', 30],
      ]),
    )
    expect(invoices.map((invoice) => invoice.lines.map((line) => line.quantity))).toEqual([
      [50],
      [10],
    ])
  })

  it('handles free products', () => {
    const free = product({ price: toMoney(0.25), discount: toMoney(0.25) })
    const invoices = splitIntoInvoices([{ product: free, quantity: 120 }])
    expect(invoices.map((invoice) => invoice.lines[0].quantity)).toEqual([50, 50, 20])
  })

  it('keeps cart order within an invoice', () => {
    const invoices = splitIntoInvoices(
      cartOf([
        ['lotion', 1],
        ['water', 1],
        ['chips', 1],
      ]),
    )
    expect(invoices[0].lines.map((line) => line.product.id)).toEqual(['lotion', 'water', 'chips'])
  })

  it('follows custom rules', () => {
    const rules = { maxInvoiceTotal: toMoney(100), maxQuantityPerLine: 10 }
    const items = cartOf([
      ['water', 35],
      ['chips', 12],
      ['razor', 30],
      ['tv', 1],
    ])
    expectValidInvoices(items, splitIntoInvoices(items, rules), rules)
  })

  it('follows every rule for 500 random carts', () => {
    const random = seededRandom(42)
    for (let run = 0; run < 500; run++) {
      const items = PRODUCTS.filter(() => random() < 0.4).map((p) => ({
        product: p,
        quantity: 1 + Math.floor(random() * 300),
      }))
      expectValidInvoices(items, splitIntoInvoices(items))
    }
  })

  it.each([1.5, NaN, -3])('rejects quantity %s instead of guessing', (quantity) => {
    expect(() => splitIntoInvoices([{ product: productById('tv'), quantity }])).toThrow(RangeError)
    expect(() => splitIntoInvoices([{ product: productById('water'), quantity }])).toThrow(RangeError)
  })

  it.each([0, -1, 2.5])('rejects maxQuantityPerLine %s', (maxQuantityPerLine) => {
    const rules = { ...DEFAULT_INVOICE_RULES, maxQuantityPerLine }
    expect(() => splitIntoInvoices(cartOf([['water', 1]]), rules)).toThrow(RangeError)
  })
})

describe('PDF scenario', () => {
  const invoices = splitIntoInvoices(SCENARIO_CART)

  it('follows every rule', () => {
    expectValidInvoices(SCENARIO_CART, invoices)
  })

  it('uses the minimum possible number of invoices (13)', () => {
    const rest = calculateTotals(calculateLines(SCENARIO_CART.filter((item) => item.product.id !== 'tv')))
    const minimum = 1 + Math.ceil(rest.total / DEFAULT_INVOICE_RULES.maxInvoiceTotal)
    expect(minimum).toBe(13)
    expect(invoices).toHaveLength(minimum)
  })

  it('puts the TV alone on the first invoice', () => {
    expect(invoices[0].lines.map((line) => [line.product.id, line.quantity])).toEqual([['tv', 1]])
    expect(invoices[0].total).toBe(toMoney(927.2))
  })

  it('splits the 240 bottles of water into lines of at most 50', () => {
    const water = invoices
      .flatMap((invoice) => invoice.lines)
      .filter((line) => line.product.id === 'water')
      .map((line) => line.quantity)
    expect(water.reduce((sum, quantity) => sum + quantity, 0)).toBe(240)
    expect(water.length).toBeGreaterThanOrEqual(5)
    expect(Math.max(...water)).toBeLessThanOrEqual(50)
  })

  it('has invoice totals that add up exactly to the order totals', () => {
    expect(calculateTotals(invoices)).toEqual(calculateTotals(calculateLines(SCENARIO_CART)))
  })
})

describe('createOrder', () => {
  it('builds the order with its lines, totals and invoices', () => {
    const order = createOrder('1', SCENARIO_CART)
    expect(order.id).toBe('1')
    expect(order.lines).toEqual(calculateLines(SCENARIO_CART))
    expect(order.invoices).toEqual(splitIntoInvoices(SCENARIO_CART))
    expect(order).toMatchObject({
      subtotal: toMoney(5763.86),
      vat: toMoney(1097.415),
      total: toMoney(6861.275),
    })
  })

  it('merges duplicate items', () => {
    const order = createOrder(
      '2',
      cartOf([
        ['water', 2],
        ['water', 3],
      ]),
    )
    expect(order.lines.map((line) => [line.product.id, line.quantity])).toEqual([['water', 5]])
  })
})
