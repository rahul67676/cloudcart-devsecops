import { useState } from 'react'
import config from '../../config/env'

const navigationItems = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'All Products' },
  { id: 'orders', label: 'My Orders' },
]

function Navbar({
  currentPage = 'home',
  cartCount = 0,
  onNavigate,
  onSearch,
}) {
  const [query, setQuery] = useState('')

  function submitSearch(event) {
    event.preventDefault()
    onSearch(query.trim())
  }

  return (
    <header className="navbar">
      <div className="navbar-container">
        <button
          type="button"
          className="navbar-brand"
          onClick={() => onNavigate('home')}
        >
          {config.appName}
          <small>THE TECH STORE</small>
        </button>

        <form
          className="store-search"
          role="search"
          onSubmit={submitSearch}
        >
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search laptops, mobiles and more"
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <div className="navbar-links">
          <button
            type="button"
            className="navbar-link"
            onClick={() => onNavigate('orders')}
          >
            My Orders
          </button>

          <button
            type="button"
            className="navbar-cart"
            aria-current={currentPage === 'cart' ? 'page' : undefined}
            onClick={() => onNavigate('cart')}
          >
            Cart <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </div>

      <nav className="store-navigation" aria-label="Main navigation">
        {navigationItems.map(item => (
          <button
            key={item.id}
            type="button"
            className={`navbar-link ${
              currentPage === item.id ? 'navbar-link--active' : ''
            }`}
            aria-current={currentPage === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}

        {['Laptop', 'Mobile', 'Headphones', 'Keyboard'].map(name => (
          <button
            key={name}
            type="button"
            className="navbar-link"
            onClick={() => onSearch(name)}
          >
            {name}
          </button>
        ))}
      </nav>
    </header>
  )
}

export default Navbar
