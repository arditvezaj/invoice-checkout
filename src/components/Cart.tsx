import { formatItemCount } from '../domain/units'
import { useCart } from '../state/cartContext'
import { CartItemRow } from './CartItemRow'
import { TotalsSummary } from './TotalsSummary'

export const Cart = ({ onCheckout }: { onCheckout: () => void }) => {
  const { items, itemCount, subtotalCents, vatCents, totalCents, clearCart, loadScenario } =
    useCart()

  return (
    <aside
      id="cart"
      className="flex flex-col self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          Cart <span className="text-sm font-normal text-gray-500">({formatItemCount(itemCount)})</span>
        </h2>
        <div className="flex gap-3 text-xs font-medium">
          <button type="button" onClick={loadScenario} className="text-blue-600 hover:underline">
            Load PDF scenario
          </button>
          {items.length > 0 && (
            <button type="button" onClick={clearCart} className="text-gray-500 hover:underline">
              Clear
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          Your cart is empty. Add products or load the PDF scenario.
        </p>
      ) : (
        <>
          <ul className="-mx-4 mt-2 min-h-0 flex-1 divide-y divide-gray-100 overflow-y-auto px-4">
            {items.map((item) => (
              <CartItemRow key={item.product.id} item={item} />
            ))}
          </ul>
          <div className="mt-2 border-t border-gray-200 pt-3">
            <TotalsSummary
              subtotalCents={subtotalCents}
              vatCents={vatCents}
              totalCents={totalCents}
            />
            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
            >
              Checkout
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
