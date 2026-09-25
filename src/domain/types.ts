export type Money = number

export type ProductUnit = 'piece' | 'kg' | 'l'

export interface Product {
  id: string
  name: string
  price: Money
  discount: Money
  vatRate: number
  unit: ProductUnit
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Totals {
  subtotal: Money
  vat: Money
  total: Money
}

export interface LineItem extends Totals {
  product: Product
  quantity: number
}

export interface Invoice extends Totals {
  number: number
  lines: LineItem[]
}

export interface Order extends Totals {
  id: string
  lines: LineItem[]
  invoices: Invoice[]
}

export interface InvoiceRules {
  maxInvoiceTotal: Money
  maxQuantityPerLine: number
}
