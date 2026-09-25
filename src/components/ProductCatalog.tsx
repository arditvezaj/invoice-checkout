import { useState } from 'react'
import { PRODUCTS } from '../data/products'
import { ProductCard } from './ProductCard'

export const ProductCatalog = () => {
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()
  const products = PRODUCTS.filter((product) => product.name.toLowerCase().includes(query))

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Products</h2>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search products"
          aria-label="Search products"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none sm:w-64"
        />
      </div>

      {products.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-gray-500">
          No products match “{search}”.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  )
}
