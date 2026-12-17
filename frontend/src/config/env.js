function removeTrailingSlashes(value) {
  let end = value.length

  while (end > 0 && value[end - 1] === '/') {
    end -= 1
  }

  return value.slice(0, end)
}

const config = Object.freeze({
  appName: import.meta.env.VITE_APP_NAME || 'CloudCart',
  apiBaseUrl: removeTrailingSlashes(
    import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'
  ),
})

export default config
