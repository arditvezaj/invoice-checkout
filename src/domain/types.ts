export type ProductUnit = 'piece' | 'kg' | 'l'

export interface Product {
  id: string
  name: string
  priceCents: number
  discountCents: number
  vatRate: number
  unit: ProductUnit
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Totals {
  subtotalCents: number
  vatCents: number
  totalCents: number
}

export interface InvoiceLine extends Totals {
  product: Product
  quantity: number
}

export interface Invoice extends Totals {
  number: number
  lines: InvoiceLine[]
}

export interface Order extends Totals {
  id: string
  items: CartItem[]
  invoices: Invoice[]
}

export interface InvoiceRules {
  maxInvoiceTotalCents: number
  maxQuantityPerLine: number
}

export const DEFAULT_INVOICE_RULES: InvoiceRules = {
  maxInvoiceTotalCents: 500_00,
  maxQuantityPerLine: 50,
}
