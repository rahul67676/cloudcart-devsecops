import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

async function loadConfig(apiBaseUrl, appName) {
  vi.resetModules()

  vi.stubEnv('VITE_API_BASE_URL', apiBaseUrl)
  vi.stubEnv('VITE_APP_NAME', appName)

  const module = await import('../src/config/env.js')

  return module.default
}

describe('CloudCart environment configuration', () => {
  it('uses default configuration when variables are absent', async () => {
    const config = await loadConfig(undefined, undefined)

    expect(config.appName).toBe('CloudCart')
    expect(config.apiBaseUrl).toBe('http://localhost:3000')
  })

  it('preserves a URL without trailing slashes', async () => {
    const config = await loadConfig('https://api.example.com')

    expect(config.apiBaseUrl).toBe('https://api.example.com')
  })

  it('removes a single trailing slash', async () => {
    const config = await loadConfig('https://api.example.com/')

    expect(config.apiBaseUrl).toBe('https://api.example.com')
  })

  it('removes multiple trailing slashes', async () => {
    const config = await loadConfig('https://api.example.com///')

    expect(config.apiBaseUrl).toBe('https://api.example.com')
  })

  it('preserves an explicitly empty API base URL', async () => {
    const config = await loadConfig('')

    expect(config.apiBaseUrl).toBe('')
  })

  it('normalizes a slash-only value', async () => {
    const config = await loadConfig('///')

    expect(config.apiBaseUrl).toBe('')
  })

  it('preserves a custom application name', async () => {
    const config = await loadConfig(
      'https://api.example.com',
      'CloudCart Production',
    )

    expect(config.appName).toBe('CloudCart Production')
    expect(Object.isFrozen(config)).toBe(true)
  })
})
