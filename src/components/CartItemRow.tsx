import { useState } from 'react'
import { formatMoney } from '../domain/money'
import { calculateLine, unitNetCents } from '../domain/pricing'
import type { CartItem } from '../domain/types'
import { unitLabel } from '../domain/units'
import { useCart } from '../state/cartContext'
import { isValidQuantity, MAX_QUANTITY } from '../state/cartReducer'

const stepButton =
  'h-8 w-8 text-lg leading-none text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40'

export const CartItemRow = ({ item }: { item: CartItem }) => {
  const { setQuantity, removeItem } = useCart()
  const [draft, setDraft] = useState<string | null>(null)
  const { product, quantity } = item
  const line = calculateLine(product, quantity)

  const handleChange = (value: string) => {
    setDraft(value)
    const parsed = Number(value)
    if (value.trim() !== '' && isValidQuantity(parsed)) setQuantity(product.id, parsed)
  }

  return (
    <li className="py-3">
      <div className="flex justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{product.name}</p>
          <p className="text-xs text-gray-500">
            {formatMoney(unitNetCents(product))} / {unitLabel(product.unit)} · VAT {product.vatRate}%
          </p>
        </div>
        <p className="shrink-0 font-medium">{formatMoney(line.subtotalCents)}</p>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center overflow-hidden rounded-lg border border-gray-300">
          <button
            type="button"
            onClick={() => setQuantity(product.id, quantity - 1)}
            disabled={quantity <= 1}
            aria-label={`Decrease ${product.name}`}
            className={stepButton}
          >
            −
          </button>
          <input
            type="text"
            inputMode="numeric"
            value={draft ?? String(quantity)}
            onChange={(event) => handleChange(event.target.value)}
            onBlur={() => setDraft(null)}
            aria-label={`Quantity of ${product.name} in cart`}
            className="h-8 w-14 border-x border-gray-300 text-center text-sm focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setQuantity(product.id, quantity + 1)}
            disabled={quantity >= MAX_QUANTITY}
            aria-label={`Increase ${product.name}`}
            className={stepButton}
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={() => removeItem(product.id)}
          className="text-xs font-medium text-red-600 hover:underline"
        >
          Remove
        </button>
      </div>
    </li>
  )
}
