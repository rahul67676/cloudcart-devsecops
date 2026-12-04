import useApi from '../../hooks/useApi'
import { getProducts } from '../../services/productService'
import { getOrders } from '../../services/orderService'
import Button from '../common/Button'
import Loader from '../common/Loader'
import ErrorMessage from '../common/ErrorMessage'

const currencyFormatter = new Intl.NumberFormat(
  'en-IN',
  {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }
)

function StoreStats() {
  const productsRequest = useApi(getProducts)
  const ordersRequest = useApi(getOrders)

  const loading =
    productsRequest.loading ||
    ordersRequest.loading

  const error =
    productsRequest.error ||
    ordersRequest.error

  function refreshStats() {
    productsRequest.retry()
    ordersRequest.retry()
  }

  if (loading) {
    return (
      <section className="store-stats">
        <h2>Live Store Overview</h2>

        <Loader message="Loading store statistics..." />
      </section>
    )
  }

  if (error) {
    return (
      <section className="store-stats">
        <h2>Live Store Overview</h2>

        <ErrorMessage
          title="Unable to load store statistics"
          message={error.message}
          onRetry={refreshStats}
        />
      </section>
    )
  }

  const products = productsRequest.data ?? []
  const orders = ordersRequest.data ?? []

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  )

  const totalOrderValue = orders.reduce(
    (total, order) => total + order.totalPrice,
    0
  )

  const statistics = [
    {
      label: 'Total Products',
      value: products.length,
      icon: '📦',
    },
    {
      label: 'Available Inventory',
      value: totalStock,
      icon: '📊',
    },
    {
      label: 'Total Orders',
      value: orders.length,
      icon: '🛒',
    },
    {
      label: 'Total Order Value',
      value: currencyFormatter.format(totalOrderValue),
      icon: '💰',
    },
  ]

  return (
    <section className="store-stats">
      <h2>Live Store Overview</h2>

      <p className="store-stats-description">
        Current information from the CloudCart backend.
      </p>

      <div className="store-stats-grid">
        {statistics.map(stat => (
          <article
            className="store-stat-card"
            key={stat.label}
          >
            <span
              className="store-stat-icon"
              aria-hidden="true"
            >
              {stat.icon}
            </span>

            <h3>{stat.label}</h3>

            <p>{stat.value}</p>
          </article>
        ))}
      </div>

      <div className="store-stats-actions">
        <p role="status">
          Backend data loaded successfully
        </p>

        <Button onClick={refreshStats}>
          Refresh Statistics
        </Button>
      </div>
    </section>
  )
}

export default StoreStats