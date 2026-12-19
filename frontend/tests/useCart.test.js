// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import useCart from '../src/hooks/useCart'

const product = {
  id: 4,
  name: 'Keyboard',
  description: 'Test product',
  price: 1500,
  stock: 5,
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Shopping cart', () => {
  it('starts with an empty cart', () => {
    const { result } = renderHook(() => useCart())

    expect(result.current.count).toBe(0)
    expect(result.current.total).toBe(0)
  })

  it('adds a product and calculates its total', () => {
    const { result } = renderHook(() => useCart())

    act(() => result.current.addToCart(product))

    expect(result.current.count).toBe(1)
    expect(result.current.total).toBe(1500)
  })

  it('increments an existing product', () => {
    const { result } = renderHook(() => useCart())

    act(() => {
      result.current.addToCart(product)
      result.current.addToCart(product)
    })

    expect(result.current.items).toHaveLength(1)
    expect(result.current.count).toBe(2)
    expect(result.current.total).toBe(3000)
  })

  it('does not exceed available stock', () => {
    const { result } = renderHook(() => useCart())

    act(() => {
      for (let i = 0; i < 10; i += 1) {
        result.current.addToCart(product)
      }
    })

    expect(result.current.count).toBe(5)
  })

  it('rejects out-of-stock products', () => {
    const { result } = renderHook(() => useCart())

    act(() => result.current.addToCart({
      ...product,
      stock: 0,
    }))

    expect(result.current.count).toBe(0)
  })

  it('updates quantity and total', () => {
    const { result } = renderHook(() => useCart())

    act(() => result.current.addToCart(product))
    act(() => result.current.updateQuantity(4, 3))

    expect(result.current.count).toBe(3)
    expect(result.current.total).toBe(4500)
  })

  it('rejects invalid quantities', () => {
    const { result } = renderHook(() => useCart())

    act(() => result.current.addToCart(product))
    act(() => result.current.updateQuantity(4, 99))

    expect(result.current.count).toBe(1)
  })

  it('removes products', () => {
    const { result } = renderHook(() => useCart())

    act(() => result.current.addToCart(product))
    act(() => result.current.removeItem(4))

    expect(result.current.items).toHaveLength(0)
    expect(result.current.total).toBe(0)
  })

  it('restores cart items after remount', () => {
    const first = renderHook(() => useCart())

    act(() => first.result.current.addToCart(product))

    first.unmount()

    const second = renderHook(() => useCart())

    expect(second.result.current.count).toBe(1)
    expect(second.result.current.total).toBe(1500)
  })

  it('clears the cart', () => {
    const { result } = renderHook(() => useCart())

    act(() => result.current.addToCart(product))
    act(() => result.current.clearCart())

    expect(result.current.count).toBe(0)
  })
})
