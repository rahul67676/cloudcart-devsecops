import apiRequest, { ApiError } from './apiClient'

function isValidProduct(product) {
  return (
    product !== null &&
    typeof product === 'object' &&
    !Array.isArray(product) &&
    Number.isInteger(product.id) &&
    product.id > 0 &&
    product.id <= 2147483647 &&
    typeof product.name === 'string' &&
    product.name.trim().length > 0 &&
    typeof product.description === 'string' &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    product.price > 0 &&
    Number.isInteger(product.stock) &&
    product.stock >= 0
  )
}

export async function getProducts(options = {}) {
  const products = await apiRequest(
    '/api/products',
    {
      ...options,
      method: 'GET',
    }
  )

  if (
    !Array.isArray(products) ||
    !products.every(isValidProduct)
  ) {
    throw new ApiError(
      'Invalid product data received from server',
      200,
      'INVALID_PRODUCT_DATA'
    )
  }

  return products
}

export async function getProductById(
  productId,
  options = {}
) {
  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    productId > 2147483647
  ) {
    throw new ApiError(
      'Invalid product ID',
      null,
      'INVALID_PRODUCT_INPUT'
    )
  }

  const product = await apiRequest(
    `/api/products/${productId}`,
    {
      ...options,
      method: 'GET',
    }
  )

  if (
    !isValidProduct(product) ||
    product.id !== productId
  ) {
    throw new ApiError(
      'Invalid product data received from server',
      200,
      'INVALID_PRODUCT_DATA'
    )
  }

  return product
}