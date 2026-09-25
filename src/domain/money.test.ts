import { describe, expect, it } from 'vitest'
import { formatAmount, formatMoney, formatNumber, MONEY_PER_DOLLAR, toMoney } from './money'

describe('toMoney', () => {
  it.each([
    [2.4, 24000],
    [8.3, 83000],
    [9.78, 97800],
    [0.05, 500],
    [1.005, 10050],
    [760, 7600000],
  ])('converts $%s to %s', (dollars, amount) => {
    expect(toMoney(dollars)).toBe(amount)
  })

  it('uses ten thousand units per dollar', () => {
    expect(MONEY_PER_DOLLAR).toBe(10_000)
  })
})

describe('formatMoney', () => {
  it.each([
    [984960, '$98.50'],
    [9272000, '$927.20'],
    [10974150, '$1,097.42'],
    [68612750, '$6,861.28'],
    [0, '$0.00'],
  ])('formats %s as %s', (amount, expected) => {
    expect(formatMoney(amount)).toBe(expected)
  })

  it('supports a custom number of decimals', () => {
    expect(formatMoney(toMoney(500), 0)).toBe('$500')
    expect(formatMoney(984960, 3)).toBe('$98.496')
  })
})

describe('formatNumber', () => {
  it('formats without a currency sign', () => {
    expect(formatNumber(toMoney(2.4))).toBe('2.40')
    expect(formatNumber(toMoney(760))).toBe('760.00')
    expect(formatNumber(toMoney(1234.56))).toBe('1,234.56')
  })
})

describe('formatAmount (PDF invoice style)', () => {
  it.each([
    [125000, '12.5'],
    [10000, '1'],
    [72960, '7.296'],
    [15250, '1.525'],
    [9272000, '927.2'],
  ])('formats %s as %s', (amount, expected) => {
    expect(formatAmount(amount)).toBe(expected)
  })

  it.each([
    [19152, '1.915'],
    [127008, '12.7'],
    [618398, '61.839'],
    [4991498, '499.149'],
  ])('truncates %s to three decimals like the PDF (%s)', (amount, expected) => {
    expect(formatAmount(amount)).toBe(expected)
  })
})
