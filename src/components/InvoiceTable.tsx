import { exceedsInvoiceLimit } from '../domain/invoicing'
import { formatAmount, formatMoney, formatNumber } from '../domain/money'
import { DEFAULT_INVOICE_RULES } from '../domain/types'
import type { Invoice } from '../domain/types'
import { unitLabel } from '../domain/units'

const cell = 'border border-gray-300 px-3 py-2'
const numberCell = `${cell} text-right`

export const InvoiceTable = ({ invoice }: { invoice: Invoice }) => {
  const isSingleProduct =
    invoice.lines.length === 1 && exceedsInvoiceLimit(invoice.lines[0].product)

  const totals = [
    { label: 'Subtotal', cents: invoice.subtotalCents },
    { label: 'VAT', cents: invoice.vatCents },
    { label: 'Total', cents: invoice.totalCents },
  ]

  return (
    <div className="overflow-x-auto bg-white shadow-sm">
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead>
          <tr>
            <th colSpan={6} className={`${cell} bg-gray-50 text-left text-base font-semibold`}>
              Invoice {invoice.number}
              {isSingleProduct && (
                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Single product over {formatMoney(DEFAULT_INVOICE_RULES.maxInvoiceTotalCents, 0)}
                </span>
              )}
            </th>
          </tr>
          <tr className="font-semibold">
            <th className={`${cell} text-left`}>Description</th>
            <th className={numberCell}>QTY</th>
            <th className={numberCell}>Price</th>
            <th className={numberCell}>Discount</th>
            <th className={numberCell}>VAT</th>
            <th className={`${cell} text-left`}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map(({ product, quantity, subtotalCents, vatCents, totalCents }) => (
            <tr key={product.id}>
              <td className={cell}>
                {product.name}
                {product.unit !== 'piece' && (
                  <span className="text-gray-500"> ({unitLabel(product.unit)})</span>
                )}
              </td>
              <td className={numberCell}>{quantity}</td>
              <td className={numberCell}>{formatNumber(product.priceCents)}</td>
              <td className={numberCell}>
                {product.discountCents > 0 ? formatNumber(product.discountCents) : '0'}
              </td>
              <td className={numberCell}>{product.vatRate}%</td>
              <td className={`${cell} whitespace-nowrap`}>
                <span className="text-gray-500">
                  {formatAmount(subtotalCents)} + {formatAmount(vatCents)} ={' '}
                </span>
                <span className="font-medium">{formatAmount(totalCents)}</span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {totals.map(({ label, cents }) => (
            <tr key={label}>
              <td colSpan={5} className={numberCell}>
                {label}
              </td>
              <td className={`${cell} font-semibold`}>{formatAmount(cents)}</td>
            </tr>
          ))}
        </tfoot>
      </table>
    </div>
  )
}
