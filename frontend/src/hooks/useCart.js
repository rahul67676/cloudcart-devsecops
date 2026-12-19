import { useEffect, useState } from 'react'

const STORAGE_KEY = 'cloudcart-cart-v1'

function loadCart() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    )

    if (!Array.isArray(saved)) return []

    return saved.filter(item =>
      item &&
      Number.isInteger(item.id) &&
      item.id > 0 &&
      typeof item.name === 'string' &&
      Number.isFinite(item.price) &&
      item.price > 0 &&
      Number.isInteger(item.stock) &&
      item.stock > 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= Math.min(item.stock, 100)
    )
  } catch {
    return []
  }
}

export default function useCart() {
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items)
      )
    } catch {
      // Cart remains usable in memory.
    }
  }, [items])

  function addToCart(product) {
    if (
      !Number.isInteger(product.stock) ||
      product.stock < 1
    ) return

    setItems(current => {
      const existing = current.find(
        item => item.id === product.id
      )

      if (existing) {
        return current.map(item =>
          item.id === product.id
            ? {
                ...product,
                quantity: Math.min(
                  item.quantity + 1,
                  product.stock,
                  100
                ),
              }
            : item
        )
      }

      return [
        ...current,
        { ...product, quantity: 1 },
      ]
    })
  }

  function updateQuantity(id, quantity) {
    setItems(current =>
      current.map(item =>
        item.id === id &&
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= Math.min(item.stock, 100)
          ? { ...item, quantity }
          : item
      )
    )
  }

  function removeItem(id) {
    setItems(current =>
      current.filter(item => item.id !== id)
    )
  }

  function clearCart() {
    setItems([])
  }

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return {
    items,
    count,
    total,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
  }
}
