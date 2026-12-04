import Layout from './components/layout/Layout'
import EmptyState from './components/common/EmptyState'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import useNavigation from './hooks/useNavigation'

import './App.css'
import './styles/components.css'
import './styles/layout.css'
import './styles/home.css'
import './styles/products.css'

function App() {
  const { currentPage, navigate } = useNavigation()

  function renderPage() {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            onExplore={() => navigate('products')}
          />
        )

      case 'products':
        return <ProductsPage />

      case 'cart':
        return (
          <section className="page-panel">
            <h1>Shopping Cart</h1>

            <EmptyState
              title="Your cart is empty"
              message="Add some products to your cart."
              actionLabel="Browse Products"
              onAction={() => navigate('products')}
            />
          </section>
        )

      case 'orders':
        return (
          <section className="page-panel">
            <h1>Order History</h1>

            <EmptyState
              title="Order history coming soon"
              message="Your orders will be displayed after backend integration."
              actionLabel="Browse Products"
              onAction={() => navigate('products')}
            />
          </section>
        )

      default:
        return (
          <EmptyState
            title="Page not found"
            message="The requested page is unavailable."
            actionLabel="Back to Home"
            onAction={() => navigate('home')}
          />
        )
    }
  }

  return (
    <Layout
      currentPage={currentPage}
      cartCount={0}
      onNavigate={navigate}
    >
      {renderPage()}
    </Layout>
  )
}

export default App