import { SCENARIO_CART } from '../data/products'
import { formatItemCount } from '../domain/units'
import { useCart, useCartActions } from '../state/cartContext'
import { Button } from './Button'
import { CartItemRow } from './CartItemRow'
import { TotalsSummary } from './TotalsSummary'

export const Cart = ({ onCheckout }: { onCheckout: () => void }) => {
  const cart = useCart()
  const { clearCart, loadItems } = useCartActions()
  const loadScenario = () => loadItems(SCENARIO_CART)

  return (
    <aside
      id="cart"
      aria-label="Cart"
      className="flex flex-col self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          Cart{' '}
          <span className="text-sm font-normal text-gray-500">
            ({formatItemCount(cart.itemCount)})
          </span>
        </h2>
        {cart.lines.length > 0 && (
          <div className="flex gap-3">
            <Button variant="text" onClick={loadScenario} className="text-blue-600">
              Load PDF scenario
            </Button>
            <Button variant="text" onClick={clearCart} className="text-gray-500">
              Clear
            </Button>
          </div>
        )}
      </div>

      {cart.lines.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-gray-500">
            Your cart is empty. Add products or load the order from the PDF.
          </p>
          <Button variant="outline" onClick={loadScenario} className="mt-4">
            Load PDF scenario
          </Button>
        </div>
      ) : (
        <>
          <ul className="-mx-4 mt-2 min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto px-4">
            {cart.lines.map((line) => (
              <CartItemRow key={line.product.id} line={line} />
            ))}
          </ul>
          <div className="mt-2 border-t border-gray-200 pt-3">
            <TotalsSummary totals={cart} />
            <Button onClick={onCheckout} className="mt-4 w-full">
              Checkout
            </Button>
          </div>
        </>
      )}
    </aside>
  )
}
