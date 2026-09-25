import type { ProductUnit } from './types'

const UNIT_LABELS: Record<ProductUnit, string> = {
  piece: 'piece',
  kg: 'kg',
  l: 'liter',
}

export const unitLabel = (unit: ProductUnit): string => UNIT_LABELS[unit]

export const formatItemCount = (count: number): string =>
  `${count.toLocaleString('en-US')} ${count === 1 ? 'item' : 'items'}`
