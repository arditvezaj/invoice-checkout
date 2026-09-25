import { Checkout } from './components/Checkout'

const App = () => (
  <div className="mx-auto min-h-screen max-w-7xl px-4 py-6 text-gray-800 print:max-w-none print:p-0">
    <header className="mb-6 print:hidden">
      <h1 className="text-2xl font-bold">Invoice Checkout</h1>
      <p className="text-gray-600">
        Checkout simulator that splits orders into invoices following government rules.
      </p>
    </header>
    <main>
      <Checkout />
    </main>
  </div>
)

export default App
