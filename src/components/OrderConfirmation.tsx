import type { Order } from '../domain/types'
import { countItems, formatItemCount } from '../domain/units'
import { Button } from './Button'
import { InvoiceTable } from './InvoiceTable'
import { TotalsSummary } from './TotalsSummary'

interface OrderConfirmationProps {
  order: Order
  onNewOrder: () => void
}

export const OrderConfirmation = ({ order, onNewOrder }: OrderConfirmationProps) => {
  const invoiceCount = order.invoices.length

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-green-700">Order placed</p>
            <h2 className="text-xl font-bold">Order ID: {order.id}</h2>
            <p className="text-sm text-gray-500">
              {formatItemCount(countItems(order.lines))} split into {invoiceCount}{' '}
              {invoiceCount === 1 ? 'invoice' : 'invoices'}
            </p>
          </div>
          <div className="flex gap-2 print:hidden">
            <Button variant="secondary" onClick={() => window.print()}>
              Print invoices
            </Button>
            <Button onClick={onNewOrder}>New order</Button>
          </div>
        </div>
        <div className="mt-4 max-w-xs">
          <TotalsSummary totals={order} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Invoices ({invoiceCount})</h2>
        <div className="grid items-start gap-6 xl:grid-cols-2 print:block">
          {order.invoices.map((invoice) => (
            <InvoiceTable key={invoice.number} invoice={invoice} />
          ))}
        </div>
      </div>
    </section>
  )
}
