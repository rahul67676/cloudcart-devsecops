import useApi from '../../hooks/useApi'
import { getProducts } from '../../services/productService'
import ProductGrid from '../products/ProductGrid'
import Loader from '../common/Loader'
import ErrorMessage from '../common/ErrorMessage'
import Button from '../common/Button'

function FeaturedProducts({ onAddToCart, onExplore }) {
  const { data, loading, error, retry } = useApi(getProducts)

  return (
    <section className="featured-products">
      <div className="featured-heading">
        <div>
          <h2>Featured Electronics</h2>
          <p>Explore our current product collection.</p>
        </div>
        <Button
          variant="secondary"
          onClick={() => onExplore()}
        >
          View All
        </Button>
      </div>

      {loading ? (
        <Loader message="Loading featured products..." />
      ) : error ? (
        <ErrorMessage
          message={error.message}
          onRetry={retry}
        />
      ) : (
        <ProductGrid
          products={data ?? []}
          onAddToCart={onAddToCart}
        />
      )}
    </section>
  )
}

export default FeaturedProducts
