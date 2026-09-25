export const toCents = (dollars: number): number => Math.round(dollars * 100)

export const toDollars = (cents: number): number => cents / 100

export const formatMoney = (cents: number, decimals = 2): string =>
  `$${toDollars(cents).toFixed(decimals)}`

export const formatAmount = (cents: number, maxDecimals = 3): string =>
  String(Number(toDollars(cents).toFixed(maxDecimals)))
