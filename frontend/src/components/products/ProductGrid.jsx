import ProductCard from './ProductCard'
import EmptyState from '../common/EmptyState'

function ProductGrid({
  products = [],
  onAddToCart,
}) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="No products available"
        message="Please check back later for new products."
      />
    )
  }

  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  )
}

export default ProductGrid