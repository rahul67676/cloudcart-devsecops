function QuantitySelector({
  stock,
  quantity,
  onChange,
  disabled = false,
}) {
  const isValidStock =
    Number.isInteger(stock) && stock >= 0

  const maxQuantity = isValidStock
    ? Math.min(stock, 100)
    : 0

  const minQuantity =
    maxQuantity > 0 ? 1 : 0

  const isValidQuantity =
    Number.isInteger(quantity) &&
    quantity >= minQuantity &&
    quantity <= maxQuantity

  const isDisabled =
    disabled ||
    maxQuantity === 0 ||
    !isValidQuantity ||
    typeof onChange !== 'function'

  const canDecrease =
    !isDisabled && quantity > minQuantity

  const canIncrease =
    !isDisabled && quantity < maxQuantity

  function decreaseQuantity() {
    if (canDecrease) {
      onChange(quantity - 1)
    }
  }

  function increaseQuantity() {
    if (canIncrease) {
      onChange(quantity + 1)
    }
  }

  return (
    <div className="quantity-selector">
      <span className="quantity-selector-label">
        Quantity
      </span>

      <div
        className="quantity-selector-controls"
        role="group"
        aria-label="Product quantity"
      >
        <button
          type="button"
          className="quantity-selector-button"
          aria-label="Decrease quantity"
          disabled={!canDecrease}
          onClick={decreaseQuantity}
        >
          −
        </button>

        <span
          className="quantity-selector-value"
          aria-live="polite"
          aria-atomic="true"
        >
          {isValidQuantity ? quantity : '—'}
        </span>

        <button
          type="button"
          className="quantity-selector-button"
          aria-label="Increase quantity"
          disabled={!canIncrease}
          onClick={increaseQuantity}
        >
          +
        </button>
      </div>

      <p className="quantity-selector-limit">
        Maximum allowed quantity: {maxQuantity}
      </p>
    </div>
  )
}

export default QuantitySelector