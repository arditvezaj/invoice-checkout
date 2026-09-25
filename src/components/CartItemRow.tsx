import { useState } from 'react'
import { formatMoney } from '../domain/money'
import { unitNet } from '../domain/pricing'
import type { LineItem } from '../domain/types'
import { unitLabel } from '../domain/units'
import { useCartActions } from '../state/cartContext'
import { isValidQuantity, MAX_QUANTITY, parseQuantity } from '../state/cartReducer'
import { Button } from './Button'

const stepButton =
  'h-8 w-8 text-lg leading-none text-gray-600 hover:bg-gray-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40'

export const CartItemRow = ({ line }: { line: LineItem }) => {
  const { setQuantity, removeItem } = useCartActions()
  const [draft, setDraft] = useState<string | null>(null)
  const { product, quantity, subtotal } = line
  const isDraftInvalid =
    draft !== null && draft.trim() !== '' && !isValidQuantity(parseQuantity(draft))

  const handleChange = (value: string) => {
    setDraft(value)
    const parsed = parseQuantity(value)
    if (isValidQuantity(parsed)) setQuantity(product.id, parsed)
  }

  return (
    <li className="py-3">
      <div className="flex justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{product.name}</p>
          <p className="text-xs text-gray-500">
            {formatMoney(unitNet(product))} / {unitLabel(product.unit)} · VAT {product.vatRate}%
          </p>
        </div>
        <p className="shrink-0 font-medium">{formatMoney(subtotal)}</p>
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
            aria-invalid={isDraftInvalid}
            className="h-8 w-14 border-x border-gray-300 text-center text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none focus:ring-inset aria-invalid:bg-red-50 aria-invalid:text-red-700"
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
        <Button
          variant="text"
          onClick={() => removeItem(product.id)}
          aria-label={`Remove ${product.name}`}
          className="text-red-600"
        >
          Remove
        </Button>
      </div>
    </li>
  )
}
