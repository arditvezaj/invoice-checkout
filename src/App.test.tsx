import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UserEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { CartProvider } from './state/CartProvider'

const renderApp = () => {
  render(
    <CartProvider>
      <App />
    </CartProvider>,
  )
  return userEvent.setup()
}

const cart = () => within(screen.getByRole('complementary', { name: 'Cart' }))

const productCard = (name: string) => {
  const card = screen.getByRole('heading', { name, level: 3 }).closest('li')
  if (!card) throw new Error(`No product card for ${name}`)
  return within(card)
}

const addToCart = async (user: UserEvent, name: string, quantity: string) => {
  const input = productCard(name).getByRole('textbox', { name: `Quantity of ${name}` })
  await user.clear(input)
  await user.type(input, quantity)
  await user.click(productCard(name).getByRole('button', { name: 'Add to cart' }))
}

const placeOrder = async (user: UserEvent) => {
  await user.click(cart().getByRole('button', { name: 'Checkout' }))
  await user.click(screen.getByRole('button', { name: 'Place order' }))
}

describe('shopping', () => {
  it('starts with an empty cart', () => {
    renderApp()
    expect(cart().getByRole('heading', { name: 'Cart (0 items)' })).toBeInTheDocument()
    expect(cart().getByText(/Your cart is empty/)).toBeInTheDocument()
  })

  it('adds products to the cart and updates the totals', async () => {
    const user = renderApp()
    await addToCart(user, 'Coca Cola', '3')

    expect(cart().getByRole('heading', { name: 'Cart (3 items)' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'Cart' })).toHaveTextContent(
      'Subtotal$1.20VAT$0.22Total$1.42',
    )
    expect(productCard('Coca Cola').getByText('3 in cart')).toBeInTheDocument()
  })

  it('rejects quantities like 1e2 on a product card', async () => {
    const user = renderApp()
    const input = productCard('Chips').getByRole('textbox', { name: 'Quantity of Chips' })
    await user.clear(input)
    await user.type(input, '1e2')

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Whole number from 1 to 9,999')
    expect(productCard('Chips').getByRole('button', { name: 'Add to cart' })).toBeDisabled()
  })

  it('edits quantities in the cart and ignores invalid input', async () => {
    const user = renderApp()
    await addToCart(user, 'Chips', '1')
    await user.click(cart().getByRole('button', { name: 'Increase Chips' }))

    const input = cart().getByRole('textbox', { name: 'Quantity of Chips in cart' })
    expect(input).toHaveValue('2')

    await user.clear(input)
    await user.type(input, '1e3')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    await user.tab()
    expect(input).toHaveValue('1')
    expect(cart().getByRole('heading', { name: 'Cart (1 item)' })).toBeInTheDocument()

    await user.click(cart().getByRole('button', { name: 'Remove Chips' }))
    expect(cart().getByText(/Your cart is empty/)).toBeInTheDocument()
  })
})

describe('checkout', () => {
  it('places the PDF scenario order and shows 13 invoices', async () => {
    const user = renderApp()
    await user.click(cart().getByRole('button', { name: 'Load PDF scenario' }))
    expect(cart().getByRole('heading', { name: 'Cart (1,620 items)' })).toBeInTheDocument()

    await user.click(cart().getByRole('button', { name: 'Checkout' }))
    expect(screen.getByText('This order will be split into 13 invoices.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Place order' }))
    expect(screen.getByRole('heading', { name: 'Order ID: 1' })).toBeInTheDocument()
    expect(screen.getByText('1,620 items split into 13 invoices')).toBeInTheDocument()
    expect(screen.getByText('$6,861.28')).toBeInTheDocument()

    const invoices = screen.getAllByRole('table', { name: /^Invoice \d+/ })
    expect(invoices).toHaveLength(13)
    expect(invoices[0]).toHaveAccessibleName(/^Invoice 1.*Single product over \$500$/)
  })

  it('keeps the cart and the next order ID when going back from review', async () => {
    const user = renderApp()
    await user.click(cart().getByRole('button', { name: 'Load PDF scenario' }))
    await user.click(cart().getByRole('button', { name: 'Checkout' }))
    await user.click(screen.getByRole('button', { name: 'Back to cart' }))
    expect(cart().getByRole('heading', { name: 'Cart (1,620 items)' })).toBeInTheDocument()

    await placeOrder(user)
    expect(screen.getByRole('heading', { name: 'Order ID: 1' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'New order' }))
    expect(cart().getByRole('heading', { name: 'Cart (0 items)' })).toBeInTheDocument()

    await addToCart(user, 'TV', '2')
    await placeOrder(user)
    expect(screen.getByRole('heading', { name: 'Order ID: 2' })).toBeInTheDocument()
    expect(screen.getAllByRole('table', { name: /Single product over \$500/ })).toHaveLength(2)
  })
})
