import { DEFAULT_INVOICE_RULES } from '../domain/invoicing'
import { formatMoney } from '../domain/money'
import type { Order } from '../domain/types'
import { countItems, formatItemCount } from '../domain/units'
import { Button } from './Button'
import { TotalsSummary } from './TotalsSummary'

interface OrderReviewProps {
  order: Order
  onBack: () => void
  onPlaceOrder: () => void
}

const cell = 'px-4 py-2 text-right'
const headerCell = `${cell} font-medium`

export const OrderReview = ({ order, onBack, onPlaceOrder }: OrderReviewProps) => {
  const invoiceCount = order.invoices.length
  const { maxInvoiceTotal, maxQuantityPerLine } = DEFAULT_INVOICE_RULES

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="self-start overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <h2 className="border-b border-gray-200 px-4 py-3 text-lg font-semibold">
          Review your order{' '}
          <span className="text-sm font-normal text-gray-500">
            ({formatItemCount(countItems(order.lines))})
          </span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th scope="col" className="px-4 py-2 text-left font-medium">
                  Product
                </th>
                <th scope="col" className={headerCell}>Qty</th>
                <th scope="col" className={headerCell}>Price</th>
                <th scope="col" className={headerCell}>Discount</th>
                <th scope="col" className={headerCell}>VAT %</th>
                <th scope="col" className={headerCell}>Net</th>
                <th scope="col" className={headerCell}>VAT</th>
                <th scope="col" className={headerCell}>Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {order.lines.map(({ product, quantity, subtotal, vat, total }) => (
                <tr key={product.id}>
                  <td className="px-4 py-2 font-medium">{product.name}</td>
                  <td className={cell}>{quantity}</td>
                  <td className={cell}>{formatMoney(product.price)}</td>
                  <td className={cell}>{product.discount > 0 ? formatMoney(product.discount) : '—'}</td>
                  <td className={cell}>{product.vatRate}%</td>
                  <td className={cell}>{formatMoney(subtotal)}</td>
                  <td className={cell}>{formatMoney(vat)}</td>
                  <td className={`${cell} font-medium`}>{formatMoney(total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <aside
        aria-label="Order summary"
        className="self-start rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-6"
      >
        <h2 className="text-lg font-semibold">Order summary</h2>
        <div className="mt-3">
          <TotalsSummary totals={order} />
        </div>

        <div className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
          <p className="font-medium">
            This order will be split into {invoiceCount} {invoiceCount === 1 ? 'invoice' : 'invoices'}.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-blue-800">
            <li>Max {formatMoney(maxInvoiceTotal, 0)} per invoice, VAT included</li>
            <li>Products over {formatMoney(maxInvoiceTotal, 0)} get their own invoice</li>
            <li>Max {maxQuantityPerLine} units of the same product per invoice</li>
          </ul>
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={onBack} className="flex-1">
            Back to cart
          </Button>
          <Button onClick={onPlaceOrder} className="flex-1">
            Place order
          </Button>
        </div>
      </aside>
    </div>
  )
}
