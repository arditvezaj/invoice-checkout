import { describe, expect, it } from 'vitest'
import { SCENARIO_CART } from '../data/products'
import { cartOf, productById } from '../test/helpers'
import {
  cartReducer,
  initialCartState,
  isValidQuantity,
  MAX_QUANTITY,
  parseQuantity,
} from './cartReducer'
import type { CartState } from './cartReducer'

const stateOf = (entries: [string, number][]): CartState => ({ items: cartOf(entries) })

const quantities = (state: CartState) =>
  state.items.map((item) => [item.product.id, item.quantity])

describe('isValidQuantity', () => {
  it.each([1, 50, MAX_QUANTITY])('accepts %s', (quantity) => {
    expect(isValidQuantity(quantity)).toBe(true)
  })

  it.each([0, -1, 1.5, NaN, MAX_QUANTITY + 1])('rejects %s', (quantity) => {
    expect(isValidQuantity(quantity)).toBe(false)
  })
})

describe('parseQuantity', () => {
  it.each([
    ['7', 7],
    [' 12 ', 12],
    ['007', 7],
  ])('parses "%s" as %s', (value, expected) => {
    expect(parseQuantity(value)).toBe(expected)
  })

  it.each(['', ' ', 'abc', '1e3', '1.5', '-2', '+3', '0x10'])('rejects "%s"', (value) => {
    expect(parseQuantity(value)).toBeNaN()
  })
})

describe('cartReducer', () => {
  it('adds a new product', () => {
    const state = cartReducer(initialCartState, {
      type: 'add',
      product: productById('water'),
      quantity: 3,
    })
    expect(quantities(state)).toEqual([['water', 3]])
  })

  it('increases the quantity of a product already in the cart', () => {
    const state = stateOf([
      ['water', 3],
      ['chips', 1],
    ])
    const next = cartReducer(state, { type: 'add', product: productById('water'), quantity: 5 })
    expect(quantities(next)).toEqual([
      ['water', 8],
      ['chips', 1],
    ])
  })

  it('caps the quantity at the maximum', () => {
    const state = stateOf([['water', MAX_QUANTITY - 1]])
    const next = cartReducer(state, { type: 'add', product: productById('water'), quantity: 5 })
    expect(quantities(next)).toEqual([['water', MAX_QUANTITY]])
  })

  it.each([0, -2, 1.5, NaN])('ignores adding quantity %s', (quantity) => {
    const state = stateOf([['water', 3]])
    expect(cartReducer(state, { type: 'add', product: productById('chips'), quantity })).toBe(state)
  })

  it('sets a quantity', () => {
    const state = stateOf([['water', 3]])
    const next = cartReducer(state, { type: 'setQuantity', productId: 'water', quantity: 25 })
    expect(quantities(next)).toEqual([['water', 25]])
  })

  it('removes the product when its quantity is set to 0', () => {
    const state = stateOf([
      ['water', 3],
      ['chips', 1],
    ])
    const next = cartReducer(state, { type: 'setQuantity', productId: 'water', quantity: 0 })
    expect(quantities(next)).toEqual([['chips', 1]])
  })

  it.each([-1, 2.5, NaN, MAX_QUANTITY + 1])('ignores setting quantity %s', (quantity) => {
    const state = stateOf([['water', 3]])
    expect(cartReducer(state, { type: 'setQuantity', productId: 'water', quantity })).toBe(state)
  })

  it('removes a product', () => {
    const state = stateOf([
      ['water', 3],
      ['chips', 1],
    ])
    const next = cartReducer(state, { type: 'remove', productId: 'chips' })
    expect(quantities(next)).toEqual([['water', 3]])
  })

  it('clears the cart', () => {
    const state = stateOf([['water', 3]])
    expect(cartReducer(state, { type: 'clear' })).toEqual(initialCartState)
  })

  it('loads a list of items, dropping invalid quantities', () => {
    const next = cartReducer(stateOf([['water', 3]]), {
      type: 'load',
      items: [...SCENARIO_CART, { product: productById('tv'), quantity: 0 }],
    })
    expect(next.items).toEqual(SCENARIO_CART)
  })
})
