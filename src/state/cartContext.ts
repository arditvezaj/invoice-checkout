import { createContext, useContext } from 'react'
import type { CartItem, LineItem, Product, Totals } from '../domain/types'

export interface CartContextValue extends Totals {
  items: CartItem[]
  lines: LineItem[]
  itemCount: number
}

export interface CartActions {
  addItem: (product: Product, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
  loadItems: (items: CartItem[]) => void
}

export const CartContext = createContext<CartContextValue | null>(null)
export const CartActionsContext = createContext<CartActions | null>(null)

export const useCart = (): CartContextValue => {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}

export const useCartActions = (): CartActions => {
  const context = useContext(CartActionsContext)
  if (!context) throw new Error('useCartActions must be used inside CartProvider')
  return context
}
