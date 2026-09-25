import { describe, expect, it } from 'vitest'
import { toMoney } from '../domain/money'
import { PRODUCTS, SCENARIO_CART } from './products'

const PDF_ORDER = [
  { id: 'water', quantity: 240, price: 0.25, vat: 8, discount: 0 },
  { id: 'chips', quantity: 38, price: 2.4, vat: 8, discount: 0 },
  { id: 'tv', quantity: 1, price: 760, vat: 22, discount: 0 },
  { id: 'coca-cola', quantity: 77, price: 0.5, vat: 18, discount: 0.1 },
  { id: 'chocolate', quantity: 38, price: 1.25, vat: 22, discount: 0 },
  { id: 'hand-soap', quantity: 92, price: 3.78, vat: 8, discount: 0 },
  { id: 'fish', quantity: 49, price: 8.3, vat: 18, discount: 0 },
  { id: 'humus', quantity: 16, price: 2.66, vat: 18, discount: 0 },
  { id: 'white-wine', quantity: 18, price: 9.2, vat: 18, discount: 0.02 },
  { id: 'bananas', quantity: 8, price: 1.25, vat: 22, discount: 0 },
  { id: 'wine', quantity: 22, price: 9.78, vat: 22, discount: 0 },
  { id: 'oil', quantity: 10, price: 8.3, vat: 18, discount: 0 },
  { id: 'cigarettes', quantity: 89, price: 5.46, vat: 22, discount: 0 },
  { id: 'cookies', quantity: 33, price: 1.34, vat: 8, discount: 0 },
  { id: 'yogurt', quantity: 14, price: 0.66, vat: 18, discount: 0 },
  { id: 'bleach', quantity: 11, price: 1.23, vat: 22, discount: 0 },
  { id: 'napkins', quantity: 85, price: 0.21, vat: 8, discount: 0 },
  { id: 'eggs', quantity: 104, price: 0.16, vat: 18, discount: 0 },
  { id: 'plastic-bag', quantity: 398, price: 0.05, vat: 18, discount: 0 },
  { id: 'aluminum-foil', quantity: 21, price: 1.12, vat: 8, discount: 0 },
  { id: 'razor', quantity: 51, price: 8.1, vat: 8, discount: 0 },
  { id: 'lotion', quantity: 205, price: 12, vat: 22, discount: 0 },
]

describe('product catalog', () => {
  it('has the 22 products from the PDF with unique ids', () => {
    expect(PRODUCTS).toHaveLength(22)
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(22)
  })

  it('stores prices and discounts as whole cents', () => {
    for (const product of PRODUCTS) {
      expect(product.price % toMoney(0.01)).toBe(0)
      expect(product.discount % toMoney(0.01)).toBe(0)
      expect(product.discount).toBeLessThanOrEqual(product.price)
    }
  })

  it('sells fish and bananas by kg and oil by liter', () => {
    const units = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.unit]))
    expect(units).toMatchObject({ fish: 'kg', bananas: 'kg', oil: 'l', water: 'piece' })
  })
})

describe('PDF scenario cart', () => {
  it.each(PDF_ORDER)('$id matches the PDF', ({ id, quantity, price, vat, discount }) => {
    const item = SCENARIO_CART.find((i) => i.product.id === id)
    expect(item?.quantity).toBe(quantity)
    expect(item?.product.price).toBe(toMoney(price))
    expect(item?.product.vatRate).toBe(vat)
    expect(item?.product.discount).toBe(toMoney(discount))
  })

  it('contains every product, 1620 units in total', () => {
    expect(SCENARIO_CART).toHaveLength(PDF_ORDER.length)
    expect(SCENARIO_CART.reduce((sum, item) => sum + item.quantity, 0)).toBe(1620)
  })
})
