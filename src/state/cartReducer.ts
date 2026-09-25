import type { CartItem, Product } from '../domain/types'

export interface CartState {
  items: CartItem[]
}

export type CartAction =
  | { type: 'add'; product: Product; quantity: number }
  | { type: 'setQuantity'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' }
  | { type: 'load'; items: CartItem[] }

export const initialCartState: CartState = { items: [] }

export const MAX_QUANTITY = 9999

export const isValidQuantity = (quantity: number) =>
  Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY

export const parseQuantity = (value: string): number =>
  /^\d+$/.test(value.trim()) ? Number(value) : NaN

const withoutProduct = (items: CartItem[], productId: string) =>
  items.filter((item) => item.product.id !== productId)

export const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'add': {
      if (!isValidQuantity(action.quantity)) return state
      const exists = state.items.some((item) => item.product.id === action.product.id)
      if (!exists) {
        return { items: [...state.items, { product: action.product, quantity: action.quantity }] }
      }
      return {
        items: state.items.map((item) =>
          item.product.id === action.product.id
            ? { ...item, quantity: Math.min(item.quantity + action.quantity, MAX_QUANTITY) }
            : item,
        ),
      }
    }
    case 'setQuantity':
      if (action.quantity === 0) return { items: withoutProduct(state.items, action.productId) }
      if (!isValidQuantity(action.quantity)) return state
      return {
        items: state.items.map((item) =>
          item.product.id === action.productId ? { ...item, quantity: action.quantity } : item,
        ),
      }
    case 'remove':
      return { items: withoutProduct(state.items, action.productId) }
    case 'clear':
      return initialCartState
    case 'load':
      return { items: action.items.filter((item) => isValidQuantity(item.quantity)) }
  }
}
