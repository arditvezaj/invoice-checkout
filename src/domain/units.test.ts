import { describe, expect, it } from 'vitest'
import { countItems, formatItemCount, unitLabel } from './units'

describe('unitLabel', () => {
  it('labels each unit', () => {
    expect(unitLabel('piece')).toBe('piece')
    expect(unitLabel('kg')).toBe('kg')
    expect(unitLabel('l')).toBe('liter')
  })
})

describe('countItems', () => {
  it('adds up quantities', () => {
    expect(countItems([])).toBe(0)
    expect(countItems([{ quantity: 3 }, { quantity: 38 }])).toBe(41)
  })
})

describe('formatItemCount', () => {
  it.each([
    [0, '0 items'],
    [1, '1 item'],
    [2, '2 items'],
    [1620, '1,620 items'],
  ])('formats %s as "%s"', (count, expected) => {
    expect(formatItemCount(count)).toBe(expected)
  })
})
