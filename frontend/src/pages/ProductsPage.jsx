import useApi from '../hooks/useApi'
import { getProducts } from '../services/productService'
import ProductGrid from '../components/products/ProductGrid'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'
import ErrorMessage from '../components/common/ErrorMessage'

function ProductsPage({ onAddToCart, searchQuery = '' }) {
  const {
    data,
    loading,
    error,
    retry,
  } = useApi(getProducts)

  const query = searchQuery.trim().toLowerCase()
  const products = (data ?? []).filter(product =>
    `${product.name} ${product.description ?? ''}`
      .toLowerCase()
      .includes(query)
  )

  return (
    <section className="products-page">
      <header className="products-page-header">
        <div>
          <h1>{searchQuery ? `Results for: ${searchQuery}` : 'Shop Electronics'}</h1>

          <p>
            Explore our collection of electronics
            and everyday essentials.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={retry}
          disabled={loading}
        >
          Refresh Products
        </Button>
      </header>

      {loading ? (
        <Loader message="Loading products..." />
      ) : error ? (
        <ErrorMessage
          title="Unable to load products"
          message={error.message}
          onRetry={retry}
        />
      ) : (
        <>
          <p
            className="products-count"
            role="status"
          >
            Showing {products.length}{' '}
            {products.length === 1
              ? 'product'
              : 'products'}
          </p>

          <ProductGrid
            products={products}
            onAddToCart={onAddToCart}
          />
        </>
      )}
    </section>
  )
}

export default ProductsPage