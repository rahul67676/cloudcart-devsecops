function InventoryBadge({ stock }) {
  const isValidStock =
    Number.isInteger(stock) && stock >= 0

  let stockLabel = 'Stock unavailable'
  let stockClass = 'unknown'

  if (isValidStock) {
    if (stock === 0) {
      stockLabel = 'Out of stock'
      stockClass = 'out-of-stock'
    } else if (stock <= 10) {
      stockLabel = 'Low stock'
      stockClass = 'low-stock'
    } else {
      stockLabel = 'In stock'
      stockClass = 'in-stock'
    }
  }

  return (
    <div
      className={`product-stock product-stock--${stockClass}`}
    >
      <span>{stockLabel}</span>

      {isValidStock && stock > 0 && (
        <span>
          {' · '}
          {stock} available
        </span>
      )}
    </div>
  )
}

export default InventoryBadge