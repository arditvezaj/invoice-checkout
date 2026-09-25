import { ProductCatalog } from './components/ProductCatalog'

const App = () => (
  <main className="mx-auto min-h-screen max-w-6xl px-4 py-6 text-gray-800">
    <header className="mb-6">
      <h1 className="text-2xl font-bold">Invoice Checkout</h1>
      <p className="text-gray-600">
        Checkout simulator that splits orders into invoices following government rules.
      </p>
    </header>
    <ProductCatalog />
  </main>
)

export default App
