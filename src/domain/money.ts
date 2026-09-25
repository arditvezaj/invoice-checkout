const round = (value: number, decimals: number): number => {
  const factor = 10 ** decimals
  return Math.round(Number((value * factor).toPrecision(12))) / factor
}

export const toCents = (dollars: number): number => round(dollars * 100, 0)

export const toDollars = (cents: number): number => cents / 100

export const formatMoney = (cents: number, decimals = 2): string =>
  `$${round(toDollars(cents), decimals).toFixed(decimals)}`

export const formatAmount = (cents: number, maxDecimals = 3): string =>
  String(round(toDollars(cents), maxDecimals))
