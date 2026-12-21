import Button from '../common/Button'
import InventoryBadge from './InventoryBadge'
import { formatCurrency } from '../../utils/formatCurrency'
import { getProductImage } from '../../utils/getProductImage'

function ProductCard({ product, onAddToCart }) {

  const isValidStock =
    Number.isInteger(product.stock) &&
    product.stock >= 0

  const isOutOfStock =
    isValidStock && product.stock === 0

  const canAddToCart =
    isValidStock &&
    product.stock > 0 &&
    typeof onAddToCart === 'function'

  return (
    <article className="product-card">
      <div
        className="product-card-image"
        aria-hidden="true"
      >
        <img
          src={getProductImage(product.name)}
          alt=""
          loading="lazy"
          width="480"
          height="320"
        />
      </div>

      <div className="product-card-content">
        <h2 className="product-card-name">
          {product.name}
        </h2>

        <p className="product-card-description">
          {product.description}
        </p>

        <p className="product-card-price">
          {formatCurrency(product.price)}
        </p>

        <InventoryBadge stock={product.stock} />

        <Button
          disabled={!canAddToCart}
          onClick={() => {
            if (canAddToCart) {
              onAddToCart(product)
            }
          }}
        >
          {!isValidStock
            ? 'Stock Unavailable'
            : isOutOfStock
              ? 'Out of Stock'
              : 'Add to Cart'}
        </Button>
      </div>
    </article>
  )
}

export default ProductCard