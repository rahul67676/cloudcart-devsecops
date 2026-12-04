const productIcons = Object.freeze({
  laptop: '💻',
  mobile: '📱',
  headphones: '🎧',
  keyboard: '⌨️',
})

const DEFAULT_PRODUCT_ICON = '📦'

export function getProductIcon(productName) {
  if (typeof productName !== 'string') {
    return DEFAULT_PRODUCT_ICON
  }

  const normalizedName =
    productName.trim().toLowerCase()

  if (
    !Object.hasOwn(
      productIcons,
      normalizedName
    )
  ) {
    return DEFAULT_PRODUCT_ICON
  }

  return productIcons[normalizedName]
}