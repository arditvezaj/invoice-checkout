import type { Order } from '../domain/types'
import { formatItemCount } from '../domain/units'
import { InvoiceTable } from './InvoiceTable'
import { TotalsSummary } from './TotalsSummary'

interface OrderConfirmationProps {
  order: Order
  onNewOrder: () => void
}

export const OrderConfirmation = ({ order, onNewOrder }: OrderConfirmationProps) => {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  const invoiceCount = order.invoices.length

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-green-700">Order placed</p>
            <h2 className="text-xl font-bold">Order ID: {order.id}</h2>
            <p className="text-sm text-gray-500">
              {formatItemCount(itemCount)} split into {invoiceCount}{' '}
              {invoiceCount === 1 ? 'invoice' : 'invoices'}
            </p>
          </div>
          <button
            type="button"
            onClick={onNewOrder}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            New order
          </button>
        </div>
        <div className="mt-4 max-w-xs">
          <TotalsSummary
            subtotalCents={order.subtotalCents}
            vatCents={order.vatCents}
            totalCents={order.totalCents}
          />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Invoices ({invoiceCount})</h2>
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {order.invoices.map((invoice) => (
            <InvoiceTable key={invoice.number} invoice={invoice} />
          ))}
        </div>
      </div>
    </section>
  )
}
