import { useState } from 'react'
import { createOrder } from '../domain/invoicing'
import { formatMoney } from '../domain/money'
import type { Order } from '../domain/types'
import { formatItemCount } from '../domain/units'
import { useCart, useCartActions } from '../state/cartContext'
import { Button } from './Button'
import { Cart } from './Cart'
import { CheckoutSteps } from './CheckoutSteps'
import { OrderConfirmation } from './OrderConfirmation'
import { OrderReview } from './OrderReview'
import { ProductCatalog } from './ProductCatalog'

type CheckoutState =
  | { step: 'shop' }
  | { step: 'review'; order: Order }
  | { step: 'complete'; order: Order }

export const Checkout = () => {
  const { items, itemCount, total } = useCart()
  const { clearCart } = useCartActions()
  const [state, setState] = useState<CheckoutState>({ step: 'shop' })
  const [placedOrders, setPlacedOrders] = useState(0)

  const goTo = (next: CheckoutState) => {
    setState(next)
    window.scrollTo(0, 0)
  }

  const reviewOrder = () =>
    goTo({ step: 'review', order: createOrder(String(placedOrders + 1), items) })

  const placeOrder = (order: Order) => {
    setPlacedOrders((count) => count + 1)
    clearCart()
    goTo({ step: 'complete', order })
  }

  const backToShop = () => goTo({ step: 'shop' })

  return (
    <>
      <CheckoutSteps current={state.step} />

      {state.step === 'shop' && (
        <>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <ProductCatalog />
            <Cart onCheckout={reviewOrder} />
          </div>

          {itemCount > 0 && (
            <>
              <div className="h-20 lg:hidden" />
              <div className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white px-4 py-3 shadow-lg lg:hidden">
                <div className="flex items-center justify-between gap-3">
                  <a href="#cart" className="min-w-0 text-sm">
                    <span className="block font-semibold">{formatMoney(total)}</span>
                    <span className="block text-gray-500 underline">
                      {formatItemCount(itemCount)} · View cart
                    </span>
                  </a>
                  <Button onClick={reviewOrder}>Checkout</Button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {state.step === 'review' && (
        <OrderReview
          order={state.order}
          onBack={backToShop}
          onPlaceOrder={() => placeOrder(state.order)}
        />
      )}

      {state.step === 'complete' && (
        <OrderConfirmation order={state.order} onNewOrder={backToShop} />
      )}
    </>
  )
}
