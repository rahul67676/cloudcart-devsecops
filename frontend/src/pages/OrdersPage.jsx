import { getProductImage } from '../utils/getProductImage'
import useApi from '../hooks/useApi'
import { getOrders } from '../services/orderService'
import { formatCurrency } from '../utils/formatCurrency'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'

function OrdersPage({ onBrowse, message }) {
  const {
    data,
    loading,
    error,
    retry,
  } = useApi(getOrders)

  const orders = data ?? []

  return (
    <section className="page-panel">
      <h1>Order History</h1>

      {message && (
        <div className="shop-success" role="status">
          {message}
        </div>
      )}

      <div className="shop-actions">
        <Button
          variant="secondary"
          onClick={retry}
          disabled={loading}
        >
          Refresh Orders
        </Button>
      </div>

      {loading ? (
        <Loader message="Loading orders..." />
      ) : error ? (
        <ErrorMessage
          title="Unable to load orders"
          message={error.message}
          onRetry={retry}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          message="Your placed orders will appear here."
          actionLabel="Browse Products"
          onAction={onBrowse}
        />
      ) : (
        <div className="shop-items">
          {[...orders]
            .sort((a, b) => b.id - a.id)
            .map(order => (
              <article
                className="shop-order"
                key={order.id}
              >
                <div className="shop-order-heading">
                  <h2>Order #{order.id}</h2>

                  <span className="shop-order-status">
                    {order.status}
                  </span>
                </div>

                <div className="order-product">
                  <img
                    src={getProductImage(order.productName)}
                    alt=""
                    width="120"
                    height="80"
                  />
                  <h3>{order.productName}</h3>
                </div>

                <p>Quantity: {order.quantity}</p>

                <p>
                  Total: {formatCurrency(
                    order.totalPrice
                  )}
                </p>

                <p>
                  Placed: {new Date(
                    order.createdAt
                  ).toLocaleString('en-IN')}
                </p>
              </article>
            ))}
        </div>
      )}
    </section>
  )
}

export default OrdersPage
