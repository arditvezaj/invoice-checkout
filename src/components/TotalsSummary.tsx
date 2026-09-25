import { formatMoney } from '../domain/money'
import type { Totals } from '../domain/types'

export const TotalsSummary = ({ totals }: { totals: Totals }) => (
  <dl className="space-y-1 text-sm">
    <div className="flex justify-between">
      <dt className="text-gray-600">Subtotal</dt>
      <dd>{formatMoney(totals.subtotal)}</dd>
    </div>
    <div className="flex justify-between">
      <dt className="text-gray-600">VAT</dt>
      <dd>{formatMoney(totals.vat)}</dd>
    </div>
    <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold">
      <dt>Total</dt>
      <dd>{formatMoney(totals.total)}</dd>
    </div>
  </dl>
)
