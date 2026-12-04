import config from '../../config/env'

const navigationItems = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
]

function Navbar({
  currentPage = 'home',
  cartCount = 0,
  onNavigate,
}) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <button
          type="button"
          className="navbar-brand"
          onClick={() => onNavigate('home')}
        >
          {config.appName}
        </button>

        <nav
          className="navbar-links"
          aria-label="Main navigation"
        >
          {navigationItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`navbar-link ${
                currentPage === item.id
                  ? 'navbar-link--active'
                  : ''
              }`}
              aria-current={
                currentPage === item.id
                  ? 'page'
                  : undefined
              }
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            className={`navbar-cart ${
              currentPage === 'cart'
                ? 'navbar-cart--active'
                : ''
            }`}
            aria-current={
              currentPage === 'cart'
                ? 'page'
                : undefined
            }
            onClick={() => onNavigate('cart')}
          >
            Cart ({cartCount})
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Navbar