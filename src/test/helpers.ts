import { PRODUCTS } from '../data/products'
import type { CartItem, Product } from '../domain/types'

export const productById = (id: string): Product => {
  const product = PRODUCTS.find((p) => p.id === id)
  if (!product) throw new Error(`Unknown product "${id}"`)
  return product
}

export const cartOf = (entries: [id: string, quantity: number][]): CartItem[] =>
  entries.map(([id, quantity]) => ({ product: productById(id), quantity }))
