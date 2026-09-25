import type { Money } from './types'

export const MONEY_PER_DOLLAR = 10_000

export const toMoney = (dollars: number): Money => Math.round(dollars * MONEY_PER_DOLLAR)

const toDollars = (amount: Money, decimals: number, round: (value: number) => number) => {
  const precision = 10 ** decimals
  return round(amount / (MONEY_PER_DOLLAR / precision)) / precision
}

export const formatNumber = (amount: Money, decimals = 2): string =>
  toDollars(amount, decimals, Math.round).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

export const formatMoney = (amount: Money, decimals = 2): string =>
  `$${formatNumber(amount, decimals)}`

export const formatAmount = (amount: Money, maxDecimals = 3): string =>
  String(toDollars(amount, maxDecimals, Math.trunc))
