import { memo, useId, useState } from 'react'
import type { FormEvent } from 'react'
import { formatMoney } from '../domain/money'
import { unitNet } from '../domain/pricing'
import type { Product } from '../domain/types'
import { unitLabel } from '../domain/units'
import { useCartActions } from '../state/cartContext'
import { isValidQuantity, MAX_QUANTITY, parseQuantity } from '../state/cartReducer'
import { Button } from './Button'

interface ProductCardProps {
  product: Product
  inCart: number
}

const ProductCardView = ({ product, inCart }: ProductCardProps) => {
  const { addItem } = useCartActions()
  const [quantity, setQuantity] = useState('1')
  const messageId = useId()

  const parsed = parseQuantity(quantity)
  const isValid = isValidQuantity(parsed)
  const showError = quantity.trim() !== '' && !isValid
  const hasDiscount = product.discount > 0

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
        <span className="text-xl font-bold">{formatMoney(unitNet(product))}</span>
        {hasDiscount && (
          <>
            <span className="text-sm text-gray-400 line-through">{formatMoney(product.price)}</span>
            <span className="rounded bg-green-100 px-1.5 py-0.5 text-xs font-medium text-green-700">
              −{formatMoney(product.discount)}
            </span>
          </>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-auto flex gap-2 pt-4">
        <input
          type="text"
          inputMode="numeric"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          aria-label={`Quantity of ${product.name}`}
          aria-invalid={showError}
          aria-describedby={messageId}
          className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none aria-invalid:border-red-500"
        />
        <Button type="submit" size="sm" disabled={!isValid} className="flex-1">
          Add to cart
        </Button>
      </form>

      <p
        id={messageId}
        aria-live="polite"
        className={`mt-2 h-4 text-xs ${showError ? 'text-red-600' : 'text-blue-600'}`}
      >
        {showError
          ? `Whole number from 1 to ${MAX_QUANTITY.toLocaleString('en-US')}`
          : inCart > 0 && `${inCart} in cart`}
      </p>
    </li>
  )
}

export const ProductCard = memo(ProductCardView)
