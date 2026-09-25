import { useState } from 'react'
import type { FormEvent } from 'react'
import { formatMoney } from '../domain/money'
import { unitNetCents } from '../domain/pricing'
import type { Product } from '../domain/types'
import { unitLabel } from '../domain/units'
import { useCart } from '../state/cartContext'
import { isValidQuantity, MAX_QUANTITY } from '../state/cartReducer'

export const ProductCard = ({ product }: { product: Product }) => {
  const { items, addItem } = useCart()
  const [quantity, setQuantity] = useState('1')

  const parsed = Number(quantity)
  const isValid = isValidQuantity(parsed)
  const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0
  const hasDiscount = product.discountCents > 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!isValid) return
    addItem(product, parsed)
    setQuantity('1')
  }

  return (
    <li className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">{product.name}</h3>
        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
          VAT {product.vatRate}%
        </span>
      </div>
      <p className="text-sm text-gray-500">per {unitLabel(product.unit)}</p>

      <div className="mt-3 flex flex-wrap items-baseline gap-2">
        <span className="text-xl font-bold">{formatMoney(unitNetCents(product))}</span>
        {hasDiscount && (
          <>
            <span className="text-sm text-gray-400 line-through">
              {formatMoney(product.priceCents)}
            </span>
            <span className="rounded bg-green-100 px-1.5 py-0.5 text-xs font-medium text-green-700">
              −{formatMoney(product.discountCents)}
            </span>
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-auto flex gap-2 pt-4">
        <input
          type="number"
          min={1}
          max={MAX_QUANTITY}
          step={1}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          aria-label={`Quantity of ${product.name}`}
          className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!isValid}
          className="flex-1 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add to cart
        </button>
      </form>

      <p className="mt-2 h-4 text-xs text-blue-600">{inCart > 0 && `${inCart} in cart`}</p>
    </li>
  )
}
