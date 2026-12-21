const images = Object.freeze({
  laptop: 'laptop',
  mobile: 'mobile',
  headphones: 'headphones',
  keyboard: 'keyboard',
})

export function getProductImage(name) {
  const key = typeof name === 'string'
    ? name.trim().toLowerCase()
    : ''

  const image = Object.hasOwn(images, key)
    ? images[key]
    : 'default'

  return `/products/${image}.svg`
}
