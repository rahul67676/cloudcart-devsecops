import { useRef, useState } from 'react'
import Layout from './components/layout/Layout'
import EmptyState from './components/common/EmptyState'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import useNavigation from './hooks/useNavigation'
import useCart from './hooks/useCart'
import { createOrder } from './services/orderService'

import './App.css'
import './styles/components.css'
import './styles/layout.css'
import './styles/home.css'
import './styles/products.css'
import './styles/shop.css'
import './styles/storefront.css'

const REVIEW_KEY = 'cloudcart-checkout-review'

function needsReview() {
  try {
    return localStorage.getItem(REVIEW_KEY) === '1'
  } catch {
    return false
  }
}

function App() {
  const { currentPage, navigate } = useNavigation()
  const cart = useCart()
  const [searchQuery, setSearchQuery] = useState('')

  const [busy, setBusy] = useState(false)
  const [blocked, setBlocked] = useState(needsReview)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const checkoutLock = useRef(false)

  function markReview(required) {
    setBlocked(required)

    try {
      if (required) {
        localStorage.setItem(REVIEW_KEY, '1')
      } else {
        localStorage.removeItem(REVIEW_KEY)
      }
    } catch {
      // In-memory checkout protection remains active.
    }
  }

  function safeNavigate(page) {
    if (!checkoutLock.current) {
      if (page === 'products') setSearchQuery('')
      navigate(page)
    }
  }

  function handleSearch(query = '') {
    if (checkoutLock.current) return
    setSearchQuery(query)
    navigate('products')
  }

  function handleAddToCart(product) {
    if (checkoutLock.current) return

    cart.addToCart(product)
    setMessage('')
    setError('')
  }

  async function handleCheckout() {
    if (
      checkoutLock.current ||
      blocked ||
      cart.items.length === 0
    ) return

    checkoutLock.current = true
    setBusy(true)
    setMessage('')
    setError('')

    const createdOrders = []

    try {
      for (const item of cart.items) {
        // Record pending review before each POST.
        markReview(true)

        const order = await createOrder(
          item.id,
          item.quantity
        )

        createdOrders.push(order.id)

        // Remove only successfully ordered items.
        cart.removeItem(item.id)

        markReview(false)
      }

      setMessage(
        `Order placed successfully! Order ID(s): ${
          createdOrders.join(', ')
        }`
      )

      navigate('orders')
    } catch (requestError) {
      const rejected = (
        requestError.code === 'HTTP_ERROR' &&
        [400, 404, 409, 422].includes(
          requestError.status
        )
      )

      markReview(!rejected)

      const completed = createdOrders.length
        ? `Completed order(s): ${
            createdOrders.join(', ')
          }. `
        : ''

      const guidance = rejected
        ? 'Review the remaining cart and product stock.'
        : 'The order outcome may be uncertain. Check Order History before submitting again.'

      setError(
        `${completed}${requestError.message}. ${guidance}`
      )
    } finally {
      checkoutLock.current = false
      setBusy(false)
    }
  }

  function renderPage() {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            onExplore={handleSearch}
            onAddToCart={handleAddToCart}
          />
        )

      case 'products':
        return (
          <ProductsPage
            searchQuery={searchQuery}
            onAddToCart={handleAddToCart}
          />
        )

      case 'cart':
        return (
          <CartPage
            cart={cart}
            busy={busy}
            blocked={blocked}
            message={message}
            error={error}
            onCheckout={handleCheckout}
            onBrowse={() => safeNavigate('products')}
            onOrders={() => safeNavigate('orders')}
            onReview={() => {
              markReview(false)
              setError(
                'Confirm that the remaining cart does not contain an already placed order.'
              )
            }}
          />
        )

      case 'orders':
        return (
          <OrdersPage
            message={message}
            onBrowse={() => safeNavigate('products')}
          />
        )

      default:
        return (
          <EmptyState
            title="Page not found"
            message="The requested page is unavailable."
            actionLabel="Back to Home"
            onAction={() => safeNavigate('home')}
          />
        )
    }
  }

  return (
    <Layout
      currentPage={currentPage}
      cartCount={cart.count}
      onNavigate={safeNavigate}
      onSearch={handleSearch}
    >
      {renderPage()}
    </Layout>
  )
}

export default App
