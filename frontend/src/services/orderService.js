import apiRequest, { ApiError } from './apiClient'

const validOrderStatuses = [
  'CREATED',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]

function isValidOrder(order) {
  return (
    order !== null &&
    typeof order === 'object' &&
    Number.isInteger(order.id) &&
    order.id > 0 &&
    Number.isInteger(order.productId) &&
    order.productId > 0 &&
    typeof order.productName === 'string' &&
    order.productName.trim().length > 0 &&
    Number.isInteger(order.quantity) &&
    order.quantity >= 1 &&
    order.quantity <= 100 &&
    typeof order.totalPrice === 'number' &&
    Number.isFinite(order.totalPrice) &&
    order.totalPrice > 0 &&
    validOrderStatuses.includes(order.status) &&
    typeof order.createdAt === 'string' &&
    Number.isFinite(Date.parse(order.createdAt))
  )
}

export async function getOrders(options = {}) {
  const orders = await apiRequest(
    '/api/orders',
    {
      ...options,
      method: 'GET',
    }
  )

  if (
    !Array.isArray(orders) ||
    !orders.every(isValidOrder)
  ) {
    throw new ApiError(
      'Invalid order data received from server',
      200,
      'INVALID_ORDER_DATA'
    )
  }

  return orders
}

export async function createOrder(
  productId,
  quantity,
  options = {}
) {
  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    productId > 2147483647 ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 100
  ) {
    throw new ApiError(
      'Valid productId and quantity (1-100) are required',
      null,
      'INVALID_ORDER_INPUT'
    )
  }

  const order = await apiRequest(
    '/api/orders',
    {
      ...options,
      method: 'POST',
      body: JSON.stringify({
        productId,
        quantity,
      }),
    }
  )

  if (!isValidOrder(order)) {
    throw new ApiError(
      'Invalid order response received from server',
      201,
      'INVALID_ORDER_DATA'
    )
  }

  return order
}