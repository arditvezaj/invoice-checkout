import { DEFAULT_INVOICE_RULES, exceedsInvoiceLimit } from '../domain/invoicing'
import { formatAmount, formatMoney, formatNumber } from '../domain/money'
import type { Invoice } from '../domain/types'
import { unitLabel } from '../domain/units'

const cell = 'border border-gray-300 px-2 py-1.5 sm:px-3 sm:py-2'
const numberCell = `${cell} text-right`

export const InvoiceTable = ({ invoice }: { invoice: Invoice }) => {
  const isSingleProduct =
    invoice.lines.length === 1 && exceedsInvoiceLimit(invoice.lines[0].product)

  const totals = [
    { label: 'Subtotal', amount: invoice.subtotal },
    { label: 'VAT', amount: invoice.vat },
    { label: 'Total', amount: invoice.total },
  ]

  return (
    <div className="overflow-x-auto bg-white shadow-sm break-inside-avoid print:mb-6 print:overflow-visible print:shadow-none">
      <table className="w-full min-w-[480px] border-collapse text-xs sm:min-w-[560px] sm:text-sm">
        <caption className="border border-b-0 border-gray-300 bg-gray-50 px-2 py-1.5 text-left text-base font-semibold sm:px-3 sm:py-2">
          Invoice {invoice.number}
          {isSingleProduct && (
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
              Single product over {formatMoney(DEFAULT_INVOICE_RULES.maxInvoiceTotal, 0)}
            </span>
          )}
        </caption>
        <thead>
          <tr className="font-semibold">
            <th scope="col" className={`${cell} text-left`}>Description</th>
            <th scope="col" className={numberCell}>QTY</th>
            <th scope="col" className={numberCell}>Price</th>
            <th scope="col" className={numberCell}>Discount</th>
            <th scope="col" className={numberCell}>VAT</th>
            <th scope="col" className={`${cell} text-left`}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map(({ product, quantity, subtotal, vat, total }) => (
            <tr key={product.id}>
              <td className={cell}>
                {product.name}
                {product.unit !== 'piece' && (
                  <span className="text-gray-500"> ({unitLabel(product.unit)})</span>
                )}
              </td>
              <td className={numberCell}>{quantity}</td>
              <td className={numberCell}>{formatNumber(product.price)}</td>
              <td className={numberCell}>
                {product.discount > 0 ? formatNumber(product.discount) : '0'}
              </td>
              <td className={numberCell}>{product.vatRate}%</td>
              <td className={`${cell} whitespace-nowrap`}>
                <span className="text-gray-500">
                  {formatAmount(subtotal)} + {formatAmount(vat)} ={' '}
                </span>
                <span className="font-medium">{formatAmount(total)}</span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {totals.map(({ label, amount }) => (
            <tr key={label}>
              <th scope="row" colSpan={5} className={`${numberCell} font-normal`}>
                {label}
              </th>
              <td className={`${cell} font-semibold`}>{formatAmount(amount)}</td>
            </tr>
          ))}
        </tfoot>
      </table>
    </div>
  )
}
