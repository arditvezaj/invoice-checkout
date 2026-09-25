import { createContext, useContext } from 'react'
import type { CartItem, Product, Totals } from '../domain/types'

export interface CartContextValue extends Totals {
  items: CartItem[]
  itemCount: number
  addItem: (product: Product, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
  loadScenario: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export const useCart = (): CartContextValue => {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
