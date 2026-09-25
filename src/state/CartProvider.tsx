import { useMemo, useReducer } from 'react'
import type { ReactNode } from 'react'
import { calculateLines, calculateTotals } from '../domain/pricing'
import { countItems } from '../domain/units'
import { CartActionsContext, CartContext } from './cartContext'
import type { CartActions, CartContextValue } from './cartContext'
import { cartReducer, initialCartState } from './cartReducer'

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [{ items }, dispatch] = useReducer(cartReducer, initialCartState)

  const cart = useMemo<CartContextValue>(() => {
    const lines = calculateLines(items)
    return { items, lines, itemCount: countItems(lines), ...calculateTotals(lines) }
  }, [items])

  const actions = useMemo<CartActions>(
    () => ({
      addItem: (product, quantity = 1) => dispatch({ type: 'add', product, quantity }),
      setQuantity: (productId, quantity) => dispatch({ type: 'setQuantity', productId, quantity }),
      removeItem: (productId) => dispatch({ type: 'remove', productId }),
      clearCart: () => dispatch({ type: 'clear' }),
      loadItems: (loaded) => dispatch({ type: 'load', items: loaded }),
    }),
    [],
  )

  return (
    <CartActionsContext value={actions}>
      <CartContext value={cart}>{children}</CartContext>
    </CartActionsContext>
  )
}
