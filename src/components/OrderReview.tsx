import { useMemo } from 'react'
import { splitIntoInvoices } from '../domain/invoicing'
import { formatMoney } from '../domain/money'
import { calculateLine } from '../domain/pricing'
import { DEFAULT_INVOICE_RULES } from '../domain/types'
import { formatItemCount } from '../domain/units'
import { useCart } from '../state/cartContext'
import { TotalsSummary } from './TotalsSummary'

interface OrderReviewProps {
  onBack: () => void
  onPlaceOrder: () => void
}

const cell = 'px-4 py-2 text-right'

export const OrderReview = ({ onBack, onPlaceOrder }: OrderReviewProps) => {
  const { items, itemCount, subtotalCents, vatCents, totalCents } = useCart()
  const invoiceCount = useMemo(() => splitIntoInvoices(items).length, [items])
  const lines = items.map((item) => calculateLine(item.product, item.quantity))
  const { maxInvoiceTotalCents, maxQuantityPerLine } = DEFAULT_INVOICE_RULES

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="self-start overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <h2 className="border-b border-gray-200 px-4 py-3 text-lg font-semibold">
          Review your order{' '}
          <span className="text-sm font-normal text-gray-500">({formatItemCount(itemCount)})</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Product</th>
                <th className={`${cell} font-medium`}>Qty</th>
                <th className={`${cell} font-medium`}>Price</th>
                <th className={`${cell} font-medium`}>Discount</th>
                <th className={`${cell} font-medium`}>VAT %</th>
                <th className={`${cell} font-medium`}>Net</th>
                <th className={`${cell} font-medium`}>VAT</th>
                <th className={`${cell} font-medium`}>Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lines.map((line) => (
                <tr key={line.product.id}>
                  <td className="px-4 py-2 font-medium">{line.product.name}</td>
                  <td className={cell}>{line.quantity}</td>
                  <td className={cell}>{formatMoney(line.product.priceCents)}</td>
                  <td className={cell}>
                    {line.product.discountCents > 0 ? formatMoney(line.product.discountCents) : '—'}
                  </td>
                  <td className={cell}>{line.product.vatRate}%</td>
                  <td className={cell}>{formatMoney(line.subtotalCents)}</td>
                  <td className={cell}>{formatMoney(line.vatCents)}</td>
                  <td className={`${cell} font-medium`}>{formatMoney(line.totalCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-6">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <div className="mt-3">
          <TotalsSummary subtotalCents={subtotalCents} vatCents={vatCents} totalCents={totalCents} />
        </div>

        <div className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
          <p className="font-medium">
            This order will be split into {invoiceCount} {invoiceCount === 1 ? 'invoice' : 'invoices'}.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-blue-800">
            <li>Max {formatMoney(maxInvoiceTotalCents, 0)} per invoice, VAT included</li>
            <li>Products over {formatMoney(maxInvoiceTotalCents, 0)} get their own invoice</li>
            <li>Max {maxQuantityPerLine} units of the same product per invoice</li>
          </ul>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Back to cart
          </button>
          <button
            type="button"
            onClick={onPlaceOrder}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Place order
          </button>
        </div>
      </aside>
    </div>
  )
}
