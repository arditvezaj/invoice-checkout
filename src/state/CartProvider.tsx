import { useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { SCENARIO_CART } from '../data/products'
import { calculateCartTotals } from '../domain/pricing'
import type { Product } from '../domain/types'
import { CartContext } from './cartContext'
import type { CartContextValue } from './cartContext'
import { cartReducer, initialCartState } from './cartReducer'

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [{ items }, dispatch] = useReducer(cartReducer, initialCartState)

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      ...calculateCartTotals(items),
      addItem: (product: Product, quantity = 1) => dispatch({ type: 'add', product, quantity }),
      setQuantity: (productId: string, quantity: number) =>
        dispatch({ type: 'setQuantity', productId, quantity }),
      removeItem: (productId: string) => dispatch({ type: 'remove', productId }),
      clearCart: () => dispatch({ type: 'clear' }),
      loadScenario: () => dispatch({ type: 'load', items: SCENARIO_CART }),
    }),
    [items],
  )

  return <CartContext value={value}>{children}</CartContext>
}
