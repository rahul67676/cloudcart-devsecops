import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import QuantitySelector from '../components/products/QuantitySelector'
import { formatCurrency } from '../utils/formatCurrency'
import { getProductImage } from '../utils/getProductImage'

function CartPage({
  cart,
  busy,
  blocked,
  message,
  error,
  onCheckout,
  onBrowse,
  onOrders,
  onReview,
}) {
  return (
    <section className="page-panel">
      <h1>Shopping Cart</h1>

      {message && (
        <div className="shop-success" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="shop-error" role="alert">
          {error}
        </div>
      )}

      {blocked && (
        <div className="shop-actions">
          <Button onClick={onOrders}>
            Review Order History
          </Button>

          <Button
            variant="secondary"
            onClick={onReview}
          >
            I Have Checked My Orders
          </Button>
        </div>
      )}

      {cart.items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Add some products to your cart."
          actionLabel="Browse Products"
          onAction={onBrowse}
        />
      ) : (
        <>
          <div className="shop-items">
            {cart.items.map(item => (
              <article
                className="shop-item"
                key={item.id}
              >
                <div
                  className="shop-item-icon"
                  aria-hidden="true"
                >
                  <img
                    src={getProductImage(item.name)}
                    alt=""
                    width="120"
                    height="80"
                  />
                </div>

                <div className="shop-item-details">
                  <h2>{item.name}</h2>

                  <p>
                    {formatCurrency(item.price)}
                    {' per item'}
                  </p>

                  <QuantitySelector
                    stock={item.stock}
                    quantity={item.quantity}
                    disabled={busy}
                    onChange={quantity =>
                      cart.updateQuantity(
                        item.id,
                        quantity
                      )
                    }
                  />
                </div>

                <div className="shop-item-total">
                  <strong>
                    {formatCurrency(
                      item.price * item.quantity
                    )}
                  </strong>

                  <Button
                    variant="danger"
                    disabled={busy}
                    onClick={() =>
                      cart.removeItem(item.id)
                    }
                  >
                    Remove
                  </Button>
                </div>
              </article>
            ))}
          </div>

          <div className="shop-summary">
            <h2>Order Summary</h2>

            <p>Total items: {cart.count}</p>

            <h2>
              Total: {formatCurrency(cart.total)}
            </h2>

            <p>
              Each different product is placed
              as a separate order.
            </p>

            <div className="shop-actions">
              <Button
                variant="secondary"
                disabled={busy}
                onClick={onBrowse}
              >
                Continue Shopping
              </Button>

              <Button
                disabled={busy || blocked}
                onClick={onCheckout}
              >
                {busy
                  ? 'Placing Order...'
                  : 'Place Order'}
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default CartPage
