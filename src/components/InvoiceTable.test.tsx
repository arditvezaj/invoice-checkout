import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { splitIntoInvoices } from '../domain/invoicing'
import { cartOf } from '../test/helpers'
import { InvoiceTable } from './InvoiceTable'

const cellsOf = (table: HTMLElement) =>
  [...table.querySelectorAll('tr')].map((row) =>
    [...row.querySelectorAll('th, td')].map((cell) => cell.textContent),
  )

describe('InvoiceTable', () => {
  it('renders invoice 1 of the PDF cell by cell', () => {
    const [invoice] = splitIntoInvoices(
      cartOf([
        ['water', 50],
        ['chips', 38],
        ['coca-cola', 50],
        ['chocolate', 38],
        ['hand-soap', 50],
        ['fish', 9],
        ['humus', 4],
        ['bananas', 1],
      ]),
    )
    render(<InvoiceTable invoice={invoice} />)

    expect(cellsOf(screen.getByRole('table', { name: 'Invoice 1' }))).toEqual([
      ['Description', 'QTY', 'Price', 'Discount', 'VAT', 'Total'],
      ['Bottle of Water', '50', '0.25', '0', '8%', '12.5 + 1 = 13.5'],
      ['Chips', '38', '2.40', '0', '8%', '91.2 + 7.296 = 98.496'],
      ['Coca Cola', '50', '0.50', '0.10', '18%', '20 + 3.6 = 23.6'],
      ['Chocolate Bar', '38', '1.25', '0', '22%', '47.5 + 10.45 = 57.95'],
      ['Hand Soap', '50', '3.78', '0', '8%', '189 + 15.12 = 204.12'],
      ['Fish Meat (kg)', '9', '8.30', '0', '18%', '74.7 + 13.446 = 88.146'],
      ['Humus', '4', '2.66', '0', '18%', '10.64 + 1.915 = 12.555'],
      ['Bananas (kg)', '1', '1.25', '0', '22%', '1.25 + 0.275 = 1.525'],
      ['Subtotal', '446.79'],
      ['VAT', '53.102'],
      ['Total', '499.892'],
    ])
  })

  it('flags a single product over $500', () => {
    const [invoice] = splitIntoInvoices(cartOf([['tv', 1]]))
    render(<InvoiceTable invoice={invoice} />)

    expect(
      screen.getByRole('table', { name: /^Invoice 1.*Single product over \$500$/ }),
    ).toBeInTheDocument()
  })
})
