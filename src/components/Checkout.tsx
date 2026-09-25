import { useState } from 'react'
import { createOrder } from '../domain/invoicing'
import { formatMoney } from '../domain/money'
import type { Order } from '../domain/types'
import { formatItemCount } from '../domain/units'
import { useCart } from '../state/cartContext'
import { Cart } from './Cart'
import { CheckoutSteps } from './CheckoutSteps'
import type { CheckoutStep } from './CheckoutSteps'
import { OrderConfirmation } from './OrderConfirmation'
import { OrderReview } from './OrderReview'
import { ProductCatalog } from './ProductCatalog'

export const Checkout = () => {
  const { items, itemCount, totalCents, clearCart } = useCart()
  const [step, setStep] = useState<CheckoutStep>('shop')
  const [order, setOrder] = useState<Order | null>(null)
  const [orderNumber, setOrderNumber] = useState(0)

  const goTo = (next: CheckoutStep) => {
    setStep(next)
    window.scrollTo(0, 0)
  }

  const placeOrder = () => {
    const nextNumber = orderNumber + 1
    setOrder(createOrder(String(nextNumber), items))
    setOrderNumber(nextNumber)
    clearCart()
    goTo('complete')
  }

  const startNewOrder = () => {
    setOrder(null)
    goTo('shop')
  }

  return (
    <>
      <CheckoutSteps current={step} />

      {step === 'shop' && (
        <>
          <a
            href="#cart"
            className="mb-4 block rounded-lg border border-gray-300 bg-white px-3 py-2 text-center text-sm font-medium lg:hidden"
          >
            View cart · {formatItemCount(itemCount)} · {formatMoney(totalCents)}
          </a>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <ProductCatalog />
            <Cart onCheckout={() => goTo('review')} />
          </div>
        </>
      )}

      {step === 'review' && (
        <OrderReview onBack={() => goTo('shop')} onPlaceOrder={placeOrder} />
      )}

      {step === 'complete' && order && (
        <OrderConfirmation order={order} onNewOrder={startNewOrder} />
      )}
    </>
  )
}
