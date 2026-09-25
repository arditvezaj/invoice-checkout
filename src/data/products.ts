import { toMoney } from '../domain/money'
import type { CartItem, Product, ProductUnit } from '../domain/types'

const product = <Id extends string>(
  id: Id,
  name: string,
  price: number,
  vatRate: number,
  options: { discount?: number; unit?: ProductUnit } = {},
): Product & { id: Id } => ({
  id,
  name,
  price: toMoney(price),
  discount: toMoney(options.discount ?? 0),
  vatRate,
  unit: options.unit ?? 'piece',
})

export const PRODUCTS = [
  product('water', 'Bottle of Water', 0.25, 8),
  product('chips', 'Chips', 2.4, 8),
  product('tv', 'TV', 760, 22),
  product('coca-cola', 'Coca Cola', 0.5, 18, { discount: 0.1 }),
  product('chocolate', 'Chocolate Bar', 1.25, 22),
  product('hand-soap', 'Hand Soap', 3.78, 8),
  product('fish', 'Fish Meat', 8.3, 18, { unit: 'kg' }),
  product('humus', 'Humus', 2.66, 18),
  product('white-wine', 'White Wine', 9.2, 18, { discount: 0.02 }),
  product('bananas', 'Bananas', 1.25, 22, { unit: 'kg' }),
  product('wine', 'Wine', 9.78, 22),
  product('oil', 'Oil', 8.3, 18, { unit: 'l' }),
  product('cigarettes', 'Cigarettes', 5.46, 22),
  product('cookies', 'Cookies', 1.34, 8),
  product('yogurt', 'Yogurt', 0.66, 18),
  product('bleach', 'Bleach', 1.23, 22),
  product('napkins', 'Napkins', 0.21, 8),
  product('eggs', 'Eggs', 0.16, 18),
  product('plastic-bag', 'Plastic Bag', 0.05, 18),
  product('aluminum-foil', 'Aluminum Foil', 1.12, 8),
  product('razor', 'Razor', 8.1, 8),
  product('lotion', 'Lotion', 12, 22),
] as const

type ProductId = (typeof PRODUCTS)[number]['id']

const SCENARIO_QUANTITIES = {
  water: 240,
  chips: 38,
  tv: 1,
  'coca-cola': 77,
  chocolate: 38,
  'hand-soap': 92,
  fish: 49,
  humus: 16,
  'white-wine': 18,
  bananas: 8,
  wine: 22,
  oil: 10,
  cigarettes: 89,
  cookies: 33,
  yogurt: 14,
  bleach: 11,
  napkins: 85,
  eggs: 104,
  'plastic-bag': 398,
  'aluminum-foil': 21,
  razor: 51,
  lotion: 205,
} satisfies Record<ProductId, number>

export const SCENARIO_CART: CartItem[] = PRODUCTS.map((item) => ({
  product: item,
  quantity: SCENARIO_QUANTITIES[item.id],
}))
