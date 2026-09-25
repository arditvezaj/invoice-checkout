const round = (value: number, decimals: number, method = Math.round): number => {
  const factor = 10 ** decimals
  return method(Number((value * factor).toPrecision(12))) / factor
}

export const toCents = (dollars: number): number => round(dollars * 100, 0)

export const toDollars = (cents: number): number => cents / 100

export const formatNumber = (cents: number, decimals = 2): string =>
  round(toDollars(cents), decimals).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })

export const formatMoney = (cents: number, decimals = 2): string =>
  `$${formatNumber(cents, decimals)}`

export const formatAmount = (cents: number, maxDecimals = 3): string =>
  String(round(toDollars(cents), maxDecimals, Math.trunc))
