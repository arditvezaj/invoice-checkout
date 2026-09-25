import { describe, expect, it } from 'vitest'
import { SCENARIO_CART } from '../data/products'
import { productById } from '../test/helpers'
import { toMoney } from './money'
import { calculateLine, calculateLines, calculateTotals, unitNet, unitTotal } from './pricing'
import type { Product } from './types'

describe('unit prices', () => {
  it('subtracts the discount before VAT', () => {
    const cola = productById('coca-cola')
    expect(unitNet(cola)).toBe(toMoney(0.4))
    expect(unitTotal(cola)).toBe(toMoney(0.472))
  })

  it('includes VAT in the unit total', () => {
    expect(unitTotal(productById('tv'))).toBe(toMoney(927.2))
  })
})

describe('calculateLine', () => {
  it.each([
    { id: 'water', quantity: 50, net: 12.5, vat: 1, total: 13.5 },
    { id: 'chips', quantity: 38, net: 91.2, vat: 7.296, total: 98.496 },
    { id: 'coca-cola', quantity: 50, net: 20, vat: 3.6, total: 23.6 },
    { id: 'chocolate', quantity: 38, net: 47.5, vat: 10.45, total: 57.95 },
    { id: 'hand-soap', quantity: 50, net: 189, vat: 15.12, total: 204.12 },
    { id: 'fish', quantity: 9, net: 74.7, vat: 13.446, total: 88.146 },
    { id: 'humus', quantity: 4, net: 10.64, vat: 1.9152, total: 12.5552 },
    { id: 'bananas', quantity: 1, net: 1.25, vat: 0.275, total: 1.525 },
    { id: 'tv', quantity: 1, net: 760, vat: 167.2, total: 927.2 },
    { id: 'white-wine', quantity: 18, net: 165.24, vat: 29.7432, total: 194.9832 },
  ])('$id × $quantity is exact', ({ id, quantity, net, vat, total }) => {
    expect(calculateLine(productById(id), quantity)).toMatchObject({
      quantity,
      subtotal: toMoney(net),
      vat: toMoney(vat),
      total: toMoney(total),
    })
  })

  it.each([0, -1, 1.5, NaN])('rejects quantity %s', (quantity) => {
    expect(() => calculateLine(productById('water'), quantity)).toThrow(RangeError)
  })

  it('rejects a discount larger than the price', () => {
    const invalid: Product = { ...productById('water'), discount: toMoney(0.3) }
    expect(() => calculateLine(invalid, 1)).toThrow(RangeError)
  })
})

describe('calculateTotals', () => {
  it('returns zeros for no lines', () => {
    expect(calculateTotals([])).toEqual({ subtotal: 0, vat: 0, total: 0 })
  })

  it('sums subtotal, VAT and total exactly', () => {
    const totals = calculateTotals([
      calculateLine(productById('water'), 50),
      calculateLine(productById('chips'), 38),
    ])
    expect(totals).toEqual({ subtotal: toMoney(103.7), vat: toMoney(8.296), total: toMoney(111.996) })
  })

  it('calculates the totals of the PDF scenario', () => {
    expect(calculateTotals(calculateLines(SCENARIO_CART))).toEqual({
      subtotal: toMoney(5763.86),
      vat: toMoney(1097.415),
      total: toMoney(6861.275),
    })
  })
})
